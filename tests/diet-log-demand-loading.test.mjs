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
  assert.ok(requests.length > 80);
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

function activationFixture({active=false, firstPaint=false} = {}) {
  let resolve, reject, notify, loads=0, disconnected=false;
  const library=new Promise((yes,no)=>{resolve=yes;reject=no;});
  const attrs=new Map();
  const host={inert:false,setAttribute:(key,value)=>attrs.set(key,value),removeAttribute:key=>attrs.delete(key),querySelector:()=>null};
  const status={hidden:true,textContent:''};
  const section={classList:{contains:()=>active}};
  const root={getAttribute:()=>firstPaint?'diet-log':null};
  const document={readyState:'complete',documentElement:root,getElementById:id=>({'diet-log':section,dietLogApp:host,dietLogLoadStatus:status})[id]};
  const window={
    BASELINE_DIET_FOOD_LIBRARY_LOAD:()=>{loads++;return library;},
    BASELINE_FOOD_DATA_READY:Promise.resolve(),
    BASELINE_DIET_FOOD_LIBRARY:[],
    location:{search:''},console:{error(){}}
  };
  class MutationObserver {
    constructor(callback){notify=callback;}
    observe(){}
    disconnect(){disconnected=true;}
  }
  vm.runInNewContext(controller,{window,document,MutationObserver,Promise,URLSearchParams});
  return {window,host,status,attrs,resolve,reject,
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
  assert.equal(fixture.status.textContent,'Loading Food Library…');
  assert.equal(fixture.host.inert,true);
  fixture.setActive(false);
  fixture.resolve([]);
  await settle();
  assert.equal(fixture.window.__BASELINE_DIET_LOG__,undefined);
  fixture.setActive(true);
  await settle();
  assert.equal(fixture.window.__BASELINE_DIET_LOG__,true);
  assert.equal(fixture.host.inert,false);
  assert.equal(fixture.status.hidden,true);
  assert.equal(fixture.disconnected(),true);
  assert.equal(fixture.loads(),1);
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
