import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => readFileSync(file, 'utf8');
const sitemap = read('sitemap.xml');

for (const name of ['food-approach', 'natural-skincare', 'fitness']) {
  const system = 'baseline-' + name;
  const root = 'systems/' + system;
  const html = read(root + '/' + system + '.html');

  test(system + ' inherits the shared grid, section visibility and card defaults', () => {
    assert.ok(html.includes('/sitewide/css/baseline-sitewide.css?'));
    const css = read(root + '/css/' + system + '.css').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, selectors, declarations] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      for (const selector of selectors.split(',').map(s => s.trim())) {
        if (['.grid', '.grid-2', '.section', '.section.active'].includes(selector)) {
          assert.doesNotMatch(declarations, /(?:^|;)\s*(?:display|grid-template-columns|gap)\s*:/i, selector);
        }
        if (selector === '.card') {
          assert.doesNotMatch(declarations, /(?:^|;)\s*(?:border-radius|box-shadow|position|overflow)\s*:/i);
          if (name !== 'natural-skincare') assert.doesNotMatch(declarations, /(?:^|;)\s*padding\s*:/i);
        }
      }
    }
  });

  if (name === 'fitness') continue;
  test(system + ' exposes each listed recipe through the common static layout', () => {
    assert.ok(html.includes('/sitewide/css/baseline-recipes.css?'));
    const expected = Array.from(sitemap.matchAll(/<loc>https:\/\/baselinelifestyle\.org\/([^/]+)\/recipes\/([^<]+)<\/loc>/g))
      .filter(match => match[1] === system).map(match => match[2]);
    assert.ok(expected.length);
    const cards = html.split('<div class="recipe card recipe-page recipe-universal-template"').slice(1);
    const slugs = cards.map(card => card.split('>')[0].match(/data-recipe-slug="([^"]+)"/)?.[1]);
    assert.deepEqual(slugs.sort(), expected.sort());
    for (const card of cards) {
      assert.ok(card.includes('class="recipe-ingredient-row"'), card.slice(0, 110));
      assert.ok(card.includes('class="recipe-method-steps"'), card.slice(0, 110));
    }
  });
}
