import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const html=fs.readFileSync('systems/baseline-recreation/baseline-recreation.html','utf8');
const bootstrap=fs.readFileSync('systems/baseline-recreation/js/baseline-recreation.js','utf8');
const optional=fs.readFileSync('systems/baseline-recreation/js/baseline-recreation-loader.js','utf8');
const storageUi=fs.readFileSync('systems/baseline-recreation/js/games-server-storage-ui.js','utf8');
const core=fs.readFileSync('systems/baseline-recreation/js/baseline-recreation-core.js','utf8');
const guard=fs.readFileSync('systems/baseline-recreation/js/baseline-recreation-guard.js','utf8');
const ninjaCss=fs.readFileSync('systems/baseline-recreation/games/baseline-realm/ninja-training/css/ninja-training.css','utf8');
const realmShell=fs.readFileSync('systems/baseline-recreation/games/baseline-realm/shared/css/realm-shell.css','utf8');
const basecampCss=fs.readFileSync('systems/baseline-recreation/games/baseline-realm/basecamp/css/basecamp.css','utf8');
const hubTheme=fs.readFileSync('systems/baseline-recreation/css/recreation-theme.css','utf8');
const rootHtaccess=fs.readFileSync('.htaccess','utf8');

test('Recreation first paint is route-owned before optional modules settle',()=>{
  assert.match(html,/id="baseline-recreation-route-state"/);
  assert.match(html,/setAttribute\('data-initial-section',section\)/);
  assert.doesNotMatch(html,/data-games-hub-boot|baseline:games-hub:visual-ready|visibility:hidden!important/);
  assert.match(core,/BASELINE_RECREATION_INITIAL_RENDER_READY=initialRenderReady/);
  assert.match(optional,/function waitCore\(\)/);
  assert.match(optional,/await Promise\.resolve\(window\.BASELINE_RECREATION_INITIAL_RENDER_READY\)/);
  assert.match(optional,/await Promise\.allSettled\(\[/);
  assert.match(optional,/return loadRealm\(\)\.catch/);
});

test('module entry loads non-blocking storage messaging before optional loaders',()=>{
  const storageIndex=bootstrap.indexOf('games-server-storage-ui.js');
  const optionalIndex=bootstrap.indexOf('baseline-recreation-loader.js');
  assert.ok(storageIndex>=0&&optionalIndex>storageIndex);

  assert.match(storageUi,/Temporary play is active/);
  assert.match(storageUi,/does not overwrite account data/);
  assert.doesNotMatch(storageUi,/blockLockedGameHotkeys|BROWSE_HOTKEYS|stopImmediatePropagation/);
});

test('optional loader keeps normal navigation authoritative and Realm playable',()=>{

  assert.match(optional,/DartsFocusedLoader/);
  assert.match(optional,/data-open-darts-focused/);
  assert.doesNotMatch(optional,/requestIdleCallback|showTab\(|showGame\(|function canProgress/);
  assert.match(optional,/host\.whenSceneReady\(\)/);
  assert.match(optional,/if\(real\(existing\)\) return existing/);
  assert.doesNotMatch(optional,/host\.applyOfflineProgress\(\)|host\.startLoop\(\)|host\.render\(\)/);
  assert.match(optional,/showRealmFailure\(error\)/);
});

test('storage authority owns persistence only and never game controls',()=>{

  assert.match(guard,/canBrowse:\(\)=>true/);
  assert.match(guard,/canPlay:\(\)=>true/);
  assert.match(guard,/canSave:\(\)=>state\.canSave/);
  assert.doesNotMatch(guard,/blockLockedEvent|installStorageGate|fallbackBound|__gamesHubGuard|stopImmediatePropagation/);
  assert.doesNotMatch(guard,/document\.addEventListener\(['"](?:click|submit|keydown)['"]/);
});

test('account-state settlement reboots storage in place without reloading the page',()=>{
  assert.doesNotMatch(guard,/location\.reload\s*\(/);
  assert.match(guard,/document\.addEventListener\('baseline:auth',event=>\{[\s\S]*?if\(state.ready && state.authenticated===authed\)[\s\S]*?if\(bootstrap\(\)&&unsavedCount\(\)\)retryFailedSaves\(\)/);
  assert.match(guard,/function setState\([\s\S]*?emitStorageState\(\);/);
});

test('core remains the sole owner of normal Hub controls',()=>{
  assert.match(core,/BASELINE_RECREATION_CORE_READY = true/);
  assert.match(core,/function wireTabs\(\)/);
  assert.match(core,/event\.target\.closest\('\[data-select-game\]'\)/);
});

test('Basecamp exposes every registered Realm destination through positioned landmarks',()=>{
  for(const landmark of ['ninja-training','workshop','cooking','merchant','exploration','calorie-escape','storage','tactical-operations','party-preparation','campfire-rest']){
    assert.match(html,new RegExp('data-basecamp-landmark="'+landmark+'"'));
    assert.match(basecampCss,new RegExp('data-basecamp-landmark="'+landmark+'"'));
  }
  assert.match(html,/data-realm-view="calorie-escape"/);
  assert.match(html,/data-realm-view="tactical-operations"/);
  assert.match(html,/data-realm-view="workshop" data-workshop-category="cooking"/);
  assert.ok((html.match(/class="realm-location-caption"/g)||[]).length>=10);
});

test('Realm root is not transformed by inherited Recreation card hover effects',()=>{
  assert.match(realmShell,/#ninjaPanel,\s*#ninjaPanel:hover,\s*#ninjaPanel:focus-within\{[\s\S]*?transform:none!important/);
  assert.match(realmShell,/#ninjaPanel #realmSceneFrame\{[\s\S]*?text-rendering:optimizeLegibility/);
});

test('Recreation Indigo theme does not paint Baseline Realm internals',()=>{
  assert.doesNotMatch(hubTheme,/#ninjaPanel/);
  assert.doesNotMatch(hubTheme,/\.jrpg-/);
  assert.doesNotMatch(hubTheme,/\.basecamp-service/);
  assert.doesNotMatch(hubTheme,/\.realm-mini-action|\.realm-close-btn|\.realm-tab-btn/);
});

test('final Realm visual authority preserves visible Ninja action sprite sheets',()=>{
  assert.match(ninjaCss,/is-dash-cut \.ninja-runtime-sprite--runner[\s\S]*?alder-veil-dash\.svg/);
  assert.match(ninjaCss,/is-throwing \.ninja-runtime-sprite--runner[\s\S]*?alder-veil-throw\.svg/);
});

test('final Realm authority guarantees characters and controls',()=>{
  assert.match(ninjaCss,/alder-veil-run\.svg/);
  assert.match(ninjaCss,/mossblade-pursuer\.svg/);
  assert.match(ninjaCss,/pointer-events:auto!important/);
  assert.match(ninjaCss,/animation-play-state:paused!important/);
});

test('JavaScript and CSS use the central revalidation policy',()=>{
  assert.match(rootHtaccess,/<FilesMatch "\\\.\(css\|js\|mjs\)\$">/);
  assert.match(rootHtaccess,/Cache-Control "public, max-age=3600, must-revalidate"/);
  const start=rootHtaccess.indexOf('<FilesMatch "\\.(css|js|mjs)$">');
  const end=rootHtaccess.indexOf('</FilesMatch>',start);
  assert.equal(rootHtaccess.slice(start,end).includes('immutable'),false);
});

test('sitewide Recreation cache upgrade covers clean routes once and uses the same secure epoch',()=>{
  const routeRule=rootHtaccess.match(/RewriteCond\s+%\{REQUEST_URI\}\s+(\S+)\s+\[NC\]\s*\n\s*RewriteCond\s+%\{HTTP_COOKIE\}\s+!(\S+)\s+\[NC\]\s*\n\s*RewriteRule\s+\^\s+-\s+\[E=baseline_recreation_cache_upgrade:1\]/i);
  assert.ok(routeRule,'root cache upgrade must be conditional on route and absent current epoch');
  const routePattern=new RegExp(routeRule[1],'i');
  const cookiePattern=new RegExp(routeRule[2],'i');
  for(const url of [
    '/baseline-recreation','/baseline-recreation/system','/baseline-recreation/games',
    '/baseline-recreation/games/block-grid','/baseline-recreation/puzzles',
    '/baseline-recreation/puzzles/jigsaws/zebras','/baseline-recreation/concepts/stroop-effect',
    '/systems/baseline-recreation/baseline-recreation.html'
  ]) assert.ok(routePattern.test(url),url+' must participate in the sitewide cache upgrade');
  assert.equal(routePattern.test('/baseline-food-approach/system'),false);

  const issued=[...rootHtaccess.matchAll(/Header\s+always\s+add\s+Set-Cookie\s+"(baseline_recreation_epoch=[\w.-]+);([^"]+)"\s+env=(?:REDIRECT_)?baseline_recreation_cache_upgrade/gi)];
  assert.ok(issued.length>0,'root cache upgrade must issue the epoch cookie');
  for(const [,cookie,attributes] of issued){
    assert.equal(cookiePattern.test(cookie),true,'issued cookie must prevent another purge');
    assert.equal(cookiePattern.test('other=1; '+cookie+'; another=2'),true);
    assert.equal(cookiePattern.test(cookie+'-stale'),false,'a different epoch must still upgrade');
    assert.equal(cookiePattern.test('prefix_'+cookie),false,'a different cookie name must not suppress the upgrade');
    assert.match(attributes,/Path=\//i);
    assert.match(attributes,/Secure/i);
    assert.match(attributes,/SameSite=Lax/i);
  }
  assert.match(rootHtaccess,/Header\s+always\s+set\s+Clear-Site-Data\s+"\\"cache\\""\s+env=baseline_recreation_cache_upgrade/i);
});
