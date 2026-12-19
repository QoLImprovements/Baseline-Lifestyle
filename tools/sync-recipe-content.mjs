/**
 * Static render of the one-authority recipe/ingredient content.
 * Edit Food records in recipes/ and ingredients/, not the generated regions
 * of the parent document. The browser receives actual cards from Apache,
 * without a network waterfall or a second, temporary ingredient design.
 * --check is read-only; generated markup is committed with source changes.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const food = 'systems/baseline-food-approach';
const skin = 'systems/baseline-natural-skincare/baseline-natural-skincare.html';
const page = food + '/baseline-food-approach.html';
const css = 'sitewide/css/baseline-recipes.css';
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const files = dir => fs.readdirSync(path.join(root,dir)).filter(name => name.endsWith('.html')).sort();
const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fail = message => { throw new Error(message); };

function replaceRegion(source, begin, end, content) {
  const start = source.indexOf(begin), finish = source.indexOf(end);
  if (start < 0 || finish <= start || source.indexOf(begin,start+begin.length) >= 0 || source.indexOf(end,finish+end.length) >= 0) fail('Missing or duplicate generated region: '+begin);
  return source.slice(0,start+begin.length)+'\n'+content.trim()+'\n'+source.slice(finish);
}

function recipeIdentity(source) {
  const match = source.match(/<div\b[^>]*class="recipe card recipe-page recipe-universal-template"[^>]*data-recipe-slug="([a-z0-9-]+)"[^>]*\bid="(r\d+)"/);
  if (!match) fail('Recipe missing canonical slug or ID');
  return {slug:match[1], id:match[2]};
}

export function generatedRecipeContent() {
  const context = {window:{}};
  vm.runInNewContext(read(food+'/js/baseline-food-recipe-index.js'),context,{timeout:1000});
  const entries = Array.from(context.window.BASELINE_FOOD_RECIPE_INDEX);
  const bySlug = new Map(entries.map(entry=>[entry.slug,entry]));
  const recipeFiles = files(food+'/recipes');
  if (bySlug.size!==entries.length || recipeFiles.length!==entries.length) fail('Recipe index and physical records differ');
  const recipeIds=new Set(), recipes=[];
  for (const filename of recipeFiles) {
    const source=read(food+'/recipes/'+filename).trim();
    const identity=recipeIdentity(source), index=bySlug.get(identity.slug);
    if (!index || filename!==identity.slug+'.html' || index.id!==identity.id || recipeIds.has(identity.id)) fail('Invalid or duplicate Food recipe: '+filename);
    recipeIds.add(identity.id);
    recipes.push({ ...identity, title:index.title, source });
  }
  // Canonical sort and complete static detail bodies; all in-page routes keep
  // their existing shared router and account controls.
  recipes.sort((a,b)=>a.title.localeCompare(b.title,'en-GB'));
  const ingredientIds=new Set(), ingredients=[];
  for (const filename of files(food+'/ingredients')) {
    const raw=read(food+'/ingredients/'+filename);
    const card=raw.match(/<article\b[^>]*class="card food-ingredient-record"[^>]*\bid="(ing-[a-z0-9-]+)"[^>]*>[\s\S]*?<\/article>/);
    const title=card?.[0].match(/<h1>([^<]+)<\/h1>/);
    if (!card || !title || ingredientIds.has(card[1])) fail('Invalid or duplicate Food ingredient: '+filename);
    ingredientIds.add(card[1]);
    const related=entries.filter(entry=>entry.ingredients.includes(card[1])).map(entry=>entry.id).join(' ');
    const markup=card[0].replace(/<h1>([^<]+)<\/h1>/,'<h3>$1</h3>')
      .replace('<article ', '<article data-food-recipe-ids="'+escape(related)+'" ');
    ingredients.push({title:title[1],markup});
  }
  for (const entry of entries) for (const id of entry.ingredients) if(!ingredientIds.has(id)) fail(entry.id+' references unknown ingredient '+id);
  ingredients.sort((a,b)=>a.title.localeCompare(b.title,'en-GB'));

  let html=read(page);
  html=replaceRegion(html,'<!-- GENERATED FOOD RECIPES START -->','<!-- GENERATED FOOD RECIPES END -->',recipes.map(r=>r.source).join('\n'));
  html=replaceRegion(html,'<!-- GENERATED FOOD INGREDIENTS START -->','<!-- GENERATED FOOD INGREDIENTS END -->',ingredients.map(i=>i.markup).join('\n'));
  html=replaceRegion(html,'<!-- GENERATED FOOD FILTER OPTIONS START -->','<!-- GENERATED FOOD FILTER OPTIONS END -->',
    ['<option value="all">All ingredients</option>',...recipes.map(r=>'<option value="'+r.id+'">'+escape(r.title)+'</option>')].join('\n'));

  // CSS cannot compare two dynamic attribute values. Generate the exact
  // slug selectors from BOTH canonical sets instead of maintaining a second
  // hand-written list or injecting styles at runtime.
  const skincare=[...read(skin).matchAll(/<div\b[^>]*class="recipe card recipe-page recipe-universal-template"[^>]*data-recipe-slug="([a-z0-9-]+)"[^>]*\bid="(r\d+)"/g)].map(m=>({slug:m[1],id:m[2]}));
  if(!skincare.length || new Set(skincare.map(r=>r.slug)).size!==skincare.length) fail('Invalid Personal Care recipe identities');
  const rules=[...recipes,...skincare].map(r=>'html[data-initial-recipe-slug="'+r.slug+'"] #recipes .recipe-page[data-recipe-slug="'+r.slug+'"]').join(',\n')+'{\n  display:block!important;\n  visibility:visible!important;\n  max-width:none!important;\n}';
  const filters=recipes.map(r=>'html[data-initial-food-ingredient-filter="'+r.id+'"] body[data-app="food"] #ingredients .food-ingredient-record:not([data-food-recipe-ids~="'+r.id+'"]){display:none!important}').join('\n');
  const style=replaceRegion(read(css),'/* GENERATED RECIPE FIRST PAINT START */','/* GENERATED RECIPE FIRST PAINT END */',rules+'\n'+filters);
  return new Map([[page,html],[css,style]]);
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const mode=process.argv[2]||'--check';
  if(!['--check','--write'].includes(mode)) fail('Use --check or --write');
  for(const [name,expected] of generatedRecipeContent()){
    if(read(name)===expected) continue;
    if(mode==='--write'){ fs.writeFileSync(path.join(root,name),expected); console.log('Generated '+name); }
    else { console.error('Stale generated content: '+name+' (run npm run recipes:sync)'); process.exitCode=1; }
  }
}
