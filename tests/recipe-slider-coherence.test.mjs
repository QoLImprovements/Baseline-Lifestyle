import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const shared = fs.readFileSync('sitewide/js/baseline-shared.js','utf8');
const css = fs.readFileSync('sitewide/css/baseline-recipes.css','utf8');
const sitewide = fs.readFileSync('sitewide/css/baseline-sitewide.css','utf8');
const skin = fs.readFileSync('systems/baseline-natural-skincare/js/skincare-recipe-runtime-20261004.js','utf8');
const api = fs.readFileSync('systems/baseline-food-approach/api/recipe_slider_settings.php','utf8');
test('recipe slider controls share one action row and themed thumb',()=>{
  assert.match(shared,/window\.BASELINE_recipeSliderActions = recipeSliderActions/);
  assert.match(skin,/window\.BASELINE_recipeSliderActions\(explainer\)/);
  assert.match(shared,/bindFoodRecipeSlider\(recipeEl, thickSlider, syncThickness\)/);
  assert.match(css,/background:var\(--bl-slider-thumb-solid,var\(--accent\)\)/);
  assert.match(sitewide,/--bl-slider-thumb-solid:var\(--food-gold\)/);
  assert.match(api,/bl_resource_file_mutate/);
  assert.match(api,/bl_resource_required_revision_from_input/);
  assert.match(api,/unset\(\$sliders\[\$recipe\]\)/);
});
