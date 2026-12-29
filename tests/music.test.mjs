import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const window = {};
runInNewContext(readFileSync('systems/baseline-music/js/hymns.js','utf8'),{window});
const hymns = window.baselineHymns;

test('Music has unique pieces and complete, metrical variations',()=>{
  assert.equal(new Set(hymns.map(h=>h.title)).size,hymns.length);
  for(const h of hymns){
    const bars = h.tune.split('|');
    const changes = h.chords.split(' ');
    assert.equal(changes.length,bars.length,h.title);
    assert.ok(h.start>=1 && h.start+13<=30,h.title);
    assert.ok(h.tune.includes('/'),h.title);
    const length = h.metre==='4/4' ? 8 : 6;
    const pickup = changes[0]==='-';
    bars.forEach((bar,i)=>{
      assert.match(changes[i],/^(?:-|[ACDEFG]{1,2})$/);
      const expected = pickup && i===0 ? 2 : pickup && i===bars.length-1 ? length-2 : length;
      for(const melody of bar.split('/')){
        const total = [...melody.matchAll(/[a-gA-Gz],?(\d*)/g)].reduce((sum,m)=>sum+Number(m[1]||1),0);
        assert.equal(total,expected,h.title+' bar '+(i+1));
      }
    });
  }
});

test('All repertoire has distinct routes and the Liszt study has matching staves',()=>{
  const all=[...hymns,window.bellStudy,...window.musicIndex];
  const slug=h=>h.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
  assert.equal(new Set(all.map(slug)).size,all.length);
  assert.ok(hymns.filter(h=>!h.category).length>=26);
  assert.ok(window.musicIndex.every(h=>h.credit && h.category && !h.tune));
  const count=bar=>[...bar.replace(/!.*?!/g,'').replace(/\[[^\]]+\]/g,'C').matchAll(/[a-gA-Gz][,']*(\d*)/g)]
    .reduce((sum,m)=>sum+Number(m[1]||1),0);
  const {treble,bass}=window.bellStudy;
  assert.deepEqual(treble.map(count),bass.map(count));
  assert.ok(treble.every((bar,i)=>count(bar)===(i===3?4:12)));
});

test('Printed Mozart theme supplies all 24 two-beat bars for each hand',()=>{
  const theme=hymns.find(h=>h.edition).edition;
  for(const hand of [theme.right,theme.left]){
    assert.equal(hand.length,24);
    for(const bar of hand){
      const lengths=bar.replace(/\{[^}]+\}/g,'').match(/\d+/g);
      assert.equal(lengths.reduce((n,v)=>n+Number(v),0)+(bar.endsWith('e')||bar.endsWith('f')||bar.endsWith('D')?1:0),8,bar);
    }
  }
});
