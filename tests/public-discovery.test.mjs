import { requirePhp } from './support/php-prerequisite.mjs';
import {execFileSync} from 'node:child_process';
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
  assert.deepEqual(urls.filter(url => url.startsWith(food + "ingredient-library/")), ingredients.map(f => food + 'ingredient-library/' + f.slice(0,-5)));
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

function render(script, path, accept) {
  return execFileSync('php', [script], {
    encoding: 'utf8',
    env: {...process.env, REQUEST_URI: path, HTTP_ACCEPT: accept}
  });
}

test('Homepage Markdown, link list and public contact match the page', (t) => {
  if (!requirePhp(t)) return;
  const home = read('index.html');
  const md = render('index/home-markdown.php', '/', 'text/markdown');
  const email = home.match(/href="(mailto:[^"]+)"/)[1];
  assert.ok(read('sitewide/js/baseline-shared.js').includes(email));
  assert.ok(md.includes(email));
  const graph = JSON.parse(home.split('application/ld+json">')[1].split('</script>')[0])['@graph'];
  const list = graph.find(item => item['@type'] === 'WebPage').mainEntity;
  assert.equal(list['@type'], 'ItemList');
  const primary = sections.slice(1);
  assert.doesNotMatch(md,/baseline-music|baseline-recipe-box|Communal/);
  assert.deepEqual(list.itemListElement.map(row => row.item['@id']), primary.map(url => url + '#webpage'));
  for (const url of sections.slice(1)) assert.ok(md.includes('](' + url + ')'));
  assert.match(read('.htaccess'), /RewriteCond %\{HTTP_ACCEPT\} \^text\/markdown\$ \[NC\]\s+RewriteRule \^\$ index\/home-markdown\.php/);
});

test('Food routes retain the complete app body and describe only the requested recipe', (t) => {
  if (!requirePhp(t, ['dom'])) return;
  const source = read('systems/baseline-food-approach/baseline-food-approach.html');
  const script = 'sitewide/recipe-page.php';
  const recipes = urls.filter(url => url.startsWith(food + 'recipes/'));
  const records = [...source.matchAll(/<div class="recipe card [^>]*data-recipe-slug="([^"]+)"[^>]*>[\s\S]*?<h3>([^<]+)<\/h3>/g)];
  assert.deepEqual(recipes.slice().sort(), records.map(m => food + 'recipes/' + m[1]).sort());
  for (const [card, slug, title] of records) {
    const url = food + 'recipes/' + slug;
    const path = new URL(url).pathname;
    const page = render(script, path + '?view=standard', 'text/html');
    assert.equal(page.split('</head>')[1], source.split('</head>')[1]);
    assert.ok(page.includes('rel="canonical" href="' + url + '"'));
    const data = JSON.parse(page.split('application/ld+json">')[1].split('</script>')[0]);
    assert.equal(data.url, url);
    assert.ok(data.name.startsWith(title.replaceAll('&amp;', '&')));
    assert.ok(guide.includes('[' + data.name + '](' + url + ')'));
    const md = render(script, path, 'text/markdown');
    assert.ok(md.startsWith('# ' + data.name + '\n'));
    assert.ok(md.includes('## Ingredients') && md.includes('## Default method'));
    assert.ok(!md.includes('<script') && !md.includes('Batch Multiplier'));
    if (card.includes("Dog's") || title.includes('(Testing)')) {
      assert.equal(data.mainEntity, undefined);
    } else {
      assert.equal(data.mainEntity['@type'], 'Recipe');
      assert.deepEqual(data.mainEntity.recipeIngredient, [...md.matchAll(/^- (.+)$/gm)].map(m => m[1]));
      assert.deepEqual(data.mainEntity.recipeInstructions.map(step => step.text), [...md.matchAll(/^\d+\. (.+)$/gm)].map(m => m[1]));
    }
  }
});

test('Personal Care keeps its full parent, options and guidance without food schema', (t) => {
  if (!requirePhp(t, ['dom'])) return;
  const source = read('systems/baseline-natural-skincare/baseline-natural-skincare.html');
  const prefix = root + 'baseline-natural-skincare/recipes/';
  const records = [...source.matchAll(/<div class="recipe card [^>]*data-recipe-slug="([^"]+)"[^>]*>[\s\S]*?<h3>([^<]+)<\/h3>/g)];
  assert.ok(records.length);
  assert.deepEqual(urls.filter(url => url.startsWith(prefix)).sort(), records.map(m => prefix + m[1]).sort());
  for (const [,slug,title] of records) {
    const url = prefix + slug;
    const path = new URL(url).pathname;
    const html = render('sitewide/recipe-page.php', path, 'text/html');
    assert.equal(html.split('</head>')[1], source.split('</head>')[1]);
    assert.ok(html.includes('rel="canonical" href="' + url + '"'));
    const data = JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0]);
    assert.equal(data.url, url);
    assert.equal(data.name, title.replaceAll('&amp;', '&'));
    assert.equal(data['@type'], 'WebPage');
    assert.equal(data.mainEntity, undefined);
    assert.ok(guide.includes('[' + data.name + '](' + url + ')'));
    const md = render('sitewide/recipe-page.php', path, 'text/markdown');
    assert.ok(md.startsWith('# ' + data.name + '\n'));
    for (const h of ['Ingredients','Default method','Usage','Storage']) assert.ok(md.includes('## '+h), slug + ' ' + h);
    if (slug === 'tooth-polishing-powder') {
      assert.match(md, /## Usage\n\n1\. Testing formulation/);
      assert.ok(md.includes('Do not use until') && md.indexOf('Do not use until') < md.indexOf('## Ingredients'));
    }
    if (slug === 'nurturing-glow-butter') assert.match(md, /\[Lavender option only\] 60 drops/);
  }
});
