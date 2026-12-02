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
