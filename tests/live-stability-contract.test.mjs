import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';

const url=path=>new URL(`../${path}`,import.meta.url);
const read=path=>readFileSync(url(path),'utf8');

test('retired live-stability override layer stays physically absent',()=>{
  for(const path of [
    'sitewide/js/baseline-live-stability.js',
    'sitewide/js/baseline-live-stability-core-v3.js',
    'sitewide/css/baseline-live-stability.css',
    'sitewide/js/baseline-tabs.js',
    'sitewide/js/baseline-auth-failsafe.js'
  ]) assert.equal(existsSync(url(path)),false,`${path} must stay deleted`);
});

test('Badminton has one revision-aware server writer and no browser fallback persistence',()=>{
  const badminton=read('systems/baseline-badminton-session/js/baseline-badminton-session.js');
  const server=read('systems/baseline-badminton-session/js/badminton-session-server.js');
  const source=badminton+'\n'+server;
  assert.match(source,/expectedRevision|serverRevision/);
  assert.match(source,/revision_conflict/);
  assert.match(source,/badminton_session\.php/);
  assert.doesNotMatch(source,/localStorage|sessionStorage|indexedDB/);
});

test('clean recipe detail routes use the complete parent applications only',()=>{
  const htaccess=read('.htaccess');
  assert.ok(htaccess.includes('RewriteRule ^baseline-food-approach/recipes/([^/]+)/?$ sitewide/recipe-page.php [L,QSA]'));
  const recipeRoute = read('sitewide/recipe-page.php');
  assert.ok(recipeRoute.includes("file_get_contents(__DIR__ . '/../systems/' . $system . '/' . $system . '.html')"));
  assert.ok(htaccess.includes('RewriteRule ^baseline-natural-skincare/recipes/([^/]+)/?$ sitewide/recipe-page.php [L,QSA]'));
  assert.doesNotMatch(htaccess,/baseline-natural-skincare\/recipes\/\(\[\^\/\]\+\)\/?\$ systems\/baseline-natural-skincare\/recipes\/\$1\.html/);
});

test('Fitness route generation remains canonical without a fallback tab controller',()=>{
  const fitness=read('systems/baseline-fitness/js/baseline-fitness-app.js');
  const structure=read('systems/baseline-fitness/js/fitness-routine-structure-v4.js');
  const shared=read('sitewide/js/baseline-shared.js');
  assert.match(fitness,/const ROUTE_BASE = '\/baseline-fitness'/);
  assert.equal(existsSync(url('systems/baseline-fitness/js/fitness-routine-workspace.js')),false);
  assert.match(structure,/function routeFromPath\(\)/);
  assert.match(structure,/ROUTE_BASE='\/baseline-fitness\/my-routine'/);
  assert.match(shared,/'my-body':'my-body'/);
  assert.match(shared,/library:'library'/);
  assert.equal(existsSync(url('sitewide/js/baseline-tabs.js')),false);
});

test('protected key and Psychology banner geometry are owned by canonical CSS, not a stability patch',()=>{
  const css=read('sitewide/css/baseline-protected-key-placement.css');
  const psychology=read('systems/baseline-psychology/baseline-psychology.html');
  assert.match(css,/> \.bl-protected-key\{order:2/);
  assert.match(psychology,/id="blProtectedKey"/);
  assert.match(psychology,/baseline-protected-key-placement\.css/);
  assert.doesNotMatch(psychology,/baseline-live-stability/);
});

test('retired shop pages and code registration are absent',()=>{
  assert.equal(existsSync(url('systems/charity-shop')),false);
  for(const file of ['sitewide/api/protected_access.php','sitewide/js/baseline-protected-access.js','sitewide/templates/banner.mjs']){
    assert.doesNotMatch(read(file),/charity/i);
  }
  assert.match(read('sitewide/api/protected_access.php'),/baseline_psychology/);
  assert.ok(read('.htaccess').includes('RewriteRule ^(?:baseline-|systems/)?charity-shop(?:/|$) - [G,L,NC]'));
});
