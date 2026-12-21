import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { generatedRecipeContent } from '../tools/sync-recipe-content.mjs';
import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';

const read = path => fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const foodPath='systems/baseline-food-approach/baseline-food-approach.html';
const skinPath='systems/baseline-natural-skincare/baseline-natural-skincare.html';

test('Food and Skincare publish every listed recipe with its static layout and route selector',()=>{
  for(const [path,expected] of generatedRecipeContent()) assert.equal(read(path),expected,path+' (run npm run recipes:sync)');
  const food=read(foodPath),skin=read(skinPath),css=read('sitewide/css/baseline-recipes.css');
  const sitemap = read('sitemap.xml');
  for (const [system, html] of [['baseline-food-approach', food], ['baseline-natural-skincare', skin]]) {
    const expected = Array.from(sitemap.matchAll(/<loc>https:\/\/baselinelifestyle\.org\/([^/]+)\/recipes\/([^<]+)<\/loc>/g))
      .filter(match => match[1] === system).map(match => match[2]);
    assert.ok(expected.length);
    const blocks = html.split('<div class="recipe card recipe-page recipe-universal-template"').slice(1);
    const slugs = [];
    for (const card of blocks) {
      const opening = card.split('>')[0];
      const slug = opening.match(/data-recipe-slug="([^"]+)"/)?.[1];
      assert.ok(slug, system + ' recipe slug missing');
      assert.match(opening, /\bid="r\d+"/, slug);
      slugs.push(slug);
      assert.ok(card.includes('class="recipe-ingredient-row"'), card.slice(0, 110));
      assert.ok(card.includes('class="recipe-method-steps"'), card.slice(0, 110));
    }
    assert.deepEqual(slugs.sort(), expected.sort(), system);
    for(const slug of slugs) assert.ok(css.includes('html[data-initial-recipe-slug="'+slug+'"] #recipes .recipe-page[data-recipe-slug="'+slug+'"]'),slug);
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(match=>match[1]);
    assert.equal(ids.length,new Set(ids).size,'duplicate published element ID');
    assert.ok(html.includes(versionedAssetUrl('/sitewide/css/baseline-recipes.css')));
    assert.ok(html.includes(versionedAssetUrl('/sitewide/css/baseline-gradient-alignment.css')));
    assert.doesNotMatch(html.split('</head>')[0],/favourites\.php\?bootstrap/,'private account read cannot block document parsing');
  }
});

test('Food Ingredient Library starts with all complete cards and filters, rather than a temporary index',()=>{
  const food=read(foodPath);
  assert.equal((food.match(/class="card food-ingredient-record"/g)||[]).length,50);
  assert.equal((food.match(/class="ingredient-detail-section"/g)||[]).length,200);
  assert.doesNotMatch(food,/ingredient-index-card|baseline-food-ingredient-library\.js/);
  assert.equal((food.match(/data-food-recipe-ids="/g)||[]).length,50);
  assert.match(food,/data-initial-food-ingredient-filter/);
  const shared=read('sitewide/js/baseline-shared.js');
  assert.doesNotMatch(shared,/hydrateFolderBackedRecipe|ensureGradientAlignmentStylesheet/);
  assert.match(shared,/recipeToolsReady === '1'/);
  assert.match(shared,/if\(!recipeSelectResizeBound\)/);
});


test('Food and Personal Care section visibility never starts with a fade animation',()=>{
  for(const path of ['systems/baseline-food-approach/css/baseline-food-approach.css','systems/baseline-natural-skincare/css/baseline-natural-skincare.css']){
    const css=read(path);
    assert.doesNotMatch(css,/\.section(?:\.active)?\s*\{[^}]*\banimation\s*:/);
    assert.doesNotMatch(css,/@keyframes\s+fade\b/);
    assert.ok(read(path.replace(/css\/([^/]+)\.css$/,'$1.html')).includes(versionedAssetUrl('/'+path)));
  }
});

test('both ingredient filters ship exactly one option per published recipe before scripts run',()=>{
  for(const path of [foodPath,skinPath]){
    const html=read(path);
    const options=html.match(/<select[^>]*id="ingredientFilter"[^>]*>([\s\S]*?)<\/select>/)[1];
    const ids=[...options.matchAll(/<option value="([^"]+)">/g)].map(m=>m[1]);
    const cards=[...html.matchAll(/class="recipe card recipe-page recipe-universal-template"[^>]*\bid="(r\d+)"/g)].map(m=>m[1]);
    assert.equal(ids.shift(),'all');
    assert.deepEqual(ids.sort(),cards.sort());
    if(path===skinPath) assert.match(options,/<option value="r12">Comfort Barrier Balm<\/option>/);
  }
});
