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
$libraryPath = '/baseline-recipe-box/ingredient-library';
$slug = strpos($path, $libraryPath . '/') === 0 ? substr($path, strlen($libraryPath) + 1) : '';
$library = $path === $libraryPath || $slug !== '';
// Keep records behind the same session check as the recipe.
$records = [
  'almond-milk' => [
    'almond', 'Almond milk',
    'Plant milk',
    'One of three milk choices for the biscuit dough.',
    'Water and ground almonds form the base. Added sugar varies by brand.',
    'Its light nutty flavour works with cocoa.',
    'Use it in place of the soya or rice milk, measuring the full milk quantity just once.',
    'Choose an unflavoured carton and shake before measuring.'
  ],
  'bicarbonate-of-soda' => [
    'soda', 'Bicarbonate of soda',
    'Raising agent',
    'A small measure helps the chocolate biscuits spread and brown.',
    'Sodium bicarbonate is also sold as baking soda.',
    'It reacts with acidic ingredients and gives off gas.',
    'Level the spoon and disperse it through the dry ingredients before adding liquid.',
    'Store tightly closed and dry. Baking powder is a different mixture.'
  ],
  'cocoa-powder' => [
    'cocoa', 'Cocoa powder',
    'Unsweetened cocoa',
    'Cocoa gives the wafers their chocolate flavour and deep colour.',
    'Ground cocoa solids contain fibre and some cocoa butter.',
    'The powder absorbs moisture and adds bitterness to balance the sweet filling.',
    'Break up lumps before mixing with flour and sugar.',
    'Choose unsweetened cocoa rather than a sweetened drinking chocolate mix.'
  ],
  'gluten-free-plain-flour-blend' => [
    'blend', 'Gluten-free plain flour blend',
    'Alternative flour',
    'The flour alternative for the gluten-free variation.',
    'Blends combine flours and starches in different proportions.',
    'The mix affects how firmly the biscuits hold together.',
    'Replace the plain flour by volume. The book pairs this variation with xanthan gum.',
    'Check the blend for added gums and follow its baking guidance.'
  ],
  'icing-sugar' => [
    'icing', 'Icing sugar',
    'Finely powdered sugar',
    'Sweetens and thickens the vanilla filling.',
    'Finely ground sugar may include a little starch to prevent clumping.',
    'Its fine texture gives the filling a smooth finish.',
    'Mix into the whipped fats at low speed before beating until light.',
    'Keep dry and sift out any hard lumps before mixing.'
  ],
  'plain-flour' => [
    'flour', 'Plain flour',
    'Wheat flour',
    'Forms the main structure of the chocolate biscuits.',
    'Wheat flour contains starch and gluten-forming proteins.',
    'Moisture binds the flour into a dough that can be shaped.',
    'Spoon into the cup and level the top without packing down.',
    'Choose plain or all-purpose flour. Self-raising flour includes extra raising agents.'
  ],
  'rice-milk' => [
    'rice', 'Rice milk',
    'Plant milk',
    'A rice-based alternative for moistening the biscuit dough.',
    'Rice drinks contain water and carbohydrates from rice.',
    'The thin consistency distributes easily through the dough.',
    'Use the listed milk amount once, choosing rice in place of almond or soya.',
    'Choose an unflavoured drink and check whether sugar has been added.'
  ],
  'salt' => [
    'salt', 'Salt',
    'Seasoning',
    'Balances the sweetness of the chocolate wafers.',
    'Table salt consists mainly of sodium chloride.',
    'Fine grains disperse evenly in a small batch.',
    'Level the teaspoon measure and mix with the flour and cocoa.',
    'Use fine salt for the recorded spoon measure. Coarse flakes pack differently.'
  ],
  'soya-milk' => [
    'milk', 'Soya milk',
    'Plant milk',
    'A liquid option for bringing the biscuit dough together.',
    'Soya drinks provide water and soya protein.',
    'A plain drink moistens the mixture without adding another flavour.',
    'Choose one milk and add it with the margarine and vanilla.',
    'Shake the carton first and follow its instructions after opening.'
  ],
  'sugar' => [
    'sugar', 'Sugar',
    'Granulated sugar',
    'Sweetens the cocoa dough and helps the edges crisp.',
    'Granulated sugar is primarily sucrose.',
    'The crystals affect spread and texture as the biscuits bake.',
    'Combine with the other dry ingredients in the food processor.',
    'Keep in a dry container. Reserve the finer icing sugar for the filling.'
  ],
  'vanilla-extract' => [
    'vanilla', 'Vanilla extract',
    'Flavouring',
    'Flavours both the biscuits and their filling.',
    'Extract carries aromatic compounds from vanilla beans in a liquid base.',
    'Its aroma softens the bitter edge of cocoa.',
    'Measure the dough and filling portions separately. Add the second portion with the icing sugar.',
    'Choose pure extract for the book version and keep the bottle tightly closed.'
  ],
  'vegan-margarine' => [
    'margarine', 'Vegan margarine',
    'Plant-based fat',
    'Used in both the chocolate dough and vanilla filling.',
    'An emulsion of plant oils and water, with proportions that vary by product.',
    'Fat helps make the wafers tender and the filling soft.',
    'Keep the filling portion separate and beat it with the shortening.',
    'Choose a baking margarine. Very soft spreads can change how far the biscuits spread.'
  ],
  'vegetable-shortening' => [
    'shortening', 'Vegetable shortening',
    'Solid vegetable fat',
    'Gives the whipped filling enough body to hold its shape.',
    'Shortening is mostly fat, with less water than margarine.',
    'It traps air when beaten and gives the filling a light texture.',
    'Beat with the filling portion of margarine before adding the icing sugar.',
    'Look for non-hydrogenated shortening and store as directed on the pack.'
  ],
  'xanthan-gum' => [
    'xanthan', 'Xanthan gum',
    'Binder',
    'Used only in the gluten-free version of the biscuit dough.',
    'A carbohydrate produced by fermentation that thickens liquids.',
    'A small amount helps the gluten-free dough hold together.',
    'Mix evenly with the gluten-free flour blend before adding the liquids. Omit for plain wheat flour.',
    'Use a level measuring spoon and keep the powder dry.'
  ],
];
if ($slug !== '' && !isset($records[$slug])) {
  http_response_code(404);
  exit;
}
$aliases = ['soda'=>'baking soda', 'icing'=>'powdered sugar', 'flour'=>'all-purpose flour', 'milk'=>'soy milk', 'blend'=>'gluten free flour', 'xanthan'=>'gluten free binder'];
$headings = ['Nutrition & composition', 'Culinary characteristics', 'Uses & preparation', 'Selection, storage & considerations'];
$escape = static fn(string $text): string => htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
$detail = $path === '/baseline-recipe-box/recipes/chloe-os';
?>
<!doctype html>
<html lang="en-GB" data-app="recipe-box">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= $slug ? $escape($records[$slug][1]) . ' · ' : '' ?><?= $detail ? 'Chloe O’s · ' : ($library ? 'Ingredient Library · ' : 'Recipes · ') ?>The Recipe Cupboard · Baseline Lifestyle</title>
<link href="/sitewide/css/baseline-themes.css?v=sha256-8c5f16de6e3950ba" rel="stylesheet"/>
<link href="/sitewide/css/baseline-sitewide.css?v=sha256-9644105d071a6be9" rel="stylesheet"/>
<link href="/sitewide/css/baseline-protected-access.css?v=sha256-f0872cec143e266f" rel="stylesheet" data-protected-access-style="true"/>
<link href="/sitewide/css/baseline-protected-key-placement.css?v=sha256-e0839b73db9f29a3" rel="stylesheet" data-protected-key-placement="true"/>
<link href="/sitewide/css/baseline-ui-fixes.css?v=sha256-2bccaec921f1932a" rel="stylesheet" data-baseline-ui-fixes="true"/>
<link rel="stylesheet" href="/sitewide/css/baseline-header-canonical.css?v=sha256-13f05dafda1cf0b4">
<link rel="stylesheet" href="/sitewide/css/baseline-gradient-alignment.css?v=sha256-4de30aaec2f14401">
<link rel="stylesheet" href="/sitewide/css/baseline-recipes.css?v=sha256-32cbd9e2423e84e1">
<link rel="stylesheet" href="/systems/baseline-food-approach/css/baseline-food-ingredient-detail.css?v=CUPBOARD_RECORDS_1">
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
.box-sheet {--food-tab-border:var(--border); --food-tab-bg:var(--card); --food-tab-hover:var(--accent-soft); --food-surface-control:var(--accent-soft); --food-surface-subtle:#fffcf7}
.box-sheet .lib {display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
.box-sheet .food-ingredient-record {background:var(--card);padding:clamp(12px,2vw,24px);border:1px solid var(--border);border-radius:var(--radius-lg)}
.box-sheet .filter-bar {display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-bottom:20px}
.box-sheet .filter-bar :is(select,button) {font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:9px;max-width:100%}
.box-sheet .box-entry[hidden] {display:none!important}
.box-sheet .recipe-method-steps li {margin-block:12px}
.box-sheet .recipe-method-steps .method-amt {background:var(--accent-soft);color:var(--ink)}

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
<?php if (!$slug): ?>
<h1><?= $library ? 'Ingredient Library' : 'Recipes' ?></h1>
<label for="find"><?= $library ? 'Search ingredients' : 'Search recipes by name or ingredient' ?></label>
<input id="find" type="search" placeholder="Try cocoa or vanilla" style="width:100%;padding:12px;margin:8px 0 20px;border:1px solid var(--border);border-radius:var(--radius);font:inherit">
<?php endif; ?>
<?php if ($library): ?>
<section id="ingredients">
<?php if (!$slug): ?>
<div class="filter-bar" aria-label="Ingredient filters">
<label for="cupboardFilter"><strong>Filter ingredients by recipe</strong></label>
<select id="cupboardFilter"><option value="all">All ingredients</option><option value="chloe-os">Chloe O’s</option></select>
<button type="button" class="clear" id="showAll">Show all</button>
<a id="viewRecipe" hidden href="/baseline-recipe-box/recipes/chloe-os">View recipe · Chloe O’s</a>
</div>
<?php else: ?>
<nav class="food-ingredient-actions"><a href="<?= $libraryPath ?>#<?= $records[$slug][0] ?>">Back to Ingredient Library</a></nav>
<?php endif; ?>
<div class="lib">
<?php foreach ($records as $id => $record):
  if ($slug && $slug !== $id) continue;
  [$key, $name, $type, $summary] = $record;
?>
<article id="<?= $key ?>" class="card food-ingredient-record box-entry" data-recipes="chloe-os" data-search="<?= $escape($name . ' ' . $type . ' ' . ($aliases[$key] ?? '')) ?>">
<?php if ($slug): ?>
<h1><?= $escape($name) ?></h1>
<?php else: ?>
<h3><a href="<?= $libraryPath ?>/<?= $id ?>"><?= $escape($name) ?></a></h3>
<?php endif; ?>
<p class="ingredient-type-line"><span class="ingredient-field-label">Type</span><span><?= $escape($type) ?></span></p>
<p class="ingredient-summary"><?= $escape($summary) ?></p>
<div class="ingredient-detail-grid">
<?php foreach ($headings as $i => $heading): ?>
<section class="ingredient-detail-section"><h2><?= $escape($heading) ?></h2><ul><li><?= $escape($record[$i+4]) ?></li></ul></section>
<?php endforeach; ?>
</div>
<p>Used in <a href="/baseline-recipe-box/recipes/chloe-os#ingredients">Chloe O’s</a></p>
</article>
<?php endforeach; ?>
</div>
</section>
<?php else: ?>
<div class="recipe-layout"><div class="recipe-main">
<div class="recipe-landing recipe-overview-columns" id="recipes-landing">
<ul class="recipe-overview-list" role="list">
<li class="recipe-overview-row box-entry" data-ingredients="plain flour sugar cocoa powder salt bicarbonate of soda baking soda vegan margarine soya almond rice milk vanilla extract vegetable shortening icing sugar xanthan gum gluten-free">
<a class="recipe-open" href="/baseline-recipe-box/recipes/chloe-os">Chloe O’s</a>
<span class="recipe-overview-methods" aria-label="Method options"><span class="recipe-overview-icon recipe-overview-tooltip" tabindex="0" role="img" aria-label="Oven" data-tooltip="Oven"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M7 5.5h.1m4 0h.1m4 0h.1"/><rect x="6" y="11" width="12" height="7" rx="1"/><path d="M8 13h8"/></svg></span></span>
</li>
</ul>
</div></div></div>
<?php endif; ?>
<?php if (!$slug): ?>
<p id="empty" role="status" hidden>No matches. Try another search.</p>
<script>
const searchBox = document.getElementById('find');
function filterRecipes(){
  const query = searchBox.value.trim().toLowerCase().replace(/[’']/g,'');
  let found = false;
  document.querySelectorAll('.box-entry').forEach(entry => {
    const words = (entry.dataset.search || entry.textContent + ' ' + (entry.dataset.ingredients || '')).toLowerCase().replace(/[’']/g,'');
    const recipe = document.getElementById('cupboardFilter')?.value || 'all';
    entry.hidden = (recipe !== 'all' && !(entry.dataset.recipes || '').split(' ').includes(recipe)) || !query.split(/\s+/).every(word => words.includes(word));
    if (!entry.hidden) found = true;
  });
  document.getElementById('empty').hidden = found;
}
const filter = document.getElementById('cupboardFilter');
if (filter) {
  const update = () => {
    document.getElementById('viewRecipe').hidden = filter.value === 'all';
    filterRecipes();
  };
  filter.addEventListener('change', update);
  document.getElementById('showAll').addEventListener('click', () => {
    searchBox.value = '';
    filter.value = 'all';
    filter.dispatchEvent(new Event('change', {bubbles:true}));
  });
  window.addEventListener('pageshow', update);
}
searchBox.addEventListener('input', filterRecipes);
window.addEventListener('pageshow', filterRecipes);
</script>
<?php endif; ?>
<?php else: ?>
<article data-static-recipe-shell="1" id="chloe-os" class="recipe card recipe-page recipe-universal-template">
<div class="recipe-title-row"><h1>Chloe O’s</h1></div>
<div class="recipe-meta-row" data-static-recipe-shell="1"><div class="recipe-meta-summary">
<span class="recipe-meta-item"><span class="recipe-meta-key">Batch:</span> <span class="recipe-meta-value recipe-batch-meta-value">1×</span></span>
</div></div>
<div class="recipe-viewbar print-hide"><div class="recipe-subtabs print-hide" data-static-recipe-shell="1" role="tablist" aria-label="Recipe views"><button type="button" class="recipe-subtab" data-recipe-subtab="standard" role="tab" aria-selected="true" aria-label="Recipe">Recipe</button><button type="button" class="recipe-subtab" data-recipe-subtab="details" role="tab" aria-selected="false">Details</button><button type="button" class="recipe-subtab" data-recipe-subtab="guidance" role="tab" aria-selected="false">Guidance</button><button type="button" class="recipe-subtab" data-recipe-subtab="show-all" role="tab" aria-selected="false">Show All</button></div><button type="button" class="recipe-adjustments-toggle print-hide" data-static-recipe-shell="1" aria-expanded="false">Adjustments</button></div>
<div class="recipe-edit-options recipe-adjustments-panel print-hide" data-static-recipe-shell="1" hidden>
<div class="multiplier recipe-controls recipe-edit-controls" data-static-recipe-controls="1" data-layout-contract="title-batch-measurement-scale">
<div class="recipe-control-row recipe-control-row--batch"><span class="label batch-label">Batch Multiplier</span><div class="bl-number multiplier-input batch-input"><input type="number" min="0" step="any" data-stepper-step="0.5" data-stepper-min="0.5" value="1" inputmode="decimal" class="multiplier-input batch-input" aria-label="Batch multiplier"/><div class="bl-number-stepper" aria-hidden="false"><button type="button" class="bl-step bl-step-up" aria-label="Increase value by 0.5" title="Increase by 0.5"><span aria-hidden="true">&#9650;</span></button><button type="button" class="bl-step bl-step-down" aria-label="Decrease value by 0.5" title="Decrease by 0.5"><span aria-hidden="true">&#9660;</span></button></div></div><button type="button" class="apply recipe-apply batch-apply" aria-label="Apply batch multiplier changes" data-mobile-batch-apply="1">Apply</button></div>
<div class="recipe-control-row recipe-control-row--measurement"><span class="label meas-label">Measurement Type</span><select class="measure-select" aria-label="Measurement Type"><option value="standard">Standard Variance</option><option value="weight">Weight</option><option value="volume">Volume</option><option value="cups">Measuring Cups &amp; Spoons</option></select><button type="button" class="reset">Reset</button></div>
<div class="scale-block"><button type="button" class="scale-toggle" aria-expanded="false">Scale By Ingredient</button><div class="multiplier scale-tools" hidden><span class="label">Use:</span><select class="scale-ingredient-select" aria-label="Ingredient"><option value="" selected disabled>Choose ingredient…</option></select><select class="scale-unit-select" aria-label="Unit"><option value="g">g</option><option value="kg">kg</option><option value="ml">ml</option><option value="l">l</option><option value="tsp">tsp</option><option value="tbsp">tbsp</option><option value="cup">cup</option><option value="count">count</option><option value="drop">drop</option></select><input type="number" min="0" step="any" inputmode="decimal" placeholder="Enter Quantity" class="scale-amount-input" aria-label="Ingredient quantity" title="Ingredient quantity"/><button type="button" class="scale-apply">Scale Recipe</button></div><div class="scale-msg note"></div></div>
</div>
<div class="print-summary">Batch quantity: 1 • Measurement: Standard Variance</div>
</div>

<div class="recipe-option-strip recipe-standard-controls print-hide" data-static-recipe-shell="1" data-recipe-view-group="standard"><div class="variant-switcher" data-recipe-variant-rows="1" role="tablist" aria-label="Recipe variance"><button type="button" class="variant-tab" role="tab" data-variant="original" aria-selected="true" tabindex="0">Original</button><button type="button" class="variant-tab" role="tab" data-variant="gluten-free" aria-selected="false" tabindex="-1">Gluten-free</button></div></div>
<div class="recipe-details-intro" data-recipe-view-group="details">
<p>Vegan chocolate sandwich biscuits with vanilla filling.</p>
<p>One batch makes about 18 sandwiches. Chill for 1 hour and bake for 12–14 minutes.</p>
</div>
<div data-recipe-view-group="standard">
<h2 id="ingredients">Ingredients</h2>
<p>Standard Variance uses the book’s measures. Conversions are estimates using a 240 ml cup, 15 ml tablespoon and 5 ml teaspoon.</p>
<p data-recipe-variant-only="gluten-free" hidden>Measure the flour blend by volume. Its weight varies by brand, so Weight mode keeps this measure in cups.</p>
<p class="ing-subhead"><strong>Biscuits</strong></p>
<ul data-ingredients-list>
<li data-recipe-variant-only="original" data-method-step="1" data-ingredient="flour"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="1.25" data-base-max="1.25" data-base-unit="cup">1¼ cups</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="flour" href="/baseline-recipe-box/ingredient-library/plain-flour">plain flour</a></span></span></li>
<li data-recipe-variant-only="gluten-free" hidden data-method-step="1" data-ingredient="blend"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="1.25" data-base-max="1.25" data-base-unit="cup">1¼ cups</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="blend" href="/baseline-recipe-box/ingredient-library/gluten-free-plain-flour-blend">gluten-free plain flour blend</a></span></span></li>
<li data-recipe-variant-only="gluten-free" hidden data-method-step="1" data-ingredient="xanthan"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="tsp">¼ teaspoon</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="xanthan" href="/baseline-recipe-box/ingredient-library/xanthan-gum">xanthan gum</a></span></span></li>
<li data-method-step="2" data-ingredient="sugar"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="1" data-base-max="1" data-base-unit="cup">1 cup</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="sugar" href="/baseline-recipe-box/ingredient-library/sugar">sugar</a></span></span></li>
<li data-method-step="1" data-ingredient="cocoa"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="0.5" data-base-max="0.5" data-base-unit="cup">½ cup</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="cocoa" href="/baseline-recipe-box/ingredient-library/cocoa-powder">unsweetened cocoa powder</a></span></span></li>
<li data-method-step="2" data-ingredient="salt"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="tsp">¼ teaspoon</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="salt" href="/baseline-recipe-box/ingredient-library/salt">fine salt</a></span></span></li>
<li data-method-step="2" data-ingredient="soda"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="tsp">¼ teaspoon</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="soda" href="/baseline-recipe-box/ingredient-library/bicarbonate-of-soda">bicarbonate of soda</a></span></span></li>
<li data-method-step="3" data-ingredient="margarine"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="0.5" data-base-max="0.5" data-base-unit="cup">½ cup</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="margarine" href="/baseline-recipe-box/ingredient-library/vegan-margarine">vegan margarine</a></span></span></li>
<li data-method-step="3" data-ingredient="milk"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="3" data-base-max="3" data-base-unit="tbsp">3 tablespoons</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="milk" href="/baseline-recipe-box/ingredient-library/soya-milk">soya milk</a>, <a href="/baseline-recipe-box/ingredient-library/almond-milk">almond milk</a> or <a href="/baseline-recipe-box/ingredient-library/rice-milk">rice milk</a></span></span></li>
<li data-method-step="3" data-ingredient="vanilla"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="1" data-base-max="1" data-base-unit="tsp">1 teaspoon</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="vanilla" href="/baseline-recipe-box/ingredient-library/vanilla-extract">pure vanilla extract</a></span></span></li>
</ul>
<p class="ing-subhead"><strong>Vanilla filling</strong></p>
<ul data-ingredients-list>
<li data-method-step="7" data-ingredient="shortening"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="cup">¼ cup</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="shortening" href="/baseline-recipe-box/ingredient-library/vegetable-shortening">non-hydrogenated vegetable shortening</a></span></span></li>
<li data-method-step="7" data-ingredient="margarine"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="0.25" data-base-max="0.25" data-base-unit="cup">¼ cup</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="margarine" href="/baseline-recipe-box/ingredient-library/vegan-margarine">vegan margarine</a></span></span></li>
<li data-method-step="8" data-ingredient="icing"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="2" data-base-max="2" data-base-unit="cup">2 cups</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="icing" href="/baseline-recipe-box/ingredient-library/icing-sugar">icing sugar</a></span></span></li>
<li data-method-step="8" data-ingredient="vanilla"><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity"><span class="amt" data-base-min="1" data-base-max="1" data-base-unit="tsp">1 teaspoon</span></span><span class="recipe-ingredient-name"> <a class="ing-link" data-ingredient="vanilla" href="/baseline-recipe-box/ingredient-library/vanilla-extract">pure vanilla extract</a></span></span></li>
</ul>
<h2 id="method">Method</h2>
<ol class="recipe-method-steps" role="list">
<li><strong class="recipe-method-action">Start the dry mix.</strong> Add the flour and cocoa to the food processor.<span data-recipe-variant-only="gluten-free" hidden> Add the xanthan gum and pulse briefly to distribute it through the blend.</span></li>
<li><strong class="recipe-method-action">Combine the dry ingredients.</strong> Add the sugar, salt and bicarbonate of soda. Pulse until the mixture is evenly coloured.</li>
<li><strong class="recipe-method-action">Bring the dough together.</strong> Add the biscuit portion of margarine, your chosen milk and the vanilla. Pulse just until the dough starts to clump.</li>
<li><strong class="recipe-method-action">Knead and chill.</strong> Tip the dough into a bowl and knead briefly to work in any dry patches. Cover and refrigerate for 1 hour.</li>
<li><strong class="recipe-method-action">Shape the biscuits.</strong> Heat the oven to 175°C conventional (350°F). Line two large trays with baking parchment. Roll heaped teaspoons of dough into balls, space them 7.5 cm apart and flatten to 6 mm thick.</li>
<li><strong class="recipe-method-action">Bake and cool.</strong> Bake for 12–14 minutes. Leave the biscuits on the trays until completely cool.</li>
<li><strong class="recipe-method-action">Start the filling.</strong> Beat the shortening and the remaining margarine together until fluffy.</li>
<li><strong class="recipe-method-action">Whip the filling.</strong> Mix in the icing sugar and vanilla on low speed. Increase to high and beat for 2 minutes.</li>
<li><strong class="recipe-method-action">Assemble.</strong> Spread filling on the flat side of one biscuit. Press a second biscuit gently on top, flat side in. Repeat with the remaining biscuits.</li>
</ol>
</div>
<div class="recipe-view-hidden" data-recipe-view-group="guidance">
<h2 id="guidance">Storage</h2>
<p><strong>Make ahead.</strong> The book suggests refrigerating the covered dough for up to a week or freezing it for up to a month.</p>
<small>Adapted from <cite>Chloe’s Vegan Desserts</cite>, “Chloe O’s”, pp. 65–67.</small>
</div>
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
