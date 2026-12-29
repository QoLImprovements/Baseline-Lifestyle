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
    const [beats,denominator]=h.metre.split('/').map(Number);
    const length = beats*(h.unit||8)/denominator;
    const duration = melody => [...melody.matchAll(/[a-gA-Gz],?(\d*)/g)]
      .reduce((sum,m)=>sum+Number(m[1]||1),0);
    const pickupLength = h.reading ? duration(bars[0]) : 2;
    const pickup = changes[0]==='-';
    if(pickup) assert.ok(pickupLength>0 && pickupLength<length,h.title);
    bars.forEach((bar,i)=>{
      assert.match(changes[i],/^(?:-|[ABCDEFG]{1,2})$/);
      const expected = pickup && i===0 ? pickupLength : pickup && i===bars.length-1 ? length-pickupLength : length;
      const lines=bar.split('/');
      if(h.duet) lines.push(h.duet.split('|')[i]);
      for(const melody of lines){
        assert.equal(duration(melody),expected,h.title+' bar '+(i+1));
      }
    });
  }
});

test('All repertoire has distinct routes and the Liszt study has matching staves',()=>{
  const all=[...hymns,window.bellStudy];
  const slug=h=>h.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
  assert.equal(new Set(all.map(slug)).size,all.length);
  assert.ok(hymns.filter(h=>!h.category).length>=26);
  assert.ok(all.every(h=>h.tune || (h.treble?.length && h.bass?.length)));
  const count=bar=>[...bar.replace(/!.*?!/g,'').replace(/\[[^\]]+\]/g,'C').matchAll(/[a-gA-Gz][,']*(\d*)/g)]
    .reduce((sum,m)=>sum+Number(m[1]||1),0);
  const {treble,bass}=window.bellStudy;
  assert.deepEqual(treble.map(count),bass.map(count));
  assert.ok(treble.every((bar,i)=>count(bar)===(i===3?4:12)));
});

test('Printed Mozart theme supplies all 24 two-beat bars for each hand',()=>{
  const theme=hymns.find(h=>h.title==="Ah, vous dirai-je, maman").edition;
  for(const hand of [theme.right,theme.left]){
    assert.equal(hand.length,24);
    for(const bar of hand){
      const lengths=bar.replace(/\{[^}]+\}/g,'').match(/\d+/g);
      assert.equal(lengths.reduce((n,v)=>n+Number(v),0)+(bar.endsWith('e')||bar.endsWith('f')||bar.endsWith('D')?1:0),8,bar);
    }
  }
});

test('No category contains a lone piece in a subcategory',()=>{
  const counts=new Map();
  for(const h of [...hymns,window.bellStudy]){
    const key=(h.category||'Hymns')+'/'+h.group;
    counts.set(key,(counts.get(key)||0)+1);
    if(h.reading) assert.match(h.url,/^https:/);
  }
  for(const [key,n] of counts) assert.ok(n>=2,key);
});
