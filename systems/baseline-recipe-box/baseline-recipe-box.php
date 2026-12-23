<?php
declare(strict_types=1);

require __DIR__ . '/../../sitewide/api/config.php';

bl_session_start();
bl_no_cache_headers();

$accessUntil = (int)($_SESSION['recipe_box_access_until'] ?? 0);
if($accessUntil <= time()){
  unset($_SESSION['recipe_box_access_until']);
  header('Location: /?protected=locked', true, 302);
  exit;
}

header('X-Robots-Tag: noindex, nofollow, noarchive', true);

$path = rtrim((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$library = $path === '/baseline-recipe-box/ingredient-library';
$detail = $path === '/baseline-recipe-box/recipes/chloe-os';
?>
<!doctype html>
<html lang="en-GB" data-app="recipe-box">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $detail ? 'Chloe O’s · ' : ($library ? 'Ingredient Library · ' : 'Recipes · ') ?>The Recipe Cupboard · Baseline Lifestyle</title>
<link href="/sitewide/css/baseline-themes.css?v=sha256-8c5f16de6e3950ba" rel="stylesheet"/>
<link href="/sitewide/css/baseline-sitewide.css?v=sha256-9644105d071a6be9" rel="stylesheet"/>
<link href="/sitewide/css/baseline-protected-access.css?v=sha256-f0872cec143e266f" rel="stylesheet" data-protected-access-style="true"/>
<link href="/sitewide/css/baseline-protected-key-placement.css?v=sha256-e0839b73db9f29a3" rel="stylesheet" data-protected-key-placement="true"/>
<link href="/sitewide/css/baseline-ui-fixes.css?v=sha256-2bccaec921f1932a" rel="stylesheet" data-baseline-ui-fixes="true"/>
<link rel="stylesheet" href="/sitewide/css/baseline-header-canonical.css?v=sha256-13f05dafda1cf0b4">
<link rel="stylesheet" href="/sitewide/css/baseline-gradient-alignment.css?v=sha256-4de30aaec2f14401">
<link rel="stylesheet" href="/sitewide/css/baseline-recipes.css?v=sha256-32cbd9e2423e84e1">
<style>
html[data-app="recipe-box"] {
  --ink:#412538; --muted:#694459; --border:#b88498; --card:#fff8ef; --card-bg:var(--card);
  --accent:#743451; --accent-soft:#f4dae0;
  --page-bg:linear-gradient(90deg,#290d24,#853952 22%,#ffd6bc 50%,#853952 78%,#290d24);
  --banner-pill-bg:linear-gradient(90deg,#23091c,#a23e62 50%,#23091c);
  --banner-pill-solid:#692f49; --banner-pill-ink:#fff8ef; --banner-pill-border:#edbdca;
  --homebar-bg:var(--banner-pill-bg); --homebar-border:var(--banner-pill-border);
  --auth-flyout-bg:var(--banner-pill-bg);
}
body[data-app="recipe-box"] {margin:0; font-family:var(--font); background:var(--page-bg); color:var(--ink)}
.box-wrap {max-width:940px; margin:auto; padding:24px 4% 48px}
.box-sheet {background:linear-gradient(90deg,#e9afbc,#fff8ef 42%,#fff8ef 58%,#e9afbc); border-radius:var(--radius-lg); padding:clamp(18px,4vw,42px); line-height:1.6}
.box-sheet h1 {font:700 clamp(2rem,5vw,3rem)/1.15 var(--font-soft); margin:12px 0}
.box-sheet a {color:var(--accent); font-weight:700}
.box-sheet > .recipe-page {display:block; padding:0; border:0; background:transparent; box-shadow:none}
.box-sheet {--bl-surface-active-solid:#702042; --bl-surface-active-ink:#fffaf2; --bl-surface-control-solid:#fff8ef; --bl-surface-ink:#381329}
.box-tabs {display:flex; flex-wrap:wrap; gap:8px; margin:0 0 18px}
.box-tabs a {border-radius:var(--radius); padding:8px 12px; background:var(--accent-soft); text-decoration:none}
.box-tabs a[aria-current], .box-tabs a:hover, .box-tabs a:focus-visible {background:var(--accent);color:var(--card)}
.box-sheet [id] {scroll-margin-top:16px}
.box-entry + .box-entry {border-top:0}
.box-kicker {font-size:.8rem; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); font-weight:700}
.box-entry:not([hidden]) {display:flex; align-items:center; gap:16px; padding:18px 0; border-block:1px solid var(--border); text-decoration:none}
.box-entry small {display:block; color:var(--muted); font-weight:400}
.box-entry svg {width:74px; flex:none}
.box-entry:hover strong {text-decoration:underline}
.box-sheet summary {cursor:pointer; font-weight:700; padding:10px 0}
.box-sheet li {margin-block:8px}
@media print {html,body,.bl-scroll {position:static;height:auto;overflow:visible} .box-wrap {padding:0} .box-sheet nav,.bl-homebar {display:none}}
</style>
<script defer src="/sitewide/js/baseline-protected-access.js?v=sha256-dc2ee2efa14b9879"></script>
<script defer src="/sitewide/js/baseline-api.js?v=sha256-47a92a494639435d"></script>
<script defer src="/sitewide/js/baseline-store.js?v=sha256-c222463a394fb9b8"></script>
<script defer src="/sitewide/js/baseline-auth.js?v=sha256-ca6e62bda14db738"></script>
<script defer src="/sitewide/js/baseline-shared.js?v=sha256-571b3bfdfa6da342"></script>
</head>
<body data-app="recipe-box">
<!-- BEGIN GENERATED SITE BANNER -->
<div class="bl-homebar" role="navigation" aria-label="BaselineLifestyle">
  <div class="bl-homebar-inner">
    <div class="bl-pages-dd">
      <button class="bl-mini-btn bl-pages-btn" id="bl-pages-toggle" type="button" aria-haspopup="menu" aria-expanded="false"><span class="bl-pages-label">The Recipe Cupboard</span><span class="bl-pages-caret" aria-hidden="true">▾</span></button>
      <div class="bl-pages-menu" role="menu" hidden>
        <a class="bl-pages-link" role="menuitem" href="/">Home</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-food-approach/system">Baseline Food Approach</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-massage/system">Baseline Massage</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-natural-skincare/system">Baseline Personal Care</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-fitness/system">Baseline Fitness</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-badminton-session/system">Baseline Badminton Session</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-recreation/system">Baseline Recreation</a>
        <a class="bl-pages-link" role="menuitem" href="/baseline-recipe-box/recipes" aria-current="page">The Recipe Cupboard</a>
      </div>
    </div>
    <button id="blProtectedKey" class="bl-protected-key" type="button" aria-haspopup="dialog" aria-controls="blProtectedAccessOverlay" aria-expanded="false" aria-label="Open protected sections" title="Protected sections"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="8" cy="12" r="4.2"></circle><path d="M12.2 12H22M18 12v3M15 12v2"></path></svg></button><div class="bl-homebar-spacer" aria-hidden="true"></div><div class="bl-homebar-right" aria-label="Site controls"><button id="bl-beats-toggle" class="bl-mini-btn" type="button" aria-label="Binaural" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M4 13a8 8 0 0 1 16 0v5a3 3 0 0 1-3 3h-1a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h2v-.2a6 6 0 0 0-12 0v.2h2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7a3 3 0 0 1-3-3v-5z"/></svg></span><span class="bl-btn-label">Binaural</span></button><button id="bl-contact-toggle" class="bl-mini-btn" type="button" aria-label="Contact Baseline Lifestyle" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M3.5 5.5h17v13h-17z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m4.5 7 7.5 6 7.5-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="bl-btn-label">Contact</span></button><button id="bl-auth-toggle" class="bl-mini-btn" type="button" aria-label="Account" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12 12.2a4.4 4.4 0 1 0 0-8.8 4.4 4.4 0 0 0 0 8.8z"/><path d="M4.8 21a7.2 7.2 0 0 1 14.4 0H4.8z"/></svg></span><span class="bl-btn-label">Account</span></button><div class="bl-mobile-actions"><button type="button" id="bl-mobile-actions-toggle" class="bl-mini-btn bl-mobile-actions-toggle" aria-label="Open site controls" aria-haspopup="menu" aria-expanded="false" aria-controls="bl-mobile-actions-menu"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false"><path d="m6.5 9 5.5 5.5L17.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="bl-btn-label">Site controls</span></button><div id="bl-mobile-actions-menu" class="bl-mobile-actions-menu" role="menu" hidden></div></div></div>
  </div>
</div>
<!-- END GENERATED SITE BANNER -->
<div class="bl-scroll">
<main class="box-wrap">
<div class="box-sheet">
<nav class="box-tabs" aria-label="The Recipe Cupboard">
<a href="/baseline-recipe-box/recipes"<?= !$library ? ' aria-current="page"' : '' ?>>Recipes</a>
<a href="/baseline-recipe-box/ingredient-library"<?= $library ? ' aria-current="page"' : '' ?>>Ingredient Library</a>
</nav>
<?php if (!$detail): ?>
<span class="box-kicker">The Recipe Cupboard</span>
<h1><?= $library ? 'Ingredient Library' : 'Recipes' ?></h1>
<label for="find"><?= $library ? 'Search ingredients' : 'Search recipes by name or ingredient' ?></label>
<input id="find" type="search" placeholder="Try cocoa or vanilla" style="width:100%;padding:12px;margin:8px 0 20px;border:1px solid var(--border);border-radius:var(--radius);font:inherit">
<?php if ($library): ?>
<a id="almond" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Almond milk</strong><small>Biscuit dough · milk choice · Chloe O’s</small></span></a>
<a id="soda" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Bicarbonate of soda</strong><small>Biscuits · baking soda · Chloe O’s</small></span></a>
<a id="cocoa" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Cocoa powder</strong><small>Biscuits · unsweetened · Chloe O’s</small></span></a>
<a id="blend" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Gluten-free plain flour blend</strong><small>Optional replacement for plain flour · Chloe O’s</small></span></a>
<a id="icing" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Icing sugar</strong><small>Vanilla filling · Chloe O’s</small></span></a>
<a id="flour" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Plain flour</strong><small>Biscuits · Chloe O’s</small></span></a>
<a id="rice" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Rice milk</strong><small>Biscuit dough · milk choice · Chloe O’s</small></span></a>
<a id="salt" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Salt</strong><small>Biscuits · fine · Chloe O’s</small></span></a>
<a id="milk" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Soya milk</strong><small>Biscuit dough · milk choice · Chloe O’s</small></span></a>
<a id="sugar" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Sugar</strong><small>Biscuits · Chloe O’s</small></span></a>
<a id="vanilla" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Vanilla extract</strong><small>Biscuits and filling · Chloe O’s</small></span></a>
<a id="margarine" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Vegan margarine</strong><small>Biscuits and filling · Chloe O’s</small></span></a>
<a id="shortening" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Vegetable shortening</strong><small>Vanilla filling · non-hydrogenated · Chloe O’s</small></span></a>
<a id="xanthan" class="box-entry" href="/baseline-recipe-box/recipes/chloe-os#ingredients"><span><strong>Xanthan gum</strong><small>Gluten-free option · Chloe O’s</small></span></a>
<?php else: ?>
<a class="box-entry" href="/baseline-recipe-box/recipes/chloe-os" data-ingredients="plain flour sugar cocoa powder salt bicarbonate of soda baking soda vegan margarine soya almond rice milk vanilla extract vegetable shortening icing sugar xanthan gum gluten-free">
<svg viewBox="0 0 90 80" aria-hidden="true">
<circle cx="45" cy="40" r="39" fill="#f4dae0"/>
<g transform="rotate(-12 45 40)" stroke="#4d2732" stroke-width="2">
<rect x="12" y="34" width="66" height="28" rx="14" fill="#603331"/>
<rect x="14" y="29" width="62" height="25" rx="12" fill="#fff8ef"/>
<ellipse cx="45" cy="32" rx="33" ry="16" fill="#784438"/>
<ellipse cx="45" cy="29" rx="32" ry="14" fill="#925346"/>
<path d="M24 28l3 1m9-7 3 1m14 1 3-1m6 9 3-1m-25 3 3 1m4-6 2-1" stroke-linecap="round"/>
</g></svg>
<span><strong>Chloe O’s</strong><small>Baking · Vegan chocolate sandwich biscuits with vanilla filling</small></span>
</a>
<?php endif; ?>
<p id="empty" role="status" hidden>No matches. Try another search.</p>
<script>
const searchBox = document.getElementById('find');
function filterRecipes(){
  const query = searchBox.value.trim().toLowerCase().replace(/[’']/g,'');
  let found = false;
  document.querySelectorAll('.box-entry').forEach(entry => {
    const words = (entry.textContent + ' ' + (entry.dataset.ingredients || '')).toLowerCase().replace(/[’']/g,'');
    entry.hidden = !query.split(/\s+/).every(word => words.includes(word));
    if (!entry.hidden) found = true;
  });
  document.getElementById('empty').hidden = found;
}
searchBox.addEventListener('input', filterRecipes);
window.addEventListener('pageshow', filterRecipes);
</script>
<?php else: ?>
<article id="chloe-os" class="recipe card recipe-page recipe-universal-template">
<h1>Chloe O’s</h1>
<div class="recipe-details-intro" data-recipe-view-group="details">
<p>Vegan chocolate sandwich biscuits with vanilla filling.</p>
<p>One batch makes about 18 sandwiches. Chill for 1 hour and bake for 12–14 minutes.</p>
</div>
<h2 id="ingredients">Ingredients</h2>
<p>Standard Variance uses the book’s measures. Conversions are estimates using a 240 ml cup, 15 ml tablespoon and 5 ml teaspoon.</p>
<p class="ing-subhead"><strong>Biscuits</strong></p>
<ul data-ingredients-list>
<li data-ingredient="flour"><span class="amt" data-base-min="1.25" data-base-max="1.25" data-base-unit="cup">1¼ cups</span> <a class="ing-link" data-ingredient="flour" href="/baseline-recipe-box/ingredient-library#flour">plain flour</a></li>
<li data-ingredient="sugar"><span class="amt" data-base-min="1" data-base-max="1" data-base-unit="cup">1 cup</span> <a class="ing-link" data-ingredient="sugar" href="/baseline-recipe-box/ingredient-library#sugar">sugar</a></li>
<li data-ingredient="cocoa"><span class="amt" data-base-min="0.5" data-base-max="0.5" data-base-unit="cup">½ cup</span> <a class="ing-link" data-ingredient="cocoa" href="/baseline-recipe-box/ingredient-library#cocoa">unsweetened cocoa powder</a></li>
<li data-ingredient="salt"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="tsp">¼ teaspoon</span> <a class="ing-link" data-ingredient="salt" href="/baseline-recipe-box/ingredient-library#salt">fine salt</a></li>
<li data-ingredient="soda"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="tsp">¼ teaspoon</span> <a class="ing-link" data-ingredient="soda" href="/baseline-recipe-box/ingredient-library#soda">bicarbonate of soda</a></li>
<li data-ingredient="margarine"><span class="amt" data-base-min="0.5" data-base-max="0.5" data-base-unit="cup">½ cup</span> <a class="ing-link" data-ingredient="margarine" href="/baseline-recipe-box/ingredient-library#margarine">vegan margarine</a></li>
<li data-ingredient="milk"><span class="amt" data-base-min="3" data-base-max="3" data-base-unit="tbsp">3 tablespoons</span> <a class="ing-link" data-ingredient="milk" href="/baseline-recipe-box/ingredient-library#milk">soya, almond or rice milk</a></li>
<li data-ingredient="vanilla"><span class="amt" data-base-min="1" data-base-max="1" data-base-unit="tsp">1 teaspoon</span> <a class="ing-link" data-ingredient="vanilla" href="/baseline-recipe-box/ingredient-library#vanilla">pure vanilla extract</a></li>
</ul>
<p class="ing-subhead"><strong>Vanilla filling</strong></p>
<ul data-ingredients-list>
<li data-ingredient="shortening"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="cup">¼ cup</span> <a class="ing-link" data-ingredient="shortening" href="/baseline-recipe-box/ingredient-library#shortening">non-hydrogenated vegetable shortening</a></li>
<li data-ingredient="margarine"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="cup">¼ cup</span> <a class="ing-link" data-ingredient="margarine" href="/baseline-recipe-box/ingredient-library#margarine">vegan margarine</a></li>
<li data-ingredient="icing"><span class="amt" data-base-min="2" data-base-max="2" data-base-unit="cup">2 cups</span> <a class="ing-link" data-ingredient="icing" href="/baseline-recipe-box/ingredient-library#icing">icing sugar</a></li>
<li data-ingredient="vanilla"><span class="amt" data-base-min="1" data-base-max="1" data-base-unit="tsp">1 teaspoon</span> <a class="ing-link" data-ingredient="vanilla" href="/baseline-recipe-box/ingredient-library#vanilla">pure vanilla extract</a></li>
</ul>
<p class="ing-subhead"><strong>Gluten-free option</strong></p>
<p>Use the same volume of gluten-free plain flour blend instead of plain flour and add the following.</p>
<ul data-ingredients-list>
<li data-ingredient="xanthan"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="tsp">¼ teaspoon</span> <a class="ing-link" data-ingredient="xanthan" href="/baseline-recipe-box/ingredient-library#xanthan">xanthan gum</a></li>
</ul>
<h2 id="method">Method</h2>
<ul class="recipe-method-steps">
<li><strong>Mix and chill.</strong> Pulse the dry biscuit ingredients in a food processor. Add the margarine, milk and vanilla. Process briefly, then knead until the flour is incorporated. Cover and refrigerate for 1 hour.</li>
<li><strong>Shape.</strong> Heat the oven to 175°C conventional (350°F). Line two large trays with baking parchment. Roll heaped teaspoons of dough into balls, space them 7.5 cm apart and press each to 6 mm thick.</li>
<li><strong>Bake.</strong> Bake for 12–14 minutes and leave the biscuits on the trays until completely cool.</li>
<li><strong>Whip the filling.</strong> Beat the shortening and margarine together until fluffy. Mix in the icing sugar and vanilla on low speed, then beat on high for 2 minutes.</li>
<li><strong>Assemble.</strong> Spread filling on the flat side of one biscuit and gently press a second biscuit against it, flat side in. Repeat with the rest.</li>
</ul>
<h2 id="guidance">Storage</h2>
<p><strong>Make ahead.</strong> The book suggests refrigerating the covered dough for up to a week or freezing it for up to a month.</p>
<small>Adapted from <cite>Chloe’s Vegan Desserts</cite>, “Chloe O’s”, pp. 65–67.</small>
</article>
<script>
// Use the shared recipe engine with this book’s kitchen measures and estimated densities.
window.BASELINE_MEASURE_CONSTANTS = {ml_per_cup:240, ml_per_tbsp:15, ml_per_tsp:5, ml_per_drop:0.05};
window.BASELINE_INGREDIENT_PROFILES = {'recipe-box': {
  "flour": {
    "g_per_cup": 120,
    "g_per_ml": 0.5
  },
  "sugar": {
    "g_per_cup": 200,
    "g_per_ml": 0.8333333333333334
  },
  "cocoa": {
    "g_per_cup": 84,
    "g_per_ml": 0.35
  },
  "salt": {
    "g_per_tsp": 6,
    "g_per_ml": 1.2
  },
  "soda": {
    "g_per_tsp": 4.8,
    "g_per_ml": 0.96
  },
  "margarine": {
    "g_per_cup": 226,
    "g_per_ml": 0.9416666666666667
  },
  "milk": {
    "g_per_tbsp": 15,
    "g_per_ml": 1
  },
  "vanilla": {
    "g_per_tsp": 4,
    "g_per_ml": 0.8
  },
  "shortening": {
    "g_per_cup": 192,
    "g_per_ml": 0.8
  },
  "icing": {
    "g_per_cup": 120,
    "g_per_ml": 0.5
  },
  "xanthan": {
    "g_per_tsp": 3,
    "g_per_ml": 0.6
  }
}};
document.addEventListener('DOMContentLoaded', () => window.BASELINE_ensureContentUi(), {once:true});
</script>
<?php endif; ?>
</div>
</main>
</div>
</body>
</html>
