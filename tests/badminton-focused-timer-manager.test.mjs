import { timerHarness } from './support/focused-game-timers.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

import { createBadmintonTimerManager } from '../systems/baseline-recreation/games/badminton-focused/js/badminton-focused-timing.js';

const harness = options => timerHarness(createBadmintonTimerManager, 'wait-contact', options);

test('Badminton timer manager pauses and resumes with remaining usable time',()=>{
  const h=harness();
  let fired=0;
  const timer=h.manager.later(()=>{fired+=1;},1000);

  h.advance(300);
  assert.equal(h.manager.remaining(timer),700);
  h.hide();
  assert.equal(h.manager.remaining(timer),700);
  assert.equal(h.scheduled.size,0);

  h.advance(5000);
  assert.equal(h.manager.remaining(timer),700);

  h.show();
  assert.equal(h.hiddenDurations[0],5000);
  assert.equal(h.scheduled.size,1);
  assert.equal([...h.scheduled.values()][0].ms,700);

  h.fireFirst();
  assert.equal(fired,1);
});

test('Badminton timer manager binds callbacks to the selected game session',()=>{
  const h=harness();
  let fired=0;
  h.manager.later(()=>{fired+=1;},500);
  h.setGame('tempo-break');
  h.fireFirst();
  assert.equal(fired,0);
});

test('Badminton timer manager clear invalidates all delayed work',()=>{
  const h=harness();
  h.manager.later(()=>{},500);
  h.manager.scheduleAuto(()=>{},600);
  assert.equal(h.scheduled.size,2);
  const before=h.manager.getSessionToken();
  h.manager.clear();
  assert.equal(h.scheduled.size,0);
  assert.equal(h.manager.getSessionToken(),before+1);
});

test('Badminton Auto-Next uses the same visibility-aware timer authority',()=>{
  const h=harness();
  let fired=0;
  const timer=h.manager.scheduleAuto(()=>{fired+=1;},900);
  assert.ok(timer);

  h.advance(200);
  h.hide();
  h.advance(3000);
  h.show();

  assert.equal([...h.scheduled.values()][0].ms,700);
  h.fireFirst();
  assert.equal(fired,1);
});

test('Badminton timer manager does not schedule Auto-Next when disabled',()=>{
  const h=harness({auto:false});
  assert.equal(h.manager.scheduleAuto(()=>{},900),null);
  assert.equal(h.scheduled.size,0);
});
