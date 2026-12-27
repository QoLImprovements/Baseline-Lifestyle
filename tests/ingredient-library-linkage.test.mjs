import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=relative=>readFileSync(resolve(root,relative),'utf8');
const shared=read('sitewide/js/baseline-shared.js');
const skincare=read('systems/baseline-natural-skincare/baseline-natural-skincare.html');
const foodParent=read('systems/baseline-food-approach/baseline-food-approach.html');

function ingredientLinks(html){
  return Array.from(html.matchAll(/<a\b([^>]*\bclass=["'][^"']*\bing-link\b[^"']*["'][^>]*)>/gi),match=>{
    const attrs=match[1];
    const get=name=>attrs.match(new RegExp(name+'=["\\\']([^"\\\']*)["\\\']','i'))?.[1] || '';
    return { ingredientId:get('data-ingredient'),recipeId:get('data-from-recipe'),href:get('href') };
  });
}
function ingredientCardIds(html){
  const ids=Array.from(html.matchAll(/<[^>]+\bid=["'](ing-[^"']+)["'][^>]*>/gi),match=>match[1]);
  assert.equal(ids.length,new Set(ids).size,'duplicate ingredient record ID');
  return new Set(ids);
}
function recipeBlocks(html){
  const starts=[...html.matchAll(/<div\b[^>]*class="recipe card recipe-page recipe-universal-template"[^>]*>/g)];
  assert.ok(starts.length,'recipe blocks missing');
  return starts.map((start,index)=>{
    const id=start[0].match(/\bid="(r\d+)"/)?.[1];
    assert.ok(id,'recipe block should have a stable origin ID');
    const libraryStart=html.indexOf('<!-- INGREDIENT LIBRARY -->',start.index);
    const end=starts[index+1]?.index??(libraryStart>=0?libraryStart:html.length);
    const links=ingredientLinks(html.slice(start.index,end));
    assert.ok(links.length,id+' recipe must expose ingredient links');
    for(const link of links) assert.equal(link.recipeId,id,link.ingredientId+' origin in '+id);
    return {id,links};
  });
}
function skincareSlugMap(){
  const block=shared.match(/const SKINCARE_INGREDIENT_SLUG_BY_ID = Object\.freeze\(\{([\s\S]*?)\}\);/);
  assert.ok(block,'Skincare ingredient slug map must exist');
  const map=new Map();
  for(const match of block[1].matchAll(/'([^']+)':'([^']+)'/g)) map.set(match[1],match[2]);
  return map;
}

test('every Skincare recipe ingredient links to its unique library record and preserves its actual recipe origin',()=>{
  const cards=ingredientCardIds(skincare);
  const slugs=skincareSlugMap();
  const blocks=recipeBlocks(skincare);
  assert.equal(blocks.find(block=>block.id==='r12')?.links.length,8,'Comfort Barrier Balm should expose eight ingredient links');
  const links=blocks.flatMap(block=>block.links);
  assert.equal(links.length,ingredientLinks(skincare).length,'no orphaned Skincare recipe ingredient links');
  for(const link of links){
    assert.ok(link.ingredientId,'Skincare ingredient link must declare data-ingredient');
    assert.ok(cards.has(link.ingredientId),link.ingredientId+' must exist in the Skincare Ingredient Library');
    const slug=slugs.get(link.ingredientId);
    assert.ok(slug,link.ingredientId+' must have a canonical Skincare ingredient slug');
    const url=new URL(link.href,'https://baselinelifestyle.org');
    assert.equal(url.origin,'https://baselinelifestyle.org');
    assert.equal(url.pathname,'/baseline-natural-skincare/ingredient-library/'+slug);
    assert.equal(url.hash,'',link.ingredientId+' clean ingredient route');
    if(url.searchParams.has('filter')) assert.equal(url.searchParams.get('filter'),link.recipeId);
  }
});

test('Food recipe fragments link only to physical canonical ingredient records from the actual recipe',()=>{
  const recipeDir=resolve(root,'systems/baseline-food-approach/recipes');
  const ingredientDir=resolve(root,'systems/baseline-food-approach/ingredients');
  const recipeFiles=readdirSync(recipeDir).filter(name=>name.endsWith('.html'));
  const ingredientFiles=new Set(readdirSync(ingredientDir).filter(name=>name.endsWith('.html')).map(name=>name.replace(/\.html$/,'')));
  assert.ok(recipeFiles.length,'Food recipe fragments missing');
  for(const file of recipeFiles){
    const html=read('systems/baseline-food-approach/recipes/'+file);
    const blocks=recipeBlocks(html);
    assert.equal(blocks.length,1,file+' one authored recipe block');
    const links=blocks[0].links;
    assert.equal(links.length,ingredientLinks(html).length,file+' no orphaned ingredient links');
    for(const link of links){
      assert.ok(link.ingredientId,'Food ingredient link must declare data-ingredient');
      const url=new URL(link.href,'https://baselinelifestyle.org');
      assert.equal(url.origin,'https://baselinelifestyle.org');
      assert.equal(url.hash,'',file+' clean ingredient route');
      if(url.searchParams.has('filter')) assert.equal(url.searchParams.get('filter'),link.recipeId);
      const slug=url.pathname.match(/^\/baseline-food-approach\/ingredient-library\/([^/]+)$/)?.[1];
      assert.ok(slug,'Food ingredient link must use a canonical ingredient-library path');
      assert.ok(ingredientFiles.has(slug),link.ingredientId+' must have physical Food ingredient record '+slug+'.html');
      const record=read('systems/baseline-food-approach/ingredients/'+slug+'.html');
      assert.ok(ingredientCardIds(record).has(link.ingredientId),link.ingredientId+' must be the record ID in '+slug+'.html');
    }
  }
});

test('Food and Skincare navigation is owned by baseline-shared without a fallback tabs file',()=>{
  assert.match(shared,/isFood/);
  assert.match(shared,/\/baseline-food-approach\/ingredient-library/);
  assert.doesNotMatch(foodParent,/\/sitewide\/js\/baseline-tabs\.js/);
  assert.doesNotMatch(skincare,/\/sitewide\/js\/baseline-tabs\.js/);
});
