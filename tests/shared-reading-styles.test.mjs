import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { ruleBlocks } from './support/css-rules.mjs';

const css = path => ruleBlocks(readFileSync(path, 'utf8'));
const theme = css('sitewide/css/baseline-themes.css');
const shared = css('sitewide/css/baseline-sitewide.css');
const tokens = /^--(?:font(?:-soft)?|radius(?:-lg)?|space-[1-6])$/;
const tokenNames = rules => rules.flatMap(rule => rule.entries.map(entry => entry.property)).filter(name => tokens.test(name));

test('shared type, radius and spacing tokens have one definition each', () => {
  const names = tokenNames(theme);
  assert.equal(names.length, 10);
  assert.equal(new Set(names).size, names.length);
});

for (const name of ['food-approach', 'natural-skincare', 'fitness', 'massage', 'badminton-session']) {
  const system = 'baseline-' + name;
  const root = 'systems/' + system;
  test(system + ' inherits the applicable sitewide CSS defaults', () => {
    const local = css(root + '/css/' + system + '.css');
    assert.deepEqual(tokenNames(local), [], system);
    if (name === 'massage' || name === 'badminton-session') return;

    const html = readFileSync(root + '/' + system + '.html', 'utf8');
    assert.ok(html.includes('/sitewide/css/baseline-sitewide.css?'), system);
    const properties = {
      h2: ['margin', 'line-height'], h3: ['margin'], h4: ['margin', 'font-size', 'color'],
      p: ['margin', 'line-height'], ul: ['margin', 'padding'], ol: ['margin', 'padding'], li: ['margin']
    };
    if (name !== 'food-approach') {
      properties.h2.push('font-size');
      properties.h3.push('font-size', 'line-height');
    }
    // Only bare element selectors. Component-specific styles remain independent.
    for (const {selectors, entries, line} of local) {
      for (const selector of selectors) {
        const forbidden = [];
        if (['.grid', '.grid-2', '.section', '.section.active'].includes(selector)) {
          forbidden.push('display', 'grid-template-columns', 'gap');
        }
        if (selector === '.card') {
          forbidden.push('border-radius', 'box-shadow', 'position', 'overflow');
          if (name !== 'natural-skincare') forbidden.push('padding');
        }
        const inherited = Object.hasOwn(properties, selector) ? properties[selector] : [];
        for (const {property} of entries) {
          const owned = forbidden.includes(property) ||
            inherited.some(prop => property === prop || property.startsWith(prop + '-'));
          assert.ok(!owned, system + ':' + line + ' ' + selector + ' ' + property + ' belongs in baseline-sitewide.css');
        }
      }
    }
  });
}

test('all three systems share the reading defaults at element specificity', () => {
  const scope = ':where(body[data-app="food"], body[data-app="skin"], body[data-app="fitness"]) ';
  for (const selector of ['h2', 'h3', 'h4', 'p', ':is(ul, ol)', 'li']) {
    assert.equal(shared.filter(rule => !rule.context && rule.selectors.includes(scope + selector)).length, 1, selector);
  }
});
