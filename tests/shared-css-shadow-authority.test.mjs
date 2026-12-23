import { ruleBlocks } from './support/css-rules.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const files=[
  'sitewide/css/baseline-header-canonical.css',
  'sitewide/css/baseline-sitewide.css',
  'sitewide/css/baseline-ui-fixes.css',
  'systems/baseline-recreation/css/baseline-recreation.css',
  'systems/baseline-recreation/css/non-realm-game-refinement.css'
];

function fullyShadowedBlocks(source){
  const groups=new Map();
  for(const block of ruleBlocks(source)){
    const key=block.context+'|||'+block.selector;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(block);
  }

  const shadowed=[];
  for(const blocks of groups.values()){
    if(blocks.length<2)continue;
    blocks.forEach((block,index)=>{
      if(index===blocks.length-1)return;
      const properties=Object.keys(block.declarations);
      const later=blocks.slice(index+1);
      const isShadowed=property=>{
        const current=block.declarations[property];
        return later.some(candidate=>{
          if(!Object.prototype.hasOwnProperty.call(candidate.declarations,property))return false;
          const replacement=candidate.declarations[property];
          return !current.important||replacement.important;
        });
      };
      if(properties.length&&properties.every(isShadowed)){
        shadowed.push({
          selector:block.selector,
          context:block.context||'(top level)',
          line:block.line,
          properties
        });
      }
    });
  }
  return shadowed;
}

test('shared header, sitewide, UI and core Recreation CSS have no fully shadowed same-scope rule blocks',()=>{
  for(const file of files){
    const source=fs.readFileSync(file,'utf8');
    assert.deepEqual(fullyShadowedBlocks(source),[],file);
  }
});

test('final shared header authorities remain present after shadow cleanup',()=>{
  const header=fs.readFileSync(files[0],'utf8');
  const sitewide=fs.readFileSync(files[1],'utf8');

  assert.match(header,/\.bl-pages-btn\{[\s\S]*?grid-template-columns:minmax\(0,1fr\) auto!important/);
  assert.match(header,/@media \(max-width:520px\)[\s\S]*?grid-template-areas:"pages right"!important/);
  assert.match(sitewide,/\.bl-homebar-right\{[\s\S]*?display:flex !important;[\s\S]*?z-index:13020 !important/);
});

test('square interface uses a single layered corner authority and preserves functional geometry',()=>{
  const sitewide=fs.readFileSync(files[1],'utf8');
  const rules=ruleBlocks(sitewide);
  const radius=rules.filter(rule=>rule.declarations['--bl-ui-radius']);
  assert.deepEqual(radius.map(rule=>[rule.context,rule.selector,rule.declarations['--bl-ui-radius'].value]),[['',':root','4px']]);
  const geometry=rules.filter(rule=>rule.context.split(' > ').includes('@layer baseline-interface-geometry'));
  const authority=geometry.filter(rule=>rule.declarations['border-radius']?.value==='var(--bl-ui-radius)!important')
    .map(rule=>rule.selector).join(' ');
  for(const selector of ['.bl-pages-btn','.bl-mini-btn','.recipe-subtab','.recipe-actions .print-btn','.card','.bl-select-menu','.recreation-catalogue-row','.routine-plan-group']){
    assert.ok(authority.includes(selector), selector+' is covered by the common geometry');
  }
  assert.match(authority, /input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\):not\(\[type="range"\]\)/);
  assert.match(authority, /:not\(:where\([\s\S]*?\.ruleshift-shape--circle/);
  const corners=geometry.map(rule=>rule.declarations['border-radius']?.value);
  assert.ok(corners.includes('var(--bl-ui-radius) 0 0 var(--bl-ui-radius)!important'));
  assert.ok(corners.includes('0 var(--bl-ui-radius) var(--bl-ui-radius) 0!important'));
  for(const rule of geometry){
    for(const property of Object.keys(rule.declarations)){
      assert.doesNotMatch(property,/^(?:background(?:-image|-color)?|color|height|min-height|font-size|padding-block)$/,rule.selector);
    }
  }
});

test('sitewide tabs share one size and stationary, themed border feedback',()=>{
  const rules=ruleBlocks(fs.readFileSync(files[1],'utf8'));
  const heights=rules.filter(rule=>rule.declarations['--bl-tab-height']);
  assert.deepEqual(heights.map(rule=>[rule.context,rule.selector,rule.declarations['--bl-tab-height'].value]),[
    ['',':root','38px'],['@media (max-width:900px)',':root','44px']
  ]);
  const root=heights[0].declarations;
  assert.equal(root['--bl-tab-font-size'].value,'16px');
  assert.equal(root['--bl-tab-font-family'].value,'Arial,sans-serif');
  assert.equal(root['--bl-tab-font-weight'].value,'500');
  const controls=rules.filter(rule=>rule.context.split(' > ').includes('@layer baseline-control-interaction'));
  const sizing=controls.find(rule=>rule.declarations['min-height']?.value==='var(--bl-tab-height)!important' && rule.selector.includes('.recipe-subtab'));
  assert.ok(sizing,'shared tab sizing rule must exist');
  for(const selector of ['.tab','.routine-subtab','.fitness-routine-subtab','.recipe-subtab','.library-tab','.gameplan-subtab','.recipe-method-choice','.oat-option','.recipe-variant-tag','.variant-tab','.recipe-actions .back-btn','.recipe-actions .print-btn','.action','.bl-mini-btn','.planner-btn','.compact-action','.bl-pages-btn','.slider-save-row button','.routine-add-button']){
    assert.ok(sizing.selector.includes(selector),selector+' uses the same tab metrics');
  }
  assert.equal(sizing.declarations['font-family'].value,'var(--bl-tab-font-family)!important');
  assert.equal(sizing.declarations['font-weight'].value,'var(--bl-tab-font-weight)!important');
  for(const selector of ['.bl-step','.bl-select-btn','.fav-btn','.fitness-calendar-day','.game-control-icon','.trackcoin-item-token']){
    assert.ok(sizing.selector.includes(selector),selector+' remains a protected specialist control');
  }
  assert.ok(sizing.selector.includes('body[data-app="recreation"] #games'), 'ordinary action sizing must not alter game-play controls');
  assert.equal(sizing.declarations['font-size'].value,'var(--bl-tab-font-size)!important');
  const copper=rules.find(rule=>rule.selector==='body[data-app="recreation"]' && rule.declarations['--bl-control-highlight']);
  assert.equal(copper.declarations['--bl-control-highlight'].value,'var(--recreation-copper-light)');
  for(const [property,value] of [['transform','none!important'],['border-color','var(--bl-control-highlight)!important'],['border-color','var(--bl-control-selected-highlight)!important']]){
    assert.ok(controls.some(rule=>rule.declarations[property]?.value===value),value);
  }
  for(const selector of ['[aria-selected="true"]',':focus-visible','.ruleshift-shape--circle','.trackcoin-item-token']){
    assert.ok(controls.some(rule=>rule.selector.includes(selector)),selector);
  }
});

test('shared player geometry and Recreation colours have distinct owners',()=>{
  const sitewide=fs.readFileSync(files[1],'utf8');
  const fixes=fs.readFileSync(files[2],'utf8');
  const hub=fs.readFileSync('systems/baseline-recreation/baseline-recreation.html','utf8');
  const shared=ruleBlocks(sitewide);
  const player='html body[data-app] #bl-beats-flyout.bl-flyout';
  assert.doesNotMatch(fixes,/#bl-beats-flyout/);
  for(const selector of [player,player+' .card.bl-player']){
    assert.equal(shared.filter(rule=>rule.selector===selector && rule.declarations.width).length,1);
  }
  const base=hub.indexOf('/sitewide/css/baseline-sitewide.css?');
  assert.ok(base>=0 && hub.indexOf('/systems/baseline-recreation/css/baseline-recreation.css?')>base);
  const owned=new Set(['.card','.game-summary-body','.tier-btn','.clue-bar','.solution-box']);
  const resets=new Set();
  for(const {selector,declarations} of shared){
    for(const part of selector.split(/,\s*/)){
      const suffix=part.replace(/^body\[data-app="recreation"\] /,'');
      if(part===suffix || !owned.has(suffix))continue;
      if(declarations['backdrop-filter']?.value.startsWith('none'))resets.add(suffix);
      for(const key of ['background','border-color','color'])assert.ok(!declarations[key],part+' '+key);
    }
  }
  assert.deepEqual(resets,owned);
});

test('pattern consumers share print resets and the header retains its responsive grid',()=>{
  const pattern=fs.readFileSync('sitewide/css/baseline-pattern.css','utf8');
  const sitewide=fs.readFileSync(files[1],'utf8');
  const header=fs.readFileSync(files[0],'utf8');
  const resets=ruleBlocks(sitewide).filter(r=>r.context==='@media print' && r.selector.includes('.card::after'));
  assert.equal(resets.length,1);
  for(const name of ['content','display']){
    assert.equal(resets[0].declarations[name].value,'none !important');
  }
  assert.ok(!ruleBlocks(pattern).some(r=>r.context==='@media print' && r.selector.includes('.card::after')));
  const inner=ruleBlocks(header).filter(r=>r.selector==='.bl-homebar-inner' && r.declarations.display);
  assert.equal(inner.length,1);
  assert.equal(inner[0].context,'@media (max-width:520px)');
  assert.equal(inner[0].declarations.display.value,'grid!important');
});
