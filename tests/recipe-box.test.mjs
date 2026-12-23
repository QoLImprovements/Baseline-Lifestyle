import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { renderBanner } from '../sitewide/templates/banner.mjs';

const path = 'systems/baseline-recipe-box/baseline-recipe-box.php';
const source = fs.readFileSync(path, 'utf8');
test('recipe box uses the shared banner and guards the entire response', () => {
  const runtime = fs.readFileSync('sitewide/js/baseline-shared.js', 'utf8');
  assert.equal(renderBanner(source, runtime, path), source);
  const guard = source.split('<!doctype')[0];
  assert.match(guard, /recipe_box_access_until[\s\S]*<= time\(\)[\s\S]*protected=locked[\s\S]*exit;/);
  assert.doesNotMatch(guard, /psychology_access_until/);
});

test('search handles names, ingredients, no matches and reset', () => {
  const input = {value:'', addEventListener(_,fn){this.filter=fn}};
  const empty = {};
  const entry = {style:{},querySelector:()=>({textContent:'Chloe O’s',dataset:{}}), dataset:{ingredients:source.match(/data-ingredients="([^"]+)"/)[1]}};
  const landing = {querySelector:selector=>selector.includes('input')?input:empty,
    querySelectorAll:selector=>selector==='.recipe-overview-row'?[entry]:[],children:[]};
  landing.parentElement=landing;
  const document = {body:{dataset:{app:'recipe-box'}}, head:{querySelector:()=>null},
    getElementById:id=>id==='recipes-landing'?landing:null};
  const context = vm.createContext({document,window:{addEventListener(){}},MutationObserver:class{observe(){}}});
  vm.runInContext(fs.readFileSync('sitewide/js/baseline-recipe-overview.js','utf8'), context);
  for (const [query, hidden] of [["Chloe O's",false],['COCOA vanilla',false],['peas',true],['',false]]) {
    input.value = query;
    input.filter();
    assert.equal(entry.hidden, hidden);
    assert.equal(empty.hidden, !hidden);
  }
});

test('Cupboard opens on recipes and ingredient links retain protected detail routes', () => {
  assert.doesNotMatch(source, /baseline-recipe-box\/system|mum[’']s/i);
  assert.match(source, /The Recipe Cupboard/);
  assert.match(source, /href="\/baseline-recipe-box\/ingredient-library"/);
  assert.match(source, /recipes\/chloe-os#ingredients">Chloe O’s/);
  assert.match(source, /ingredient-library\/xanthan-gum/);
  assert.match(source, /'xanthan-gum' =>/);
  assert.match(source, /<ol class="recipe-method-steps"/);
  assert.match(source, /id="ingredients"/);
});
