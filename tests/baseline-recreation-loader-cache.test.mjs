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
const realmEntry=fs.readFileSync('systems/baseline-recreation/games/baseline-realm/shared/js/realm-entry.js','utf8');
const basecampCss=fs.readFileSync('systems/baseline-recreation/games/baseline-realm/basecamp/css/basecamp.css','utf8');
const hubTheme=fs.readFileSync('systems/baseline-recreation/css/recreation-theme.css','utf8');
const rootHtaccess=fs.readFileSync('.htaccess','utf8');
const hubHtaccess=fs.readFileSync('systems/baseline-recreation/.htaccess','utf8');

test('HTML loads storage authority, core, then normal modules',()=>{
  const guardIndex=html.indexOf('baseline-recreation-guard.js');
  const coreIndex=html.indexOf('baseline-recreation-core.js');
  const moduleIndex=html.indexOf('baseline-recreation.js');
  assert.ok(guardIndex>=0&&coreIndex>guardIndex&&moduleIndex>coreIndex);
});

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
  assert.match(realmEntry,/sceneReady = sceneRouter\.navigate\(initialScene/);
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

test('Recreation cache refresh policy remains present',()=>{
  const issued = hubHtaccess.match(/Set-Cookie\s+"(baseline_recreation_epoch=[\w.-]+);/i);
  const recognised = hubHtaccess.match(/RewriteCond\s+%\{HTTP_COOKIE\}\s+!(baseline_recreation_epoch=[\w.-]+)\s/i);
  assert.ok(issued && recognised, 'Expected both sides of the cache upgrade');
  assert.equal(recognised[1], issued[1], 'The issued cookie must prevent a second cache purge');
  assert.match(hubHtaccess,/Clear-Site-Data/);
  assert.match(hubHtaccess,/SameSite=Lax/);
});
