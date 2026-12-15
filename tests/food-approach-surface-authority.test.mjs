import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const theme = read('sitewide/css/baseline-themes.css');
const foodCss = read('systems/baseline-food-approach/css/baseline-food-approach.css');
const dietCss = read('systems/baseline-food-approach/css/baseline-diet-log.css');
const recipeCss = read('sitewide/css/baseline-recipes.css');
const sitewideCss = read('sitewide/css/baseline-sitewide.css');
const shared = read('sitewide/js/baseline-shared.js');
const foodHtml = read('systems/baseline-food-approach/baseline-food-approach.html');
const recipeIndex = read('systems/baseline-food-approach/js/baseline-food-recipe-index.js');
const dietJs = read('systems/baseline-food-approach/js/baseline-diet-log.js');
const foodDataService = read('systems/baseline-food-approach/js/food-data-service.js');
const htaccess = read('.htaccess');
const recipeDir = path.join(root, 'systems/baseline-food-approach/recipes');
const ingredientDir = path.join(root, 'systems/baseline-food-approach/ingredients');

test('Food content containers share one warmer theme surface', () => {
  assert.match(theme, /--food-surface-card:\s*#f59b32/);
  assert.match(theme, /--food-surface-panel:\s*linear-gradient/);
  assert.match(theme, /--food-surface-subtle:\s*linear-gradient/);
  assert.match(sitewideCss, /body:not\(\[data-app="home"\]\) \.card,[\s\S]*background-color:var\(--bl-surface-card-solid\)!important/);
  assert.doesNotMatch(foodCss, /\.card\s*\{[^}]*background\s*:/);
  assert.doesNotMatch(foodCss, /\.card\s*\{[^}]*\bcolor\s*:/);
  assert.doesNotMatch(foodCss, /\.card::(?:before|after)\s*\{/);
  assert.match(dietCss, /\.diet-log-panel\s*\{[\s\S]*?background:var\(--food-surface-panel\)/);
  assert.doesNotMatch(recipeCss, /body\[data-app\] #recipes\s*>\s*\.grid\s*>\s*\.card\s*\{[^}]*background\s*:\s*transparent/i);
});

test('Recipes overview contains no historical visible recipe-card grid', () => {
  assert.match(recipeCss, /\.recipe-page\{\s*display:none;/);
  assert.doesNotMatch(recipeCss, /\.recipe-page\{\s*display:block;/);
  assert.doesNotMatch(recipeCss, /#recipes:not\(\.recipe-open-mode\)/);
  assert.doesNotMatch(recipeCss, /\.recipe\.card\s*\{/);
  assert.doesNotMatch(recipeCss, /recipe-top-bar/);
  assert.doesNotMatch(foodHtml, /class="card recipe-landing"/);
  assert.match(foodHtml, /class="recipe-landing" id="recipes-landing"/);
});

test('Food Recipes overview exposes every canonical registered recipe', () => {
  const entries = Array.from(recipeIndex.matchAll(/\{\s*"id":\s*"([^"]+)",\s*"slug":\s*"([^"]+)",\s*"title":\s*"([^"]+)",\s*"category":\s*"([^"]+)",\s*"href":\s*"([^"]+)"/g));
  const physicalSlugs = fs.readdirSync(recipeDir)
    .filter(name => name.endsWith('.html'))
    .map(name => name.slice(0, -5))
    .sort();
  const registeredSlugs = entries.map(([, , slug]) => slug).sort();
  assert.deepEqual(registeredSlugs, physicalSlugs, 'Food recipe registry must match canonical recipe files');

  for (const [, id, slug, title, category, href] of entries) {
    assert.ok(foodHtml.includes(`data-recipe-id="${id}"`), `Recipes overview is missing ${title} (${id})`);
    assert.ok(foodHtml.includes(`href="${href}"`), `Recipes overview has no canonical link for ${title} (${slug}, ${category})`);
  }
});


test('Food Recipes overview sorts every category alphabetically by canonical recipe title', () => {
  const entries = Array.from(recipeIndex.matchAll(/\{\s*"id":\s*"([^"]+)",\s*"slug":\s*"([^"]+)",\s*"title":\s*"([^"]+)",\s*"category":\s*"([^"]+)",\s*"href":\s*"([^"]+)"/g),
    ([, id, , title, category, href]) => ({ id, title, category, href }));
  const landing = foodHtml.match(/<div class="recipe-landing" id="recipes-landing">([\s\S]*?)<\/div>/);
  assert.ok(landing, 'Recipes overview must exist');
  const groups = Array.from(landing[1].matchAll(/<h4>([^<]+)<\/h4>\s*<ul>([\s\S]*?)<\/ul>/g));
  assert.deepEqual(groups.map(([, category]) => category).sort(), [...new Set(entries.map(entry => entry.category))].sort(),
    'Every registered category must have exactly one list');

  for (const [, category, list] of groups) {
    const actual = Array.from(list.matchAll(/<li>\s*<a class="recipe-open" data-recipe-id="([^"]+)" href="([^"]+)">([^<]+)<\/a>\s*<\/li>/g),
      ([, id, href, title]) => ({ id, title: title.replaceAll('&amp;', '&'), href }));
    const expected = entries.filter(entry => entry.category === category)
      .sort((a, b) => a.title.localeCompare(b.title, 'en'))
      .map(({ id, title, href }) => ({ id, title, href }));
    assert.deepEqual(actual, expected, category + ' recipes must use canonical titles and links in alphabetical order');
    assert.equal((list.match(/<li\b/g) || []).length, expected.length,
      category + ' must not contain unregistered or duplicate recipes');
  }
});

test('Food recipe sources are content fragments only', () => {
  const files = fs.readdirSync(recipeDir).filter((name) => name.endsWith('.html'));
  assert.ok(files.length > 0, 'Food recipes folder must contain canonical records');

  for (const name of files) {
    const html = read(path.join('systems/baseline-food-approach/recipes', name));
    assert.match(html, /^<!-- Canonical Food recipe content source\./);
    assert.match(html, /class="recipe card recipe-page recipe-universal-template"/);
    assert.doesNotMatch(html, /<!DOCTYPE|<html\b|<head\b|<body\b|<script\b|<link\b/i);
    assert.doesNotMatch(html, /standalone-recipe-card|food-recipe-shell|food-recipe-top/);
    assert.doesNotMatch(html, /ingredient-library#ing-|href="#ing-/);
    assert.match(html, /\/baseline-food-approach\/ingredient-library\//);
  }

  assert.equal(
    fs.existsSync(path.join(root, 'systems/baseline-food-approach/css/baseline-food-recipe-detail.css')),
    false,
    'dead standalone Food recipe stylesheet must stay deleted'
  );
});

test('Food and Skincare use the same shell-first recipe system', () => {
  assert.ok(
    htaccess.includes('RewriteRule ^baseline-food-approach/recipes/([^/]+)/?$ systems/baseline-food-approach/baseline-food-approach.html [L,QSA]')
  );
  assert.match(foodHtml, /class="recipes" data-recipe-source-host="1"/);
  assert.match(shared, /async function hydrateFolderBackedRecipeCollection\(\)/);
  assert.match(shared, /Promise\.all\([\s\S]*BASELINE_FOOD_RECIPE_INDEX/);
  assert.match(shared, /card\.classList\.add\('recipe-universal-template'\)/);
  assert.doesNotMatch(shared, /standalone-recipe-card|ensureStandaloneSystemTabs|baseline-standalone-primary-tabs/);
});

test('Food parent uses the universal recipe-route first-paint contract', () => {
  assert.match(foodHtml, /id="baseline-recipe-route-first-paint"/);
  assert.match(foodHtml, /data-initial-recipe-route','1'/);
  assert.match(foodHtml, /data-initial-recipe-pending','1'/);
  assert.match(foodHtml, /data-initial-recipe-slug/);
  assert.match(foodHtml, /data-initial-recipe-view/);
});

test('Food Diet Log persistence remains server-authoritative', () => {
  assert.doesNotMatch(dietJs, /localStorage|sessionStorage|STORAGE_KEY|Storage\.prototype/);
  assert.doesNotMatch(foodDataService, /localStorage|sessionStorage|Storage\.prototype|XMLHttpRequest/);
  assert.match(foodDataService, /food_data\.php/);
  assert.match(foodDataService, /expectedRevision/);
  assert.match(foodHtml, /food-data-service\.js/);
  assert.doesNotMatch(foodHtml, /food-saved-data-bridge\.js/);
});

test('canonical Food ingredient files own detailed records', () => {
  const files = fs.readdirSync(ingredientDir).filter((entry) => entry.endsWith('.html'));
  assert.equal(files.length, 48);
  assert.match(foodHtml, /class="lib ingredient-index"/);
  assert.doesNotMatch(foodHtml, /<div class="card" id="ing-apple">/);

  for (const name of files) {
    const html = read(path.join('systems/baseline-food-approach/ingredients', name));
    assert.match(html, /class="card food-ingredient-record"/);
    assert.match(html, /rel="canonical"/);
    assert.doesNotMatch(html, /Food Approach ingredient record\./);
  }
});

test('legacy recipe and side-navigation authorities stay deleted', () => {
  assert.doesNotMatch(foodHtml, /id="side-nav"|class="side-recipe-nav"/);
  assert.doesNotMatch(recipeCss, /side-recipe-nav|#side-nav/);
  assert.doesNotMatch(foodHtml, /phase4b|Phase 4B/i);
  assert.doesNotMatch(recipeCss, /Food exact-route selectors/);
});


test('universal recipe enhancer still owns Food and Skincare controls', () => {
  assert.match(shared, /const recipeSelectorBase = recipeScope[\s\S]*'#recipes \.recipe\.card\.recipe-page'/);
  assert.match(shared, /function setupRecipeTools\(opts\)/);
  assert.match(shared, /adjustmentsBtn\.textContent = 'Adjustments'/);
  assert.match(shared, /recipeEl\.classList\.toggle\('recipe-options-open', open\)/);

  for (const name of fs.readdirSync(recipeDir).filter((entry) => entry.endsWith('.html'))) {
    const html = read(path.join('systems/baseline-food-approach/recipes', name));
    assert.match(html, /class="recipe card recipe-page recipe-universal-template"/);
  }
});


test('Food section first-paint stays local while recipe first-paint is sitewide', () => {
  assert.doesNotMatch(foodHtml, /id="baseline-recipe-route-first-paint-style"/);
  assert.match(foodCss, /Initial route authority: URL state is present before body paint/);
  assert.match(foodCss, /html\[data-initial-section\] body\[data-app="food"\] main\.wrap>\.section\{display:none!important\}/);
  assert.match(foodCss, /#diet-log\.section\{display:block!important\}/);
  assert.doesNotMatch(foodCss, /data-initial-recipe-route|recipe-open-mode|recipe-detail-open/);
  assert.match(recipeCss, /First-paint route guard/);
  assert.match(recipeCss, /html\[data-initial-recipe-route="1"\] #recipes \.recipe-page/);
  assert.match(foodHtml, /id="baseline-food-tab-first-state"/);
});


test('Food card colour has one authority and cannot split into competing yellow surfaces', () => {
  assert.match(theme, /--food-surface-card:\s*#f59b32/);
  assert.match(sitewideCss, /--bl-surface-card-solid:\s*var\(--food-surface-card\)/);
  assert.match(sitewideCss, /--bl-surface-recipe-card-solid:\s*var\(--food-surface-card\)/);
  assert.match(sitewideCss, /--bl-surface-panel-solid:\s*var\(--food-surface-panel\)/);
  assert.doesNotMatch(sitewideCss, /#f5b84a|#ffc04d/i);
});


test('Tomato & Herb Almond Pizza Base testing formulation keeps recipe totals and ingredient links coherent', () => {
  const recipe = read('systems/baseline-food-approach/recipes/tomato-and-herb-almond-pizza-base.html');
  const title = 'Tomato & Herb Almond Pizza Base (Testing)';
  const htmlTitle = title.replace('&', '&amp;');
  assert.ok(recipe.includes('<h3>'+htmlTitle+'</h3>'));
  assert.ok(recipeIndex.includes('"title": "'+title+'"'));
  assert.ok(foodHtml.includes('>'+htmlTitle+'</a>'));
  const slug = 'tomato-and-herb-almond-pizza-base';
  const oldSlug = 'raw-40-c-almond-flax-pizza-base';
  const href = '/baseline-food-approach/recipes/' + slug;
  assert.ok(recipe.includes('data-recipe-slug="'+slug+'" id="r1"'));
  assert.ok(foodHtml.includes('data-recipe-id="r1" href="'+href+'"'));
  assert.ok(recipeIndex.includes('"slug": "'+slug+'"'));
  assert.ok(recipeIndex.includes('"href": "'+href+'"'));
  assert.doesNotMatch(recipeIndex, /raw-40-c-almond-flax-pizza-base/);
  assert.doesNotMatch(foodHtml, /raw-40-c-almond-flax-pizza-base/);
  assert.equal(fs.existsSync(path.join(recipeDir, oldSlug+'.html')), false);
  const redirect = htaccess.split('\n').find(line => line.includes(oldSlug) && line.includes('[R=301,L,NE]'));
  assert.ok(redirect && redirect.includes(href), 'old public URL must redirect to new canonical route');
  assert.ok(htaccess.indexOf(redirect) < htaccess.indexOf('RewriteRule ^baseline-food-approach/recipes/([^/]+)/?$'));
  const expected = {"ing-almonds":64.5,"ing-almond-butter":40,"ing-tomatoes":50,"ing-flaxseed":10,"ing-guar-gum":1.5,"ing-lemon":20,"ing-nutritional-yeast":10,"ing-parsley":1,"ing-basil":1,"ing-sea-salt":2};
  const amounts = Object.fromEntries(Array.from(recipe.matchAll(/data-base-min="([\d.]+)" data-base-max="([\d.]+)" data-base-unit="g" data-ingredient="([^"]+)"/g), ([, min, max, id]) => {
    assert.equal(min, max);
    return [id, Number(min)];
  }));
  assert.deepEqual(amounts, expected);
  assert.equal(Object.values(amounts).reduce((sum, amount) => sum + amount, 0), 200);
  assert.match(recipe, /45°C for 10 hours/);
  assert.match(recipe, /turning after <strong>5 hours/);
  assert.match(recipe, /not validated for microbiological safety/);
  assert.match(foodHtml, /id="ing-guar-gum"/);
  const profiles = read('sitewide/js/baseline-ingredient-profiles.js');
  assert.match(profiles, /const FOOD = \{[\s\S]*?"ing-guar-gum": withDerived/);
  assert.match(read('systems/baseline-food-approach/ingredients/guar-gum.html'), /id="ing-guar-gum"/);
});

test('Mung Bean & Peanut Vegetable Hotpot preserves its original formulation and scales all measured ingredients', () => {
  const recipe = read('systems/baseline-food-approach/recipes/mung-bean-and-peanut-vegetable-hotpot.html');
  const amounts = Array.from(recipe.matchAll(/data-base-min="([\d.]+)" data-base-max="([\d.]+)" data-base-unit="([^"]+)" data-ingredient="([^"]+)"/g),
    ([, min, max, unit, id]) => [id, Number(min), Number(max), unit]);
  assert.deepEqual(amounts, [
    ['ing-potato', 1, 1, 'kg'],
    ['ing-carrot', 500, 500, 'g'],
    ['ing-mung-beans', 300, 300, 'g'],
    ['ing-peas', 200, 200, 'g'],
    ['ing-sweetcorn', 200, 200, 'g'],
    ['ing-spinach', 200, 200, 'g'],
    ['ing-tomatoes', 8, 10, 'count'],
    ['ing-red-pepper', 1, 1, 'count'],
    ['ing-yellow-pepper', 1, 1, 'count'],
    ['ing-green-pepper', 1, 1, 'count'],
    ['ing-peanut-butter', 100, 100, 'g'],
    ['ing-dried-herbs', 4, 4, 'tsp'],
    ['ing-sea-salt', 2, 2, 'tsp'],
    ['ing-water', 1.8, 1.8, 'l'],
    ['ing-tapioca-starch', 40, 40, 'g'],
    ['ing-water', 53, 53, 'g'],
    ['ing-lemon', 8, 8, 'tsp'],
  ]);
  // The original serving instruction is one teaspoon per portion, not one
  // teaspoon for the full batch. Scaling the total preserves that ratio.
  assert.match(recipe, /base batch makes 8 portions/);
  assert.match(recipe, /one teaspoon per original-size portion/);
  assert.match(recipe, /<strong>LOW for 8 hours<\/strong>/);
  assert.match(recipe, /<strong>5–10 minutes<\/strong>/);
  const method = recipe.match(/<ol data-recipe-view-group="standard">([\s\S]*?)<\/ol>/);
  assert.ok(method);
  assert.equal((method[1].match(/<li><strong>/g) || []).length, 9);
  assert.match(method[1], /<strong>Prepare Vegetables:<\/strong> Chop the potatoes, carrots, tomatoes and bell peppers/);
  assert.match(method[1], /Use frozen vegetables straight from frozen where the slow cooker and product cooking instructions permit/);
  assert.doesNotMatch(recipe, /<\/a> \((?:chopped|thawed|medium, chopped)\)<\/li>/);
  assert.match(recipe, /data-method-step="2"[^>]*><span class="amt" data-base-min="1"/);
  assert.doesNotMatch(method[1], /\d+\s*tsp\s+lemon juice/i, 'Avoid scaling a per-portion quantity a second time in the method');
  assert.match(recipe, /data-method-step="5"[^>]*><span class="amt" data-base-min="53"/);
  assert.match(recipe, /data-method-step="8"[^>]*><span class="amt" data-base-min="8"/);
});
