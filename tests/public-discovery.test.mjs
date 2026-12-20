import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const guide = read('llms.txt');
const root = 'https://baselinelifestyle.org/';

test('Public discovery guide covers only canonical sitemap pages', () => {
  assert.equal(urls[0], root);
  const entries = [...read('sitemap.xml').matchAll(/<url>([\s\S]*?)<\/url>/g)];
  assert.equal(entries.length, urls.length);
  for (const [, entry] of entries) {
    const date = entry.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)[1];
    assert.equal(new Date(date).toISOString().slice(0, 10), date);
  }
  assert.ok(read('.htaccess').includes('</llms.txt>; rel=describedby'));
  assert.deepEqual([...guide.matchAll(/\]\((https:[^)]+)\)/g)].map(m => m[1]), urls);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(read('robots.txt').includes('Sitemap: ' + root + 'sitemap.xml'));
});

const directory = 'systems/baseline-food-approach/ingredients/';
const food = root + 'baseline-food-approach/';
const ingredients = readdirSync(directory).filter(f => f.endsWith('.html')).sort();
const sections = urls.filter(url => url === root || url.endsWith('/system'));
test('Standalone ingredient records are discoverable without indexing app states', () => {
  assert.deepEqual(urls.slice(sections.length), ingredients.map(f => food + 'ingredient-library/' + f.slice(0,-5)));
});
for (const file of ingredients) {
  test('Ingredient summary and canonical URL match ' + file, () => {
    const html = read(directory + file);
    const url = food + 'ingredient-library/' + file.slice(0,-5);
    const name = html.match(/<h1>([^<]+)<\/h1>/)[1];
    const summary = html.match(/<p class="ingredient-summary">([^<]+)<\/p>/)[1];
    const data = JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0]);
    assert.equal(data['@context'], 'https://schema.org');
    assert.equal(data['@type'], 'WebPage');
    assert.equal(data.url, url);
    assert.equal(data.name, name);
    assert.equal(data.isPartOf['@id'], food + 'system#webpage');
    assert.ok(summary.startsWith(data.description));
    assert.ok(html.includes('<meta name="description" content="' + data.description + '"'));
    assert.ok(html.includes('<link rel="canonical" href="' + url + '"'));
    assert.ok(guide.includes('[' + name + '](' + url + ')'));
    assert.doesNotMatch(html, /<meta[^>]+noindex/i);
  });
}

for (const url of sections) {
  test('Public metadata matches the HTML heading and guide for ' + url, () => {
    const system = new URL(url).pathname.split('/')[1];
    const html = read(system ? 'systems/' + system + '/' + system + '.html' : 'index.html');
    const one = pattern => {
      const matches = [...html.matchAll(pattern)];
      assert.equal(matches.length, 1, String(pattern));
      return matches[0][1];
    };
    const title = one(/<title>([^<]+)<\/title>/gi);
    assert.equal(one(/<h1\b[^>]*>([^<]*)<\/h1>/gi), title);
    assert.equal(one(/<link rel="canonical" href="([^"]+)"/gi), url);
    const description = one(/<meta name="description" content="([^"]+)"/gi);
    assert.equal(one(/<meta property="og:description" content="([^"]+)"/gi), description);
    assert.ok(guide.includes('[' + title + '](' + url + '): ' + description));
    assert.doesNotMatch(html, /<meta[^>]+noindex|href="\/home\/1"/i);
    const data = JSON.parse(one(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi));
    assert.equal(data['@context'], 'https://schema.org');
    const graph = data['@graph'];
    const page = graph.find(item => item['@type'] === 'WebPage');
    assert.equal(page.url, url);
    assert.equal(page.name, title);
    assert.equal(page.description, description);
    assert.equal(page.isPartOf['@id'], root + '#website');
    if (!system) {
      assert.equal(graph.find(item => item['@type'] === 'WebSite')['@id'], page.isPartOf['@id']);
      assert.deepEqual(page.hasPart.map(item => item.url), sections.slice(1));
    }
  });
}
