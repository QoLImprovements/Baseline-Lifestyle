import { ruleBlocks } from './support/css-rules.mjs';
import { versionedAssetUrl } from '../tools/shared-asset-versions.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read=path=>readFileSync(new URL(`../${path}`,import.meta.url),'utf8');
const css=read('systems/baseline-fitness/css/baseline-fitness.css');
const page=read('systems/baseline-fitness/baseline-fitness.html');

test('completion-date neighbours align to the date input rather than the labelled field stack',()=>{
  const rules = ruleBlocks(css);
  const editor = '.session-completion-date-editor';
  function check(selector, expected, context = '') {
    const declarations = new Map();
    for (const rule of rules) {
      if (rule.context.replace(/\s/g, '') !== context || !rule.selectors.includes(selector)) continue;
      for (const [name, entry] of Object.entries(rule.declarations)) {
        if (entry.important || !declarations.get(name)?.important) declarations.set(name, entry);
      }
    }
    for (const [name, value] of Object.entries(expected)) {
      assert.equal(declarations.get(name)?.value, value, [context, selector, name].join(' '));
    }
  }

  check('.actions-inline', {'align-items':'center'});
  check(editor, {'align-items':'flex-end'});
  check(editor + ' > .compact-action', {'min-height':'48px'});
  for (const child of ['.note', '.status']) {
    const selector = editor + ' > ' + child;
    check(selector, {'min-height':'48px', display:'flex', 'align-items':'center', margin:'0'});
    check(selector, {'flex-basis':'100%', 'min-height':'0'}, '@media(max-width:700px)');
  }
});

test('the completion-date alignment stylesheet is served with a fresh cache key',()=>{
  assert.ok(page.includes(versionedAssetUrl('/systems/baseline-fitness/css/baseline-fitness.css')));
});
