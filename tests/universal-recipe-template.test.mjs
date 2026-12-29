import { ruleBlocks } from './support/css-rules.mjs';
import catalogue from './support/catalogue-routes.cjs';
import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const shared = fs.readFileSync('sitewide/js/baseline-shared.js', 'utf8');
const css = fs.readFileSync('sitewide/css/baseline-recipes.css', 'utf8');
const sitewideCss = fs.readFileSync('sitewide/css/baseline-sitewide.css', 'utf8');
const themesCss = fs.readFileSync('sitewide/css/baseline-themes.css', 'utf8');
const skincareCss = fs.readFileSync('systems/baseline-natural-skincare/css/baseline-natural-skincare.css', 'utf8');
const recipeUx = fs.readFileSync('systems/baseline-natural-skincare/js/skincare-recipe-ux-20260906.js', 'utf8');
const skincareHtml = fs.readFileSync('systems/baseline-natural-skincare/baseline-natural-skincare.html', 'utf8');
const foodHtml = fs.readFileSync('systems/baseline-food-approach/baseline-food-approach.html', 'utf8');
const foodCss = fs.readFileSync('systems/baseline-food-approach/css/baseline-food-approach.css', 'utf8');

function skincareRecipeBlocks(){
  const matches=[...skincareHtml.matchAll(/<div class="recipe card recipe-page recipe-universal-template"[^>]*\bid="(r\d+)"[^>]*>/g)];
  return matches.map((match,index)=>{
    const end=index+1<matches.length ? matches[index+1].index : skincareHtml.indexOf('<!-- INGREDIENT LIBRARY -->',match.index);
    return { id:match[1], html:skincareHtml.slice(match.index,end) };
  });
}

function foodRecipeBlocks(){
  return fs.readdirSync('systems/baseline-food-approach/recipes')
    .filter((name)=>name.endsWith('.html'))
    .sort()
    .map((name)=>({ name, html:fs.readFileSync('systems/baseline-food-approach/recipes/'+name,'utf8') }));
}

test('Food and Skincare declare exact recipe routes before first paint', () => {
  for (const html of [skincareHtml, foodHtml]) {
    assert.match(html, /id="baseline-recipe-route-first-paint"/);
    assert.match(html, /data-initial-recipe-route','1'/);
    assert.match(html, /baseline-(?:natural-skincare|food-approach)/);
    assert.match(html, /recipes/);
  }
  assert.match(skincareHtml, /data-initial-section','recipes'/);
  assert.match(foodHtml, /baseline-food-approach/);
  assert.match(foodHtml, /setAttribute\('data-initial-section',t\)/);
  assert.match(foodHtml, /data-initial-recipe-pending','1'/);
  assert.match(foodHtml, /data-initial-recipe-slug/);
  assert.match(foodHtml, /data-initial-recipe-view/);
  assert.match(foodCss, /html\[data-initial-section\] body\[data-app="food"\] main\.wrap>\.section\{display:none!important\}/);
  assert.match(skincareCss, /html\[data-initial-section\] body\[data-app="skin"\] main\.wrap > \.section\{display:none!important\}/);
  assert.match(css, /html\[data-initial-recipe-route="1"\] #recipes \.recipe-page\{display:none!important;visibility:hidden!important\}/);
  assert.match(shared, /removeAttribute\('data-initial-section'\)/);
  assert.match(shared, /removeAttribute\('data-initial-recipe-route'\)/);
});

test('shared recipe router preserves the selected recipe subview without a stability layer', () => {
  assert.match(shared, /new URLSearchParams\(location\.search \|\| ''\)/);
  assert.match(shared, /params\.get\('view'\)/);
  assert.match(shared, /params\.get\('variant'\)/);
  assert.match(shared, /__baselineSetRecipeVariant/);
  assert.match(shared, /__baselineSetRecipeView/);
  assert.doesNotMatch(shared, /baseline-live-stability-core-v3/);
});

test('Skincare universal recipe chrome is authored once in canonical HTML', () => {
  const blocks=skincareRecipeBlocks();
  assert.equal(blocks.length, catalogue.skincare.length);
  for (const {id,html} of blocks) {
    assert.equal((html.match(/data-static-recipe-controls="1"/g)||[]).length,1,id+' static controls');
    assert.equal((html.match(/class="recipe-meta-row/g)||[]).length,1,id+' metadata row');
    assert.equal((html.match(/class="recipe-viewbar/g)||[]).length,1,id+' final viewbar');
    assert.equal((html.match(/class="recipe-subtabs/g)||[]).length,1,id+' tab set');
    assert.equal((html.match(/class="recipe-details-intro/g)||[]).length,1,id+' details block');
    assert.match(html,/data-recipe-view="standard"/);
    for (const [view,label] of [['standard','Recipe'],['details','Details'],['guidance','Guidance'],['show-all','Show All']]) {
      assert.match(html,new RegExp('data-recipe-subtab="'+view+'"[^>]*>'+label+'<\\/button>'),id+' '+view+' tab');
    }
    assert.doesNotMatch(html,/<[^>]+data-recipe-view-group="standard"[^>]*class="[^"]*recipe-view-hidden|<[^>]+class="[^"]*recipe-view-hidden[^"]*"[^>]*data-recipe-view-group="standard"/);
  }
  assert.doesNotMatch(recipeUx,/createElement|MutationObserver|setTimeout|requestAnimationFrame/);
});


test('recipe subtabs take selected ink from the active system theme', () => {
  assert.match(css, /recipe-subtab\[aria-selected="true"\][\s\S]*--bl-surface-active-ink/);
  assert.doesNotMatch(css, /recipe-tab-active-ink|color:var\(--recipe-tab-active-ink/);
  assert.match(sitewideCss, /body\[data-app="food"\][\s\S]*--bl-surface-active-ink:var\(--food-action-ink\)/);
  assert.match(sitewideCss, /body\[data-app="skin"\][\s\S]*--bl-surface-active-ink:#2b2b28/);
  assert.doesNotMatch(themesCss, /--recipe-tab-active-ink/);
  assert.match(css, /oat-option\[aria-pressed="true"\][\s\S]*--bl-surface-active-ink/);
  assert.match(css, /variant-switcher \.variant-tab\[aria-selected="true"\][\s\S]*--bl-surface-active-ink/);
});

test('Universal adjustment visibility and Show All ordering are shared by Food and Skincare', () => {
  assert.match(shared, /const adjustmentsAvailable = next === 'standard' \|\| next === 'show-all'/);
  assert.match(shared, /adjustmentsBtn\) adjustmentsBtn\.classList\.toggle\('recipe-view-hidden', !adjustmentsAvailable\)/);
  assert.match(shared, /editBody\.hidden = true/);

  assert.match(css, /data-recipe-view="show-all"[\s\S]*data-recipe-view-group="standard"[\s\S]*order:10/);
  assert.match(css, /data-recipe-view="show-all"[\s\S]*recipe-details-intro[\s\S]*order:20/);
  assert.match(css, /data-recipe-view="show-all"[\s\S]*data-recipe-view-group="guidance"[\s\S]*order:30/);
});

test('recipe subview first-paint guard honours clean-route view state before runtime', () => {
  assert.match(skincareHtml, /data-initial-recipe-view/);
  assert.match(skincareHtml, /new URLSearchParams\(location\.search\|\|''\)/);
  assert.match(skincareHtml, /q\.get\('view'\)/);
  assert.match(css, /data-initial-recipe-view="details"[\s\S]*recipe-details-intro\.recipe-view-hidden[\s\S]*display:grid!important/);
  assert.match(shared, /removeAttribute\('data-initial-recipe-slug'\)/);
  assert.match(shared, /removeAttribute\('data-initial-recipe-view'\)/);
});

test('clean recipe slugs resolve in embedded and standalone recipe shells', () => {
  assert.match(shared, /const recipes = qsa\('\.recipe-page\[id\]'\)/);
  assert.doesNotMatch(shared, /const recipes = qsa\('#recipes \.recipe-page\[id\]'\)/);
});

test('recipe subview is encoded by the shared router and Skincare restores its Details surface after reload', () => {
  assert.match(shared, /function normalizeRecipeSubView\(value\)/);
  assert.match(shared, /const params = new URLSearchParams\(location\.search \|\| ''\)/);
  assert.match(shared, /params\.set\('view', recipeView\)/);
  assert.match(shared, /params\.set\('variant', recipeVariant\)/);
  assert.match(shared, /function setView\(view, options=\{\}\)/);
  assert.match(shared, /options && options\.syncRoute/);
  assert.match(shared, /recipeView:next/);
  assert.match(shared, /recipeVariant:/);
  assert.match(shared, /setNavState\(nextState, \{ replace:historyMode !== 'push', url:urlForNavState\(nextState\) \}\)/);
  assert.match(shared, /card\.__baselineSetRecipeVariant/);
  assert.match(shared, /card\.__baselineSetRecipeView\(normalizeRecipeSubView\(state\.recipeView \|\| 'standard'\)/);
  assert.doesNotMatch(recipeUx, /recipeViewFromLocation|restoreRecipeViewFromLocation|syncRecipeViewUrl/);
  assert.match(css, /#recipes\.recipe-open-mode \.recipe-page,[\s\S]*#recipes\.recipe-detail-open \.recipe-page\{display:none\}/);
  assert.match(css, /#recipes\.recipe-open-mode \.recipe-page\.active,[\s\S]*#recipes\.recipe-detail-open \.recipe-page\.is-open[\s\S]*display:block/);
});

test('shared recipe engine retains one fallback renderer for recipes without authored chrome', () => {
  assert.match(shared,/const preauthored = !!controls/);
  assert.match(shared,/q\('input\.multiplier-input', controls\)/);
  assert.match(shared,/data-static-recipe-controls/);
  assert.match(shared,/data-static-recipe-shell/);
  assert.match(shared,/if\(!preauthored\)/);
  assert.match(shared, /adjustmentsBtn\.textContent = 'Adjustments'/);
  assert.match(shared,/\['standard', 'Standard View'\]/);
  assert.match(shared,/\['details', 'Details'\]/);
  assert.match(shared,/\['guidance', 'Guidance'\]/);
  assert.match(shared,/\['show-all', 'Show All'\]/);
  assert.match(shared,/let authoredInitialView = 'standard'/);
  assert.match(shared,/authoredInitialView = normalizeRecipeSubView\(routeState\.recipeView \|\| 'standard'\)/);
  assert.match(shared,/setView\(authoredInitialView, \{ syncRoute:false \}\)/);
  assert.match(shared, /const nextState = \{ kind: 'recipe', recipeId: id, recipeView: 'standard' \}/);
  assert.match(shared, /liveCard\.__baselineSetRecipeView\('standard', \{ syncRoute:false \}\)/);
  assert.doesNotMatch(shared, /currentId === id[\s\S]*recipeView = normalizeRecipeSubView/);
  assert.doesNotMatch(shared, /<h[1-6][^>]*>Standard View<\/h[1-6]>/i);
});

test('Food and Skincare use the same authored Details structure with domain-specific content', () => {
  for (const {id,html} of skincareRecipeBlocks()) {
    assert.match(html,/class="recipe-details-intro recipe-view-hidden" data-recipe-view-group="details"/,id+' Details starts hidden');
    assert.equal((html.match(/class="recipe-detail-block"/g)||[]).length,6,id+' Details blocks');
    if (id === 'r9') assert.doesNotMatch(html,/class="recipe-comedogenic-rating"/,id+' oral powder is not rated as a skin product');
    else assert.match(html,/class="recipe-comedogenic-rating"/,id+' skincare comedogenic rating');
    assert.match(html,/<h4>Limitations &amp; Trade-offs<\/h4>/,id+' limitations heading');
  }

  const expectedFoodHeadings=['Purpose','Recipe Profile','How the Recipe Works','Design Rationale','Variables &amp; Fixed Elements','Limitations &amp; Trade-offs'];
  for (const {name,html} of foodRecipeBlocks()) {
    assert.match(html,/class="recipe card recipe-page recipe-universal-template"/,name+' universal shell');
    assert.match(html,/data-static-recipe-shell="1"/,name+' static shell');
    assert.equal((html.match(/class="recipe-detail-block"/g)||[]).length,6,name+' Details blocks');
    for (const heading of expectedFoodHeadings) assert.ok(html.includes('<h4>'+heading+'</h4>'),name+' '+heading);
    assert.doesNotMatch(html,/Comedogenic Rating|recipe-comedogenic-rating/,name+' no skincare-only rating');
    assert.match(html,/data-recipe-view-group="guidance">Serving &amp; Use<\/h4>/,name+' serving guidance');
    assert.match(html,/data-recipe-view-group="guidance">Body &amp; Sensory Notes<\/h4>/,name+' sensory guidance');
    assert.equal((html.match(/class="recipe-subtab"/g)||[]).length,4,name+' four recipe views');
    assert.equal((html.match(/class="recipe-meta-item"/g)||[]).length,1,name+' one Batch metadata item');
  }

  assert.match(css,/recipe-details-intro\[hidden\][\s\S]*display:none!important/);
  assert.match(css,/recipe-details-intro\{[\s\S]*grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css,/recipe-detail-block\{[\s\S]*border:0;[\s\S]*background:transparent/);
  assert.match(shared,/recipe-details-variant-field/);
  assert.match(shared,/__baselineSetRecipeVariant/);
  assert.match(css,/recipe-details-variant-field/);
});
test('every authored Skincare recipe has one coherent Batch metadata item before JavaScript', () => {
  for (const {id,html} of skincareRecipeBlocks()) {
    assert.doesNotMatch(html,/recipe-yield-meta-value|>Yield:</,'unexpected Yield metadata in '+id);
    assert.match(html,/recipe-batch-meta-value/,'missing Batch metadata in '+id);
    assert.equal((html.match(/class="recipe-meta-item(?:\s[^"]*)?"/g) || []).length,1,'extra metadata item in '+id);
  }
  assert.doesNotMatch(shared, /yieldValue|recipe-yield-meta-value|addMeta\('Yield'/);
  assert.match(shared, /addMeta\('Batch', '1×'\)/);
});

test('shared recipe engine owns Details visibility immediately on click', () => {
  assert.match(shared, /const visible = next === 'show-all' \|\| group === next/);
  assert.match(shared, /classList\.contains\('recipe-details-intro'\)/);
  assert.match(shared, /el\.hidden = !visible/);
  assert.doesNotMatch(shared, /group !== 'details'/);
  assert.doesNotMatch(recipeUx, /function bindRecipeSubtabs/);
});

test('Adjustments owns scaling utilities and static Skincare shells hydrate rather than duplicate', () => {
  for (const {id,html} of skincareRecipeBlocks()) {
    assert.match(html,/class="recipe-adjustments-toggle print-hide" data-static-recipe-shell="1"[^>]*>Adjustments<\/button>/,id);
    assert.match(html,/class="recipe-edit-options recipe-adjustments-panel print-hide" data-static-recipe-shell="1" hidden/,id);
    assert.equal((html.match(/class="scale-block"/g)||[]).length,1,id+' scale block');
  }
  assert.match(shared,/let strip = q\('\.recipe-option-strip\[data-static-recipe-shell="1"\]'/);
  assert.match(shared,/let editBody = q\('\.recipe-edit-options\[data-static-recipe-shell="1"\]'/);
  assert.match(shared,/let adjustmentsBtn = q\('\.recipe-adjustments-toggle\[data-static-recipe-shell="1"\]'/);
  assert.doesNotMatch(shared, /textContent = 'Edit Options'/);
});

test('Skincare slider recipes already contain the final layout and save controls', () => {
  assert.equal((skincareHtml.match(/\brecipe-slider-template\b/g)||[]).length,7);
  assert.equal((skincareHtml.match(/class="slider-save-row"/g)||[]).length,7);
  assert.equal((skincareHtml.match(/class="glide-explain-title">Overall Feel<\/div>/g)||[]).length,7);
  assert.equal((skincareHtml.match(/class="glide-breakdown" hidden aria-hidden="true"/g)||[]).length,5);
  assert.doesNotMatch(skincareHtml,/class="glide-control-stack"/);
  assert.match(shared, /function normalizeRecipeSliderTemplate\(recipeEl\)/);
  assert.match(shared, /controller\.dataset\.sliderCount = String\(controls\.length > 1 \? 2 : 1\)/);
  assert.doesNotMatch(shared, /instruction\.textContent = 'Adjust slider to preference\.'/);
  assert.match(css, /\.recipe-universal-template \.glide-controller\s*\{[^}]*display:\s*grid\b/);
});

test('Adjustments and universal spacing remain owned by the single shared recipe stylesheet', () => {

  assert.match(css, /recipe-title-row/);
  assert.match(css, /recipe-meta-row/);
  assert.match(css, /recipe-viewbar/);
  assert.match(css, /recipe-adjustments-toggle/);
  assert.match(css, /recipe-subtabs/);
  assert.match(css, /recipe-option-strip/);
  assert.match(css, /recipe-adjustments-panel/);
});

test('universal recipe styling inherits system variables instead of imposing Food or Skincare colours', () => {

  assert.match(css, /var\(--showall-bg/);
  assert.match(css, /var\(--accent-2/);
  assert.match(css, /var\(--border/);
});

test('Skincare semantic emphasis is present before JavaScript mutates anything', () => {
  assert.match(css, /\[data-recipe-view-group\] strong\{font-weight:inherit\}/);
  assert.match(css,/recipe-universal-template ol > li > strong:first-child/);
  assert.match(css,/recipe-universal-template \.ing-subhead > strong/);
  assert.match(css,/data-recipe-view-group="guidance"/);
});


test('Food and Skincare share one shell-first universal recipe architecture', () => {
  assert.match(foodHtml, /class="recipes" data-recipe-source-host="1"/);
  assert.match(foodHtml,/GENERATED FOOD RECIPES START/);
  assert.equal((foodHtml.match(/class="recipe card recipe-page recipe-universal-template"/g)||[]).length,foodRecipeBlocks().length);
  assert.doesNotMatch(shared,/hydrateFolderBackedRecipe/);
  assert.doesNotMatch(shared, /standalone-recipe-card|ensureStandaloneSystemTabs|baseline-standalone-primary-tabs/);
});


test('recipe authoring authority is sitewide, not duplicated per system', () => {
  assert.match(shared, /window\.BASELINE_getRecipeAuthoringTemplate = function\(app\)/);
  assert.match(shared, /authority: 'sitewide'/);
  assert.match(shared, /One sitewide recipe shell owns Food and Skincare recipe navigation and view state/);
  assert.doesNotMatch(foodHtml, /id="baseline-recipe-authoring-template"/);
  assert.doesNotMatch(skincareHtml, /id="baseline-recipe-authoring-template"/);
});


test('universal recipe overview never revives historical recipe cards', () => {
  assert.match(css, /#recipes-landing\{\s*background:transparent;/);
  assert.match(css, /#recipes\.recipe-open-mode > \.grid > \.card,[\s\S]*display:contents;/);
  assert.match(css, /data-initial-recipe-route="1"[\s\S]*#recipes > \.grid > \.card[\s\S]*display:contents;/);
  assert.doesNotMatch(css, /#recipes \.recipe-page,\s*#recipes-landing\{\s*background:var/);
  assert.match(css, /\.recipe-page\{\s*display:none;/);
  assert.doesNotMatch(css, /\.recipe-page\{\s*display:block;/);
  assert.doesNotMatch(css, /\.recipe\.card\s*\{/);
  assert.doesNotMatch(css, /#recipes:not\(\.recipe-open-mode\)/);
  assert.doesNotMatch(css, /recipe-top-bar/);
  assert.doesNotMatch(css, /body\[data-app\] #recipes\s*>\s*\.grid\s*>\s*\.card\s*\{[^}]*background\s*:\s*transparent/i);
  assert.match(skincareHtml, /class="recipe card recipe-page recipe-universal-template"/);
  assert.doesNotMatch(foodHtml, /class="card recipe-landing"/);
  assert.match(foodHtml, /class="recipe-landing recipe-overview-columns" id="recipes-landing"/);
});


test('ingredient recipe filter is one shared solid-surface control system', () => {
  assert.match(css, /#ingredients \.filter-bar\{[\s\S]*background:transparent;/);
  assert.match(css, /#ingredients \.filter-bar select,[\s\S]*--bl-surface-input-solid/);
  assert.match(css, /#ingredients \.filter-bar \.clear,[\s\S]*--bl-surface-control-solid/);
  assert.doesNotMatch(foodCss, /\.filter-bar\s*\{/);
  assert.doesNotMatch(skincareCss, /\.filter-bar\s*\{/);
  assert.doesNotMatch(foodCss, /#ingredients \.filter-bar/);
});

test('shared recipe chrome names the focused-route return action Back To Recipes', () => {
  assert.match(shared, /btn\.textContent = 'Back To Recipes'/);
});

test('structural recipe card class remains required by the universal enhancer', () => {
  assert.match(shared, /const recipeSelectorBase = recipeScope[\s\S]*'#recipes \.recipe\.card\.recipe-page'/);
  assert.doesNotMatch(css, /\.recipe\.card\s*\{[^}]*background/);
});


test('recipe favourite star is one sitewide title-aligned rule', () => {
  assert.doesNotMatch(shared,/getComputedStyle\(h3\)/);
  assert.match(css,/\.recipe-title-row > \.fav-btn\{[^}]*font-size:var\(--recipe-title-size\);\s*line-height:1\.25;/);
  for(const block of [...foodRecipeBlocks(),...skincareRecipeBlocks()]) assert.match(block.html,/class="fav-btn"[^>]*aria-busy="true"[^>]*disabled/);
  assert.match(css, /justify-content:space-between/);
  assert.match(css, /align-items:baseline/);
  assert.doesNotMatch(css, /data-app="skin"[^{}]*fav-btn[^{}]*font-size/);
  assert.doesNotMatch(css, /data-app="food"[^{}]*fav-btn[^{}]*font-size/);
});


test('Food and Skincare share the favourites bootstrap and omit legacy caption markup', () => {
  assert.match(foodHtml, /favourites\.php\?bootstrap=1&amp;app=food/);
  assert.match(skincareHtml, /favourites\.php\?bootstrap=1&amp;app=skincare/);
  assert.match(shared, /__BASELINE_RECIPE_FAVOURITES_BOOTSTRAP__/);
  assert.doesNotMatch(shared, /recipe-favourite-caption/);
  assert.doesNotMatch(css, /recipe-favourite-caption/);
});


test('recipe title typography is one sitewide Skincare-reference contract', () => {

  assert.match(css, /recipe-title-row > h3\{[\s\S]*font-family:var\(--font-soft\);[\s\S]*font-size:var\(--recipe-title-size\);[\s\S]*line-height:1\.25;/);
});


test('all Food recipes use the authored universal shell before runtime enhancement', () => {
  for (const {name,html} of foodRecipeBlocks()) {
    assert.match(html,/class="recipe card recipe-page recipe-universal-template"/,name+' universal class');
    assert.match(html,/data-static-recipe-shell="1"/,name+' static shell');
    assert.equal((html.match(/data-static-recipe-controls="1"/g)||[]).length,1,name+' static controls');
    assert.equal((html.match(/class="recipe-meta-row/g)||[]).length,1,name+' metadata row');
    assert.equal((html.match(/class="recipe-viewbar/g)||[]).length,1,name+' final viewbar');
    assert.equal((html.match(/class="recipe-subtabs/g)||[]).length,1,name+' tab set');
    assert.equal((html.match(/class="recipe-details-intro/g)||[]).length,1,name+' details block');
    assert.equal((html.match(/class="recipe-detail-block"/g)||[]).length,6,name+' six Details sections');
    assert.equal((html.match(/data-recipe-subtab=/g)||[]).length,4,name+' four recipe views');
    assert.equal((html.match(/data-recipe-view-group="guidance">/g)||[]).length,4,name+' two guidance headings + two lists');
  }
});

test('preauthored Food shells receive recipe-specific controls from shared runtime only', () => {
  assert.match(shared,/if\(isOatPorridge\)[\s\S]*if\(!oatToggleEl\)[\s\S]*recipe-control-row--oat/);
  assert.match(shared,/if\(hasThickness && !thickSlider\)[\s\S]*recipe-control-row--thickness-slider/);
  assert.doesNotMatch(shared,/thickSelect|thickness-select/);
});


test('Food and Skincare primary cards and tabs have one sitewide visual owner', () => {
  const blocks = ruleBlocks(sitewideCss).filter(rule => !rule.context);
  for (const [selector, token] of [
    ['.card', 'card'], ['.tab', 'control'], ['.tab[aria-selected="true"]', 'active']
  ]) {
    const target = 'body:not([data-app="home"]) ' + selector;
    assert.ok(blocks.some(rule =>
      rule.selector.split(',').some(item => item.trim() === target) &&
      rule.declarations['background-color']?.value.replace(/\s+/g,'') === 'var(--bl-surface-' + token + '-solid)!important'
    ), target);
  }
  for (const local of [foodCss, skincareCss]) {
    assert.doesNotMatch(local, /\.tab(?::hover|\[aria-selected="true"\])?\s*\{[^}]*\bbackground(?:-color|-image)?\s*:/);
    assert.doesNotMatch(local, /data-initial-section="recipes"[^\n]*\.tabs \.tab[^\n]*(?:background|filter)/);
    assert.doesNotMatch(local, /\.card\s*\{[^}]*\bbackground\s*:/);
    assert.doesNotMatch(local, /\.card::(?:before|after)\s*\{/);
  }
});

test('Food and Skincare single-authority assets use refreshed cache keys', () => {
  assert.ok(foodHtml.includes(versionedAssetUrl('/systems/baseline-food-approach/css/baseline-food-approach.css')));
  assert.ok(skincareHtml.includes(versionedAssetUrl('/systems/baseline-natural-skincare/css/baseline-natural-skincare.css')));
  assert.ok(foodHtml.includes(versionedAssetUrl('/sitewide/js/baseline-shared.js')));
  assert.ok(skincareHtml.includes(versionedAssetUrl('/sitewide/js/baseline-shared.js')));
});

test('recipe subview bootstrap honours the initial view', () => {
  assert.match(shared, /const firstPaintView = document\.documentElement[\s\S]*?getAttribute\('data-initial-recipe-view'\)[\s\S]*?normalizeRecipeSubView\(requestedView \|\| firstPaintView\)/);
});

test('recipe back navigation is shared, in-shell and authored consistently', () => {
  assert.match(shared, /closest\('\.back-btn'\)/);
  assert.match(shared, /e\.preventDefault\(\)[\s\S]*e\.stopPropagation\(\)[\s\S]*showAll\(\{ silentHistory:false \}\)/);
  assert.doesNotMatch(skincareHtml, /back-btn"\s+onclick="BASELINE_showAllRecipes\(\)"/);
  assert.equal((skincareHtml.match(/<button class="back-btn" type="button">Back To Recipes<\/button>/g) || []).length, catalogue.skincare.length);
  for (const {name,html} of foodRecipeBlocks()) {
    assert.match(html, /<a class="back-btn" href="\/baseline-food-approach\/recipes">Back To Recipes<\/a>/, name+' canonical back link');
  }
});

test('recipe overview return cannot leave first-paint tab state pinned', () => {
  assert.match(shared, /function selectTab\(id, opts=\{\}\)[\s\S]*removeAttribute\('data-initial-section'\)/);
  assert.match(shared, /if\(id !== 'recipes'\)[\s\S]*removeAttribute\('data-initial-recipe-route'\)/);
  assert.match(shared, /function showAll\(opts=\{\}\)[\s\S]*activateRecipesTabSilently\(\)/);
  assert.match(foodHtml, /id="baseline-recipe-route-first-paint"/);
  assert.doesNotMatch(foodHtml, /id="baseline-food-route-first-paint"/);
  assert.equal((foodHtml.match(/id="baseline-recipe-route-first-paint"/g) || []).length, 1);
  assert.match(foodHtml, /data-initial-section',t/);
  assert.match(foodHtml, /ingredient-library/);
  assert.match(foodHtml, /diet-log/);
  assert.doesNotMatch(foodHtml, /\/sitewide\/js\/baseline-tabs\.js/);
  assert.doesNotMatch(skincareHtml, /\/sitewide\/js\/baseline-tabs\.js/);
});


test('thickness slider is the sole sitewide thickness control and oat choices expose selected state', () => {
  assert.doesNotMatch(shared, /thickSelect|className\s*=\s*['"]thickness-select|<option value="thin">Thin<\/option>/);
  assert.doesNotMatch(css, /\.thickness-select|\.thickness-label/);
  assert.match(shared, /className = 'glide-slider thickness-slider'/);
  assert.match(shared, /oatBtnJumbo\.setAttribute\('aria-pressed'/);
  assert.match(shared, /oatBtnPorridge\.setAttribute\('aria-pressed'/);
  assert.match(css, /\.oat-option\.is-active/);
  assert.match(css, /recipe-control-row--thickness-slider[\s\S]*calc\(50% - 7px\)/);
});


test('system stylesheets contain no competing recipe presentation authority', () => {
  const forbidden = /(?:\.recipe-(?:actions|title-row|meta-row|viewbar|subtabs|subtab|adjustments|option-strip|formula-controls|control-row|details-intro|detail-block|edit-options|ingredients-heading)|#recipes\.recipe-|\.glide-|\.variant-(?:tab|switcher)|\.print-btn|\.back-btn|\.scale-toggle|\.scale-apply|\.multiplier\b)/;
  assert.doesNotMatch(foodCss, forbidden, 'Food stylesheet must not own recipe presentation');
  assert.doesNotMatch(skincareCss, forbidden, 'Skincare stylesheet must not own recipe presentation');
  assert.match(skincareCss, /\.recipe-comedogenic-rating/, 'Skincare may retain content-specific metadata styling only');

});


test('sitewide primitives do not contain recipe-specific presentation overrides', () => {
  const sitewideCss = fs.readFileSync('sitewide/css/baseline-sitewide.css', 'utf8');
  assert.doesNotMatch(sitewideCss, /body\[data-app\]\s+#recipes\s+button:not\(/);
  assert.doesNotMatch(sitewideCss, /body\[data-app\]\s+#recipes\s+\.(?:recipe-page|glide-controller|recipe-controls|scale-block)\s*[,\{]/);
});

test('Food mushroom groats keeps the reviewed 325 g weight anchor and shared conversion capability', () => {
  const html = fs.readFileSync('systems/baseline-food-approach/recipes/mushroom-and-rosemary-oat-groats-risotto.html', 'utf8');
  assert.match(html, /325 g <a[^>]*data-ingredient="ing-mushrooms"/);
  assert.doesNotMatch(html, /data-kitchen-estimate-from-weight/);
  assert.match(shared, /li\.dataset\.kitchenEstimateFromWeight === '1'/);
  assert.match(shared, /g \/ profile\.g_per_cup/);
  assert.match(shared, /mode === 'standard' \|\| mode === 'cups'/);
  const start=shared.indexOf('if(li && li.dataset && li.dataset.kitchenEstimateFromWeight');
  const end=shared.indexOf('const display = computeDisplay(',start);
  const scope=measurementScope();
  Object.assign(scope,{li:{dataset:{kitchenEstimateFromWeight:'1'}},span:{},baseUnit:'g',
    mode:'cups',baseMin:325,baseMax:325,ingredientMultiplier:1,profile:{g_per_cup:100}});
  vm.runInContext('(function(){'+shared.slice(start,end)+'})()',scope);
  assert.equal(scope.span.textContent,'3¼ cups');
  // Reset must still recognize the opt-in kitchen estimate; other recalculation triggers can share the query.
  assert.match(shared, /if\(q\('[^']*\[data-kitchen-estimate-from-weight="1"\][^']*', recipeEl\)\) apply\(\);/);
});


function measurementScope(){
  const scope=vm.createContext({window:{}});
  const start=shared.indexOf('    const MEAS = window.BASELINE_MEASURE_CONSTANTS');
  const end=shared.indexOf('    function parseLeadingAmountFromText',start);
  assert.ok(start>=0 && end>start);
  vm.runInContext(shared.slice(start,end),scope);
  return scope;
}

test('Computed kitchen measures use practical fractions without losing small doses',()=>{
  const {computeDisplay}=measurementScope();
  const show=(min,unit,multiplier=1,max=min,mode='standard')=>
    computeDisplay({min,max,unit},{multiplier,mode}).text;
  for(const unit of ['cup','tbsp','tsp']){
    assert.equal(show(1.75,unit,.75),'1⅜ '+(unit==='cup'?'cups':unit));
    assert.equal(show(1.75,unit,.5),'⅞ '+unit);
    assert.equal(show(1/3,unit),'⅓ '+unit);
    assert.equal(show(2/3,unit),'⅔ '+unit);
    assert.equal(show(1.96,unit),'2 '+(unit==='cup'?'cups':unit));
  }
  assert.equal(show(.0625,'tsp'),'0.313 ml');
  assert.equal(show(1/12,'tbsp'),'¼ tsp');
  assert.equal(show(1.3125,'tsp',1,1.6),'1⅜–1⅝ tsp');
  assert.equal(show(6.5625,'ml',1,6.5625,'cups'),'1⅜ tsp');
  assert.equal(show(1.75,'tsp',.75,1.75,'volume'),'6.5625 ml');
});

test('Recipe measurements never render the approximation symbol', () => {
  const recipe = fs.readFileSync('systems/baseline-food-approach/recipes/mushroom-and-rosemary-oat-groats-risotto.html', 'utf8');
  const profiles = fs.readFileSync('sitewide/js/baseline-ingredient-profiles.js', 'utf8');
  assert.doesNotMatch(recipe, /≈/);
  assert.doesNotMatch(shared, /≈/);
  assert.doesNotMatch(profiles, /≈/);
});


test('shared ingredient labels keep the canonical linked name and move conditions after it', () => {
  const start=shared.indexOf('  function recipeIngredientLabelParts');
  const end=shared.indexOf('  function formatRecipeIngredientLink',start);
  const scope=vm.createContext({});
  vm.runInContext(shared.slice(start,end),scope);
  const format=(canonical,authored,before='',after='')=>JSON.parse(JSON.stringify(scope.recipeIngredientLabelParts(canonical,authored,before,after)));
  assert.deepEqual(format('Water','Water','230 ml warm '),{name:'Water',descriptor:' (warm)',before:'230 ml ',after:''});
  assert.deepEqual(format('Water','Water','20 ml cold '),{name:'Water',descriptor:' (cold)',before:'20 ml ',after:''});
  assert.deepEqual(format('Water','Cooking Water'),{name:'Water',descriptor:' (cooking)',before:'',after:''});
  assert.deepEqual(format('Almonds','Almonds',' Ground '),{name:'Almonds',descriptor:' (ground)',before:' ',after:''});
  assert.deepEqual(format('Peas','Frozen Peas'),{name:'Peas',descriptor:' (frozen)',before:'',after:''});
  assert.deepEqual(format('Mung Beans','Dried Mung Beans',' ',' (weighed dry, rinsed)'),{name:'Mung Beans',descriptor:' (dried, weighed dry, rinsed)',before:' ',after:''});
  assert.deepEqual(format('Tomatoes','Fresh Tomatoes',' ',' (medium)'),{name:'Tomatoes',descriptor:' (fresh, medium)',before:' ',after:''});
  assert.deepEqual(format('Potato','Potato','800 g Maris Piper ',' (sliced 2–3 mm thick)'),{name:'Maris Piper Potato',descriptor:' (sliced 2–3 mm thick)',before:'800 g ',after:''});
  assert.deepEqual(format('Basil (Dried)','Dried Basil'),{name:'Basil',descriptor:' (dried)',before:'',after:''});
  assert.deepEqual(format('Herbes de Provence','Herbes de Provence'),{name:'Herbes de Provence',descriptor:'',before:'',after:''});
  assert.deepEqual(format('Dried Mixed Herbs','Dried Mixed Herbs'),{name:'Dried Mixed Herbs',descriptor:'',before:'',after:''});
  assert.deepEqual(format('Oats (Jumbo, Gluten-Free)','Oats (Jumbo, Gluten-Free)'),{name:'Oats',descriptor:' (jumbo, gluten-free)',before:'',after:''});
  assert.deepEqual(format('Oats (Porridge, Gluten-Free)','Oats (Porridge, Gluten-Free)'),{name:'Oats',descriptor:' (porridge, gluten-free)',before:'',after:''});
  assert.deepEqual(format('Apple','apples','2 ', ', chopped (with peel)'),{name:'Apple',descriptor:' (chopped, with peel)',before:'2 ',after:''});
  assert.deepEqual(format('Lemon','Lemon Juice','2 tbsp '),{name:'Lemon Juice',descriptor:'',before:'2 tbsp ',after:''});
  assert.deepEqual(format('Lemon','lemon juice','13 g '),{name:'Lemon Juice',descriptor:'',before:'13 g ',after:''});
  assert.deepEqual(format('Lemon Juice','Lemon','½ '),{name:'Lemon',descriptor:'',before:'½ ',after:''});
  assert.deepEqual(format('Sea Salt','Sea Salt','',', to taste if needed'),{name:'Sea Salt',descriptor:' (to taste if needed)',before:'',after:''});
  assert.deepEqual(format('Cashews','Cashews','70 g ',' (weighed before soaking) or 2½ tbsp '),{name:'Cashews',descriptor:' (weighed before soaking)',before:'70 g ',after:' or 2½ tbsp '});
  assert.deepEqual(format('Shea Butter (Unrefined)','Shea Butter (Unrefined)','420 g ',' (softened)'),{name:'Shea Butter',descriptor:' (unrefined, softened)',before:'420 g ',after:''});
  assert.deepEqual(format('Distilled/Filtered Water','Filtered Water'),{name:'Water',descriptor:' (filtered)',before:'',after:''});
  assert.deepEqual(format('Distilled/Filtered Water','Distilled Water'),{name:'Water',descriptor:' (distilled)',before:'',after:''});
  assert.deepEqual(format('Superfine White Kaolin Clay','Superfine Food/Pharmaceutical-Grade White Kaolin Clay'),{name:'Superfine White Kaolin Clay',descriptor:' (food/pharmaceutical-grade)',before:'',after:''});
  assert.deepEqual(format('Finely Powdered Sage Leaf','Very Finely Powdered Sage Leaf'),{name:'Sage Leaf',descriptor:' (very finely powdered)',before:'',after:''});
  assert.deepEqual(format('Vitamin E (Tocopherol)','Vitamin E (Tocopherol)'),{name:'Vitamin E',descriptor:' (tocopherol)',before:'',after:''});
  assert.deepEqual(format('Water','Water','230 ml WARM ',' (42 °C)'),{name:'Water',descriptor:' (warm, 42 °C)',before:'230 ml ',after:''});
  assert.deepEqual(format('Tahini (100%, Raw Whole or Roasted)','roasted unhulled tahini'),{name:'Tahini',descriptor:' (100%, roasted unhulled)',before:'',after:''});
  assert.match(css,/\.recipe-universal-template a\.ing-link\[data-recipe-ingredient-label="1"\],\s*\.recipe-universal-template \.recipe-ingredient-name a\.ing-link\{\s*font-weight:400;/);
  assert.match(css,/\.recipe-universal-template \.recipe-ingredient-descriptor\{\s*font-weight:400;/);
  assert.match(shared,/descriptor\.className='recipe-ingredient-descriptor'/);
  assert.match(shared,/formatRecipeIngredientLink\(a,title \|\| a\.textContent\)/);
  assert.match(shared,/formatRecipeIngredientLink\(oatLink,label\)/);
});

test('Paired raising agents keep two to five by volume across batch sizes',()=>{
  const {raisingDisplay,parseSingleQty}=measurementScope();
  for(const mode of ['standard','cups','volume']){
    for(let n=1;n<=800;n++){
      const part=n/1024;
      const read=parts=>{
        const v=part*parts;
        const [amount,unit]=raisingDisplay(v,v,parts,mode).split(' ');
        assert.ok(!amount.includes('/'));
        return parseSingleQty(amount)*(unit==='ml'?1:5);
      };
      const soda=read(2);
      assert.ok(Math.abs(read(5)-soda*2.5)<1e-8);
      assert.ok(Math.abs(soda/(part*10)-1)<=.050001);
    }
  }
});
