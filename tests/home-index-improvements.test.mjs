import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('index has six accessible framed destinations with distinct pictograms', () => {
 const html = read('index.html'), css = read('sitewide/css/baseline-home.css');
 assert.equal((html.match(/class="system-pictogram"/g)||[]).length, 6);
 for(const route of ['food-approach','massage','natural-skincare','fitness','badminton-session','recreation']) assert.match(html,new RegExp('href="/baseline-'+route+'/system"'));
 assert.match(html,/class="home-intro"/);
 assert.match(html,/class="bl-protected-label"/);
 assert.match(css,/HOME-FRAMED-WAYFINDING-20261202/);
 assert.match(css,/#58585e 50%/);
 for(const gradient of ['--food-card-bg','--massage-card-bg','--skin-card-bg','--fitness-card-bg','--badminton-card-bg','--recreation-card-bg']) assert.ok(css.includes(gradient));
});

test('static assets cache without caching account data', () => {
 const ht=read('.htaccess');
 assert.match(ht,/no-store, no-cache, must-revalidate/);
 assert.match(ht,/Cache-Control "public, max-age=3600, must-revalidate"/);
 assert.match(ht,/ExpiresByType text\/css "access plus 1 hour"/);
 assert.match(ht,/webp\|ico\|woff2/);
 assert.match(read('robots.txt'),/Sitemap: https:\/\/baselinelifestyle.org\/sitemap.xml/);
 for(const route of ['food-approach','massage','natural-skincare','fitness','badminton-session','recreation']) assert.ok(read('sitemap.xml').includes('/baseline-'+route+'/system'));
});

test('noncritical scripts are deferred in dependency order', () => {
 for(const route of ['index.html','systems/baseline-food-approach/baseline-food-approach.html']) assert.ok((read(route).match(/<script defer src="/g)||[]).length>=5);
 assert.match(read('systems/baseline-fitness/baseline-fitness.html'),/<script defer="defer" src="/);
});

test('homepage icons use six distinct, recognisable SVGs and explicit high-contrast colours', () => {
 const html = read('index.html'), css = read('sitewide/css/baseline-home.css');
 const matches = [...html.matchAll(/<section class="system-lane system-lane--([a-z]+)"[\\s\\S]*?<span class="system-pictogram" aria-hidden="true">([\\s\\S]*?)<\\/span>/g)];
 assert.equal(matches.length,6);
 const expected = ['food','massage','skin','fitness','badminton','recreation'];
 assert.deepEqual(matches.map(m => m[1]), expected);
 for(const [,name,svg] of matches){
  assert.match(svg,new RegExp('data-pictogram="'+name+'"'));
  assert.match(svg,/viewBox="0 0 64 64"/);
  assert.match(svg,/<path /);
 }
 assert.match(matches[0][2],/<ellipse /); // bowl and spoon
 assert.match(matches[1][2],/<circle /); // client between two hands
 assert.match(matches[2][2],/<rect /); // pump bottle
 assert.match(matches[3][2],/pictogram-athlete/); // runner
 assert.match(matches[4][2],/M26 46h12v7/); // nylon skirt ending in cork
 assert.match(matches[5][2],/a7 7/); // puzzle knobs
 for(const lane of ['food','skin','badminton']){
  assert.match(css,new RegExp('\\.system-lane--'+lane+' > \\.card'));
 }
 for(const lane of ['massage','fitness','recreation']){
  assert.match(css,new RegExp('\\.system-lane--'+lane+' > \\.card'));
 }
 assert.match(css,/--home-pictogram-ink:#000000;/);
 assert.match(css,/--home-pictogram-ink:#ffffff;/);
 assert.match(css,/border-color:var\\(--home-pictogram-ink\\)/);
 assert.match(css,/stroke:var\\(--home-pictogram-ink\\)/);
 assert.match(css,/HOME-PICTOGRAMS-20261202-2/);
 assert.match(html,/baseline-home\\.css\\?v=HOME_PICTOGRAMS_20261202_2/);
});
