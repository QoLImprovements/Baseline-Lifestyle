import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('index has six accessible framed destinations with distinct pictograms', () => {
 const html = read('index.html'), css = read('sitewide/css/baseline-home.css');
 assert.equal((html.match(/class="system-pictogram"/g)||[]).length, 6);
 for(const route of ['food-approach','massage','natural-skincare','fitness','badminton-session','recreation']) assert.match(html,new RegExp('href="/baseline-'+route+'/system"'));
 assert.doesNotMatch(html,/class="home-intro"/);
 assert.equal((html.match(/class="system-pictogram system-pictogram--mirror"/g)||[]).length,6);
 assert.match(html,/class="bl-protected-label"/);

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

test('Home, Food and Fitness shared bootstrap scripts are deferred, not parser-blocking or async', () => {
 const required=['protected-access','api','store','auth','shared'];
 for(const route of ['index.html','systems/baseline-food-approach/baseline-food-approach.html','systems/baseline-fitness/baseline-fitness.html']){
  const scripts=[...read(route).matchAll(/<script\b[^>]*src="\/sitewide\/js\/baseline-(protected-access|api|store|auth|shared)\.js[^>]*>/g)];
  assert.deepEqual(scripts.map(match=>match[1]),required,route+' shared bootstrap sequence');
  for(const [tag,key] of scripts){
   assert.match(tag,/\sdefer(?:[\s=>])/,route+' '+key+' must defer');
   assert.doesNotMatch(tag,/\sasync(?:[\s=>])/,route+' '+key+' must not execute out of order');
  }
 }
});

test('homepage icons use six distinct, recognisable SVGs and explicit high-contrast colours', () => {
 const html = read('index.html'), css = read('sitewide/css/baseline-home.css');
 const matches = [...html.matchAll(/<section class="system-lane system-lane--([a-z]+)"[\s\S]*?<span class="system-pictogram" aria-hidden="true">([\s\S]*?)<\/span>/g)];
 assert.equal(matches.length, 6);
 const expected = ['food','massage','skin','fitness','badminton','recreation'];
 assert.deepEqual(matches.map(m => m[1]), expected);
 for (const [,name,svg] of matches) {
  assert.match(svg, new RegExp('data-pictogram="' + name + '"'));
  assert.match(svg, /viewBox="[-\d.]+ [-\d.]+ [\d.]+ [\d.]+"/);
  assert.match(svg, /<path /);
 }
 assert.match(matches[0][2], /fill-rule="evenodd"/); // current food artwork uses a filled path
 assert.match(matches[1][2], /fill-rule="evenodd"/); // current massage artwork uses a filled path
 assert.match(matches[2][2], /<rect /); // personal-care pump bottle
 assert.match(matches[3][2], /pictogram-athlete/); // runner
 assert.match(matches[4][2], /M26 46h12v7/); // moulded nylon skirt with cork
 assert.match(matches[5][2], /a7 7/); // geometric puzzle knobs
 for (const lane of expected) {
  assert.match(css, new RegExp('\\.system-lane--' + lane + ' > \\.card'));
 }
 assert.match(css, /--home-pictogram-ink:#000000;/);
 assert.match(css, /--home-pictogram-ink:#ffffff;/);
 assert.match(css, /border-color:var\(--home-pictogram-ink\)/);
 assert.match(css, /stroke:var\(--home-pictogram-ink\)/);

 assert.match(html, /baseline-home\.css\?v=[^"\x27\s&]+/);
});

test('all six home cards mirror their existing artwork around centred copy', () => {
 const html=read('index.html'), css=read('sitewide/css/baseline-home.css');
 for(const block of html.matchAll(/<section class="system-lane system-lane--([a-z]+)"([\s\S]*?)<\/section>/g)){
   const icons=[...block[2].matchAll(/<span class="system-pictogram(?: system-pictogram--mirror)?" aria-hidden="true">([\s\S]*?)<\/span>/g)];
   assert.equal(icons.length,2,block[1]+' should have one left and one right icon');
   assert.equal(icons[0][1],icons[1][1],block[1]+' artwork must be identical before horizontal reflection');
   assert.match(block[2],/<h2>[^<]+<\/h2>\s*<p>/);
 }
 assert.match(css,/grid-template-columns:52px minmax\(0,1fr\) 52px;/);
 assert.match(css,/\.system-pictogram--mirror svg\{transform:scaleX\(-1\);\}/);
 assert.doesNotMatch(html,/class="system-separator"/);
});
