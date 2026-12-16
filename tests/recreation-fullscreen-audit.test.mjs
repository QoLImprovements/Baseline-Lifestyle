import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {racketScene} from '../systems/baseline-recreation/games/badminton-focused/js/badminton-focused-scenes.js';
import {COMBAT_MOVES,pathRecallChallenge,SEQUENCE_TIERS} from '../systems/baseline-recreation/js/sequence-recall-core.mjs';
import {bindRealmInputs} from '../systems/baseline-recreation/games/baseline-realm/shared/js/realm-input-bindings.js';

const source=readFileSync(new URL('../systems/baseline-recreation/js/recreation-fullscreen.js',import.meta.url),'utf8');
function createHarness(){
  const listeners=new Map(),classes=()=>{const set=new Set();return {add:x=>set.add(x),remove:x=>set.delete(x),contains:x=>set.has(x)};};
  const document={
    fullscreenEnabled:true,fullscreenElement:null,body:{classList:classes()},
    addEventListener(n,fn){const a=listeners.get(n)||[];a.push(fn);listeners.set(n,a);},
    dispatchEvent(event){for(const fn of listeners.get(event.type)||[])fn(event);},
    querySelector(){return null;},
    exitFullscreen(){this.fullscreenElement=null;return Promise.resolve();}
  };
  const window={matchMedia:()=>({matches:false})};
  let observer;
  const fakeElement=({reject=false}={})=>({
    isConnected:true,classList:classes(),hidden:false,attrs:new Map(),
    closest(selector){return selector==='[hidden]'?this.hidden?this:null:selector==='.section:not(.active)'?null:this;},
    matches(){return true;},contains(el){return el===this;},
    setAttribute(k,v){this.attrs.set(k,v);},removeAttribute(k){this.attrs.delete(k);},
    requestFullscreen(){if(reject)return Promise.reject(new Error('denied'));document.fullscreenElement=this;return Promise.resolve();}
  });
  runInNewContext(source,{document,window,Event,MutationObserver:class{constructor(fn){observer=fn;}observe(){}}});
  return {document,api:window.BaselineRecreationFullscreen,fakeElement,notify:()=>observer()};
}
test('fullscreen never exits or replaces a different owner',async()=>{
  const {api,document,fakeElement}=createHarness(),a=fakeElement(),b=fakeElement();
  api.toggle(a);await Promise.resolve();assert.equal(document.fullscreenElement,a);
  api.toggle(b);assert.equal(document.fullscreenElement,a);
  api.toggle(a);assert.equal(document.fullscreenElement,null);
});
test('denied native fullscreen falls back and exits without replacing the play surface',async()=>{
  const {api,document,fakeElement}=createHarness(),a=fakeElement({reject:true});
  api.toggle(a);await new Promise(resolve=>setImmediate(resolve));
  assert.equal(api.active(),a);assert.equal(a.classList.contains('recreation-mobile-pseudo-fullscreen'),true);
  assert.equal(document.body.classList.contains('recreation-mobile-pseudo-fullscreen-active'),true);
  api.toggle(a);assert.equal(api.active(),null);assert.equal(document.body.classList.contains('recreation-mobile-pseudo-fullscreen-active'),false);
});
test('hidden or removed fullscreen fallback is cleaned up, without losing round state',()=>{
  const {api,fakeElement,notify}=createHarness(),a=fakeElement();
  a.round={score:7};api.enterFallback(a);a.hidden=true;notify();
  assert.equal(api.active(),null);assert.equal(a.round.score,7);
});
test('native denial after a navigation does not open a hidden fallback',async()=>{
  const {api,fakeElement}=createHarness(),a=fakeElement({reject:true});
  api.toggle(a);api.exitActive();a.hidden=true;await new Promise(resolve=>setImmediate(resolve));
  assert.equal(api.active(),null);
});
test('Badminton stroke reveals projected flight only after an answer',()=>{
  assert.doesNotMatch(racketScene({shot:'smash'}),/marker-end="url\(#flightArrow\)"/);
  assert.match(racketScene({shot:'smash'},true),/marker-end="url\(#flightArrow\)"/);
});
test('combat movement cues are distinct and existing path challenge progression remains intact',()=>{
  assert.equal(new Set(COMBAT_MOVES.map(m=>m.symbol)).size,COMBAT_MOVES.length);
  assert.equal(pathRecallChallenge(SEQUENCE_TIERS[0],0).length,5);
  assert.equal(pathRecallChallenge(SEQUENCE_TIERS[0],2).length,6);
});
test('Realm standard keyboard controls are unavailable to external and JRPG scenes',()=>{
  const previous=globalThis.document;
  let scene='basecamp',view='basecamp',external=false,jrpg=false;
  const bindings=new Map();
  globalThis.document={getElementById(id){return {classList:{contains(name){return id==='ninjaPanel'?name==='is-active':jrpg&&name==='is-exploration-jrpg';}}};},documentElement:{getAttribute(){return external?'tactical-operations':null;}}};
  try{
    bindRealmInputs({runtime:{getView:()=>view},sceneRouter:{getCurrentSceneId:()=>scene},eventBus:{on(){return ()=>{};}},inputManager:{bindPointer(){},bindKeyboard(id,keys,options){bindings.set(id,options.when);}}});
    assert.equal(bindings.get('realm-primary')(),true);
    scene='tactical-operations';external=true;assert.equal(bindings.get('realm-primary')(),false);
    external=false;scene='exploration';view='exploration';jrpg=true;assert.equal(bindings.get('realm-primary')(),false);
    assert.equal(bindings.get('realm-fullscreen')(),true);
  }finally{globalThis.document=previous;}
});

test('shared fallback hides both site headers so that top fullscreen tabs remain clickable',()=>{
  const css=readFileSync(new URL('../systems/baseline-recreation/css/recreation-hub-coherence.css',import.meta.url),'utf8');
  assert.match(css,/\.recreation-mobile-pseudo-fullscreen-active\s+:is\(\.bl-homebar,#top\.hero\)\s*\{\s*display:none!important;visibility:hidden!important;pointer-events:none!important;/);
});

test('focused sports allocate a separate grid cell to each common control',()=>{
 const css=readFileSync(new URL('../systems/baseline-recreation/css/recreation-hub-coherence.css',import.meta.url),'utf8');
 for(const [control,area] of [['start-new-game-toggle','1/1/2/2'],['focused-auto-icon','2/1/3/2'],['games-settings-trigger','1/4/2/5'],['games-music-quick-toggle','2/3/3/4'],['focused-fullscreen-icon','2/4/3/5']]){
  assert.ok(css.includes('> .'+control+'{grid-area:'+area+'!important'),control+' overlaps or is misplaced');
 }
});
