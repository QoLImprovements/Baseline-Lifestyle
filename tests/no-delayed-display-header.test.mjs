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
  test('Initial HTML shares one generated banner and controls for ' + current, () => {
    const page = read(file);
    const expected = renderBanner(page, runtime, file);
    assert.equal(page === expected, true, 'Run npm run assets:sync for ' + file);
    for (const id of ['blProtectedKey','bl-communal-toggle','bl-communal-menu','bl-contact-toggle','bl-auth-toggle','bl-mobile-actions-toggle','bl-mobile-actions-menu']) {
      assert.equal(page.split('id="' + id + '"').length, 2, id);
    }
    assert.equal((page.match(/id="bl-beats-toggle"/g)||[]).length, system ? 1 : 0);
    assert.equal((page.match(/id="bl-voice-toggle"/g)||[]).length, system === 'baseline-fitness' ? 1 : 0);
    assert.match(page, /class="bl-homebar-right" aria-label="Site controls"/);
    assert.match(page, /id="bl-auth-toggle"[^>]*aria-label="Account"/);
    assert.match(page, /<span class="bl-btn-label">Account<\/span>/);
    assert.doesNotMatch(page, /id="bl-auth-toggle"[^>]*aria-label="Login"/);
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

test('Home exposes the final single-page header and no retired view-switch state', () => {
  const html = readFileSync('index.html', 'utf8');
  assert.doesNotMatch(html, /baseline-voice\.css|data-baseline-voice-style/);
  assert.match(html, /class="home-systems"/);
  assert.equal((html.match(/class="system-lane /g) || []).length, 6);
  assert.doesNotMatch(html, /data-initial-home-view|id="badmintonView"|id="systemsView"|view-arrow/);
  const css = readFileSync('sitewide/css/baseline-home.css', 'utf8');
  const protectedCss = readFileSync('sitewide/css/baseline-protected-access.css', 'utf8');
  assert.match(css, /\.bl-top-header\s*\{[^}]*display:grid;[^}]*grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\);[^}]*grid-template-areas:"key title controls";[^}]*padding:24px var\(--pad\) 22px;[^}]*background:linear-gradient\(180deg,#1f1e1c 0%,#2b2a27 55%,#353431 100%\)/s);
  assert.match(css, /\.bl-top-header-title\s*\{[^}]*grid-area:title;/s);
  assert.match(css, /\.domain\s*\{[^}]*font-size:clamp\(42px, 5\.6vw, 60px\);[^}]*white-space:nowrap;/s);
  assert.match(css, /@media \(max-width:1350px\) and \(min-width:901px\)[\s\S]*?\.domain\{ font-size:44px; \}/);
  assert.match(protectedCss, /html body\[data-app="home"\] \.bl-top-header > \.bl-protected-key\s*\{[^}]*grid-area:key;[^}]*position:relative!important;[^}]*left:auto!important;[^}]*top:auto!important;[^}]*transform:none!important;[^}]*justify-self:start!important;/s);
  assert.match(protectedCss, /html body\[data-app="home"\] \.bl-top-header > \.bl-homebar-right\s*\{[^}]*grid-area:controls;[^}]*position:relative!important;[^}]*top:auto!important;[^}]*right:auto!important;[^}]*transform:none!important;[^}]*justify-self:end!important;/s);
  for (const selector of ['massage','fitness','recreation']) {
    assert.match(css, new RegExp('\\.card--' + selector + '[\\s\\S]*?-webkit-text-fill-color:#fff'));
  }
  assert.match(css, /\.card--recreation[\s\S]*?text-shadow:none;/);
  assert.doesNotMatch(css, /data-initial-home-view|#badmintonView|#systemsView|view-arrow/);
});
