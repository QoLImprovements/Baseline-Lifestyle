import { ruleBlocks } from './support/css-rules.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

test('authority report preserves candidates after 500 and every matching rule location',t=>{
  const root=mkdtempSync(join(tmpdir(),'baseline-cascade-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const folder=join(root,'sitewide');
  mkdirSync(folder);
  const nested=':is(.card,.tab:not(.panel,.card))[title="a,b"]';
  const rules=colour=>Array.from({length:501},(_,i)=>'.card-'+i+' {color:'+colour+'}').join('\n');
  writeFileSync(join(folder,'a.css'),'/* ignored\n.card-0 {color:pink} */\n'+rules('red'));
  writeFileSync(join(folder,'b.css'),rules('blue')+'\n'+'.card-0 {color:green}\n'.repeat(12));
  writeFileSync(join(folder,'c.css'),nested+', .button {content:"a;b"}');
  writeFileSync(join(folder,'d.css'),nested+', .button {content:"x;y"}');
  const tool=fileURLToPath(new URL('../tools/single-authority-audit.mjs',import.meta.url));
  const output=execFileSync(process.execPath,[tool,'--strict'],{
    encoding:'utf8',env:{...process.env,BASELINE_REPO_ROOT:root}
  });
  const prefix='BASELINE_SINGLE_AUTHORITY_AUDIT=';
  const report=JSON.parse(output.split('\n').find(row=>row.startsWith(prefix)).slice(prefix.length));
  const matches=report.conflictingCssDeclarations;
  assert.equal(matches.length,503);
  assert.deepEqual(matches.find(row=>row.selector===nested).definitions.map(x=>x.value),['"a;b"','"x;y"']);
  assert.ok(matches.some(row=>row.selector==='.button'));
  const definitions=matches.find(row=>row.selector==='.card-0').definitions;
  assert.equal(definitions.length,14);
  assert.deepEqual(definitions[0],{file:'sitewide/a.css',line:3,value:'red'});
  assert.deepEqual(definitions.at(-1),{file:'sitewide/b.css',line:513,value:'green'});
});

test('CSS audit distinguishes quoted punctuation, scoped rules and declaration priority',()=>{
  const rules=ruleBlocks([
    '/* first line */',
    '@media screen {',
    '  .button:is(.a,.b), [title="x,y"] {',
    '    content:"a;b { } /* literal */";',
    '    COLOR:red !important; color:blue; --Size:1; --size:2;',
    '    &:hover { background:url(data:image/png;base64,AAA); }',
    '    padding:1px;',
    '  }',
    '}',
    '@keyframes slide { from {left:0} 50%, to {left:1px} }'
  ].join('\n'));
  assert.equal(rules.length,2);
  const [button,hover]=rules;
  assert.equal(button.line,3);
  assert.deepEqual(button.selectors,['.button:is(.a,.b)','[title="x,y"]']);
  assert.equal(button.context,'@media screen');
  assert.equal(button.declarations.content.value,'"a;b { } /* literal */"');
  assert.deepEqual(button.entries.filter(entry=>entry.property==='color').map(entry=>entry.value),['red !important','blue']);
  assert.deepEqual(button.declarations.color,{value:'red !important',important:true});
  assert.equal(button.declarations['--Size'].value,'1');
  assert.equal(button.declarations['--size'].value,'2');
  assert.equal(button.declarations.padding.value,'1px');
  assert.equal(hover.line,6);
  assert.equal(hover.context,'@media screen > '+button.selector);
  assert.equal(hover.declarations.background.value,'url(data:image/png;base64,AAA)');
});
