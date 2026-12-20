import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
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
  assert.match(foodHtml, /class="recipe-landing recipe-overview-columns" id="recipes-landing"/);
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
  const landing = foodHtml.match(/<div class="recipe-landing recipe-overview-columns" id="recipes-landing">([\s\S]*?)<\/div>/);
  assert.ok(landing, 'Recipes overview must exist');
  const unheaded = landing[1].match(/^\s*<ul[^>]*>([\s\S]*?)<\/ul>/);
  assert.ok(unheaded, 'Selectable-method recipes must be listed without a heading before appliance categories');
  const groups = [[null, 'Recipes', unheaded[1]], ...Array.from(landing[1].matchAll(/<h4>([^<]+)<\/h4>\s*<ul[^>]*>([\s\S]*?)<\/ul>/g))];
  assert.doesNotMatch(landing[1], /<h4>(?:Recipes|Dehydrator|Slow Cooker)<\/h4>/);
  for (const entry of entries) {
    const source = read('systems/baseline-food-approach/recipes/' + entry.href.split('/').at(-1) + '.html');
    const choiceCount = (source.match(/<button[^>]+data-recipe-method-choice="/g) || []).length;
    if (choiceCount >= 2) assert.equal(entry.category, 'Recipes', entry.title + ' must leave its appliance category when method options exist');
    assert.ok(source.includes('data-category="' + entry.category + '"'), entry.title + ' category must agree with registry');
  }
  assert.deepEqual(groups.map(([, category]) => category).sort(), [...new Set(entries.map(entry => entry.category))].sort(),
    'Every registered category must have exactly one list');

  for (const [, category, list] of groups) {
    const actual = Array.from(list.matchAll(/<li[^>]*>\s*<a class="recipe-open" data-recipe-id="([^"]+)" href="([^"]+)">([^<]+)<\/a>[\s\S]*?<\/li>/g),
      ([, id, href, title]) => ({ id, title: title.replaceAll('&amp;', '&'), href }));
    const expected = entries.filter(entry => entry.category === category)
      .sort((a, b) => a.title.localeCompare(b.title, 'en'))
      .map(({ id, title, href }) => ({ id, title, href }));
    assert.deepEqual(actual, expected, category + ' recipes must use canonical titles and links in alphabetical order');
    assert.equal((list.match(/<li\b/g) || []).length, expected.length,
      category + ' must not contain unregistered or duplicate recipes');
  }
});


test('Dog’s recipes are a distinct final category, using the existing recipe template', () => {
  const context={window:{}};
  vm.runInNewContext(recipeIndex,context);
  const recipe=context.window.BASELINE_FOOD_RECIPE_INDEX.find(entry=>entry.id==='r14');
  assert.equal(recipe.category,"Dog's");
  assert.equal(recipe.title,'Sweet Potato, Oat & Linseed Dog Treats');
  const landing=foodHtml.match(/<div class="recipe-landing recipe-overview-columns" id="recipes-landing">([\s\S]*?)<\/div>/)[1];
  assert.match(landing, /<\/ul>\s*<h4>Dog's<\/h4>\s*<ul[^>]*>[\s\S]*?data-recipe-id="r14"[\s\S]*?<\/ul>\s*$/);
  assert.equal((landing.match(/data-recipe-id="r14"/g)||[]).length,1);
  const source=read('systems/baseline-food-approach/recipes/'+recipe.slug+'.html');
  assert.match(source,/data-category="Dog's"/);
  assert.match(source,/25 g <a[^>]+data-ingredient="ing-jumbo-oats"/);
  assert.match(source,/5 g <a[^>]+data-ingredient="ing-flaxseed"/);
  assert.match(source,/100 g <a[^>]+data-ingredient="ing-sweet-potato"/);
  assert.match(source,/15 ml <a[^>]+data-ingredient="ing-water"/);
  assert.match(source,/140°C fan \(160°C conventional\)/);
  assert.match(source,/15–20 minutes/);
  assert.match(source,/not a complete dog food/);
});


test('Banana buckwheat biscuits use canonical dog recipe and ingredient records',()=>{
  const context={window:{}}; vm.runInNewContext(recipeIndex,context);
  const recipe=context.window.BASELINE_FOOD_RECIPE_INDEX.find(entry=>entry.id==='r15');
  assert.equal(recipe.category,"Dog's");
  assert.equal(recipe.title,'Banana, Buckwheat & Peanut Butter Biscuits');
  const landing=foodHtml.match(/<div class="recipe-landing recipe-overview-columns" id="recipes-landing">([\s\S]*?)<\/div>/)[1];
  assert.match(landing, /<h4>Dog's<\/h4>\s*<ul[^>]*>\s*<li[^>]*><a[^>]*data-recipe-id="r15"/);
  const source=read('systems/baseline-food-approach/recipes/'+recipe.slug+'.html');
  assert.match(source,/100 g <a[^>]+data-ingredient="ing-banana"/);
  assert.match(source,/80 g <a[^>]+data-ingredient="ing-buckwheat-flour"/);
  assert.match(source,/15 g <a[^>]+data-ingredient="ing-peanut-butter"/);
  assert.match(source,/160°C fan \(180°C conventional\)/);
  assert.match(source,/15–20 minutes/);
  assert.match(source,/no xylitol/);
  const profileContext={window:{},document:{getElementById:()=>null,addEventListener:()=>{}}};
  vm.runInNewContext(read('sitewide/js/baseline-ingredient-profiles.js'),profileContext);
  const profiles=profileContext.window.BASELINE_INGREDIENT_PROFILES.food;
  for(const name of ['banana','buckwheat-flour']){
    assert.match(foodHtml,new RegExp('id="ing-'+name+'"'));
    assert.match(read('systems/baseline-food-approach/ingredients/'+name+'.html'),new RegExp('id="ing-'+name+'"'));
    assert.ok(profiles['ing-'+name].g_per_cup>0);
  }
});


test('Both dog recipes use measured guar gum in the dry ingredients and link it to the library', () => {
  const context={window:{}}; vm.runInNewContext(recipeIndex,context);
  for(const [id,amount,step] of [['r14','0.3',1],['r15','0.6',3]]){
    const recipe=context.window.BASELINE_FOOD_RECIPE_INDEX.find(entry=>entry.id===id);
    assert.ok(recipe.ingredients.includes('ing-guar-gum'),id+' registry');
    const source=read('systems/baseline-food-approach/recipes/'+recipe.slug+'.html');
    const row=source.match(/<li data-method-step="(\d+)"[^>]*>(\d+\.\d+) g <a class="ing-link"[^>]*data-ingredient="ing-guar-gum"[^>]*href="\/baseline-food-approach\/ingredient-library\/guar-gum">Guar Gum<\/a><\/li>/);
    assert.ok(row,id+' measured guar gum link');
    assert.equal(row[1],String(step)); assert.equal(row[2],amount);
    const method=source.match(/<ol data-recipe-view-group="standard">([\s\S]*?)<\/ol>/)[1];
    const steps=[...method.matchAll(/<li>([\s\S]*?)<\/li>/g)];
    assert.match(steps[step-1][1],/guar gum thoroughly/i);
    assert.match(steps[step-1][1],/flour/);
    assert.match(source,/not yet (?:been )?kitchen-tested/);
  }
  assert.match(read('systems/baseline-food-approach/ingredients/guar-gum.html'),/id="ing-guar-gum"/);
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
  assert.match(foodHtml,/GENERATED FOOD RECIPES START/);
  assert.equal((foodHtml.match(/class="recipe card recipe-page recipe-universal-template"/g)||[]).length,fs.readdirSync(recipeDir).filter(name=>name.endsWith('.html')).length);
  assert.doesNotMatch(shared,/hydrateFolderBackedRecipe/);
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
  assert.equal(files.length, 50);
  assert.match(foodHtml,/GENERATED FOOD INGREDIENTS START/);
  assert.equal((foodHtml.match(/class="card food-ingredient-record"/g)||[]).length,files.length);
  assert.doesNotMatch(foodHtml,/ingredient-index-card/);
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
    ['ing-mung-beans', 300, 300, 'g'],
    ['ing-water', 1800, 1800, 'ml'],
    ['ing-potato', 1, 1, 'kg'],
    ['ing-carrot', 500, 500, 'g'],
    ['ing-peas', 200, 200, 'g'],
    ['ing-sweetcorn', 200, 200, 'g'],
    ['ing-spinach', 200, 200, 'g'],
    ['ing-tomatoes', 8, 10, 'count'],
    ['ing-red-pepper', 1, 1, 'count'],
    ['ing-yellow-pepper', 1, 1, 'count'],
    ['ing-green-pepper', 1, 1, 'count'],
    ['ing-peanut-butter', 100, 100, 'g'],
    ['ing-dried-herbs', 4, 4, 'tsp'],
    ['ing-sea-salt', 12, 12, 'g'],
    ['ing-tapioca-starch', 40, 40, 'g'],
    ['ing-water', 53, 53, 'ml'],
    ['ing-lemon', 8, 8, 'tsp'],
  ]);
  assert.deepEqual(Array.from(recipe.matchAll(/<li class="ing-subhead"><strong>([^<]+)<\/strong><\/li>/g),m=>m[1]),[
    'Mung Beans','Vegetables','Seasoning','Thickening Slurry','Finishing Ingredients'
  ]);
  // The original serving instruction is one teaspoon per portion, not one
  // teaspoon for the full batch. Scaling the total preserves that ratio.
  assert.match(recipe, /base batch makes 8 portions/);
  assert.match(recipe, /one teaspoon per original-size portion/);
  assert.match(recipe, /<strong>LOW for 8 hours<\/strong>/);
  assert.match(recipe, /<strong>5–10 minutes<\/strong>/);
  const method = recipe.match(/<ol id="r12-method-slow-cooker" data-recipe-method-panel="slow-cooker"[^>]*>([\s\S]*?)<\/ol>/);
  assert.ok(method);
  assert.equal((method[1].match(/<li><strong>/g) || []).length, 8);
  assert.match(method[1], /<strong>Prepare Vegetables:<\/strong> Chop the potatoes, carrots, tomatoes and bell peppers/);
  assert.match(method[1], /Use frozen vegetables straight from frozen where the slow cooker and product cooking instructions permit/);
  assert.doesNotMatch(recipe, /<\/a> \((?:chopped|thawed|medium, chopped)\)<\/li>/);
  assert.match(recipe, /data-method-step="2"[^>]*><span class="amt" data-base-min="1"/);
  assert.doesNotMatch(method[1], /\d+\s*tsp\s+lemon juice/i, 'Avoid scaling a per-portion quantity a second time in the method');
  assert.match(recipe, /data-method-step="5"[^>]*><span class="amt" data-base-min="53"/);
  assert.match(recipe, /data-method-step="8"[^>]*><span class="amt" data-base-min="8"/);
});

test('hotpot uses the existing two-method selector with correct first-use amount mappings', () => {
  const recipe = read('systems/baseline-food-approach/recipes/mung-bean-and-peanut-vegetable-hotpot.html');
  const switches = Array.from(recipe.matchAll(/data-recipe-method-choice="([^"]+)" aria-pressed="([^"]+)" aria-controls="([^"]+)"/g), ([, method, selected, panel]) => [method, selected, panel]);
  assert.deepEqual(switches, [['hob','true','r12-method-hob'],['slow-cooker','false','r12-method-slow-cooker']]);
  const panels = Array.from(recipe.matchAll(/<ol id="([^"]+)" data-recipe-method-panel="([^"]+)" data-recipe-view-group="standard"([^>]*)>([\s\S]*?)<\/ol>/g));
  assert.equal(panels.length,2);
  assert.equal(panels[0][1],'r12-method-hob');
  assert.match(panels[0][3], /aria-hidden="false"/);
  assert.match(panels[1][3], /hidden aria-hidden="true"/);
  assert.equal((panels[0][4].match(/<li><strong>/g) || []).length,6);
  assert.equal((panels[1][4].match(/<li><strong>/g) || []).length,8);
  assert.match(panels[0][4], /Cook Mung Beans:[\s\S]*?10 minutes[\s\S]*?30 minutes[\s\S]*?Cook Vegetables:[\s\S]*?30 minutes[\s\S]*?Thicken:[\s\S]*?5 minutes/);
  const rows = Array.from(recipe.matchAll(/<li data-method-step="(\d+)" data-method-step-hob="(\d+)" data-method-step-slow-cooker="(\d+)"[^>]*>([\s\S]*?)<\/li>/g), ([, original, hob, slow, content]) => [Number(original),Number(hob),Number(slow),content.match(/<a class="ing-link"[^>]*data-ingredient="([^"]+)"/)[1]]);
  assert.equal(rows.length,17);
  for (const [original,hob,slow,id] of rows) {
    assert.equal(slow,original);
    const expected = original===2 ? (['ing-mung-beans','ing-water'].includes(id) ? 2 : 3) : original===5 ? 4 : 6;
    assert.equal(hob,expected,'wrong Hob amount placement for '+id);
  }
  assert.match(recipe,/data-category="Recipes"/);
});

test('all recipes use one responsive method amount grid and shared renderer', () => {
  assert.match(recipeCss,/\.recipe-universal-template \.method-amt-inject\{[\s\S]*?display:grid;[\s\S]*?grid-template-columns:repeat\(auto-fill,minmax\(min\(100%,max\(11rem,calc\(\(100% - 18px\)\/4\)\)\),1fr\)\);[\s\S]*?background:transparent;/);
  assert.match(recipeCss,/\.recipe-universal-template \.method-amt\{[\s\S]*?border:0;[\s\S]*?border-radius:4px;[\s\S]*?background:color-mix[\s\S]*?overflow-wrap:anywhere;/);
  assert.match(recipeCss,/\.recipe-universal-template \.method-amt\{[\s\S]*?font-weight:400;\s*font-size:\.9em;/);
  assert.match(recipeCss,/\.recipe-universal-template \.method-amt \.method-amt-quantity,\s*\.recipe-universal-template \.method-amt \.method-amt-name\{\s*font-size:inherit;\s*font-weight:inherit;/);
  assert.match(recipeCss,/\.recipe-universal-template \.method-amt-line\{\s*display:flex;[\s\S]*?justify-content:space-between;/);
  assert.match(recipeCss,/\.recipe-universal-template \.method-amt-value\{[\s\S]*?text-align:left;/);
  assert.match(recipeCss,/\.recipe-universal-template \.method-amt-name\{[\s\S]*?text-align:right;/);
  assert.match(shared,/function compactMethodDisplay\(value, methodText\)/);
  assert.match(shared,/quantity\.className='method-amt-quantity'/);
  assert.match(shared,/appendMethodAmountTag\(pill,entry,selectedMethodText\);/);
  assert.doesNotMatch(shared,/pill\.textContent=entry\.display/);
  assert.doesNotMatch(recipeCss,/body\[data-app="(?:food|skin)"\] \.recipe-universal-template \.method-amt/);
  assert.ok(foodHtml.includes(versionedAssetUrl('/sitewide/css/baseline-recipes.css')));
  assert.ok(foodHtml.includes(versionedAssetUrl('/sitewide/js/baseline-shared.js')));
});

test('shared method amount formatting removes descriptive qualifiers but retains quantity-critical context', () => {
  // Exercise the actual shared helper with a small stand-in for text nodes;
  // the rest of the recipe engine and method placement remain unchanged.
  const norm = shared.slice(shared.indexOf('      function normSpaces'),shared.indexOf('      function normalizeStage'));
  const helpers = shared.slice(shared.indexOf('      function compactMethodDisplay'),shared.indexOf('      function getStepInfo'));
  function element(){
    return {
      className:'',parts:[],
      appendChild(node){this.parts.push(node)},
      get textContent(){return this.parts.map(node=>node.textContent).join('')},
      set textContent(value){this.parts=[{textContent:value}]}
    };
  }
  function descendants(node,className){
    return (node.parts || []).flatMap(child=>[
      ...(child.className===className ? [child] : []),
      ...descendants(child,className)
    ]);
  }
  const scope = {
    qsa: (selector,li) => selector === '.amt' ? li.amounts.map(textContent => ({ textContent })) : [],
    q: (selector,li) => selector === '.amt' && li.amounts.length ? {textContent:li.amounts[0]} : null,
    document: {
      createTextNode: textContent => ({textContent}),
      createElement: element
    }
  };
  vm.createContext(scope);
  vm.runInContext(norm + helpers,scope);
  function renderTag(display,amounts,methodText) {
    const tag = element();
    scope.appendMethodAmountTag(tag,{display,li:{amounts,textContent:display}},methodText);
    return tag;
  }
  function render(display,amounts,methodText){
    const tag = renderTag(display,amounts,methodText);
    return {text:tag.textContent,quantities:descendants(tag,'method-amt-quantity').map(node=>node.textContent)};
  }
  assert.deepEqual(render('500 g Sweet Potato (peeled and diced, cooked weight)',['500 g'],'Peel and dice the sweet potato.'),{text:'500 g Sweet Potato (cooked weight)',quantities:['500 g']});
  assert.deepEqual(render('8–10 Tomatoes (medium)',['8–10'],'Chop the tomatoes.'),{text:'8–10 Tomatoes',quantities:['8–10']});
  assert.deepEqual(render('800 g Maris Piper Potato (sliced 2–3 mm thick)',['800 g'],'Wash the potatoes and slice evenly to 2–3 mm.'),{text:'800 g Maris Piper Potato',quantities:['800 g']});
  assert.deepEqual(render('800 g Maris Piper Potato (sliced 2–3 mm thick)',['800 g'],'Slice evenly to 3–4 mm.'),{text:'800 g Maris Piper Potato',quantities:['800 g']});
  assert.deepEqual(render('53 g Water (cold)',['53 g'],'Mix with cold water.'),{text:'53 g Water',quantities:['53 g']});
  assert.deepEqual(render('½ tsp Cinnamon (ground, optional)',['½ tsp'],'Stir in cinnamon.'),{text:'½ tsp Cinnamon (optional)',quantities:['½ tsp']});
  assert.deepEqual(render('300 g Mung Beans (weighed dry, rinsed)',['300 g'],'Weigh the mung beans dry, rinse them.'),{text:'300 g Mung Beans',quantities:['300 g']});
  assert.deepEqual(render('8 tsp Lemon Juice (divide equally between portions at serving)',['8 tsp'],'Divide the measured lemon juice equally between the portions at serving.'),{text:'8 tsp Lemon Juice',quantities:['8 tsp']});
  assert.deepEqual(render('200 g Peas (thawed)',['200 g'],'Cook the peas.'),{text:'200 g Peas',quantities:['200 g']});
  assert.deepEqual(render('70 g Cashews (weighed before soaking) or 2½ tbsp Cashew Butter',['70 g','2½ tbsp'],'Weigh the cashews before soaking.'),{text:'70 g Cashews or 2½ tbsp Cashew Butter',quantities:['70 g','2½ tbsp']});
  assert.deepEqual(render('0–15 g Water (as needed)',['0–15 g'],'Mix.'),{text:'0–15 g Water (as needed)',quantities:['0–15 g']});
  assert.deepEqual(render('1.8 L Water',['1.8 L'],'Cook.'),{text:'1.8 L Water',quantities:['1.8 L']});
  assert.deepEqual(render('3.6 litres Water',['3.6 litres'],'Cook.'),{text:'3.6 litres Water',quantities:['3.6 litres']});
  assert.deepEqual(render('82.4 g Lemon Juice',['82.4 g'],'Serve.'),{text:'82.4 g Lemon Juice',quantities:['82.4 g']});
  assert.deepEqual(render('1920–2400 g (16–20 × Tomatoes) Tomatoes (medium)',['1920–2400 g (16–20 × Tomatoes)'],'Cook.'),{text:'1920–2400 g Tomatoes',quantities:['1920–2400 g']});
  assert.deepEqual(render('300 g (2 × Red pepper) Red Pepper',['300 g (2 × Red pepper)'],'Cook.'),{text:'300 g Red Pepper',quantities:['300 g']});
  assert.deepEqual(render('90 ml (2 × Lemons) Lemon Juice',['90 ml (2 × Lemons)'],'Serve.'),{text:'90 ml Lemon Juice',quantities:['90 ml']});
  assert.deepEqual(render('Sea Salt, to taste',[],'Season.'),{text:'Sea Salt, to taste',quantities:[]});
  assert.deepEqual(render('2 tbsp Tahini (100%, roasted unhulled)',['2 tbsp'],'Stir in the roasted unhulled tahini.'),{text:'2 tbsp Tahini',quantities:['2 tbsp']});
  assert.deepEqual(render('64.5 g Almonds (ground)',['64.5 g'],'Mix.'),{text:'64.5 g Ground Almonds',quantities:['64.5 g']});
  assert.deepEqual(render('10 g Linseed (ground)',['10 g'],'Mix.'),{text:'10 g Ground Linseed',quantities:['10 g']});
  assert.deepEqual(render('½ cup Polenta (cornmeal)',['½ cup'],'Prepare polenta.'),{text:'½ cup Polenta',quantities:['½ cup']});
  function rows(display,amounts,methodText){
    return descendants(renderTag(display,amounts,methodText),'method-amt-line').map(line=>({
      value:descendants(line,'method-amt-value').map(node=>node.textContent).join(''),
      name:descendants(line,'method-amt-name').map(node=>node.textContent).join('')
    }));
  }
  assert.deepEqual(rows('25.5 g Apricot Kernel Oil',['25.5 g'],'Incorporate oils.'),[
    {value:'25.5 g',name:'Apricot Kernel Oil'}
  ]);
  assert.deepEqual(rows('0.5 g Vitamin E (tocopherol)',['0.5 g'],'Incorporate vitamin E.'),[
    {value:'0.5 g',name:'Vitamin E'}
  ]);
  assert.deepEqual(rows('500 g Sweet Potato (cooked weight)',['500 g'],'Cook.'),[
    {value:'500 g',name:'Sweet Potato (cooked weight)'}
  ]);
  assert.deepEqual(rows('70 g Cashews or 2½ tbsp Cashew Butter',['70 g','2½ tbsp'],'Cook.'),[
    {value:'70 g',name:'Cashews'},{value:'or 2½ tbsp',name:'Cashew Butter'}
  ]);
  assert.deepEqual(rows('1920–2400 g (16–20 × Tomatoes) Tomatoes (medium)',['1920–2400 g (16–20 × Tomatoes)'],'Cook.'),[
    {value:'1920–2400 g',name:'Tomatoes'}
  ]);
  // Metric equivalents and small-quantity hints are stripped consistently
  // from both the amount matcher and the compact ingredient display.
  assert.deepEqual(rows('0.75 g (a pinch) Sea Salt',['0.75 g (a pinch)'],'Season.'),[
    {value:'0.75 g',name:'Sea Salt'}
  ]);
  assert.deepEqual(rows('15 g (1 tbsp) Tahini',['15 g (1 tbsp)'],'Stir.'),[
    {value:'15 g',name:'Tahini'}
  ]);
  assert.deepEqual(rows('2 g (¼ tsp) Sea Salt or 1 g (a pinch) Sea Salt',['2 g (¼ tsp)','1 g (a pinch)'],'Season.'),[
    {value:'2 g',name:'Sea Salt'},{value:'or 1 g',name:'Sea Salt'}
  ]);
  assert.deepEqual(rows('Sea Salt, to taste',[],'Season.'),[
    {value:'',name:'Sea Salt, to taste'}
  ]);
  assert.deepEqual(rows('4 tbsp Cornflour or Cassava Flour',['4 tbsp'],'Mix.'),[
    {value:'4 tbsp',name:'Cornflour or Cassava Flour'}
  ]);
});


test('Food recipes use prescribed quantities, single-ingredient cashews and method-only water ranges', () => {
  const context = {window:{}}; vm.runInNewContext(recipeIndex,context);
  const registry=context.window.BASELINE_FOOD_RECIPE_INDEX;
  for(const entry of registry){
    const recipe=read('systems/baseline-food-approach/recipes/'+entry.slug+'.html');
    assert.doesNotMatch(recipe,/\b(?:to taste|extra (?:hot )?water|add extra fruit)\b/i,entry.slug);
    // "As needed" must not replace a prescribed ingredient quantity.
    // An experimental recipe may describe variable cooking time in Details.
    for (const list of recipe.matchAll(/<ul\b[^>]*data-recipe-view-group="standard"[^>]*>([\s\S]*?)<\/ul>/g)) {
      assert.doesNotMatch(list[1], /\bas needed\b/i, entry.slug+' ingredient quantity');
    }
    const ingredients=[...recipe.matchAll(/<a class="ing-link[^"]*"[^>]*data-ingredient="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual([...new Set(ingredients)].sort(),[...entry.ingredients].sort(),entry.slug);
    for(const row of recipe.matchAll(/<li[^>]*>[^\n]*data-ingredient="ing-water"[^\n]*<\/li>/g)){
      const unit=/\d(?:\d|\.)* ml\b/;
      assert.match(row[0].replace(/<[^>]+>/g,''),unit,entry.slug+' water in prescribed units');
      assert.doesNotMatch(row[0],/data-method-grams-min/);
    }
  }
  for(const slug of ['aubergine-and-carrot-sauce','tomato-and-red-pepper-sauce','sweet-potato-and-bell-pepper-sauce']){
    const recipe=read('systems/baseline-food-approach/recipes/'+slug+'.html');
    assert.doesNotMatch(recipe,/cashew butter|ing-cashew-butter/i);
    assert.match(recipe,/data-recipe-method-choice="hob" aria-pressed="true"/);
  }
  assert.doesNotMatch(read('systems/baseline-food-approach/recipes/creamy-mushroom-sauce.html'),/cassava flour|ing-cassava-flour/i);
  assert.match(read('systems/baseline-food-approach/recipes/tomato-and-herb-almond-pizza-base.html'),/>Linseed<\/a> \(ground\)/);
  assert.match(read('systems/baseline-food-approach/ingredients/flaxseed.html'),/<h1>Linseed<\/h1>/);
  assert.match(read('systems/baseline-food-approach/ingredients/flaxseed.html'),/also called flaxseed/);
  assert.match(shared,/scaleMethodGrams\(multiplier\)/);
  assert.match(shared,/scaleMethodGrams\(1\)/);
});

test('Reheating guidance reuses the measured water adjustment and serving guidance avoids unmeasured additions',()=>{
  const polenta=read('systems/baseline-food-approach/recipes/creamy-stovetop-polenta.html');
  const groats=read('systems/baseline-food-approach/recipes/mushroom-and-rosemary-oat-groats-risotto.html');
  const porridge=read('systems/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla.html');
  for(const recipe of [groats]){
    assert.match(recipe,/Follow the measured texture adjustment in the method when reheating/);
    assert.match(recipe,/reheating,[^<]*<span data-method-grams-min="\d+" data-method-grams-max="\d+" data-method-unit="ml">/);
  }
  assert.doesNotMatch(polenta,/data-method-grams-min|measured texture adjustment/);
  assert.match(polenta,/data-category="Recipes"/);
  assert.match(polenta,/2 tbsp <a[^>]*data-ingredient="ing-tapioca-starch"/);
  assert.match(groats,/data-method-grams-min="15" data-method-grams-max="30"/);
  assert.doesNotMatch(porridge,/Add extra fruit on top/i);
  assert.match(porridge,/top with the warm apple–pear compote/);
});

test('pizza base uses shared Bake and Dehydrate selector without changing ingredients', () => {
  const recipe = read('systems/baseline-food-approach/recipes/tomato-and-herb-almond-pizza-base.html');
  const switches = Array.from(recipe.matchAll(/data-recipe-method-choice="([^"]+)" aria-pressed="([^"]+)" aria-controls="([^"]+)"/g), ([, method, selected, panel]) => [method, selected, panel]);
  assert.deepEqual(switches, [['bake','true','r1-method-bake'],['dehydrate','false','r1-method-dehydrate']]);
  assert.match(recipe, /<ol id="r1-method-bake" data-recipe-method-panel="bake" data-recipe-view-group="standard" aria-hidden="false">/);
  assert.match(recipe, /<ol id="r1-method-dehydrate" data-recipe-method-panel="dehydrate" data-recipe-view-group="standard" hidden aria-hidden="true">/);
  assert.equal((recipe.match(/<strong>Prepare Tomatoes:<\/strong>/g)||[]).length, 2);
  assert.equal((recipe.match(/<strong>Combine Dry Ingredients:<\/strong>/g)||[]).length, 2);
  assert.match(recipe, /180°C fan \(200°C conventional\)/);
  assert.match(recipe, /75°C for 30 seconds/);
  assert.match(recipe, /Dehydrate \(Testing\):[\s\S]*?45°C for 10 hours[\s\S]*?not validated for microbiological safety/);
  assert.match(recipe, /<strong>Base<\/strong>[\s\S]*?Lemon Juice<\/a><\/li>\s*<li class="ing-subhead"><strong>Binding<\/strong>/);
});


test('reviewed potato bake uses a lower covered bake and no recipe subcategory', () => {
  const recipe=read('systems/baseline-food-approach/recipes/creamy-maris-piper-peanut-potato-bake.html');
  assert.match(recipe,/data-category="Recipes"/);
  assert.match(recipe,/160°C fan \(180°C conventional\)/);
  assert.match(recipe,/middle shelf where possible and bake for <strong>75–90 minutes<\/strong>/);
  assert.match(recipe,/From about 75 minutes/);
  assert.doesNotMatch(recipe,/180°C fan|200°C conventional|50–60 minutes/);
});


test('reviewed mushroom oat groats preserve standard volumes and weights and combine in the mushroom pan',()=>{
  const recipe=read('systems/baseline-food-approach/recipes/mushroom-and-rosemary-oat-groats-risotto.html');
  assert.match(recipe,/data-category="Recipes"/);
  assert.match(recipe,/625 ml <a[^>]*data-ingredient="ing-water"/);
  assert.match(recipe,/30 ml <a[^>]*data-ingredient="ing-water"/);
  assert.match(recipe,/325 g <a[^>]*data-ingredient="ing-mushrooms"/);
  assert.doesNotMatch(recipe,/data-kitchen-estimate-from-weight/);
  assert.match(recipe,/Rinse and drain the mushrooms, then weigh and slice them/);
  assert.match(recipe,/Add the cooked oat groats to the pan with the mushrooms/);
  assert.match(recipe,/data-method-step="5"[^>]*>2 tsp <a[^>]*data-ingredient="ing-lemon"/);
  assert.match(recipe,/data-method-unit="ml">15–30 ml/);
});


test('shared recipe presentation aligns ingredient quantities without changing method tags',()=>{
  assert.doesNotMatch(shared,/layoutRecipeIngredientRows/);
  for(const html of [foodHtml,read('systems/baseline-natural-skincare/baseline-natural-skincare.html')]){
    const lists=[...html.matchAll(/<h4\b[^>]*>Ingredients\b[^\n]*?<\/h4>\s*<ul\b[^>]*>([\s\S]*?)<\/ul>/g)];
    assert.equal(lists.length,html===foodHtml?15:12);
    for(const [,list] of lists){
      for(const [,attrs,body] of list.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)){
        if(attrs.includes('ing-subhead')) assert.doesNotMatch(body,/recipe-ingredient-row/);
        else assert.match(body,/^<span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity">.*?<\/span><span class="recipe-ingredient-name">.*?ing-link.*?<\/span><\/span>$/s);
      }
    }
  }
  assert.match(foodHtml,/recipe-ingredient-quantity"><span class="thickness-swap"/);
  assert.match(foodHtml,/recipe-ingredient-quantity"><span class="amt"/);
  assert.match(recipeCss,/\.recipe-ingredient-row\{\s*display:grid;\s*grid-template-columns:minmax\(0,min\(4\.5em,34%\)\) minmax\(0,1fr\)/);
});


test('reviewed chickpea baked beans provide Hob and Pressure Cook methods with identical sauce steps',()=>{
  const recipe=read('systems/baseline-food-approach/recipes/pure-stovetop-chickpea-baked-beans.html');
  assert.match(recipe,/data-category="Recipes"/);
  assert.match(recipe,/200 ml <a[^>]*data-ingredient="ing-water"/);
  const panels=Array.from(recipe.matchAll(/<ol id="r3-method-([^"]+)"[^>]*>([\s\S]*?)<\/ol>/g),m=>[m[1],Array.from(m[2].matchAll(/<li>[\s\S]*?<\/li>/g),step=>step[0])]);
  assert.deepEqual(panels.map(([id])=>id),['hob','pressure-cook']);
  assert.equal(panels[0][1].length,7);
  assert.equal(panels[1][1].length,7);
  assert.match(panels[0][1][1],/rolling boil for 10 minutes/);
  assert.match(panels[1][1][1],/high pressure for 15 minutes/);
  assert.deepEqual(panels[0][1].slice(2),panels[1][1].slice(2));
  assert.match(recipe,/data-recipe-method-choice="hob" aria-pressed="true"/);
  assert.match(recipe,/data-recipe-method-choice="pressure-cook" aria-pressed="false"/);
});


test('ingredient rows are bulletless with right-aligned quantities and left-aligned names',()=>{
  assert.match(recipeCss,/\.recipe-universal-template li:has\(> \.recipe-ingredient-row\)\{\s*list-style:none;/);
  assert.match(recipeCss,/\.recipe-ingredient-quantity\{[^}]*text-align:right;/);
  assert.match(recipeCss,/\.recipe-ingredient-name\{[^}]*text-align:left;/);
});


test('shared recipe section headings have prominent dividers and the method options sit below',()=>{
  assert.match(recipeCss,/\.recipe-method-heading-row\{\s*display:flex;\s*flex-direction:column;\s*align-items:flex-start;/);
  assert.match(recipeCss,/\.recipe-ingredients-heading,\s*[\s\S]*?\.recipe-method-heading-row\{\s*border-top:2px solid color-mix/);
  assert.match(recipeCss,/ul:has\(> li > \.recipe-ingredient-row\)\{\s*padding-inline-start:0;\s*margin-inline-start:0;/);
});


test('recipe ingredient subcategories use a smaller bold hierarchy and compact aligned quantities',()=>{
  assert.match(recipeCss,/ul li\.ing-subhead\{[^}]*padding-inline-start:12px;[^}]*font-size:\.9em;[^}]*font-weight:600;/);
  assert.match(recipeCss,/\.ing-subhead > strong\{[^}]*font-weight:600;/);
  assert.match(recipeCss,/\.recipe-ingredient-name a\.ing-link\{\s*font-weight:400;/);
  assert.match(recipeCss,/\.recipe-ingredient-quantity\{[^}]*font-weight:400;/);
});


test('reviewed creamy mushroom sauce preserves thickness settings with standard water in ml',()=>{
  const recipe=read('systems/baseline-food-approach/recipes/creamy-mushroom-sauce.html');
  assert.match(recipe,/data-category="Recipes"/);
  assert.match(recipe,/60 ml <a[^>]*data-ingredient="ing-water"/);
  assert.match(recipe,/1000 ml <a[^>]*data-ingredient="ing-water"/);
  assert.match(recipe,/data-thickness-moderate="4" data-thickness-thick="4½" data-thickness-thin="3"/);
  assert.match(recipe,/data-thickness-base-unit="ml" data-thickness-moderate="120" data-thickness-thick="135" data-thickness-thin="90"/);
  assert.match(recipe,/data-method-unit="ml">15–30 ml/);
  assert.match(recipe,/Finishing Ingredients/);
  assert.match(recipe,/Incorporate Tahini:/);
  assert.doesNotMatch(recipe,/nut butter/i);
});


test('Sattu batch scaling keeps serving hydration fixed per 45 g portion', () => {
  const sattu = read('systems/baseline-food-approach/recipes/sattu-balanced-nut-butter-spread-base.html');
  assert.match(sattu, /data-category="Recipes"/);
  assert.match(sattu, /Serving Ingredients \(per 45 g of base\)/);
  assert.match(sattu, /data-fixed-serving="1" data-method-step="4"[^>]*>10–15 ml/);
  assert.match(sattu, /airtight container/);
  assert.doesNotMatch(sattu, /airtight jar|2–5 g/);
  assert.match(shared, /li\.dataset\.fixedServing === '1' \? 1 : multiplier/);
  assert.match(shared, /if\(li\.dataset\.fixedServing === '1'\) return;/);
});


test('Hearty oat porridge keeps the compote separate and uses ml for both oat variants', () => {
  const porridge=read('systems/baseline-food-approach/recipes/hearty-oat-porridge-with-apple-pear-and-vanilla.html');
  assert.match(porridge, /data-category="Recipes"/);
  assert.match(porridge, /Fruit Compote[\s\S]*?data-ingredient="ing-vanilla-bean-powder"[\s\S]*?Porridge Base/);
  assert.equal((porridge.match(/data-ingredient="ing-vanilla-bean-powder"/g)||[]).length,1);
  assert.match(porridge, /data-oat-water-unit="ml" data-oat-water-jumbo="600" data-oat-water-porridge="550"/);
  assert.match(shared, /waterLi\.dataset\.oatWaterUnit === 'ml'/);
  assert.doesNotMatch(porridge, /or nut butter of your choosing/);
  assert.doesNotMatch(foodHtml, /<h4>Stovetop<\/h4>/);
});


test('Shared recipe method layout removes redundant labels while retaining ordered steps and tag grids', () => {
  assert.doesNotMatch(shared,/layoutRecipeMethodSteps|label\.textContent='Amounts:'/);
  for(const html of [foodHtml,read('systems/baseline-natural-skincare/baseline-natural-skincare.html')]){
    const methods=[...html.matchAll(/<ol\b[^>]*data-recipe-view-group="standard"[^>]*>/g)];
    assert.ok(methods.length>0);
    for(const [tag] of methods) assert.match(tag,/class="recipe-method-steps" role="list"/);
    assert.match(html,/<strong class="recipe-method-action">/);
  }
  assert.match(recipeCss,/ol\.recipe-method-steps\{\s*list-style:none;/);
  assert.match(recipeCss,/ol\.recipe-method-steps > li > \.recipe-method-action:first-child\{[\s\S]*?display:block;[\s\S]*?font-size:\.9em;[\s\S]*?font-weight:600;/);
});


test('Method body and tags sit one indentation level inside the step heading', () => {
  assert.match(recipeCss,/ol\.recipe-method-steps > li\{[\s\S]*?padding-inline:24px 0;/);
  assert.match(recipeCss,/ol\.recipe-method-steps > li > \.recipe-method-action:first-child\{[\s\S]*?margin-inline-start:-12px;/);
});


test('Recipe overview provides shared method icons for every Food recipe', () => {
  const overview=read('sitewide/js/baseline-recipe-overview.js');
  const metadata=JSON.parse(overview.slice(overview.indexOf('const RECIPES=')+'const RECIPES='.length,overview.indexOf(';\n  const NS=')));
  const ids=Array.from(recipeIndex.matchAll(/"id":\s*"(r\d+)"/g),m=>m[1]);
  assert.deepEqual(Object.keys(metadata.food).sort(),ids.sort());
  assert.match(foodHtml,/baseline-recipe-overview\.js\?v=/);
  assert.match(read('systems/baseline-natural-skincare/baseline-natural-skincare.html'),/baseline-recipe-overview\.js\?v=/);
  assert.match(recipeCss,/\.recipe-overview-list > \.recipe-overview-row\{[\s\S]*?grid-template-columns:var\(--recipe-overview-grid\)/);
  assert.match(recipeCss,/border-bottom:2px solid/);
  assert.doesNotMatch(overview,/function makeHeader/);
  assert.doesNotMatch(overview,/function equipmentIcon|dialog\.showModal\(\)|recipe-overview-equipment-trigger/);
  assert.match(recipeCss,/--recipe-overview-grid:minmax\(0,1fr\) minmax\(0,30%\);/);
  assert.deepEqual(metadata.food.r7.methods,[]);
});

test('Cooking icons describe appliances only',()=>{
  const overview=read('sitewide/js/baseline-recipe-overview.js');
  const metadata=JSON.parse(overview.slice(overview.indexOf('const RECIPES=')+'const RECIPES='.length,overview.indexOf(';\n  const NS=')));
  assert.deepEqual(metadata.food.r6.methods,['hob','or','pressure']);
  assert.deepEqual(metadata.food.r8.methods,['hob','or','soup']);
  assert.doesNotMatch(overview,/Alternative method/);
  const sauce=read('systems/baseline-food-approach/recipes/sweet-potato-and-bell-pepper-sauce.html');
  assert.doesNotMatch(sauce,/\bsteam(?:ing|ed)?\b/i);
  const groats=read('systems/baseline-food-approach/recipes/mushroom-and-rosemary-oat-groats-risotto.html');
  assert.match(groats,/data-recipe-method-choice="hob" aria-pressed="true"/);
  assert.match(groats,/data-recipe-method-choice="pressure-cook" aria-pressed="false"/);
  const panels=Array.from(groats.matchAll(/<ol id="r6-method-([^"]+)"[^>]*>([\s\S]*?)<\/ol>/g));
  assert.deepEqual(panels.map(p=>p[1]),['hob','pressure-cook']);
  for(const panel of panels) assert.match(panel[2],/Add the cooked oat groats to the pan with the mushrooms/);
});


test('Food recipe ingredient groupings and measured water units remain coherent',()=>{
  const context={window:{}}; vm.runInNewContext(recipeIndex,context);
  const recipes=new Map(context.window.BASELINE_FOOD_RECIPE_INDEX.map(entry=>[entry.id,read('systems/baseline-food-approach/recipes/'+entry.slug+'.html')]));
  for(const id of ['r2','r3','r6','r8','r9','r10']) assert.match(recipes.get(id),/<li class="ing-subhead"><strong>Finishing Ingredients<\/strong><\/li>/);
  assert.match(recipes.get('r3'),/<strong>Water-Sauté<\/strong><\/li>[\s\S]*?<strong>Sauce Base<\/strong><\/li>/);
  assert.match(recipes.get('r11'),/<strong>Sauce Base<\/strong><\/li>/);
  assert.doesNotMatch(recipes.get('r11'),/<strong>(?:Creaminess|Liquids)<\/strong><\/li>/);
  for(const id of ['r3','r6']) assert.doesNotMatch(recipes.get(id),/or nut butter of your choosing/);
  for(const id of ['r2','r8','r9','r10','r11','r13']) for(const span of recipes.get(id).matchAll(/<span[^>]*data-method-grams-min="[^"]+"[^>]*>[^<]+<\/span>/g)){
    assert.match(span[0],/data-method-unit="ml"/);
    assert.match(span[0],/ ml<\/span>/);
  }
});


test('Recipe overview links have no persistent second underline beneath the row divider',()=>{
  assert.match(recipeCss,/#recipes-landing \.recipe-overview-row > a\.recipe-open\{[^}]*background-image:none;/);
  assert.match(recipeCss,/\.recipe-overview-columns \.recipe-overview-list > \.recipe-overview-row\{[^}]*border-bottom:2px solid/);
});


test('Both recipe indexes paint their complete method-icon layout before JavaScript',()=>{
  const source=read('sitewide/js/baseline-recipe-overview.js');
  const icons=JSON.parse(source.slice(source.indexOf('const ICONS=')+'const ICONS='.length,source.indexOf(';\n  const RECIPES=')));
  const metadata=JSON.parse(source.slice(source.indexOf('const RECIPES=')+'const RECIPES='.length,source.indexOf(';\n  const NS=')));
  for(const [app,html] of [['food',foodHtml],['skin',read('systems/baseline-natural-skincare/baseline-natural-skincare.html')]]){
    const landing=html.match(/<div class="recipe-landing recipe-overview-columns" id="recipes-landing">([\s\S]*?)<\/div>/);
    assert.ok(landing,app+' must render its final list layout in HTML');
    const rows=[...landing[1].matchAll(/<li class="recipe-overview-row" data-overview-methods-ready="1">([\s\S]*?)<\/li>/g)];
    assert.equal(rows.length,Object.keys(metadata[app]).length);
    const ids=[];
    for(const [,row] of rows){
      const id=row.match(/data-recipe-id="([^"]+)"/)[1]; ids.push(id);
      assert.match(row,/class="recipe-overview-methods"/);
      const expected=metadata[app][id].methods.filter(key=>key!=='or'&&key!=='+').map(item=>{const [key,label]=Array.isArray(item)?item:[item];return (label||icons[key][0]).replaceAll('&','&amp;');});
      assert.deepEqual([...row.matchAll(/data-tooltip="([^"]+)"/g)].map(m=>m[1]),expected,id+' static tooltips must match the shared methods');
      assert.equal([...row.matchAll(/<svg\b/g)].length,expected.length,id+' icons must be present before scripts run');
      if(!expected.length) assert.match(row,/<span class="recipe-overview-methods" aria-hidden="true"><\/span>/,id+' has an empty method column');
    }
    assert.deepEqual(ids.sort(),Object.keys(metadata[app]).sort());
  }
});


test('Double Boil uses matching stacked-vessel icons in the skincare HTML and shared fallback',()=>{
  const overview=read('sitewide/js/baseline-recipe-overview.js');
  const icons=JSON.parse(overview.slice(overview.indexOf('const ICONS=')+'const ICONS='.length,overview.indexOf(';\n  const RECIPES=')));
  assert.equal(icons.bath[0],'Double Boil');
  const skin=read('systems/baseline-natural-skincare/baseline-natural-skincare.html');
  assert.doesNotMatch(skin,/water bath/i);
  assert.equal([...skin.matchAll(/data-tooltip="Double Boil"/g)].length,2);
  assert.equal(skin.split(icons.bath[1]).length-1,2);
});


test('Sub-gram recipe quantities remain precise, without an invented pinch',()=>{
  const start=shared.indexOf('function computeDisplay(base, opts)');
  const end=shared.indexOf('function parseLeadingAmountFromText',start);
  assert.ok(start>=0 && end>start);
  const context={canonicalUnit:u=>u,renderRange:(min,max)=>String(min),unitLabel:u=>u,toGrams:(v,u)=>u==='kg'?v*1000:v};
  vm.runInNewContext(shared.slice(start,end)+'\nthis.compute=computeDisplay;',context);
  for(const mode of ['standard','weight']) for(const [unit,amount] of [['g',0.5],['kg',0.0005]]){
    const result=context.compute({unit,min:amount,max:amount},{multiplier:1,mode,profile:{},ingredientId:'ing-vitamin-e'});
    assert.equal(result.text,'0.5 g');
  }
});

test('shared ingredient presentation preserves exact ingredient identity and count grammar',()=>{
  const count=shared.slice(shared.indexOf('    function recipeCountName('),shared.indexOf('    function syncRecipeIngredientPresentation('));
  const labels=shared.slice(shared.indexOf('  function recipeIngredientLabelParts('),shared.indexOf('  function formatRecipeIngredientLink('));
  const scope=vm.createContext({});
  vm.runInContext(count+labels,scope);
  assert.equal(scope.recipeCountName('Apple',2,2,'count'),'Apples');
  assert.equal(scope.recipeCountName('Apples',1,1,'count'),'Apple');
  assert.equal(scope.recipeCountName('Lemon',0.5,0.5,'count'),'Lemon');
  assert.equal(scope.recipeCountName('Maris Piper Potato',800,800,'g'),'Maris Piper Potatoes');
  assert.equal(scope.recipeIngredientLabelParts('Calendula Oil (infused)','Calendula Oil (infused in sunflower oil)').descriptor,' (infused in sunflower oil)');
  assert.equal(scope.recipeIngredientLabelParts('Ground Almonds','Almonds (ground)').name,'Ground Almonds');
  assert.equal(scope.recipeIngredientLabelParts('Ground Almonds','Almonds (ground)').descriptor,'');
  assert.match(shared,/syncRecipeIngredientPresentation\(recipeEl\);/);
  const chickpea=read('systems/baseline-food-approach/recipes/pure-stovetop-chickpea-baked-beans.html');
  assert.match(chickpea,/data-method-step="3"[^>]*>30 ml <a[^>]*data-ingredient="ing-water"/);
  const groats=read('systems/baseline-food-approach/recipes/mushroom-and-rosemary-oat-groats-risotto.html');
  assert.match(groats,/data-recipe-name="Oat Groats"/);
});
test('optional formula quantities hide and restore the same ingredient row',()=>{
  const helpers=shared.slice(shared.indexOf('    function recipeCountName('),shared.indexOf('    function injectMethodAmounts('));
  const amount={dataset:{baseMin:'0',baseMax:'0',baseUnit:'g'}};
  const link={textContent:'Chicory-Root Inulin'};
  const row={dataset:{},hidden:false,hasAttribute(){return false},setAttribute(){},removeAttribute(){}};
  const scope=vm.createContext({
    qsa:(selector,root)=>selector==='li[data-method-step]'?[row]:[amount],
    q:(selector,root)=>selector.startsWith('a.')?link:{value:'1'}
  });
  vm.runInContext(helpers,scope);
  scope.syncRecipeIngredientPresentation({});
  assert.equal(row.hidden,true);
  assert.equal(row.dataset.recipeZeroHidden,'1');
  amount.dataset.baseMin=amount.dataset.baseMax='2';
  scope.syncRecipeIngredientPresentation({});
  assert.equal(row.hidden,false);
  assert.equal(row.dataset.recipeZeroHidden,undefined);
});

test('recipe overviews omit the bottom favourites toggle but keep individual favourites',()=>{
  assert.doesNotMatch(shared,/fav-only-toggle|⭐ My favourites/);
  assert.match(shared,/window\.BASELINE_setFavOnly =/);
  assert.match(shared,/toggleFav\(id\)/);
});
