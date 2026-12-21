import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('../systems/baseline-food-approach/js/', import.meta.url));
const loaderPath = path.join(directory, 'baseline-diet-food-library.js');
const loader = fs.readFileSync(loaderPath, 'utf8');
const controller = fs.readFileSync(path.join(directory, 'baseline-diet-log.js'), 'utf8');

function catalogueFixture() {
  const requests = [];
  const window = { console:{error() {}} };
  const document = {
    currentScript:{src:'https://example.test/systems/baseline-food-approach/js/baseline-diet-food-library.js?v=test'},
    createElement:() => ({}),
    head:{appendChild(script) { requests.push(script); }}
  };
  vm.runInNewContext(loader, {window,document,URL,Promise});
  return {window,requests};
}

test('Food catalogue makes no network requests until first demand; requests only existing bundles once', async () => {
  const {window,requests} = catalogueFixture();
  assert.equal(requests.length, 0);
  assert.equal(window.BASELINE_DIET_FOOD_LIBRARY_READY, undefined);
  const first = window.BASELINE_DIET_FOOD_LIBRARY_LOAD();
  assert.equal(window.BASELINE_DIET_FOOD_LIBRARY_LOAD(), first);
  assert.equal(window.BASELINE_DIET_FOOD_LIBRARY_READY, first);
  const runtime = path.join(directory, '..', 'Diet Log', 'food-library', 'runtime');
  const published = fs.readdirSync(runtime, { recursive: true }).filter(name => name.endsWith('.js'));
  assert.ok(published.length, 'Expected a published food catalogue');
  const requested = requests.map(({src}) => {
    const relative = decodeURIComponent(new URL(src).pathname).split('/food-library/runtime/')[1];
    return path.normalize(relative);
  });
  assert.deepEqual(requested.sort(), published.sort(), 'Load every published bundle exactly once');
  const urls = requests.map(script => script.src);
  assert.equal(new Set(urls).size, requests.length);
  for (const script of requests) {
    const relative = decodeURIComponent(new URL(script.src).pathname).split('/baseline-food-approach/')[1];
    assert.ok(fs.existsSync(path.join(directory, '..', relative)), 'Missing catalogue bundle: ' + relative);
    assert.match(relative, /^Diet Log\/food-library\/runtime\//);
    script.onload();
  }
  const catalogue = await first;
  assert.equal(catalogue, window.BASELINE_DIET_FOOD_LIBRARY);
  assert.equal(window.BASELINE_DIET_FOOD_LIBRARY_LOAD(), first);
  assert.equal(requests.length, urls.length);
});

test('catalogue errors reject instead of treating the partial library as complete', async () => {
  const {window,requests} = catalogueFixture();
  const ready = window.BASELINE_DIET_FOOD_LIBRARY_LOAD();
  requests[0].onerror();
  requests.slice(1).forEach(script => script.onload());
  await assert.rejects(ready, /1 food-library bundle/);
});

const foodPage=fs.readFileSync(path.join(directory,'..','baseline-food-approach.html'),'utf8');
test('Diet Log static shell is authored in initial HTML', () => {
  for (const id of [
    'dietLogApp','dietLogDate','dietViewBtnFood','dietViewBtnRecipes','dietViewBtnBreakdown','dietViewBtnHealth',
    'dietLogSearch','dietLogCategory','dietLogFoodGrid','dietLogSelected','dietLogEntries','dietLogTotals',
    'dietLogNotes','dietHealthWeight','dietHealthSummary'
  ]) {
    assert.equal((foodPage.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id + ' must exist exactly once in initial HTML');
  }
  assert.match(foodPage, /id="dietLogApp"[\s\S]*class="diet-log-app"/);
  assert.match(foodPage, /<h3>Daily Log<\/h3>/);
  assert.match(foodPage, /<h3>Food Library<\/h3>/);
  assert.match(foodPage, /<h3>Health Settings<\/h3>/);
});

function startupScript(id){
  const source=foodPage.split(`<script id="${id}">`)[1]?.split('</script>')[0];
  assert.ok(source, `Missing Food startup script: ${id}`);
  return new vm.Script(source,{filename:id});
}
const routeScript=startupScript('diet-log-route-bootstrap');
const viewScript=startupScript('diet-log-initial-view');

function activationFixture({active=false, firstPaint=false, search=''} = {}) {
  let resolve, reject, notify, loads=0, disconnected=false;
  const library=new Promise((yes,no)=>{resolve=yes;reject=no;});
  const attrs=new Map();
  const node=()=>({value:'',innerHTML:'',textContent:'',hidden:false,
    attributes:new Map(),addEventListener(){},
    setAttribute(key,value){this.attributes.set(key,String(value));},
    getAttribute(key){return this.attributes.get(key)??null;},classList:{toggle(){}},querySelector(){return null;}});
  const host={inert:true,setAttribute:(key,value)=>attrs.set(key,value),removeAttribute:key=>attrs.delete(key),querySelector:()=>({})};
  const status={textContent:''};
  const nodes=new Map();
  const section={classList:{contains:()=>active}};
  const root={getAttribute:()=>firstPaint?'diet-log':null};
  const document={readyState:'complete',documentElement:root,addEventListener(){},getElementById(id){
    if(id==='diet-log')return section;
    if(id==='dietLogApp')return host;
    if(id==='dietLogLoadStatus')return status;
    if(!nodes.has(id))nodes.set(id,node());
    return nodes.get(id);
  }};
  const window={
    BASELINE_DIET_FOOD_LIBRARY_LOAD:()=>{loads++;return library;},
    BaselineFoodData:{whenReady:(()=>{const ready=Promise.resolve();return ()=>ready;})(),getStatus:()=> "signed-out"},
    BASELINE_DIET_FOOD_LIBRARY:[],
    location:{search},addEventListener(){},console:{error(){}}
  };
  class MutationObserver {
    constructor(callback){notify=callback;}
    observe(){}
    disconnect(){disconnected=true;}
  }
  const context=vm.createContext({window,document,location:window.location,MutationObserver,Promise,URLSearchParams});
  routeScript.runInContext(context);
  viewScript.runInContext(context);
  vm.runInContext(controller,context);
  return {window,nodes,host,status,attrs,resolve,reject,
    setActive(value){active=value;firstPaint=false;notify();},
    loads:()=>loads,disconnected:()=>disconnected};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));

test('System and Recipes do not activate Diet Log; leaving during load defers initialisation', async () => {
  const fixture=activationFixture();
  await settle();
  assert.equal(fixture.loads(),0);
  fixture.setActive(true);
  await settle();
  assert.equal(fixture.loads(),1);
  assert.equal(fixture.status.textContent,'');
  assert.equal(fixture.host.inert,true);
  fixture.setActive(false);
  fixture.resolve([]);
  await settle();
  assert.equal(fixture.window.__BASELINE_DIET_LOG__,undefined);
  fixture.setActive(true);
  await settle();
  assert.equal(fixture.window.__BASELINE_DIET_LOG__,true);
  assert.equal(fixture.host.inert,false);
  assert.equal(fixture.status.textContent,'');
  assert.equal(fixture.disconnected(),true);
  assert.equal(fixture.loads(),1);
});

test('Diet Log keeps the requested day and selected panel through delayed activation',async()=>{
  const f=activationFixture({firstPaint:true,search:'?view=breakdown&date=2026-04-09'});
  function checkSelection(){
    assert.equal(f.nodes.get('dietLogDate').value,'2026-04-09');
    for(const name of ['Food','Recipes','Breakdown','Health']){
      const selected=name==='Breakdown';
      assert.equal(f.nodes.get('dietView'+name).hidden,!selected);
      assert.equal(f.nodes.get('dietViewBtn'+name).getAttribute('aria-pressed'),String(selected));
    }
  }
  checkSelection();
  await settle();
  assert.equal(f.host.inert,true);
  f.resolve([]);
  await settle();
  assert.equal(f.window.__BASELINE_DIET_LOG__,true);
  assert.equal(f.host.inert,false);
  checkSelection();
});

test('direct Diet Log route activates on first paint and failure leaves incomplete catalogue disabled', async () => {
  const fixture=activationFixture({firstPaint:true});
  await settle();
  assert.equal(fixture.loads(),1);
  fixture.reject(new Error('network failure'));
  await settle();
  assert.equal(fixture.window.__BASELINE_DIET_LOG__,undefined);
  assert.equal(fixture.host.inert,true);
  assert.match(fixture.status.textContent,/Refresh this page to retry/);
  assert.equal(fixture.attrs.has('aria-busy'),false);
});

function dataServiceFixture(){
  const source=fs.readFileSync(path.join(directory,'food-data-service.js'),'utf8');
  const requests=[],events=[],timers=new Map(),listeners=new Map(),globalListeners=new Map();
  let nextTimer=0;
  const window={
    setTimeout(fn){const id=++nextTimer;timers.set(id,fn);return id;},
    clearTimeout(id){timers.delete(id);},
    addEventListener(name,fn){globalListeners.set(name,fn);}
  };
  const document={
    documentElement:{setAttribute(){},removeAttribute(){}},
    addEventListener(name,fn){listeners.set(name,fn);},
    dispatchEvent(event){events.push(event);}
  };
  const fetch=(url,options)=>new Promise(resolve=>requests.push({url,options,resolve}));
  class CustomEvent{constructor(type,{detail}){this.type=type;this.detail=detail;}}
  vm.runInNewContext(source,{window,document,fetch,CustomEvent,Promise});
  return {service:window.BaselineFoodData,requests,events,
    auth(detail){listeners.get('baseline:auth')({detail});},
    tick(){for(const [id,fn] of [...timers]){timers.delete(id);fn();}},
    reply(index,status,data){requests[index].resolve({status,ok:status>=200&&status<300,json:async()=>data});}
  };
}
const dataDoc=note=>({logs:{},notes:{'2026-12-19':note},recipes:[],health:{}});
test('save acknowledgement preserves newer edits and serializes the next revision',async()=>{
  const f=dataServiceFixture();
  f.reply(0,200,{ok:true,revision:4,document:dataDoc('initial')});
  await f.service.whenReady();
  f.service.write(dataDoc('first edit'));f.tick();
  assert.equal(JSON.parse(f.requests[1].options.body).expectedRevision,4);
  f.service.write(dataDoc('second edit'));
  f.reply(1,200,{ok:true,revision:5,document:dataDoc('first edit')});
  await settle();
  assert.equal(f.service.read().notes['2026-12-19'],'second edit');
  assert.equal(f.service.getStatus(),'saving');
  assert.equal(JSON.parse(f.requests[2].options.body).expectedRevision,5);
  assert.equal(JSON.parse(f.requests[2].options.body).document.notes['2026-12-19'],'second edit');
  f.reply(2,200,{ok:true,revision:6,document:dataDoc('second edit')});
  await settle();
  assert.equal(f.service.getStatus(),'ready');
  assert.equal(f.service.getRevision(),6);
  assert.equal(f.events.at(-1).detail.reason,'save');
});
test('new account load supersedes an older response and conflict blocks stale writes',async()=>{
  const f=dataServiceFixture();
  f.auth({authed:true,email:'fixture@example.invalid'});
  f.reply(1,200,{ok:true,revision:11,document:dataDoc('new account')});
  await f.service.whenReady();
  f.reply(0,200,{ok:true,revision:2,document:dataDoc('old account')});
  await settle();
  assert.equal(f.service.read().notes['2026-12-19'],'new account');
  assert.equal(f.service.getRevision(),11);
  f.service.write(dataDoc('draft'));f.tick();
  f.reply(2,409,{ok:false,error:'revision_conflict'});
  await settle();
  assert.equal(f.service.getStatus(),'conflict');
  assert.equal(f.service.canSave(),false);
  assert.equal(f.service.write(dataDoc('unsafe newer edit')),false);
  assert.equal(f.service.read().notes['2026-12-19'],'draft');
  f.tick();assert.equal(f.requests.length,3);
});
test('unavailable account does not accept a working copy as authoritative',async()=>{
  const f=dataServiceFixture();
  f.reply(0,503,{ok:false,error:'fixture unavailable'});
  await f.service.whenReady();
  assert.equal(f.service.getStatus(),'unavailable');
  assert.equal(f.service.write(dataDoc('unsaved')),false);
  assert.equal(f.service.read().notes['2026-12-19'],undefined);
  assert.equal(f.requests.length,1);
});

test('whole-section styles cannot fade in from a transparent translated state',()=>{
  for(const name of ['baseline-food-approach','baseline-natural-skincare','baseline-massage','baseline-badminton-session','baseline-fitness']){
    const css=fs.readFileSync(path.join(directory,'..','..',name,'css',name+'.css'),'utf8');
    assert.doesNotMatch(css,/\.section\s*\{[^}]*\banimation\s*:/,name);
  }
});
