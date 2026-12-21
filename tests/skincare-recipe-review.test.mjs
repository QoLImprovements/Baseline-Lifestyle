import catalogue from './support/catalogue-routes.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const h=fs.readFileSync('systems/baseline-natural-skincare/baseline-natural-skincare.html','utf8');
const shared=fs.readFileSync('sitewide/js/baseline-shared.js','utf8');
const profiles=fs.readFileSync('sitewide/js/baseline-ingredient-profiles.js','utf8');
const css=fs.readFileSync('sitewide/css/baseline-recipes.css','utf8');
const recipe=slug=>{const start=h.indexOf('data-recipe-slug="'+slug+'"');const end=h.indexOf('data-recipe-slug=',start+60);return h.slice(start,end<0?h.length:end)};
test('Nurturing Glow Butter has a single base formula and two selectable scent variances',()=>{
  const r=recipe('nurturing-glow-butter');
  assert.match(r,/data-variant="unscented" aria-selected="false"/);
  assert.match(r,/data-variant="lavender" aria-selected="true"/);
  assert.equal((r.match(/420 g<\/span><span class="recipe-ingredient-name"> <a[^>]+data-ingredient="ing-shea"/g)||[]).length,1);
  assert.equal((r.match(/data-recipe-variant-only="lavender"/g)||[]).length,3);
  assert.match(r,/data-recipe-variant-only="lavender"[^>]*><span class="recipe-ingredient-row"><span class="recipe-ingredient-quantity">60 drops<\/span>/);
  assert.match(r,/data-recipe-variant-only="lavender"><strong class="recipe-method-action">Incorporate Lavender/);
  assert.match(css,/\[data-recipe-variant-only\]\[hidden\]\{display:none!important\}/);
  assert.match(shared,/\[data-recipe-variant-only\]\[hidden\], \.recipe-landing/);
});
test('method instructions omit labelling and preserve precise approved wording',()=>{
  const methods=[...h.matchAll(/<ol\b[^>]*data-recipe-view-group="standard"[^>]*>([\s\S]*?)<\/ol>/g)];
  assert.equal(methods.length, catalogue.skincare.length);
  for(const [,method] of methods) assert.doesNotMatch(method,/\blabel(?:led|ling)?\b/i);
  assert.match(recipe('skin-soft-massage-oil'),/apricot kernel oil \(if using\)/);
  assert.match(recipe('calming-shave-gel'),/Guar Gum<\/a> \(As Required\)/);
  assert.doesNotMatch(profiles,/enhanceTestingShaveGel|r8-thickness-guar-amt/);
  assert.match(recipe('tooth-polishing-powder'),/Tooth Polishing Powder \(Testing\)/);
  assert.match(recipe('microcurrent-glide-gel'),/35\.36 g/);
  assert.match(recipe('microcurrent-glide-gel'),/0\.04 g/);
});
test('shared variance row controller hides and restores ingredient and method content together',()=>{
  const code=shared.slice(shared.indexOf('          // A variant may alter only selected rows'),shared.indexOf('          const selectedVariantValue = ()=>{'));
  const make=v=>({attrs:{'data-variant':v,'aria-selected':v==='lavender'?'true':'false'},handlers:{},getAttribute(k){return this.attrs[k]},setAttribute(k,value){this.attrs[k]=value},addEventListener(k,fn){this.handlers[k]=fn},click(){this.handlers.click()},focus(){}});
  const buttons=[make('unscented'),make('lavender')];
  const rows=Array.from({length:3},()=>({hidden:false,getAttribute(){return 'lavender'}}));
  new Function('variantSwitcher','variantButtons','qsa','recipeEl',code)({hasAttribute:()=>true},buttons,()=>rows,{});
  buttons[0].click();
  assert.equal(buttons[0].getAttribute('aria-selected'),'true');
  assert.equal(rows.every(r=>r.hidden),true);
  buttons[1].click();
  assert.equal(buttons[1].getAttribute('aria-selected'),'true');
  assert.equal(rows.every(r=>!r.hidden),true);
});

test('reviewed skincare formulations use shared method assignments and concise quantities',()=>{
  const massage=recipe('anhydrous-massage-oil-blend');
  for(const row of massage.matchAll(/<li[^>]*data-method-step="([^"]+)"[^>]*>(?:(?!<\/li>)[\s\S])*?<\/li>/g)){
    if(row[0].includes('data-from-recipe="r6"')) assert.equal(row[1],'2');
  }
  assert.doesNotMatch(recipe('nurturing-glow-butter'),/≈0\.5%|~0\.5%/);
  assert.match(recipe('calming-shave-gel'),/2 tbsp<\/span><span class="recipe-ingredient-name"> <a[^>]*data-ingredient="ing-slipperyelm"/);
  assert.doesNotMatch(recipe('tooth-polishing-powder'),/recipe-comedogenic-rating/);
  assert.match(recipe('restorative-hydration-layer'),/data-recipe-zero-hidden="1"/);
  assert.match(recipe('skin-soft-massage-oil'),/data-recipe-zero-hidden="1"/);
});
