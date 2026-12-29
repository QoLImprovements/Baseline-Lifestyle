import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css = path => readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const theme = css('sitewide/css/baseline-themes.css');
const shared = css('sitewide/css/baseline-sitewide.css');
const tokens = /--(?:font(?:-soft)?|radius(?:-lg)?|space-[1-6])\s*:/g;

test('shared type, radius and spacing tokens have one definition each', () => {
  const names = theme.match(tokens).map(name => name.split(':')[0].trim());
  assert.equal(names.length, 10);
  assert.equal(new Set(names).size, names.length);
});

for (const name of ['food-approach', 'natural-skincare', 'fitness', 'massage', 'badminton-session']) {
  const system = 'baseline-' + name;
  const root = 'systems/' + system;
  test(system + ' inherits the applicable sitewide CSS defaults', () => {
    const local = css(root + '/css/' + system + '.css');
    assert.doesNotMatch(local, tokens, system);
    if (name === 'massage' || name === 'badminton-session') return;

    const html = readFileSync(root + '/' + system + '.html', 'utf8');
    assert.ok(html.includes('/sitewide/css/baseline-sitewide.css?'), system);
    const properties = {
      h2: ['margin', 'line-height'], h3: ['margin'], h4: ['margin', 'font-size', 'color'],
      p: ['margin', 'line-height'], ul: ['margin', 'padding'], ol: ['margin', 'padding'], li: ['margin']
    };
    properties.h2.push('font-size');
    properties.h3.push('font-size', 'line-height');
    // Only bare element selectors. Component-specific styles remain independent.
    for (const [, selectors, declarations] of local.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      for (const selector of selectors.split(',').map(s => s.trim())) {
        if (['.grid', '.grid-2', '.section', '.section.active'].includes(selector)) {
          assert.doesNotMatch(declarations, /(?:^|;)\s*(?:display|grid-template-columns|gap)\s*:/i, selector);
        }
        if (selector === '.card') {
          assert.doesNotMatch(declarations, /(?:^|;)\s*(?:border-radius|box-shadow|position|overflow)\s*:/i);
          if (name !== 'natural-skincare') assert.doesNotMatch(declarations, /(?:^|;)\s*padding\s*:/i);
        }
        for (const prop of properties[selector] ?? []) {
          assert.doesNotMatch(declarations, new RegExp('(?:^|;)\\s*' + prop + '(?:-[a-z]+)*\\s*:', 'i'),
            selector + ' ' + prop + ' belongs in baseline-sitewide.css');
        }
      }
    }
  });
}

test('all reading systems, including The Vibrant Kitchen, share defaults at element specificity', () => {
  const scope = ':where(body[data-app="food"], body[data-app="skin"], body[data-app="fitness"], body[data-app="recipe-box"]) ';
  for (const selector of ['h2', 'h3', 'h4', 'p', ':is(ul, ol)', 'li']) {
    assert.equal(shared.split(scope + selector + ' {').length, 2, selector);
  }
});
