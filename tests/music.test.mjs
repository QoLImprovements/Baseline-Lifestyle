import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

import {createHash} from 'node:crypto';

const hash=data=>createHash('sha256').update(data).digest('hex');
const published={};
const source=readFileSync('systems/baseline-music/js/hymns.js','utf8');
runInNewContext(source,{window:published});
const review=JSON.parse(readFileSync('systems/baseline-music/reviewed.json','utf8'));

test('Only complete reviewed versions and their approved pages ship',()=>{
  assert.equal(hash(source),review.catalogueSha256);
  const works=Array.from(published.baselineHymns);
  assert.deepEqual(works.map(h=>h.title),['Valse lente, Op. 33','Before Your majesty I stand',
    'Jesu, My Joy','Silent night · No. 597',
    "Away in a Manger · No. 18",
    "The Beginners’ March",
    "The First Nowell · No. 36",
    "Forest Green · No. 32",
    "Winchester Old · No. 42",
    "Here Yet Awhile, Lord, Thou Art Sleeping",
    "Minuet · Serenade for Wind",
    "Theme · Concerto for Oboe and Strings",
    "Minuet · Allegretto",
    "Chorale · St. Matthew Passion",
    "Berceuse de Jocelyn",
    "If with All Your Hearts Ye Truly Seek Him",
    "Andante · Violin Concerto, Op. 64",
    "Gavotte · Gluck–Brahms",
    "Serenade · Quartet in F",
    "Romance · Eine kleine Nachtmusik",
    "In Peace Your Sheep May Graze",
    "O Rest in the Lord",
    "Where’er You Walk","Eyes On Me","Spinach Rag","Find Your Way"]);
  assert.deepEqual(works.map(h=>h.title),review.scores.map(h=>h.title));
  const pages=[];
  for(const [index,h] of works.entries()){
    const record=review.scores[index];
    assert.ok(record.source?.trim(),h.title);
    assert.equal(hash(JSON.stringify(h)),record.sha256,h.title+' needs fresh review');
    const bars=h.edition?.right || h.tune.split('|');
    assert.equal(bars.length,record.bars,h.title);
    assert.equal(bars.at(-1),record.ending,h.title);
    if(h.print) h.print.heights.forEach((_,i)=>pages.push(h.print.id+'-'+(i+1)));
  }
  assert.deepEqual(pages,review.pages);
});

test('Spinach Rag keeps the key changes, octave runs and final cadence',()=>{
  const work=published.baselineHymns.find(h=>h.title==='Spinach Rag');
  assert.equal(work.category,'Video Game Music');
  for(const versions of Object.values(work.parts)){
    assert.equal(new Set(versions.map(v=>v.value)).size,3);
    assert.equal(versions.filter(v=>v.original).length,1);
    assert.equal(new Set(versions.map(v=>v.right.join('|'))).size,3);
    for(const version of versions) assert.equal(version.right.length,50);
  }
  const piano=work.parts.piano.find(p=>p.original), wind=work.parts.clarinet.find(p=>p.original);
  for(const part of [piano,wind]){
    assert.equal(part.right.length,50);
    assert.equal(part.original,true);
    assert.match(part.right[18],/^\[K:A\]/);
    assert.match(part.right[42],/^\[K:D\]/);
    assert.equal(part.right[34],part.right[38]);
    assert.equal(part.right[8],part.right[48]);
  }
  assert.equal(piano.left.length,50);
  assert.match(piano.right[34],/a'b'a'/);
  assert.match(wind.right[34],/aba/);
  assert.match(piano.left[49],/\[D,,D,\]4$/);
  assert.match(wind.right[49],/!accent!a4$/);
});

test('Eyes On Me keeps distinct playable editions under one title',()=>{
  const work=published.baselineHymns.find(h=>h.title==='Eyes On Me');
  assert.equal(work.category,'Video Game Music');
  for(const parts of Object.values(work.parts)){
    assert.deepEqual(Array.from(parts,p=>p.right.length),[63,76,78]);
    assert.deepEqual(Array.from(parts,p=>p.right.at(-1)),parts===work.parts.piano?
      ['!pp!!fermata![efa]8','[CE]8','a6']:['!pp!!fermata!a8','E8','a6']);
    assert.equal(parts.filter(p=>p.original).length,1);
  }
  const band=work.parts.piano.at(-1);
  for(const name of ['right','left','secondRight','secondLeft']){
    assert.deepEqual(band[name].slice(41,76),band[name].slice(4,39));
  }
});

test("Sacred arrangements appear under Hymns",()=>{
  const categories=new Map(hymns.map(h=>[h.title,h.category]));
  for(const title of ["Jesu, My Joy","Here Yet Awhile, Lord, Thou Art Sleeping",
    "Chorale · St. Matthew Passion","If with All Your Hearts Ye Truly Seek Him","O Rest in the Lord"]) {
    assert.equal(categories.get(title),"Hymns",title);
  }
  assert.equal(categories.get("In Peace Your Sheep May Graze"),"Classical");
});

// Keep regression coverage for non-published forms in an isolated test library.
const window = {};
runInNewContext(readFileSync('systems/baseline-music/js/hymns.js','utf8'),{window});
runInNewContext(readFileSync('tests/support/withdrawn-music.js','utf8'),{window});
const hymns = window.baselineHymns;

test('Music has unique pieces and complete, metrical variations',()=>{
  assert.equal(new Set(hymns.map(h=>h.title)).size,hymns.length);
  for(const h of hymns){
    if(h.parts) continue; // Complete part arrangements have their own metre checks below.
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
      // Hastings p. 72 restarts with a half-bar pickup after each full cadence.
      const restart = h.title==='Hosanna' && (i===5 || i===10);
      assert.equal(changes[i]==='-',(pickup && i===0) || restart,h.title);
      const expected = (pickup && i===0) || restart ? pickupLength : pickup && i===bars.length-1 ? length-pickupLength : length;
      const lines=bar.split('/');
      if(h.duet) lines.push(h.duet.split('|')[i]);
      for(const melody of lines){
        assert.equal(duration(melody),expected,h.title+' bar '+(i+1));
      }
    });
  }
});

test('All repertoire has distinct routes and a playable score',()=>{
  const all=hymns;
  const slug=h=>h.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
  assert.equal(new Set(all.map(slug)).size,all.length);
  assert.ok(hymns.filter(h=>!h.category).length>=26);
  assert.ok(all.every(h=>h.tune || (h.parts?.piano && h.parts?.clarinet)));
  for(const h of all){
    assert.doesNotMatch([h.scope,h.edition?.scope,h.credit].join(' '),/opening|excerpt|theme study|partial score/i);
  }
});

test('Every written part keeps the complete form, including pickups and final bars',()=>{
  function duration(bar){
    const line=bar.replace(/\[M:[^\]]+\]/g,'').replace(/\[K:[^\]]+\]/g,'').replace(/"[^"]*"/g,'').replace(/\{[^}]+\}/g,'').replace(/!.*?!/g,'').replace(/\[[^\]]+\]/g,'C');
    let sixths=0, remaining=0;
    for(const [token,n,d] of line.matchAll(/\(3|[a-gA-Gzx][,']*(\d*)(\/\d*)?/g)){
      if(token==='(3'){remaining=3;continue;}
      sixths+=(remaining ? 4 : 6)*Number(n||1)/(d ? Number(d.slice(1)||2) : 1);
      if(remaining) remaining--;
    }
    assert.equal(remaining,0,'incomplete triplet in '+bar);
    return sixths/6;
  }
  for(const work of hymns.filter(h=>h.edition)){
    for(const part of work.parts?Object.values(work.parts).flat():[work.edition]){
      const {metre,unit,right}=part.metre ? part : work.edition;
      const [beats,denominator]=metre.split('/').map(Number);
      const full=beats*unit/denominator;
      const lengthAt=i=>work.title==='Berceuse de Jocelyn' && i>=14 ? 8 : full;
      const pickup=duration(right[0])%full;
      const lastVerseBar=right.length-1-(work.edition.amenBars||0);
      if(work.edition.firstEnding) {
        for(const bar of Object.values(work.edition.firstEnding)) assert.equal(duration(bar),full-pickup);
      }
      for(const hand of [part.right,part.left,part.secondRight,part.secondLeft,part.voice,part.descant,part.alto,part.tenor].filter(Boolean)){
        assert.equal(hand.length,right.length);
        hand.forEach((bar,i)=>assert.equal(duration(bar),i===0 && pickup ? pickup :
          i===lastVerseBar && !part.firstEnding && !part.fullLastBar ? lengthAt(i)-pickup :
          i>lastVerseBar && metre==='3/2' ? 8 : lengthAt(i),work.title+' '+(i+1)+' '+bar));
      }
    }
  }
  const elise=hymns.find(h=>h.title==='Für Elise');
  for(const part of Object.values(elise.parts).flat()){
    assert.equal(part.right.length,126);
    assert.match(part.right[44],/A2 z/);
    assert.match(part.right[81],/A2 z4/);
    assert.equal(part.right.at(-1),'A2 z2');
  }
});

for(const [name,library] of [['published',published.baselineHymns],['regression',hymns]]) test(name+' subcategories contain at least two titles',()=>{
  const counts=new Map();
  for(const h of library){
    if(h.reading) assert.match(h.url,/^https:/);
    if(!h.group){assert.ok(h.category);continue;}
    const key=(h.category||'Hymns')+'/'+h.group;
    counts.set(key,(counts.get(key)||0)+1);
  }
  for(const [key,n] of counts) assert.ok(n>=2,key);
});

test('Restored forms retain their complete bar counts, returns and cadences',()=>{
  const piece=name=>hymns.find(h=>h.title===name);
  // Count the pickup and closing part-bar separately and include all returns.
  // Check new entries against the score before updating this inventory.
  const expected={
    'Eyes On Me':63,
    'Spinach Rag':50,
    'Find Your Way':63,
    'Valse lente, Op. 33':96,
    'Before Your majesty I stand':50,
    'Jesu, My Joy':59,
    'Silent night · No. 597':12,
    "Away in a Manger · No. 18":17,
    "The First Nowell · No. 36":25,
    "Forest Green · No. 32":17,
    "Winchester Old · No. 42":9,
    "Here Yet Awhile, Lord, Thou Art Sleeping":14,
    "The Beginners’ March":32,
    "Minuet · Serenade for Wind":25,
    "Theme · Concerto for Oboe and Strings":33,
    "Minuet · Allegretto":37,
    "Chorale · St. Matthew Passion":17,
    "In Peace Your Sheep May Graze":21,
    "Andante · Violin Concerto, Op. 64":27,
    "Berceuse de Jocelyn":29,
    "If with All Your Hearts Ye Truly Seek Him":41,
    "Romance · Eine kleine Nachtmusik":24,
    "Serenade · Quartet in F":34,
    "Gavotte · Gluck–Brahms":67,
    "O Rest in the Lord":61,
    "Where’er You Walk":72,
    'A Shelter in the Rain':16,
    'Abide with Me':16,
    'All People That on Earth Do Dwell':8,
    'All the Hills Shall Sing':16,
    'Amazing Grace':17,
    'And Now the Day Is Ending':17,
    'Away in a Manger':17,
    'Bells Across the Valley':16,
    'Blow Your Trumpet, Gabriel':33,
    'Carry the Light':16,
    'Children, Listen':12,
    'Creation':13,
    'Evening Benediction':16,
    'For the Beauty of the Earth':12,
    'Für Elise':126,
    'God Save the King':16,
    'Good King Wenceslas':17,
    'Hark! The Herald Angels Sing':20,
    'Here We Go Round the Mulberry Bush':16,
    'Hickory Dickory Dock':8,
    'Hosanna':19,
    'Hushaby':9,
    'I Hear from Heaven Today':25,
    'Jehovah, Hallelujah':33,
    'Jesus Loves Me':16,
    'Joy to the World':14,
    'Joyful, Joyful, We Adore Thee':16,
    'Lavender’s Blue':8,
    'Lullaby, Lullaby':12,
    'Morning at the River':16,
    'Now I Lay Me Down':8,
    'O Come, All Ye Faithful':21,
    'O God, Our Help in Ages Past':9,
    'O, Do Not Wake':11,
    'Open Gates':16,
    'Oranges and Lemons':32,
    'Pleyel’s Hymn':16,
    'Praise, Member':32,
    'Prelude in C major':35,
    'Raise a Song at Daybreak':16,
    'Roll, Jordan, Roll':33,
    'Silent Night':24,
    'Sleep, Baby, Sleep':11,
    'Softly in the Cradle Lie':9,
    'Still Waters at Dusk':8,
    'The First Nowell':25,
    'The Lantern in the Snow':16,
    'The Lonesome Valley':24,
    'The Lord’s Prayer':13,
    'The Sun Hath Gone to Rest':9,
    'Three Blind Mice':12,
    'When I Survey the Wondrous Cross':13,
    'Wiegenlied · Brahms’ Lullaby':17,
    'Wrestle On, Jacob':24
  };
  assert.deepEqual(Array.from(hymns,h=>h.title).sort(),Object.keys(expected).sort());
  const printed={'Jesus Loves Me':16,'Silent Night':14,'For the Beauty of the Earth':13,
    'O God, Our Help in Ages Past':10,'When I Survey the Wondrous Cross':18,
    'Amazing Grace':15,'Joyful, Joyful, We Adore Thee':17,'Abide with Me':17,
    'All People That on Earth Do Dwell':13,'God Save the King':15,
    'Hark! The Herald Angels Sing':21,'O Come, All Ye Faithful':22};
  for(const title of Object.keys(printed)){
    const setting=piece(title).edition;
    assert.ok(setting.alto && setting.left && (title==='Amazing Grace'||setting.tenor),title);
  }
  for(const h of hymns){
    if(h.tune) assert.equal(h.tune.split('|').length,expected[h.title],h.title);
    if(h.edition) assert.equal(h.edition.right.length,h.title==='Wiegenlied · Brahms’ Lullaby'?19:printed[h.title]??expected[h.title],h.title);
  }
  const oranges=piece('Oranges and Lemons').tune.split('|');
  assert.deepEqual(oranges.slice(16,24),oranges.slice(0,8));
  assert.equal(oranges.at(-1),'c6');
  for(const [title,count] of [['Prelude in C major',35],['Für Elise',126]]){
    const edition=piece(title).edition;
    for(const hand of [edition.right,edition.left]) assert.equal(hand.length,count);
  }
});

test('Each printed edition contains all numbered pages at the declared dimensions',()=>{
  const expected={elise:6};
  const seen={};
  for(const work of hymns){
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

test('Printed verse totals and internal repeats are separate',()=>{
  const counts=Object.fromEntries(hymns.filter(h=>h.verses).map(h=>[h.title,h.verses]));
  assert.deepEqual(counts,{
    'Abide with Me':8,
    'All People That on Earth Do Dwell':5,
    'Amazing Grace':6,
    'And Now the Day Is Ending':3,
    'Away in a Manger':2,
    'Blow Your Trumpet, Gabriel':2,
    'Children, Listen':3,
    'Creation':2,
    'For the Beauty of the Earth':8,
    'God Save the King':3,
    'Good King Wenceslas':5,
    'Hark! The Herald Angels Sing':3,
    'Hosanna':4,
    'Hushaby':4,
    'I Hear from Heaven Today':5,
    'Jesus Loves Me':4,
    'Joy to the World':4,
    'Joyful, Joyful, We Adore Thee':4,
    'Lavender’s Blue':3,
    'Lullaby, Lullaby':2,
    'Now I Lay Me Down':2,
    'O Come, All Ye Faithful':8,
    'O God, Our Help in Ages Past':9,
    'O, Do Not Wake':3,
    'Pleyel’s Hymn':3,
    'Praise, Member':4,
    'Roll, Jordan, Roll':3,
    'Silent Night':3,
    'Silent night · No. 597':3,
    'Sleep, Baby, Sleep':4,
    'Softly in the Cradle Lie':3,
    'The First Nowell':6,
    'The First Nowell · No. 36':6,
    'The Lonesome Valley':4,
    'The Lord’s Prayer':3,
    'The Sun Hath Gone to Rest':3,
    'When I Survey the Wondrous Cross':5,
    'Wiegenlied · Brahms’ Lullaby':2,
    'Wrestle On, Jacob':6
  });
  const bars=title=>hymns.find(h=>h.title===title).tune.split('|');
  const hosanna=bars('Hosanna');
  assert.deepEqual(hosanna.slice(0,5),hosanna.slice(5,10));
  const creation=bars('Creation');
  assert.equal(creation[6],'D6 z4 Bc');
  assert.equal(creation[8],'d6-d4 Bc');
});

test('Source passages survive practice reductions and verse expansion',()=>{
  const work=title=>hymns.find(h=>h.title===title);
  const lullaby=work('Wiegenlied · Brahms’ Lullaby').edition;
  assert.deepEqual(Array.from(lullaby.voice.slice(0,3)),['z','z6','z4 GG']);
  assert.equal(lullaby.right[0],'[GB]-');
  assert.match(work('Prelude in C major').edition.left[0],/^C- \[CE\]7/);
  assert.equal(work('Für Elise').edition.right.filter(bar=>bar.startsWith('(3')).length,5);
  assert.equal(work('The First Nowell').tune.split('|')[0],'F E');
  assert.equal(work('Good King Wenceslas').tune.split('|').at(-1),'G8');
  const valley=work('The Lonesome Valley').tune.split('|');
  assert.equal(valley[7],'A2 F2 E F2 A');
  assert.equal(valley[15],'F4 z3 A');
  assert.ok(work('O, Do Not Wake').tune.endsWith('c3 A3|G2 G c e d|c3-c2'));
  const jacob=work('Wrestle On, Jacob').tune.split('|');
  assert.deepEqual(jacob.slice(8,16),jacob.slice(16));
});

test('Townend takes the first ending twice, then the six-bar final ending',()=>{
  const work=published.baselineHymns.find(h=>h.title==='Before Your majesty I stand');
  const {right,alto,left}=work.edition;
  for(const line of [right,alto,left]){
    assert.deepEqual(line.slice(0,16),line.slice(16,32));
    assert.deepEqual(line.slice(0,12),line.slice(32,44));
    assert.notDeepEqual(line.slice(12,16),line.slice(44,48));
    assert.equal(line.length,50);
  }
  assert.deepEqual(Array.from(right.slice(-4)),['A8-','A8-','A8-','A8']);
  assert.equal(alto.at(-1),'[CE]8');
  assert.equal(left.at(-1),'A,,8');
  assert.equal(work.parts.piano.find(p=>p.original).alto,alto);
});

test('Palmer repeats bars 9–23 in both hands and retains the final chord',()=>{
  const work=published.baselineHymns.find(h=>h.title==='Jesu, My Joy');
  for(const part of Object.values(work.parts).flat()){
    for(const line of [part.right,part.left].filter(Boolean)){
      assert.equal(line.length,59);
      assert.deepEqual(line.slice(8,23),line.slice(23,38));
    }
  }
  assert.equal(work.edition.right.at(-1),'!fermata![B,G]6');
  assert.equal(work.edition.left.at(-1),'!fermata!G,,6');
});

test('Hymn 597 has its own four-part setting and three verses',()=>{
  const work=published.baselineHymns.find(h=>h.title==='Silent night · No. 597');
  assert.equal(work.edition.key,'Bb');
  assert.equal(work.edition.metre,'6/4');
  assert.equal(work.verses,3);
  for(const voice of ['right','alto','tenor','left']) assert.equal(work.edition[voice].length,12);
  assert.equal(work.edition.right.at(-1),'B,6- B,6');
});

test('Words stay on the melody through line and verse changes',()=>{
  const songs=published.baselineHymns.filter(h=>h.lyrics);
  assert.equal(songs.length,4);
  for(const h of songs){
    assert.equal(h.lyrics.length,h.verses||1);
    for(const part of Object.values(h.parts).flat()){
      if(part.noLyrics) continue;
      for(const verse of part.lyrics||h.lyrics){
        assert.equal(verse.length,part.right.length);
        verse.forEach((words,i)=>{
          if(!words) return;
          const music=part.right[i].replace(/"[^"]*"|![^!]*!/g,'');
          assert.equal(words.split(/[ -]/).filter(Boolean).length,(music.match(/[A-Ga-g]/g)||[]).length,
            h.title+' bar '+(i+1)+' '+words);
        });
      }
    }
  }
});

test('Bass and inner voices keep their printed registers through clef changes',()=>{
  const [waltz,townend,palmer,night,carol,march]=published.baselineHymns.map(h=>h.edition);
  assert.equal(waltz.left[0],'B,,2 [F,B,]2 z2');
  assert.equal(townend.left[0],'A,,2 E,2 A,2 E,2');
  assert.equal(palmer.left[0],'G,,2 G,2 E,2');
  assert.equal(palmer.left[45],'[K:G clef=treble][A,C]4 [B,D]2');
  assert.equal(palmer.left[48],'[K:G clef=bass]C2 C2 C,2');
  assert.equal(night.tenor[0],'B,4 B,2 F,6');
  assert.equal(night.left[0],'B,,4 B,,2 B,,6');
  assert.equal(carol.left[1],'A,4 B,C');
  assert.equal(carol.left[7],'B,4 =B,2');
  assert.equal(march.left[3],'D,2 D,2 (G,=F,E,D,)');
  assert.equal(march.left[7],'G,4 z4');
});

test('Photographed keyboard settings preserve their printed returns and voice changes',()=>{
  const get=title=>published.baselineHymns.find(h=>h.title===title);
  const gavotte=get('Gavotte · Gluck–Brahms').edition;
  for(const line of [gavotte.right,gavotte.left]){
    assert.match(line[24],/\[K:Bb\]/);
    assert.deepEqual(line.slice(25,32),line.slice(33,40));
    assert.ok(line[42].endsWith('[K:G]'+line[0]));
    assert.deepEqual(line.slice(43,66),line.slice(1,24));
    assert.equal(line[66],line[24].split(' [K:Bb]')[0]);
  }
  const quartet=get('Serenade · Quartet in F').edition;
  assert.equal(quartet.leftClef,'treble');
  assert.deepEqual(Array.from(quartet.tenor,(bar,i)=>bar.includes('clef=')?i+1:null).filter(Boolean),[15,25,34]);
  const pastorale=get('In Peace Your Sheep May Graze');
  for(const part of Object.values(pastorale.parts).flat()){
    for(const i of [2,3,18,19]){
      if(part.noLyrics) assert.match(part.right[i],/8$/);
      else assert.equal(part.right[i].split('(3').length,3);
    }
  }
  const semele=get('Where’er You Walk').edition;
  for(const line of [semele.right,semele.alto,semele.left]){
    assert.deepEqual(line.slice(1,27),line.slice(40,66));
  }
  assert.match(semele.right.at(-1),/!fermata!/);
});

test('Find Your Way keeps the four-page form in every practice setting',()=>{
  const work=published.baselineHymns.find(h=>h.title==='Find Your Way');
  assert.equal(work.category,'Video Game Music');
  for(const settings of Object.values(work.parts)){
    assert.equal(settings.filter(p=>p.original).length,1);
    assert.equal(new Set(settings.map(p=>p.value)).size,3);
    for(const part of settings){
      assert.equal(part.right.length,63);
      for(const [bar,key] of [[24,'A'],[35,'Gb'],[42,'A'],[54,'Eb']]){
        assert.ok(part.right[bar-1].startsWith('[K:'+key+']'),part.label+' bar '+bar);
      }
      assert.match(part.right.at(-1),/!fermata!/);
    }
  }
  const {right,tenor,alto,left}=work.edition;
  assert.match(right[0],/e'' a'-/);
  assert.match(alto[6],/D2/);
  assert.equal(left[26],left[30]);
  assert.match(tenor[57],/ad lib/);
  assert.equal(tenor[61],tenor[58]);
  assert.equal(tenor[62],'!fermata![C,,C,]8');
  assert.equal(right[62],'!fermata![E,A,B,E]8');
});
