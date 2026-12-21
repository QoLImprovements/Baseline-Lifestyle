const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const sitemap = readFileSync(join(__dirname, '../../sitemap.xml'), 'utf8');
const paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => new URL(match[1]).pathname);

function slugs(base) {
  const prefix = base + '/';
  const entries = paths.filter(path => path.startsWith(prefix))
    .map(path => path.slice(prefix.length)).filter(slug => slug && !slug.includes('/'));
  if (!entries.length || new Set(entries).size !== entries.length) {
    throw new Error('Expected distinct published entries under ' + base);
  }
  return entries.sort();
}

module.exports = {
  food: slugs('/baseline-food-approach/recipes'),
  skincare: slugs('/baseline-natural-skincare/recipes'),
  ingredients: slugs('/baseline-food-approach/ingredient-library')
};
