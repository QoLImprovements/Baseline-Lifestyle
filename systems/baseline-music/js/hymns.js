// One chord symbol per bar, or two for a half-bar change. ABC lengths are quavers.
// After a slash is the written variation for that bar. All parts in concert C
// until the clarinet transposition at engraving time. Levels are local to Music.
window.baselineHymns = [
  {
    title: 'Raise a Song at Daybreak', category:'Contemporary', group: 'Praise hymns', tempo: 100, metre: '4/4', start: 2,
    chords: 'C G A E F C D G C G A E F G C C',
    tune: 'G2 G2 E2 C2|D4 B,4|C2 E2 A2 c2|B6 G2/B3 A G2 E2|A2 A2 F2 C2|E4 G4|F2 E2 D2 A2|G6 z2|G2 G2 c2 e2|d4 B4|c2 A2 E2 A2|G6 E2|F2 E2 F2 A2|G4 D4/G2 FE D2 B,2|E2 G2 E2 D2|C8'
  },
  {
    title: 'Carry the Light', group: 'Devotion', tempo: 104, metre: '4/4', start: 3,
    chords: 'C F C G A F CG C F C D G A F CG C',
    tune: 'E2 G2 G3 E|F2 A2 c4|G3 E C2 E2|D6 G,2|A,2 C2 E3 G|A2 G2 F2 A2|G2 E2 D3 B,|C6 z2|c2 A2 A3 F|G2 E2 C4/C2 E2 G2 c2|F3 D A2 F2|D6 G2|c2 B2 A3 G|F2 E2 F2 A2/F2 EF A2 c2|G3 E D2 B,2|C8'
  },
  {
    title: 'Morning at the River', group: 'Devotion', tempo: 68, metre: '6/8', start: 3,
    chords: 'C C F G C A D G A E F C D G C C',
    tune: 'C2 E G2 E|C3 E3|F2 A c2 A|G3 D3|E2 G c2 G|A3 E3/A2 B c2 A|F2 E D2 F|G6|A2 c e2 c|B3 G3|A2 F C2 F|E3 G3|A2 F D2 F|G2 D B,2 D/GAB GFD|C3 G3|C6'
  },
  {
    title: 'Bells Across the Valley', group: 'Christmas', tempo: 76, metre: '6/8', start: 4,
    chords: 'C G C C F C D G C G A E F G C C',
    tune: 'G E G c2 G|B A G D3|E G E C2 E|G6/G3 EFG|A F A c2 A|G E G c3|A F D F2 A|B6|c G E G2 c|d B G B3|e c A c2 e|B6/B3 GAB|c A F A2 c|B G D G2 B|c3 G3|c6'
  },
  {
    title: 'The Lantern in the Snow', piano: [0,1,2,4,5,6], group: 'Christmas', tempo: 82, metre: '3/4', start: 2,
    chords: 'C E F C D A D G C E F A D G C C',
    tune: 'G4 E2|B,4 E2|F2 A2 G2|E6/E3 D C2|D4 F2|E4 C2|D2 F2 A2|G6|G4 c2|B4 G2|A2 G2 F2|E6/E2 DC B,C|F4 D2|B,2 D2 G2|E4 D2|C6'
  },
  {
    title: 'All the Hills Shall Sing', category:'Contemporary', group: 'Praise hymns', tempo: 112, metre: '4/4', start: 2,
    chords: 'C G F C A D G G C E F C D G C C',
    tune: 'C2 E2 G4|B2 A2 G4|F2 A2 c2 A2|G6 z2|A2 E2 C4|D2 F2 A4|B2 A2 G2 F2|D6 z2/D4 E2 F2|E2 G2 c4|B2 G2 E4|F2 A2 c2 A2|G6 E2/G3 A G2 E2|F2 D2 A4|G2 D2 B,4|C2 E2 G2 E2|C8'
  },
  {
    title: 'Open Gates', piano: [0,1,2,3,4,6], category:'Contemporary', group: 'Praise hymns', tempo: 96, metre: '3/4', start: 1,
    chords: 'C F G C A D G G C F G A F G C C',
    tune: 'E2 G2 E2|F4 C2|D2 G2 D2|E6/E2 DC DE|C2 E2 C2|D4 F2|G2 F2 D2|G6|E2 G2 E2|F4 A2|G2 D2 G2|A6/A3 G E2|F2 E2 C2|D4 G2|E2 D2 C2|C6'
  },
  {
    title: 'Still Waters at Dusk', piano: [0,1,2,3,4,6], category:'Contemporary', group: 'Reflective hymns', tempo: 62, metre: '4/4', start: 1,
    chords: 'C A F G C F G C',
    tune: 'E4 D2 C2|E4 A4/E3 G A2 G2|F2 E2 F2 A2|G6 z2|G4 E2 C2|F4 E2 C2/F3 G E2 C2|D2 G2 D2 B,2|C8'
  },
  {
    title: 'A Shelter in the Rain', piano: [0,1,2,4,5,6], category:'Contemporary', group: 'Reflective hymns', tempo: 66, metre: '3/4', start: 2,
    chords: 'A E F C D A D E A C F C D E A A',
    tune: 'A4 E2|G4 B2|A2 G2 F2|E6/E3 D C2|F4 D2|E4 C2|D2 E2 F2|E6|A4 c2|G4 E2|F2 A2 c2|G6/G2 ED CE|F4 A2|G2 E2 B2|A4 E2|A6'
  },
  {
    title: 'Evening Benediction', piano: [0,1,3,5,6], category:'Contemporary', group: 'Reflective hymns', tempo: 60, metre: '6/8', start: 3,
    chords: 'C G A E F C D G C E F C D G C C',
    tune: 'E3 G2 c|B2 A G3|A3 E2 C|B,2 D E3|F3 A2 c|G2 E C3|D3 F2 A|G6/G3 DEF|G3 c2 e|B2 A G3|A3 F2 A|G2 E C3|D3 F2 A|B2 G D3/BAG FED|E3 D3|C6'
  }
];

// Merikanto, Valse lente, Op. 33. Written bar numbers follow AB 3818, pp. 12–13.
// Spell out the repeats so the cursor, hand practice and sound share one timeline.
(()=>{
  const treble='[K:Bb clef=treble]', bass='[K:Bb clef=bass]';
  const opening=['D3 DE=E','F3 FGA','!tenuto!B6','!tenuto!d6'];
  const bassLine=['B,,2 [F,B,]2 z2','A,,2 [F,C]2 z2','G,,2 [G,B,D]2 [G,B,D]2','F,,2 [F,A,D]2 [F,A,D]2'];
  const cadence=['"^quasi adagio"!tenuto!a3 agd','f3 feG','"^poco a poco a tempo"d3 dcF',".B2 !arpeggio!.[bd'b']2 z2"];
  const cadenceBass=['E,,2 !arpeggio![B,,E,G,]2 z2','C,,2 [G,CE]2 z2','F,,2 [F,A,E]2 z2',
    '.B,,,2 '+treble+'.[FBd]2 z2 '+bass];
  const upper=[
    '"^Tranquillamente"!mp!'+opening[0],...opening.slice(1),
    '"^rall."!tenuto!g3 gfd','e3 G G2','"^a tempo"d3 dcG','"^poco rall."c3 F F2',
    '"^a tempo"!mp!'+opening[0],...opening.slice(1),...cadence,
    // 17–24
    '"^un poco più mosso"[Dd]3 [cd][Bd][Acd]','!tenuto![ABd]3 [GBd][^FBd][GBd]',
    '[=Ecd]3 [^Fcd][Gcd][Acd]','!mf![Bd]6',
    '[Ff]3 [ef][df][cef]','!tenuto![cdf]3 [Bdf][Adf][Bdf]',
    '"^rit."[Gef]3 [Aef][Bef][cef]','[df]6',
    // 25–36
    '"^Andante"!pp!_a3 [G=B][=Ac][_Bd]','[ce]4 z2','_g3 [FA][G=B][Ac]','[Bd]4 z2',
    '"^a tempo"[EGc]3 [EGB][EGB][CEG]','[CEG]6',
    '[EGd][EGc][EGc][EGB][EGB][CEG]','[CEG]6',
    '!mf!!accent![GAe]3 [Ac][Ac][FA]','[FA]6',
    '!accent![Aeg][Ae][Ae][Ac][Ac][FA]','"^rall."[FA]6',
    '"^a tempo"!p!'+opening[0],...opening.slice(1),...cadence,
    // 45–52. Sound the upper chord in 46 at the indicated octave.
    '"^poco rall."!p![E_Gd]3 dcB-',".[DBd]2 !pp!!arpeggio!.[f'b'd''f'']2 z2",
    '"^molto rit."[E_Gd]3 fdc','z6','"^poco vivo"!p![B,D]F[DF]B[FB]d',
    "[Bd]f[df]b[fb]d'",".[d'f']2 z2 "+'"^rall.".[A,EF]2','!fermata![DBd]6'
  ];
  const lower=[
    ...bassLine,'E,,2 [E,G,B,]2 [D,=B,]2','C,2 [G,CE]2 z2','F,,2 [G,B,E]2 z2','F,2 [A,E]2 z2',
    ...bassLine,...cadenceBass,
    // 17–24
    '.D,,2 D,2 [^F,D]2','.G,,2 D,2 [G,B,]2','.D,,2 D,2 [A,C]2','.G,,2 D,2 [G,B,]2',
    '.F,,2 F,2 [A,E]2','.B,,2 F,2 [B,D]2','.F,,2 F,2 [CE]2','.B,,2 F,2 [B,D]2',
    // 25–36
    'G,,2 [G,=B,F]2 z2','C,,2 G,2 [CE]2','F,,2 [F,A,E]2 z2','B,,,2 F,2 [B,D]2',
    '.E,,2 .C,2 .E,2','.G,2 .B,2 .G,2','.E,,2 .C,2 .E,2','.G,2 .B,2 .G,2',
    '.F,,2 .F2 .E2','.C2 .A,2 .F,2','.F,, '+treble+'G G F F E','.E2 '+bass+'.[F,C]2 .F,,2',
    'B,,,2 [F,B,]2 z2',...bassLine.slice(1),...cadenceBass,
    // 45–52
    '.E,,2 .[E,_G,C]2 z2','.B,,2 '+treble+'.[FBd]2 z2 '+bass,'.E,,2 .[E,_G,]2 z2','z6',
    '.F,2 .B,2 '+treble+'.D2','.F2 .B2 .d2','.b2 z2 '+bass+'.[F,,C,F,]2','!fermata![B,,,F,,B,,]6'
  ];
  const unfold=bars=>[...bars.slice(0,16),...bars.slice(0,44),...bars.slice(16)];
  const right=unfold(upper),left=unfold(lower);
  const melody=right.map(bar=>bar.replaceAll('!arpeggio!','').replace(/\[([^\]]+)\]/g,
    (_,notes)=>notes.match(/[_=^]?[A-Ga-g][,']*/g).at(-1)));
  const windScope='Clarinet arrangement · 96 bars with repeats';
  const wind=melody.map(bar=>bar.replace(/([a-g])'+/g,'$1'));
  const plain=wind.map(bar=>bar.replace(/![^!]+!|"[^"]+"|\./g,''));
  const sustained=bars=>bars.map(bar=>bar.replace(/"[^"]+"|![^!]+!|\[K:[^\]]+\]/g,'').match(/[_=^]?[A-Ga-gz][,']*/)[0]+'6');
  const scope='52 written bars · 96 with repeats';
  window.baselineHymns.push({
    title:'Valse lente, Op. 33',credit:'Oskar Merikanto · 1898',category:'Classical',tempo:104,
    edition:{metre:'3/4',unit:8,key:'Bb',right,left,scope},
    parts:{
      piano:[
        {value:10,label:'Melody and sustained bass',scope:'Piano reduction · '+scope,right:melody,left:sustained(left)},
        {value:14,label:'Melody and full left hand',scope:'Piano reduction · '+scope,right:melody,left},
        {value:18,label:'Full piano score',original:true,right,left}
      ],
      clarinet:[
        {value:6,label:'Sustained first beats',scope:windScope,right:sustained(wind)},
        {value:10,label:'Melody',scope:windScope,right:plain},
        {value:12,label:'Melody with dynamics',original:true,scope:windScope,right:wind}
      ]
    }
  });
})();
