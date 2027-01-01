import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const slug = 'creamy-maris-piper-peanut-potato-bake';
const recipe = fs.readFileSync('systems/baseline-food-approach/recipes/' + slug + '.html', 'utf8');
const food = fs.readFileSync('systems/baseline-food-approach/baseline-food-approach.html', 'utf8');
const index = fs.readFileSync('systems/baseline-food-approach/js/baseline-food-recipe-index.js', 'utf8');
const registry = JSON.parse('[' + index.match(/Object\.freeze\(\[([\s\S]*?)\]\);/)[1] + ']');

test('Potato bake is a canonical Food recipe using the shared four-view shell', () => {
  assert.match(recipe, /class="recipe card recipe-page recipe-universal-template"/);
  assert.match(recipe, /data-recipe-slug="creamy-maris-piper-peanut-potato-bake"/);
  assert.match(recipe, /data-category="Recipes"/);
  assert.match(recipe, /id="r13"/);
  assert.equal((recipe.match(/data-static-recipe-controls="1"/g) || []).length, 1);
  assert.equal((recipe.match(/class="recipe-detail-block"/g) || []).length, 6);
  assert.equal((recipe.match(/class="recipe-subtab"/g) || []).length, 4);
  assert.equal((recipe.match(/data-recipe-view-group="guidance">/g) || []).length, 4);
  assert.match(recipe, /Back To Recipes/);
});

test('published ingredients and covered oven instructions preserve the reviewed formulation', () => {
  assert.match(recipe, /800 g Maris Piper .*Potato<\/a>/);
  assert.match(recipe, /50 g .*Peanut Butter<\/a>/);
  assert.match(recipe, /230 ml .*data-ingredient="ing-water"/);
  assert.match(recipe, /20 ml .*data-ingredient="ing-water"/);
  assert.equal([...recipe.matchAll(/(\d+) ml <a[^>]*data-ingredient="ing-water"/g)].reduce((sum, match) => sum + Number(match[1]), 0), 250);
  assert.match(recipe, /10 g .*Tapioca Starch/);
  assert.match(recipe, /1½ tsp .*Herbes de Provence/);
  assert.match(recipe, /160°C fan/);
  assert.match(recipe, /180°C conventional/);
  assert.match(recipe, /75–90 minutes/);
  assert.match(recipe, /Cooking times are estimates/);
  assert.match(recipe, /an oven-safe baking dish/);
  assert.doesNotMatch(recipe, /Ninja|Foodi|PossibleCooker/i);
  assert.doesNotMatch(recipe, /data-ingredient="ing-(?:onion|garlic|soy|cornflour)"/i);
  assert.match(recipe, /no added oil, onion, garlic, milk or soya milk/);
});

test('recipe overview, registry and linked ingredient records remain consistent', () => {
  const entry = registry.find(recipe => recipe.id === 'r13');
  assert.ok(entry);
  assert.equal(entry.slug, slug);
  assert.equal(entry.category, 'Recipes');
  const landing = food.match(/<div class="recipe-landing recipe-overview-columns" id="recipes-landing">([\s\S]*?)<\/div>/)?.[1];
  assert.ok(landing);
  const firstList = landing.match(/<ul[^>]*>([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(firstList);
  assert.match(firstList, /data-recipe-id="r13" href="\/baseline-food-approach\/recipes\/creamy-maris-piper-peanut-potato-bake">Creamy Maris Piper &amp; Peanut Potato Bake<\/a>/);
  assert.match(firstList, /data-recipe-id="r13"[^\n]*aria-label="Oven"/);
  assert.ok(food.includes(entry.href));
  const choices = recipe.match(/data-butter-options="([^"]+)"/)[1].split(' ');
  assert.deepEqual(choices, ['peanut','almond','cashew','macadamia']);
  assert.match(recipe,/data-cornflour-grams="5"/);
  assert.ok(entry.ingredients.includes('ing-cornflour'));
  for (const ingredientId of entry.ingredients) {
    if (ingredientId === 'ing-cornflour' || choices.slice(1).some(key=>'ing-'+key+'-butter'===ingredientId)) {
      const file = 'systems/baseline-food-approach/ingredients/'+ingredientId.slice(4)+'.html';
      assert.ok(fs.readFileSync(file,'utf8').includes('id="'+ingredientId+'"'),ingredientId+' alternative record');
      continue;
    }
    assert.ok(recipe.includes('data-ingredient="' + ingredientId + '"'), ingredientId + ' recipe reference');
    const href = recipe.match(new RegExp('data-ingredient="' + ingredientId + '" href="([^"]+)"'))?.[1];
    assert.ok(href, ingredientId + ' canonical href');
    const ingredientSlug = href.split('/').pop();
    const ingredientRecord = fs.readFileSync('systems/baseline-food-approach/ingredients/' + ingredientSlug + '.html', 'utf8');
    assert.ok(ingredientRecord.includes('id="' + ingredientId + '"'), ingredientId + ' canonical record');
  }
});
