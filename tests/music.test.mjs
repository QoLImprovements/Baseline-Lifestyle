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

test('Restored forms retain their complete bar counts, returns and cadences',()=>{
  const piece=name=>hymns.find(h=>h.title===name);
  for(const [title,count] of Object.entries({
    'Oranges and Lemons':32, 'I Hear from Heaven Today':25,
    'The Sun Hath Gone to Rest':17, 'For the Beauty of the Earth':12,
    'When I Survey the Wondrous Cross':13, 'O God, Our Help in Ages Past':9,
    'Roll, Jordan, Roll':33, 'Blow Your Trumpet, Gabriel':33,
    'Jehovah, Hallelujah':33,'Praise, Member':32,'Wrestle On, Jacob':21,
    'The Lonesome Valley':24,'Prelude in C major':35
  })) assert.equal(piece(title).tune.split('|').length,count,title);
  const oranges=piece('Oranges and Lemons').tune.split('|');
  assert.deepEqual(oranges.slice(16,24),oranges.slice(0,8));
  assert.equal(oranges.at(-1),'c6');
  for(const [title,count] of [['Prelude in C major',35],['Für Elise',126]]){
    const edition=piece(title).edition;
    for(const hand of [edition.right,edition.left]) assert.equal(hand.length,count);
  }
});

test('Each printed edition contains all numbered pages at the declared dimensions',()=>{
  const expected={elise:6,sonata:8,variations:8,bells:9,morning:4,largo:4,berceuse:7};
  const seen={};
  for(const work of [...hymns,window.bellStudy]){
    if(!work.print) continue;
    const {id,heights}=work.print;
    seen[id]=heights.length;
    heights.forEach((height,index)=>{
      const file=readFileSync('systems/baseline-music/editions/'+id+'-'+(index+1)+'.png');
      assert.equal(file.readUInt32BE(16),1740);
      assert.equal(file.readUInt32BE(20),height);
      assert.equal(file.toString('ascii',file.length-8,file.length-4),'IEND');
    });
  }
  assert.deepEqual(seen,expected);
});
