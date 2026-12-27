import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import catalogue from './catalogue-routes.cjs';

export const html = readFileSync(new URL('../../systems/baseline-natural-skincare/baseline-natural-skincare.html', import.meta.url), 'utf8');
const cards = [...html.matchAll(/<div\b[^>]*\bdata-recipe-slug="([^"]+)"[^>]*>/g)];
assert.deepEqual(cards.map(match => match[1]).sort(), catalogue.skincare, 'One card per published recipe');

const sections = new Map();
for (const [index, card] of cards.entries()) {
  const slug = card[1];
  assert.match(card[0], /\sid="r\d+"/, slug);
  const end = cards[index + 1]?.index ?? html.indexOf('</section>', card.index);
  assert.ok(end > card.index, slug);
  sections.set(slug, html.slice(card.index, end));
}

export function recipeSection(slug) {
  assert.ok(sections.has(slug), 'Unknown skincare recipe ' + slug);
  return sections.get(slug);
}
