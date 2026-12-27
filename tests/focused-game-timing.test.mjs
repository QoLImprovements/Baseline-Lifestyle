import { timerHarness } from './support/focused-game-timers.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { createBadmintonTimerManager } from '../systems/baseline-recreation/games/badminton-focused/js/badminton-focused-timing.js';
import { createDartsTimerManager } from '../systems/baseline-recreation/games/darts-focused/js/darts-focused-timing.js';

const adapters = [
  {
    name:'Badminton', create:createBadmintonTimerManager, initialGame:'wait-contact', nextGame:'tempo-break',
    schedule:(manager,fn,ms)=>manager.later(fn,ms), clear:manager=>manager.clear(),
    elapsed:300, autoElapsed:200, autoHidden:3000, clearsAuto:true
  },
  {
    name:'Darts', create:createDartsTimerManager, initialGame:'checkout-pressure', nextGame:'route-recovery',
    schedule:(manager,fn,ms)=>manager.scheduleGame(fn,ms), clear:manager=>manager.clearGame(),
    elapsed:250, autoElapsed:300, autoHidden:4000, clearsAuto:false
  }
];
const harness = (adapter,options) => timerHarness(adapter.create,adapter.initialGame,options);

test('Focused game timers preserve usable time across hidden tabs in both adapters',()=>{
  for(const adapter of adapters){
    const h=harness(adapter);
    let fired=0;
    const timer=adapter.schedule(h.manager,()=>{fired+=1;},1000);
    const remaining=1000-adapter.elapsed;
    h.advance(adapter.elapsed);
    assert.equal(h.manager.remaining(timer),remaining,adapter.name);
    h.hide();
    assert.equal(h.manager.remaining(timer),remaining,adapter.name);
    assert.equal(h.scheduled.size,0,adapter.name);
    h.advance(5000);
    assert.equal(h.manager.remaining(timer),remaining,adapter.name);
    h.show();
    assert.equal(h.hiddenDurations[0],5000,adapter.name);
    assert.equal(h.scheduled.size,1,adapter.name);
    assert.equal([...h.scheduled.values()][0].ms,remaining,adapter.name);
    h.fireFirst();
    assert.equal(fired,1,adapter.name);
  }
});

test('Focused game delayed and Auto-Next callbacks cannot fire in a different game session',()=>{
  for(const adapter of adapters){
    for(const kind of ['game','auto']){
      const h=harness(adapter);
      let fired=0;
      const callback=()=>{fired+=1;};
      if(kind==='game')adapter.schedule(h.manager,callback,500);
      else h.manager.scheduleAuto(callback,500);
      h.setGame(adapter.nextGame);
      h.fireFirst();
      assert.equal(fired,0,adapter.name+' '+kind);
    }
  }
});

test('Focused game clear invalidates scheduled work with the adapter-specific clear contract',()=>{
  for(const adapter of adapters){
    const h=harness(adapter);
    let fired=0;
    adapter.schedule(h.manager,()=>{fired+=1;},500);
    if(adapter.clearsAuto)h.manager.scheduleAuto(()=>{fired+=1;},600);
    assert.equal(h.scheduled.size,adapter.clearsAuto?2:1,adapter.name);
    const before=h.manager.getSessionToken();
    adapter.clear(h.manager);
    assert.equal(h.scheduled.size,0,adapter.name);
    assert.equal(h.manager.getSessionToken(),before+1,adapter.name);
    assert.equal(fired,0,adapter.name);
  }
});

test('Focused game Auto-Next shares the same visibility-aware timer authority',()=>{
  for(const adapter of adapters){
    const h=harness(adapter);
    let fired=0;
    const timer=h.manager.scheduleAuto(()=>{fired+=1;},900);
    assert.ok(timer,adapter.name);
    h.advance(adapter.autoElapsed);
    h.hide();
    h.advance(adapter.autoHidden);
    h.show();
    assert.equal([...h.scheduled.values()][0].ms,900-adapter.autoElapsed,adapter.name);
    h.fireFirst();
    assert.equal(fired,1,adapter.name);
  }
});

test('Focused game Auto-Next does not schedule when disabled',()=>{
  for(const adapter of adapters){
    const h=harness(adapter,{auto:false});
    assert.equal(h.manager.scheduleAuto(()=>{},900),null,adapter.name);
    assert.equal(h.scheduled.size,0,adapter.name);
  }
});

test('Focused game adapters preserve the existing different Auto-Next cancellation policies',()=>{
  for(const adapter of adapters){
    const h=harness(adapter);
    let fired=0;
    h.manager.scheduleAuto(()=>{fired+=1;},900);
    h.setAuto(false);
    assert.equal(h.manager.scheduleAuto(()=>{fired+=10;},500),null,adapter.name);
    if(adapter.name==='Darts'){
      assert.equal(h.scheduled.size,0,adapter.name);
      assert.equal(fired,0,adapter.name);
    }else{
      assert.equal(h.scheduled.size,1,adapter.name);
      h.fireFirst();
      assert.equal(fired,1,adapter.name);
    }
  }
});

test('Focused game timing lifecycle belongs to one shared manager, not either adapter',()=>{
  for(const game of ['darts-focused','badminton-focused']){
    const source=fs.readFileSync('systems/baseline-recreation/games/'+game+'/js/'+game+'-timing.js','utf8');
    assert.match(source,/createFocusedGameTimerManager/,game);
    assert.doesNotMatch(source,/function arm\(|function pause\(|function resume\(|let sessionToken/,game);
  }
  const shared=fs.readFileSync('systems/baseline-recreation/js/focused-game-timing.js','utf8');
  assert.match(shared,/function arm\(timer\)/);
  assert.match(shared,/function handleVisibilityChange\(\)/);
  assert.match(shared,/cancelAutoWhenDisabled/);
});
