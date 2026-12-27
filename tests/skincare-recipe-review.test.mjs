import catalogue from './support/catalogue-routes.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { recipeSection as recipe } from './support/skincare-recipes.mjs';
const shared=fs.readFileSync('sitewide/js/baseline-shared.js','utf8');
const profiles=fs.readFileSync('sitewide/js/baseline-ingredient-profiles.js','utf8');
const css=fs.readFileSync('sitewide/css/baseline-recipes.css','utf8');
test('Nurturing Glow Butter has a single base formula and two selectable scent variances',()=>{
  const r=recipe('nurturing-glow-butter');
  assert.match(r,/data-variant="unscented" aria-selected="false"/);
  assert.match(r,/data-variant="lavender" aria-selected="true"/);
  assert.equal((r.match(/420 g<\/span><span class="recipe-ingredient-name"> <a[^>]+data-ingredient="ing-shea"/g)||[]).length,1);
  assert.equal((r.match(/data-recipe-variant-only="lavender"/g)||[]).length,3);
  assert.match(r,/data-recipe-variant-only="lavender"[^>]*><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity">60 drops<\/span>/);
  assert.match(r,/data-recipe-variant-only="lavender"><strong class="recipe-method-action">Incorporate Lavender/);
  assert.match(css,/\[data-recipe-variant-only\]\[hidden\]\{display:none!important\}/);
  assert.match(shared,/\[data-recipe-variant-only\]\[hidden\], \.recipe-landing/);
});
test('method instructions omit labelling and preserve precise approved wording',()=>{
  for (const slug of catalogue.skincare) {
    const methods = [...recipe(slug).matchAll(/<ol\b[^>]*data-recipe-view-group="standard"[^>]*>([\s\S]*?)<\/ol>/g)];
    assert.equal(methods.length, 1, slug);
    const method = methods[0][1];
    assert.doesNotMatch(method,/\blabel(?:led|ling)?\b/i);
  }
  assert.match(recipe('skin-soft-massage-oil'),/apricot kernel oil \(if using\)/);
  const shave = recipe('calming-shave-gel');
  assert.doesNotMatch(shave, /As Required/i);
  assert.match(shave, /type="range" value="1\.5"/);
  assert.match(shave, /4\.5 g<\/span><span class="recipe-ingredient-name"><a[^>]+data-ingredient="ing-guar-gum"/);
  for (const heading of ['Dry Mixture', 'Shaving Day']) assert.ok(shave.includes('<strong>' + heading + '</strong>'));
  assert.doesNotMatch(shave, /divide into|seal separately/i);
  assert.match(shave, /On shaving day,.*[Ww]eigh out/);
  assert.match(shave, /id="r8Portion">1\.15 g/);
  assert.doesNotMatch(profiles,/enhanceTestingShaveGel|r8-thickness-guar-amt/);
  assert.match(recipe('tooth-polishing-powder'),/Tooth Polishing Powder \(Testing\)/);
  assert.match(recipe('microcurrent-glide-gel'),/35\.36 g/);
  assert.match(recipe('microcurrent-glide-gel'),/0\.04 g/);
});
test('reviewed skincare formulations use shared method assignments and concise quantities',()=>{
  const massage=recipe('anhydrous-massage-oil-blend');
  const oils = [...massage.matchAll(/<li\b[^>]*>(?:(?!<\/li>)[\s\S])*?<\/li>/g)]
    .map(match => match[0]).filter(row => row.includes('data-from-recipe="r6"'));
  assert.deepEqual(oils.map(row => row.match(/data-ingredient="([^"]+)"/)?.[1]).sort(),
    ['ing-castor', 'ing-jojoba', 'ing-olive']);
  for (const row of oils) assert.match(row, /^<li\b[^>]*data-method-step="2"/);
  assert.doesNotMatch(recipe('nurturing-glow-butter'),/≈0\.5%|~0\.5%/);
  assert.match(recipe('calming-shave-gel'),/30 g<\/span><span class="recipe-ingredient-name"> <a[^>]*data-ingredient="ing-slipperyelm"/);
  assert.doesNotMatch(recipe('tooth-polishing-powder'),/recipe-comedogenic-rating/);
  assert.match(recipe('restorative-hydration-layer'),/data-recipe-zero-hidden="1"/);
  assert.match(recipe('skin-soft-massage-oil'),/data-recipe-zero-hidden="1"/);
});
