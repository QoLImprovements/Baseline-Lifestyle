import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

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
    }
    assert.ok(ids.size>0);
    for(const id of ids) assert.ok(profiles[id]?.g_per_ml>0,app+' '+id);
    for(const [id,profile] of Object.entries(profiles)){
      assert.ok(['working-reference','published-reference'].includes(profile.conversionReference?.kind),id);
      assert.ok(Number.isFinite(profile.conversionReference.value)&&profile.conversionReference.value>0,id);
      const ref=profile.conversionReference;
      if(ref.kind==='published-reference'){
        assert.match(ref.source,/^https:\/\//,id);
        assert.ok(ref.preparation,id);
        const density=ref.anchor==='g_per_cup' ? ref.value/ref.cupMl : ref.value;
        assert.ok(Math.abs(profile.g_per_ml-density)<1e-10,id+' published reference density');
      }

    }
  });

  if(app==='food') test('published baking cup reference is rescaled without rounding to the metric cup',()=>{
    const p=profiles['ing-cashews'];
    assert.equal(p.conversionReference.value,113);
    assert.equal(p.conversionReference.cupMl,240);
    assert.ok(Math.abs(p.g_per_cup-113*250/240)<1e-10);
    assert.equal(profiles['ing-almonds'].g_per_ml,96/240);
    assert.equal(profiles['ing-mung-beans'].g_per_ml,0.79);
  });

  if(app==='skin') test('lavender oil uses a published density and explicitly variable drop volume',()=>{
    const p=profiles['ing-lavender'];
    assert.equal(p.g_per_ml,0.88);
    assert.ok(Math.abs(p.g_per_drop-0.044)<1e-9);
    assert.equal(p.conversionReference.kind,'published-reference');
    assert.match(p.notes,/Drop volume varies/);
  });

  if(app === 'recipe-box') test('Be-Ro flour-basis pastry amounts convert the flour, not the finished dough',()=>{
    for(const id of ['shortcrust-pastry','flaky-pastry','suet-pastry','choux-pastry']){
      assert.equal(profiles[id].g_per_ml,profiles.flour.g_per_ml);
      assert.equal(toMl(175,'g',profiles[id]),350);
    }
  });

  if(app==='recipe-box') test('plant milk cycling preserves volume but converts each milk using its own density',()=>{
    for(const [id,density] of Object.entries({'milk':1.021,'plant-milk':1.021,'oat-milk':1.023,'almond':1.009,'rice':1.036})){
      const p=profiles[id];
      assert.equal(p.g_per_ml,density);
      assert.equal(toMl(60,'ml',p),60);
      assert.ok(Math.abs(toGrams(60,'ml',p)-60*density)<1e-10);
      assert.ok(Math.abs(toMl(toGrams(60,'ml',p),'g',p)-60)<1e-10);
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
