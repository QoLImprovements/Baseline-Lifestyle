import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';

const read = path => fs.readFileSync(path, 'utf8');
const reference = read('sitewide/js/baseline-ingredient-profiles.js');
const shared = read('sitewide/js/baseline-shared.js');
const sources = fs.readdirSync('systems/baseline-recipe-box').filter(name=>name.endsWith('.php'))
  .map(name=>read('systems/baseline-recipe-box/'+name));
const cupboard = sources.join('\n');

for(const [app, section] of [['food','baseline-food-approach'],['skin','baseline-natural-skincare'],['recipe-box','baseline-recipe-box']]){
  const context = { window:{}, document:{body:{dataset:{app}},getElementById:()=>null} };
  vm.runInNewContext(reference, context);
  const profiles = context.window.BASELINE_INGREDIENT_PROFILES[app];
  const measures = context.window.BASELINE_MEASURE_CONSTANTS;
  const engine = shared.slice(shared.indexOf('const FRACTIONS = {'), shared.indexOf('function parseLeadingAmountFromText'));
  vm.runInNewContext(engine, Object.assign(context,{MEAS:measures, PROFILES:profiles}));
  const {toGrams,toMl,computeDisplay} = context;

  test(section+' covers the ingredient library, recipe choices and piece weights',()=>{
    const ids = new Set();
    if(app === 'recipe-box'){
      for(const src of sources){
        const records = src.split(/\$records \+?= \[/)[1]?.split('\n];')[0] || '';
        for(const [,id] of records.matchAll(/^\s*'[^']+' => \[\s*'([^']+)',/gm)) ids.add(id);
      }
      for(const [,id,unit] of cupboard.matchAll(/\['([\w-]+)',\s*\d+,\s*[\d.]+,\s*'(\w+)'/g)){
        ids.add(id);
        assert.ok(toGrams(1,unit,profiles[id])>0 && toMl(1,unit,profiles[id])>0,id+' '+unit);
      }
    }else{
      const html=read('systems/'+section+'/'+section+'.html');
      for(const [,id] of html.matchAll(/(?:id|data-ingredient)="(ing-[\w-]+)"/g)) ids.add(id);
      assert.ok(html.includes(versionedAssetUrl('/sitewide/js/baseline-ingredient-profiles.js')),section+' profile asset version');
      if(app==='skin'){
        const starts=[...html.matchAll(/<div\b[^>]*data-recipe-slug="[^"]+"[^>]*>/g)].map(match=>match.index);
        assert.ok(starts.length>0,'consolidated recipe markup not found');
        for(const [index,start] of starts.entries()){
          const block=html.slice(start,starts[index+1]??html.indexOf('<!-- INGREDIENT LIBRARY -->',start));
          const used=[...block.matchAll(/data-ingredient=["'](ing-[^"']+)["']/g)].map(match=>match[1]);
          assert.ok(used.length>0,'Skincare recipe has no ingredient links: '+block.slice(0,120));
          for(const id of used) ids.add(id);
        }
      }
    }
    assert.ok(ids.size>0);
    for(const id of ids) assert.ok(Number.isFinite(profiles[id]?.g_per_ml)&&profiles[id].g_per_ml>0,app+' '+id);
    for(const [id,profile] of Object.entries(profiles)){
      assert.ok(['working-reference','published-reference'].includes(profile.conversionReference?.kind),id);
      const {anchor,value}=profile.conversionReference;
      assert.ok(Number.isFinite(value)&&value>0,id);
      assert.ok(['g_per_ml','g_per_cup','g_per_tbsp','g_per_tsp','g_per_drop'].includes(anchor),id+' mass/volume reference anchor');
      // Cupboard imports some 250 ml source references into its 240 ml cup system.
      // The original reference value stays unchanged; the derived unit weights do not.
      const expected=app==='recipe-box' && anchor==='g_per_cup' ? value*measures.ml_per_cup/(profile.conversionReference.cupMl??250) : value;
      assert.ok(Math.abs(profile[anchor]-expected)<1e-9,id+' resolved reference');
    }
  });

  if(app==='skin') test('Skincare conversion references preserve the reviewed carrier oils, salt and variable lavender drops',()=>{
    const p=profiles['ing-lavender'];
    assert.equal(p.g_per_ml,0.88);
    assert.ok(Math.abs(p.g_per_drop-0.044)<1e-9);
    assert.equal(p.conversionReference.kind,'published-reference');
    assert.match(p.notes,/Drop volume varies/);
    assert.equal(profiles['ing-cucumber'].label,'Cucumber seed oil');
    assert.equal(profiles['ing-cucumber'].g_per_ml,0.922);
    assert.equal(profiles['ing-safflower'].g_per_ml,0.92);
    assert.equal(profiles['ing-dead-sea-salt'].g_per_tsp,6);
    assert.match(read('systems/baseline-natural-skincare/baseline-natural-skincare.html'),/Cucumber Seed Oil/);
  });

  if(app === 'recipe-box') test('Be-Ro flour-basis pastry amounts convert the flour, not the finished dough',()=>{
    for(const id of ['shortcrust-pastry','flaky-pastry','suet-pastry','choux-pastry']){
      assert.equal(profiles[id].g_per_ml,profiles.flour.g_per_ml);
      assert.equal(toMl(175,'g',profiles[id]),350);
    }
  });

  if(app==='recipe-box') test('published preparation-specific baking references remain distinct',()=>{
    for(const [id,grams] of Object.entries({'sugar':198,'caster-sugar':190,'icing':113,'brown':213,'flour':120,'self-raising':113,'oats':89,'oatmeal':92,'almonds':142,'demerara-sugar':220,'powder':192})){
      const p=profiles[id];
      assert.equal(p.g_per_cup,grams,id);
      assert.equal(p.conversionReference.kind,'published-reference');
      assert.match(p.conversionReference.source,/kingarthurbaking/);
      assert.ok(p.conversionReference.preparation);
    }
  });

  test(section+' uses the same ratios in both directions and every mode',()=>{
    const cup = app==='recipe-box' ? 240 : 250;
    assert.equal(measures.ml_per_cup,cup);
    assert.equal(computeDisplay({unit:'g',min:5,max:10},{mode:'standard',multiplier:2,profile:null}).text,'10–20 g');
    assert.equal(computeDisplay({unit:'g',min:5,max:10},{mode:'volume',multiplier:2,profile:null}).text,'10–20 g','unavailable density preserves scaled source unit');
    for(const [id,p] of Object.entries(profiles)){
      for(const [unit,ml] of [['cup',cup],['tbsp',15],['tsp',5],['ml',1],['l',1000],['drop',p.ml_per_drop],...(p.g_per_unit ? [['count',p.ml_per_unit]] : [])]){
        const g=toGrams(1,unit,p);
        assert.ok(Math.abs(toMl(g,'g',p)-ml)<1e-8,id+' '+unit);
        assert.ok(Math.abs(toGrams(ml,'ml',p)-g)<1e-8,id+' '+unit);
      }
      for(const multiplier of [0.25,1,2.5]){
        const run=(unit,mode,n)=>computeDisplay({unit,min:n,max:n},{mode,multiplier,profile:p,ingredientId:id}).text;
        assert.match(run('cup','weight',1),/ g$/,id);
        assert.equal(run('g','volume',p.g_per_cup),multiplier*cup+' ml',id);
        assert.equal(run('g','cups',p.g_per_cup),multiplier===0.25?'¼ cup':multiplier===1?'1 cup':'2½ cups',id);
        assert.equal(run('g','standard',20),multiplier*20+' g',id);
      }
    }
  });
}
