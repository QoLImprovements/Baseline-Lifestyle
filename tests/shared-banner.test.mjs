import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderBanner} from '../sitewide/templates/banner.mjs';

const read = path => readFileSync(path, 'utf8');
const runtime = read('sitewide/js/baseline-shared.js');
const home = read('index.html');
const publicLinks = ['/', ...Array.from(home.matchAll(/<a class="card card--[^"]+" href="([^"]+)"/g), m => m[1])];
const privateLink = '/baseline-psychology/system';

test('Home cards define the expected public destinations', () => {
  const sections = Array.from(read('sitemap.xml').matchAll(/<loc>https:\/\/baselinelifestyle\.org(\/[^/]+\/system)<\/loc>/g), m => m[1]);
  assert.deepEqual(publicLinks.slice(1), sections);
  assert.ok(!publicLinks.includes(privateLink));
});

for (const current of [...publicLinks, privateLink]) {
  const system = current.split('/')[1];
  const file = system ? 'systems/' + system + '/' + system + '.html' : 'index.html';
  test('Shared banner and controls for ' + current, () => {
    const page = read(file);
    const expected = renderBanner(page, runtime, file);
    assert.equal(page === expected, true, 'Run npm run assets:sync for ' + file);
    for (const id of ['blProtectedKey','bl-contact-toggle','bl-auth-toggle','bl-mobile-actions-toggle','bl-mobile-actions-menu']) {
      assert.equal(page.split('id="' + id + '"').length, 2, id);
    }
    assert.equal(page.includes('id="bl-beats-toggle"'), Boolean(system));
    assert.equal(page.includes('id="bl-voice-toggle"'), system === 'baseline-fitness');
    const links = Array.from(page.matchAll(/<a class="bl-pages-link" role="menuitem" href="([^"]+)"([^>]*)>([^<]+)<\/a>/g));
    const destinations = links.map(m=>m[1]);
    if (!system) {
      assert.deepEqual(destinations, []);
      assert.ok(page.includes('id="domainText">Baseline Lifestyle</h1>'));
    } else {
      assert.deepEqual(destinations.filter(href=>href!==privateLink), publicLinks);
      assert.equal(destinations.includes(privateLink), current===privateLink);
      const active = links.filter(m=>m[2].includes('aria-current="page"'));
      assert.deepEqual(active.map(m=>m[1]), [current]);
      assert.ok(page.includes('class="bl-pages-label">'+active[0][3]+'</span>'));
    }
    const damaged = page.replace('id="bl-contact-toggle"', 'id="unexpected-copy"');
    assert.equal(renderBanner(damaged, runtime, file) === page, true, 'Regeneration must repair a local edit');
    assert.throws(() => renderBanner(page.replace('<!-- END GENERATED SITE BANNER -->',''), runtime, file), /boundaries/);
  });
}

test('Charity Shop keeps its locked label and only public destinations', () => {
  const file = 'systems/charity-shop/charity-shop.php';
  const page = read(file);
  assert.equal(renderBanner(page, runtime, file) === page, true);
  assert.ok(page.includes('data-protected-current-section="charity-shop"'));
  assert.ok(page.includes('aria-label="Charity Shop, locked site"'));
  const links = [...page.matchAll(/<a class="bl-pages-link" role="menuitem" href="([^"]+)"/g)];
  assert.deepEqual(links.map(m=>m[1]), publicLinks);
});
