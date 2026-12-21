import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const files=[
  'sitewide/css/baseline-header-canonical.css',
  'sitewide/css/baseline-sitewide.css'
];

function stripComments(source){
  return source.replace(/\/\*[\s\S]*?\*\//g,comment=>comment.replace(/[^\n]/g,' '));
}

function lineAt(source,index){
  return source.slice(0,index).split(/\r?\n/).length;
}

function ruleBlocks(source){
  const clean=stripComments(source);
  const blocks=[];
  const stack=[];
  let tokenStart=0;

  for(let index=0;index<clean.length;index+=1){
    const character=clean[index];
    if(character==='{'){
      const header=clean.slice(tokenStart,index).trim();
      const context=stack.filter(item=>item.type==='at').map(item=>item.header).join(' > ');
      stack.push({
        header,
        bodyStart:index+1,
        type:header.startsWith('@')?'at':'rule',
        context,
        line:lineAt(clean,tokenStart)
      });
      tokenStart=index+1;
      continue;
    }
    if(character==='}'){
      const node=stack.pop();
      if(node&&node.type==='rule'&&!/@(?:-\w+-)?keyframes/i.test(node.context)){
        const selector=node.header.replace(/\s+/g,' ');
        if(selector&&!/^(?:from|to|\d+(?:\.\d+)?%)$/.test(selector)){
          const declarations={};
          for(const part of clean.slice(node.bodyStart,index).split(';')){
            const colon=part.indexOf(':');
            if(colon<0)continue;
            const property=part.slice(0,colon).trim();
            const value=part.slice(colon+1).trim().replace(/\s+/g,' ');
            if(property&&!property.includes('{')){
              declarations[property]={
                value,
                important:/!important\s*$/i.test(value)
              };
            }
          }
          blocks.push({selector,context:node.context,line:node.line,declarations});
        }
      }
      tokenStart=index+1;
      continue;
    }
    if(character===';'&&stack.length===0)tokenStart=index+1;
  }
  return blocks;
}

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

test('shared header CSS has no fully shadowed same-scope rule blocks',()=>{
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
  assert.doesNotMatch(sitewide,/BASELINE-GAMES-FLYOUT-G01-INDIGO-AUTHORITY-20260801/);
  assert.match(sitewide,/body\[data-app="recreation"\]\{[\s\S]*?--bl-surface-card-solid:var\(--recreation-card\);[\s\S]*?--bl-surface-active-solid:var\(--recreation-copper-deep\);/);
});

test('square interface uses a single layered corner authority and preserves functional geometry',()=>{
  const sitewide=fs.readFileSync(files[1],'utf8');
  const authority=sitewide.slice(sitewide.indexOf('/* --------------------------------------------------------------------------\n   BASELINE SQUARE INTERFACE GEOMETRY'),sitewide.indexOf('/* --------------------------------------------------------------------------\n   BASELINE STATIONARY CONTROL FEEDBACK'));
  assert.match(authority, /--bl-ui-radius:4px;/);
  assert.match(authority, /@layer baseline-interface-geometry\{/);
  for(const selector of ['.bl-pages-btn','.bl-mini-btn','.recipe-subtab','.recipe-actions .print-btn','.card','.bl-select-menu','.recreation-catalogue-row','.routine-plan-group']){
    assert.ok(authority.includes(selector), selector+' is covered by the common geometry');
  }
  assert.match(authority, /input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\):not\(\[type="range"\]\)/);
  assert.match(authority, /:not\(:where\([\s\S]*?\.ruleshift-shape--circle/);
  assert.match(authority, /border-radius:var\(--bl-ui-radius\) 0 0 var\(--bl-ui-radius\)!important/);
  assert.match(authority, /border-radius:0 var\(--bl-ui-radius\) var\(--bl-ui-radius\) 0!important/);
  assert.doesNotMatch(authority,/\b(?:background(?:-image|-color)?|color|height|min-height|font-size|padding-block):/);
});

test('sitewide tabs share one size and stationary, themed border feedback',()=>{
  const sitewide=fs.readFileSync(files[1],'utf8');
  const authority=sitewide.slice(sitewide.indexOf('BASELINE STATIONARY CONTROL FEEDBACK'));
  assert.match(authority,/--bl-tab-height:38px;/);
  assert.match(authority,/--bl-tab-font-size:16px;/);
  assert.match(authority,/--bl-tab-height:44px;/);
  assert.match(authority,/--bl-tab-font-family:Arial,sans-serif;/);
  assert.match(authority,/--bl-tab-font-weight:500;/);
  // Match the actual sizing rule, not hover/selection rules that may mention
  // controls without applying the shared dimensions or typography.
  const sizing=ruleBlocks(authority).find(rule=>rule.declarations['min-height']?.value==='var(--bl-tab-height)!important');
  assert.ok(sizing, 'shared tab sizing rule must exist');
  for(const selector of ['.tab','.routine-subtab','.fitness-routine-subtab','.recipe-subtab','.library-tab','.gameplan-subtab','.recipe-method-choice','.oat-option','.recipe-variant-tag','.variant-tab','.recipe-actions .back-btn','.recipe-actions .print-btn','.action','.bl-mini-btn','.planner-btn','.compact-action','.bl-pages-btn','.slider-save-row button','.routine-add-button']){
    assert.ok(sizing.selector.includes(selector),selector+' uses the same tab metrics');
  }
  assert.equal(sizing.declarations['font-family'].value,'var(--bl-tab-font-family)!important');
  assert.equal(sizing.declarations['font-weight'].value,'var(--bl-tab-font-weight)!important');
  for(const selector of ['.bl-step','.bl-select-btn','.fav-btn','.fitness-calendar-day','.game-control-icon','.trackcoin-item-token']){
    assert.ok(sizing.selector.includes(selector),selector+' remains a protected specialist control');
  }
  assert.ok(sizing.selector.includes('body[data-app="recreation"] #games'), 'ordinary action sizing must not alter game-play controls');
  for(const token of ['min-height:var(--bl-tab-height)!important','font-size:var(--bl-tab-font-size)!important','transform:none!important','border-color:var(--bl-control-highlight)!important','border-color:var(--bl-control-selected-highlight)!important','[aria-selected="true"]',':focus-visible','--bl-control-highlight:var(--recreation-copper-light)']){
    assert.ok(authority.includes(token),token);
  }
  assert.match(authority, /\.ruleshift-shape--circle/);
  assert.match(authority, /\.trackcoin-item-token/);
});

test('shared player geometry and Recreation colours have distinct owners',()=>{
  const sitewide=fs.readFileSync(files[1],'utf8');
  const fixes=fs.readFileSync('sitewide/css/baseline-ui-fixes.css','utf8');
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
