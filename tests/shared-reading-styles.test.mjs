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
  const local = css('systems/baseline-' + name + '/css/baseline-' + name + '.css');
  test(name + ' inherits theme tokens', () => assert.doesNotMatch(local, tokens));
  if (['massage', 'badminton-session'].includes(name)) continue;

  test(name + ' leaves base reading styles to the shared stylesheet', () => {
    const properties = {
      h2: ['margin', 'line-height'], h3: ['margin'], h4: ['margin', 'font-size', 'color'],
      p: ['margin', 'line-height'], ul: ['margin', 'padding'], ol: ['margin', 'padding'], li: ['margin']
    };
    if (name !== 'food-approach') {
      properties.h2.push('font-size');
      properties.h3.push('font-size', 'line-height');
    }
    // Only bare element selectors. Component-specific styles remain independent.
    for (const [, selectors, declarations] of local.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      for (const selector of selectors.split(',').map(s => s.trim())) {
        for (const prop of properties[selector] ?? []) {
          assert.doesNotMatch(declarations, new RegExp('(?:^|;)\\s*' + prop + '(?:-[a-z]+)*\\s*:', 'i'),
            selector + ' ' + prop + ' belongs in baseline-sitewide.css');
        }
      }
    }
  });
}

test('all three systems share the reading defaults at element specificity', () => {
  const scope = ':where(body[data-app="food"], body[data-app="skin"], body[data-app="fitness"]) ';
  for (const selector of ['h2', 'h3', 'h4', 'p', ':is(ul, ol)', 'li']) {
    assert.equal(shared.split(scope + selector + ' {').length, 2, selector);
  }
});
