import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { managedAssets, syncSharedAssets, versionedAssetUrl } from '../tools/shared-asset-versions.mjs';

const root = process.cwd();
const staticSystemNames = [
  'baseline-badminton-session',
  'baseline-fitness',
  'baseline-food-approach',
  'baseline-recreation',
  'baseline-massage',
  'baseline-natural-skincare',
  'baseline-psychology'
];
const systemNames = [...staticSystemNames, 'baseline-recipe-box'];
const ignoredWalkDirectories = new Set(['.git','node_modules','playwright-report','test-results']);

function walk(directory, output = []) {
  for (const entry of fs.readdirSync(directory, { withFileTypes:true })) {
    if (ignoredWalkDirectories.has(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(full, output);
    else output.push(full);
  }
  return output;
}

test('runtime systems have one canonical owner and no root shadow folders', () => {
  const forbiddenRootFolders = ['api','games','css','js','rules','scripts', ...systemNames];
  for (const shadow of forbiddenRootFolders) {
    assert.equal(fs.existsSync(path.join(root, shadow)), false, `obsolete root folder remains: ${shadow}`);
  }
  assert.equal(fs.existsSync(path.join(root, 'docs')), true, 'root docs folder is the canonical documentation home');
  for (const file of walk(path.join(root, 'docs'))) {
    assert.match(file, /\.md$/i, `docs must remain documentation-only: ${path.relative(root,file)}`);
  }
  assert.equal(fs.existsSync(path.join(root, 'systems/baseline-recreation/games')), true);
  assert.deepEqual(
    fs.readdirSync(path.join(root, 'systems'), { withFileTypes:true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort(),
    [...systemNames].sort()
  );
});

test('each primary system page lives inside its owning system folder', () => {
  for (const system of systemNames) {
    assert.equal(
      fs.existsSync(path.join(root, 'systems', system, `${system}.${system === "baseline-recipe-box" ? "php" : "html"}`)),
      true,
      `${system} is missing its canonical page entry`
    );
  }
});

test('Fitness My Body is routed through the canonical Fitness system', () => {
  const htaccess = fs.readFileSync(path.join(root, '.htaccess'), 'utf8');
  const canonicalRule = 'RewriteRule ^baseline-fitness/(system|workout-routine|library|exercise-library|achievements|my-plan|my-body)/?$ systems/baseline-fitness/baseline-fitness.html [L,QSA]';
  assert.ok(htaccess.includes(canonicalRule), 'Fitness My Body is missing from the canonical system route');
  assert.equal(fs.existsSync(path.join(root, 'baseline-fitness/my-body/index.php')), false);
});

test('inactive change templates are absent', () => {
  const templates = walk(root)
    .filter((file) => path.basename(file) === 'change-template.md')
    .map((file) => path.relative(root, file));
  assert.deepEqual(templates, []);
});

test('obsolete Massage route copies are absent and the canonical router is retained', () => {
  for (const name of ['system','types','library','planner','ROUTING-README.txt']) {
    assert.equal(fs.existsSync(path.join(root, 'systems/baseline-massage', name)), false, `obsolete Massage file remains: ${name}`);
  }
  const router = fs.readFileSync(path.join(root, 'systems/baseline-massage/.htaccess'), 'utf8');
  assert.match(router, /RewriteRule \^baseline-massage\\\.html\$ \/sitewide\/page-shell\.php\?page=massage \[L,QSA\]/);
});

test('runtime source contains no unresolved merge conflicts', () => {
  const sourceExtensions = new Set(['.html','.css','.js','.mjs','.cjs','.php']);
  const conflicts = [];
  for (const file of walk(root)) {
    if (!sourceExtensions.has(path.extname(file).toLowerCase())) continue;
    const source = fs.readFileSync(file, 'utf8');
    if (/^(?:<<<<<<<|=======|>>>>>>>)/m.test(source)) conflicts.push(path.relative(root,file));
  }
  assert.deepEqual(conflicts, []);
});

test('runtime code and page files do not contain exact duplicate copies', () => {
  const runtimeExtensions = new Set(['.html','.css','.js','.mjs','.cjs','.php']);
  const groups = new Map();
  for (const file of walk(root)) {
    if (!runtimeExtensions.has(path.extname(file).toLowerCase())) continue;
    const data = fs.readFileSync(file);
    if (data.length === 0) continue;
    const key = `${data.length}:${crypto.createHash('sha256').update(data).digest('hex')}`;
    const list = groups.get(key) || [];
    list.push(path.relative(root,file));
    groups.set(key,list);
  }
  const duplicates = [...groups.values()].filter((items) => items.length > 1);
  assert.deepEqual(duplicates, []);
});

test('generated development artifacts are excluded by repository rules', () => {
  const ignoredEntries = new Set(
    fs.readFileSync(path.join(root, '.gitignore'), 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
  );
  for (const name of ['node_modules/','playwright-report/','test-results/','/Saved Data/','/Runtime/']) {
    assert.equal(ignoredEntries.has(name), true, `${name} is missing from .gitignore`);
  }
});

test('large page styling is owned by canonical system stylesheets', () => {
  const expectations = [
    ['baseline-fitness', '/systems/baseline-fitness/css/baseline-fitness.css'],
    ['baseline-food-approach', '/systems/baseline-food-approach/css/baseline-food-approach.css'],
    ['baseline-recreation', '/systems/baseline-recreation/css/baseline-recreation.css'],
    ['baseline-massage', '/systems/baseline-massage/css/baseline-massage.css'],
    ['baseline-natural-skincare', '/systems/baseline-natural-skincare/css/baseline-natural-skincare.css'],
    ['baseline-psychology', '/systems/baseline-psychology/css/baseline-psychology.css']
  ];
  for (const [system, href] of expectations) {
    const html = fs.readFileSync(path.join(root, 'systems', system, `${system}.html`), 'utf8');
    assert.ok(html.includes(href), `${system} does not load its canonical stylesheet`);
    const inlineCss = [...html.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi)]
      .reduce((total, match) => total + match[1].trim().length, 0);
    assert.ok(inlineCss < 1000, `${system} still contains a large competing inline stylesheet`);
  }
});


test('security and performance repairs stay in place', () => {
  const runtimeExtensions = new Set(['.html','.css','.js','.mjs','.cjs','.php']);
  for (const file of walk(root)) {
    if (!runtimeExtensions.has(path.extname(file).toLowerCase())) continue;
    const source = fs.readFileSync(file, 'utf8');
    assert.equal(
      /\/systems\/([^/'"]+)\/systems\/\1\//.test(source),
      false,
      `duplicated system path remains in ${path.relative(root,file)}`
    );
  }

  const fitnessHtml = fs.readFileSync(path.join(root, 'systems/baseline-fitness/baseline-fitness.html'), 'utf8');
  for (const [attribute, asset] of [['href', '/sitewide/css/baseline-voice.css'], ['src', '/sitewide/js/baseline-voice.js']]) {
    const references = [...fitnessHtml.matchAll(/\b(href|src)=["']([^"']+)["']/g)]
      .filter(([, name, url]) => name === attribute && url.split('?')[0] === asset)
      .map(([, , url]) => url);
    assert.equal(references.length, 1, asset);
    assert.ok(new URL(references[0], 'https://example.org').searchParams.get('v')?.trim(), asset);
  }
  assert.equal(fitnessHtml.includes('/systems/baseline-fitness/css/baseline-voice.css'), false);
  assert.equal(fitnessHtml.includes('/systems/baseline-fitness/js/baseline-voice.js'), false);
  assert.equal(fs.existsSync(path.join(root, 'systems/baseline-fitness/css/baseline-voice.css')), false);
  assert.equal(fs.existsSync(path.join(root, 'systems/baseline-fitness/js/baseline-voice.js')), false);
  assert.equal(fitnessHtml.includes('/sitewide/css/baseline-recipes.css'), false);

  const massageHtml = fs.readFileSync(path.join(root, 'systems/baseline-massage/baseline-massage.html'), 'utf8');
  assert.equal(massageHtml.includes('/sitewide/css/baseline-recipes.css'), false);
  assert.equal(massageHtml.includes('/sitewide/js/baseline-tabs.js'), false);

  const homeHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.equal(homeHtml.includes('/sitewide/js/baseline-ingredient-profiles.js'), false);
  assert.equal(homeHtml.includes('/sitewide/js/baseline-tabs.js'), false);

  const forgotPassword = fs.readFileSync(path.join(root, 'sitewide/api/forgot_password.php'), 'utf8');
  assert.equal(forgotPassword.includes('resetUrl'), false);
  assert.equal(forgotPassword.includes('fallback_link'), false);
});

test('primary pages expose canonical discovery metadata and a level-one heading', () => {
  const pages = [
    ['index.html', 'https://baselinelifestyle.org/'],
    ...staticSystemNames.map((system) => [
      path.join('systems', system, `${system}.html`),
      `https://baselinelifestyle.org/${system}/system`
    ])
  ];

  for (const [relativePath, canonical] of pages) {
    const html = fs.readFileSync(path.join(root, relativePath), 'utf8');
    assert.match(html, /<meta[^>]+name=["']description["'][^>]*>/i, `${relativePath} is missing a description`);
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `${relativePath} has the wrong canonical URL`);
    const headings = html.match(/<h1\b[^>]*>|<[^>]+role=["']heading["'][^>]+aria-level=["']1["'][^>]*>/gi) || [];
    assert.equal(headings.length, 1, `${relativePath} must expose exactly one level-one heading`);
  }
});

test('database schemas are versioned instead of rebuilt on every API request', () => {
  const config = fs.readFileSync(path.join(root, 'sitewide/api/config.php'), 'utf8');
  const database = fs.readFileSync(path.join(root, 'sitewide/api/database.php'), 'utf8');
  assert.ok(config.includes("require_once __DIR__ . '/database.php'"));
  assert.ok(database.includes('bl_apply_core_schema($pdo);'));
  assert.equal(database.includes('bl_ensure_schema($pdo);'), false);

  const fitnessSchema = fs.readFileSync(path.join(root, 'systems/baseline-fitness/api/schema.php'), 'utf8');
  const gamesSchema = fs.readFileSync(path.join(root, 'systems/baseline-recreation/api/schema.php'), 'utf8');
  const badmintonApi = fs.readFileSync(path.join(root, 'systems/baseline-badminton-session/api/badminton_session.php'), 'utf8');
  assert.ok(fitnessSchema.includes("bl_apply_schema_migration($db, 'fitness', 1"));
  assert.ok(gamesSchema.includes("bl_apply_schema_migration($db, 'games_hub', 1"));
  assert.ok(badmintonApi.includes("bl_apply_schema_migration($db, 'badminton_session', 1"));
});


test('home index uses one six-strip system layout with the agreed order and copy', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'sitewide/css/baseline-home.css'), 'utf8');
  const themes = fs.readFileSync(path.join(root, 'sitewide/css/baseline-themes.css'), 'utf8');

  const expected = [
    ['Baseline Food Approach', 'Vegan &amp; gluten-free food system with recipes focused on health and wellbeing.'],
    ['Baseline Massage', 'Grounded bodywork for muscular tension, recovery, comfort, and regulation.'],
    ['Baseline Personal Care', 'Natural products and recipes for the body and appearance.'],
    ['Baseline Fitness', 'Structured physical training covering calisthenics, cardio, flexibility and sport.'],
    ['Baseline Badminton Session', 'Organised play with generated matchups and alterations prioritising balanced competition.'],
    ['Baseline Recreation', 'Dedicated space for restoration, cognitive challenge and linked progression.']
  ];

  let previous = -1;
  for (const [title, descriptor] of expected) {
    const position = html.indexOf(`aria-label="${title}"`);
    assert.ok(position > previous, `${title} is missing or out of order`);
    assert.ok(html.includes(descriptor), `${title} descriptor is not the agreed copy`);
    previous = position;
  }

  assert.equal((html.match(/class="system-lane /g) || []).length, 6);
  for (const obsolete of ['home-panels','home-panel--play','view-arrow','toBadmintonView','toSystemsView','blEmbed','blEmbedFrame','baselineHomeView']) {
    assert.equal(html.includes(obsolete), false, `obsolete index view-switching markup remains: ${obsolete}`);
    assert.equal(css.includes(obsolete), false, `obsolete index view-switching CSS remains: ${obsolete}`);
  }

  assert.ok(css.includes('--home-surface:transparent;'));
  assert.ok(css.includes('.system-lane + .system-lane{'));
  assert.ok(css.includes('border-top:2px solid var(--home-divider);'));
  assert.ok(css.includes('border:0;'));
  assert.ok(css.includes('gap:.28em;'));
  assert.ok(css.includes('min-height:78px'));
  assert.ok(themes.includes('--scroll-track: #303036;'));
  assert.ok(themes.includes('--scroll-thumb: #62626c;'));
  assert.ok(themes.includes('--scroll-thumb-hover: #777782;'));
  assert.equal(css.includes('#bl-auth-flyout'), false, 'index stylesheet must not override the shared Account flyout');
  assert.equal(css.includes('#bl-beats-flyout'), false, 'index stylesheet must not retain dead Binaural flyout rules');
});

test('primary entry pages use one version key per static CSS and JavaScript asset', () => {
  const entries = [
    'index.html',
    'systems/baseline-food-approach/baseline-food-approach.html',
    'systems/baseline-massage/baseline-massage.html',
    'systems/baseline-natural-skincare/baseline-natural-skincare.html',
    'systems/baseline-psychology/baseline-psychology.html',
    'systems/baseline-badminton-session/baseline-badminton-session.html',
    'systems/baseline-fitness/baseline-fitness.html',
    'systems/baseline-recreation/baseline-recreation.html'
  ];

  for (const relative of entries) {
    const source = fs.readFileSync(path.join(root, relative), 'utf8');
    for (const match of source.matchAll(/(?:src|href)=["']([^"']+\.(?:css|js)\?[^"']+)["']/gi)) {
      const asset = match[1].replaceAll('&amp;', '&');
      const query = asset.slice(asset.indexOf('?') + 1);
      const parameters = query.split('&').filter(Boolean);
      assert.equal(parameters.length, 1, relative + ' has stacked static-asset cache parameters: ' + asset);
      assert.match(parameters[0], /^v=[A-Za-z0-9._-]+$/, relative + ' static assets must use one v= build key: ' + asset);
    }
  }

  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(home, /baseline-home\.css\?v=[A-Za-z0-9._-]+/);
});

test('Baseline Personal Care is the visible system name while the existing route stays compatible', () => {
  const retiredSystemName = ['Baseline','Natural','Skincare'].join(' ');
  const retiredFavorites = ['Baseline','Skincare','Favorites'].join(' ');
  const publicRuntimeExtensions = new Set(['.html','.css','.js','.mjs','.cjs','.php']);
  const publicRuntimeFiles = [
    path.join(root, 'index.html'),
    ...walk(path.join(root, 'sitewide')),
    ...walk(path.join(root, 'systems'))
  ].filter((file) => publicRuntimeExtensions.has(path.extname(file).toLowerCase()));

  for (const file of publicRuntimeFiles) {
    const source = fs.readFileSync(file, 'utf8');
    const relativePath = path.relative(root, file);
    assert.equal(source.includes(retiredSystemName), false, `retired visible name remains in ${relativePath}`);
    assert.equal(source.includes(retiredFavorites), false, `retired favourites label remains in ${relativePath}`);
  }

  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const personalCare = fs.readFileSync(path.join(root, 'systems/baseline-natural-skincare/baseline-natural-skincare.html'), 'utf8');
  const shared = fs.readFileSync(path.join(root, 'sitewide/js/baseline-shared.js'), 'utf8');
  assert.ok(home.includes('Baseline Personal Care'));
  assert.ok(personalCare.includes('<title>Baseline Personal Care</title>'));
  assert.ok(personalCare.includes('<h1 class="title">Baseline Personal Care</h1>'));
  assert.ok(shared.includes("['/baseline-natural-skincare/system','Baseline Personal Care']"));
  assert.ok(home.includes('href="/baseline-natural-skincare/system"'), 'existing Personal Care route compatibility must be retained');
});


test('sitewide Contact control opens one themed shared flyout before Account', () => {
  const shared = fs.readFileSync(path.join(root, 'sitewide/js/baseline-shared.js'), 'utf8');
  const sitewideCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-sitewide.css'), 'utf8');
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

  assert.ok(shared.includes("BASELINE_CONTACT_ICON_SVG"));
  assert.ok(shared.includes("'bl-contact-toggle'"));
  assert.ok(shared.includes("ariaLabel:'Contact Baseline Lifestyle'"));
  assert.ok(shared.includes("function setupContactFlyout()"));
  assert.ok(shared.includes("fly.id = 'bl-contact-flyout'"));
  assert.ok(shared.includes("Want to ask a question, share thoughts, or suggest ideas for future additions? I’d like to hear from you."));
  assert.ok(shared.includes('class="bl-contact-email-icon"'));
  assert.ok(shared.includes("mailto:contact@baselinelifestyle.org"));
  assert.ok(shared.includes(">contact@baselinelifestyle.org</a>"));
  assert.equal(shared.includes("href:'/contact/'"), false, 'Contact must open a panel rather than navigate to a Contact page');
  assert.ok(shared.includes("control.setAttribute('aria-label', ariaLabel)"));

  const controlsStart = shared.indexOf('function ensureRightControls(container)');
  const controlsEnd = shared.indexOf('function closePagesMenu', controlsStart);
  const controls = shared.slice(controlsStart, controlsEnd);
  assert.ok(controlsStart >= 0 && controlsEnd > controlsStart);
  assert.equal((controls.match(/'bl-contact-toggle'/g) || []).length, 1, 'Contact must have one shared control owner');
  assert.ok(controls.indexOf("'bl-beats-toggle'") < controls.indexOf("'bl-contact-toggle'"));
  assert.ok(controls.indexOf("'bl-contact-toggle'") < controls.indexOf("'bl-auth-toggle'"));

  assert.ok(sitewideCss.includes('#bl-contact-toggle'));
  assert.ok(sitewideCss.includes('body[data-app="home"] #bl-contact-toggle'));
  assert.ok(sitewideCss.includes('#bl-contact-flyout .bl-contact-copy'));
  assert.ok(sitewideCss.includes('#bl-contact-flyout .bl-contact-email-row'));
  assert.ok(sitewideCss.includes('#bl-contact-flyout .bl-contact-email-icon'));
  assert.ok(sitewideCss.includes('#bl-contact-flyout .bl-contact-email'));
  assert.ok(sitewideCss.includes('body[data-app] #bl-contact-flyout .card'));
  assert.equal(sitewideCss.includes('body[data-app="home"] #bl-beats-toggle'), false, 'Home Binaural absence must be owned by shared JS, not hidden by CSS');
  assert.equal(home.split('id="bl-contact-toggle"').length,2,'Home must ship exactly one generated Contact control');
  assert.ok(home.indexOf('id="bl-contact-toggle"') < home.indexOf('id="bl-auth-toggle"'));
  assert.equal(fs.existsSync(path.join(root, 'contact/index.html')), false, 'Contact must not have a standalone page');
});




test('desktop header utility icons have consistent breathing room and vertical alignment', () => {
  const sitewideCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-sitewide.css'), 'utf8');
  const headerCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-header-canonical.css'), 'utf8');

  assert.ok(
    sitewideCss.includes('gap:10px !important;'),
    'desktop shared header controls must keep a 10px icon-label gap'
  );
  assert.ok(
    sitewideCss.includes('flex:0 0 22px !important;'),
    'desktop utility icons must use a fixed square for optical alignment'
  );
  assert.ok(
    sitewideCss.includes('#bl-contact-toggle .bl-btn-label'),
    'Contact must use the same label alignment contract as the other utilities'
  );
  assert.ok(
    headerCss.includes('gap:10px!important;'),
    'canonical system headers must preserve the same desktop icon-label gap'
  );
  assert.ok(
    headerCss.includes('#bl-contact-toggle .bl-btn-label'),
    'canonical system headers must align Contact consistently with Account and Binaural'
  );
});
test('canonical header keeps desktop Pages dropdown overflow in one selector authority', () => {
  const headerCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-header-canonical.css'), 'utf8');
  const earlyStart = headerCss.indexOf('20260606_mobile_banner_trackcoin_controls');
  const mobileStart = headerCss.indexOf('@media (max-width:900px)', earlyStart);
  const earlyDesktopBlock = headerCss.slice(earlyStart, mobileStart);
  assert.doesNotMatch(
    earlyDesktopBlock,
    /\.bl-homebar,\s*\.bl-homebar-inner,\s*\.bl-pages-dd\s*\{\s*overflow:visible!important;/,
    'desktop Pages dropdown overflow must not be duplicated in the earlier banner rule'
  );
  assert.match(
    headerCss,
    /20260607_content_sized_banner_dropdown[\s\S]*?\.bl-pages-dd\{[\s\S]*?overflow:visible!important;/,
    'Pages dropdown must retain its canonical content-sized overflow rule'
  );
});

test('mobile header keeps branding visible through one consolidated utility menu', () => {
  const shared = fs.readFileSync(path.join(root, 'sitewide/js/baseline-shared.js'), 'utf8');
  const sitewideCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-sitewide.css'), 'utf8');
  const headerCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-header-canonical.css'), 'utf8');
  const homeCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-home.css'), 'utf8');
  const protectedAccessCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-protected-access.css'), 'utf8');
  const protectedKeyCss = fs.readFileSync(path.join(root, 'sitewide/css/baseline-protected-key-placement.css'), 'utf8');

  assert.ok(shared.includes("id = 'bl-mobile-actions-toggle'"));
  assert.ok(shared.includes("menu.id = 'bl-mobile-actions-menu'"));
  assert.ok(shared.includes("['blProtectedKey','Protected sections']"));
  assert.ok(shared.includes("['bl-beats-toggle','Binaural']"));
  assert.ok(shared.includes("['bl-contact-toggle','Contact']"));
  assert.ok(shared.includes("['bl-auth-toggle','Account']"));
  const accountOrder = shared.indexOf("['bl-auth-toggle','Account']");
  const protectedOrder = shared.indexOf("['blProtectedKey','Protected sections']");
  const contactOrder = shared.indexOf("['bl-contact-toggle','Contact']");
  assert.ok(accountOrder >= 0 && accountOrder < protectedOrder && protectedOrder < contactOrder, 'mobile menu order must start Account, Protected sections, Contact');
  assert.ok(shared.includes("if(document.contains(target)) target.click()"), 'menu choices must activate the existing panel controls');
  assert.ok(shared.includes("ensureMobileActionsMenu(rightHome)"));
  assert.ok(shared.includes("ensureMobileActionsMenu(right)"));

  assert.ok(sitewideCss.includes('.bl-mobile-actions-menu'));
  assert.ok(sitewideCss.includes('.bl-homebar-right > .bl-mini-btn'));
  assert.ok(
    sitewideCss.includes('@media (min-width:901px){\n  #bl-beats-toggle,\n  #bl-contact-toggle,\n  #bl-auth-toggle{'),
    'late utility visibility authority must be desktop-only so it cannot override the mobile consolidation'
  );
  assert.ok(headerCss.includes('grid-template-areas:"pages right"!important'), 'mobile system header must be one row');
  assert.ok(headerCss.includes('--homebar-h:58px!important'), 'old two-row 106px mobile header must be retired');
  assert.ok(headerCss.includes('.bl-pages-menu .bl-pages-link'));
  assert.ok(headerCss.includes('white-space:nowrap!important'), 'system names must remain on one line');
  assert.ok(homeCss.includes('grid-template-areas:"title controls"'), 'Home must preserve Baseline Lifestyle beside one utility trigger');
  assert.doesNotMatch(homeCss, /\.system-separator/, 'the removed separators must not have any retained styling');
  assert.match(homeCss, /grid-template-columns:52px minmax\(0,1fr\) 52px;/, 'homepage uses equal mirrored side columns');
  assert.ok(
    protectedAccessCss.includes('@media(min-width:901px){\n  html body[data-app="home"] #bl-auth-toggle{\n    display:inline-flex!important;'),
    'Home Account visibility must be desktop-only so mobile uses the consolidated menu'
  );
  assert.match(sitewideCss, /@media\s*\(max-width:\s*900px\)\s*\{\s*\.bl-mobile-actions\s*\{[^}]*\}\s*\.bl-homebar-right > \.bl-mini-btn\s*,[^{}]*\{\s*display:\s*none\s*!important;/, 'system-page utility controls must be hidden by the shared mobile rule');
  assert.doesNotMatch(headerCss, /\.bl-homebar-right > \.bl-mini-btn\s*\{\s*display:\s*none/);
  assert.doesNotMatch(headerCss, /\.bl-topnav\b/, 'the old link rail must not compete with Pages');
  assert.ok(protectedKeyCss.includes('@media (min-width:521px)'), 'protected key first-paint flex must not override the compact mobile grid');
});


test('shared asset consumers use the current content-derived cache keys', () => {
  const result = syncSharedAssets(root);
  assert.deepEqual(result.changes, [], 'run npm run assets:sync after managed asset edits');
  for (const asset of managedAssets) assert.ok(result.counts.get(asset) > 0, asset);
});

test('primary entrypoints load shared scripts and styles once with managed keys', () => {
  const entries = [
    'index.html',
    'systems/baseline-food-approach/baseline-food-approach.html',
    'systems/baseline-massage/baseline-massage.html',
    'systems/baseline-natural-skincare/baseline-natural-skincare.html',
    'systems/baseline-psychology/baseline-psychology.html',
    'systems/baseline-fitness/baseline-fitness.html',
    'systems/baseline-badminton-session/baseline-badminton-session.html',
    'systems/baseline-recreation/baseline-recreation.html'
  ];
  const common = [
    '/sitewide/js/baseline-api.js',
    '/sitewide/js/baseline-store.js',
    '/sitewide/js/baseline-auth.js',
    '/sitewide/css/baseline-protected-access.css',
    '/sitewide/css/baseline-protected-key-placement.css',
    '/sitewide/css/baseline-ui-fixes.css',
    '/sitewide/js/baseline-protected-access.js'
  ];
  const routine = [
    '/sitewide/css/baseline-routine-system.css',
    '/sitewide/js/baseline-routine-system.js',
    '/sitewide/js/baseline-public-routine-viewonly-v4.js',
    '/sitewide/js/baseline-routine-coherence-v12.js'
  ];
  const consumers = new Map();
  for (const entry of entries) {
    const source = fs.readFileSync(path.join(root, entry), 'utf8');
    const header = '/sitewide/css/baseline-header-canonical.css';
    const shared = '/sitewide/css/baseline-sitewide.css';
    assert.equal(source.split(header).length - 1, entry === 'index.html' ? 0 : 1, entry);
    if (entry !== 'index.html') {
      assert.ok(source.includes(versionedAssetUrl(header)), entry);
      assert.ok(source.includes(versionedAssetUrl(shared)), entry);
    }
    const usesRoutine = /\/baseline-(fitness|natural-skincare)\//.test(entry);
    for (const asset of [...common, ...(usesRoutine ? routine : [])]) {
      assert.equal(source.split(versionedAssetUrl(asset)).length, 2, entry + ' should load one current ' + asset);
    }
    for (const match of source.matchAll(/\b(?:src|href)=["'](\/[^"'?]+\.(?:css|js))(?:\?[^"']*)?["']/gi)) {
      const asset = match[1];
      if (!consumers.has(asset)) consumers.set(asset, new Set());
      consumers.get(asset).add(entry);
    }
  }
  for (const [asset, pages] of consumers) {
    if (pages.size > 1) assert.ok(managedAssets.includes(asset), 'Register shared asset ' + asset);
  }
});


test('clean recipe detail routes retain exact recipe identity for Back and Forward restoration', () => {
  const shared = fs.readFileSync(path.join(root, 'sitewide/js/baseline-shared.js'), 'utf8');
  assert.match(
    shared,
    /const recipeDetail = path\.match\(\/\\\/recipes\\\/\(\[\^\\\/\?#\]\+\)\$\/i\);[\s\S]*?return recipePathStateFromLocation\(\) \|\| \{ kind:'tab', tabId:'recipes', raw:path \};/,
    'clean recipe URLs must restore recipe state before falling back to the Recipes overview'
  );
});

test('retired Skincare group UI stylesheet stays removed', () => {
  const retired = path.join(root, 'systems/baseline-natural-skincare/css/skincare-routine-group-ui-v3.css');
  const page = fs.readFileSync(path.join(root, 'systems/baseline-natural-skincare/baseline-natural-skincare.html'), 'utf8');
  assert.equal(fs.existsSync(retired), false, 'unreferenced Skincare group UI stylesheet must stay retired');
  assert.doesNotMatch(page, /skincare-routine-group-ui-v3\.css/);
});
