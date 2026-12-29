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
    assert.ok(h.start>=1 && h.start+(h.piano?.length ?? 7)-1<=10,h.title);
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
