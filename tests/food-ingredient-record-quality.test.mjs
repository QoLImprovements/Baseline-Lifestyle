import catalogue from './support/catalogue-routes.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const dir=path.join(root,'systems/baseline-food-approach/ingredients');
const files=fs.readdirSync(dir).filter(name=>name.endsWith('.html'));
const css=fs.readFileSync(path.join(root,'systems/baseline-food-approach/css/baseline-food-ingredient-detail.css'),'utf8');
const parent=fs.readFileSync(path.join(root,'systems/baseline-food-approach/baseline-food-approach.html'),'utf8');
const retiredHydrator=path.join(root,'systems/baseline-food-approach/js/baseline-food-ingredient-library.js');

test('all Food ingredient records use the comprehensive v2 structure',()=>{
  assert.deepEqual([...files].sort(), catalogue.ingredients.map(slug => slug + '.html').sort());
  assert.match(parent,/GENERATED FOOD INGREDIENTS START/);
  assert.doesNotMatch(parent, /<div class="card" id="ing-apple">/);
  for(const name of files){
    const html=fs.readFileSync(path.join(dir,name),'utf8');
    assert.match(html, /class="card food-ingredient-record"/, name);
    assert.match(html, /rel="canonical"/, name);
    assert.doesNotMatch(html, /Food Approach ingredient record\./, name);
    assert.match(html,/data-ingredient-record-version="2"/,name);
    assert.match(html,/class="ingredient-summary"/,name);
    assert.equal((html.match(/class="ingredient-detail-section"/g)||[]).length,4,name);
    assert.match(html,/Nutrition &amp; composition/,name);
    assert.match(html,/Culinary characteristics/,name);
    assert.match(html,/Uses &amp; preparation/,name);
    assert.match(html,/Selection, storage &amp; considerations/,name);
    assert.doesNotMatch(html,/Odour note|<strong>Benefits:<\/strong>|Good for:/i,name);
    const words=html.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').trim().split(/\s+/).filter(Boolean);
    assert.ok(words.length>=115,name+' should be broad enough to function as an ingredient record');
  }
});

test('ingredient record layout is two-column on wide screens and one-column on narrow screens',()=>{
  assert.match(css,/\.ingredient-detail-grid\{[\s\S]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/@media \(max-width:760px\)[\s\S]*\.ingredient-detail-grid\{grid-template-columns:1fr;\}/);
  assert.match(parent,/baseline-food-ingredient-detail\.css\?v=[^"\x27\s&]+/);
});

test('Ingredient Library initially contains every comprehensive record, without browser hydration',()=>{
  assert.equal(fs.existsSync(retiredHydrator),false);
  assert.doesNotMatch(parent,/baseline-food-ingredient-library\.js|ingredient-index-card/);
  for(const name of files){
    const source=fs.readFileSync(path.join(dir,name),'utf8');
    const id=source.match(/<article[^>]*id="(ing-[^"]+)"/)[1];
    const title=source.match(/<h1>([^<]+)<\/h1>/)[1];
    const card=parent.match(new RegExp('<article[^>]*id="'+id+'"[^>]*>[\\s\\S]*?<\\/article>'))?.[0];
    assert.ok(card,id);
    assert.ok(card.includes('<h3>'+title+'</h3>'),id+' title');
    assert.equal((card.match(/class="ingredient-detail-section"/g)||[]).length,4,id+' stable four sections');
  }
});
