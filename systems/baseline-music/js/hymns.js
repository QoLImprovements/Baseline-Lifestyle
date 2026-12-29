// One chord symbol per bar, or two for a half-bar change. ABC lengths are quavers.
// After a slash is the written variation for that bar. All parts in concert C
// until the clarinet transposition at engraving time. Levels are local to Music.
window.baselineHymns = [
  {
    title: 'Amazing Grace', group: 'Devotion', tempo: 76, metre: '3/4', start: 2,
    credit: 'New Britain · The Southern Harmony (1854), no. 8', source: 'SH1835/8',
    chords: '- C C C C F C C G C C C C F G C C',
    tune: 'G,2|C4 E C|E4 D2|C4 A,2|G,4 G,2|C4 E C|E4 D E|G6/G4 A G|G4 E2|G4 E G|c4 G2|E4 E C|E4 D2/E3 F D2|C4 A,2|G,4 G,2|C6-/C3 D E D|C4'
  },
  {
    title: 'Jesus Loves Me', group: 'Children’s hymns', tempo: 92, metre: '4/4', start: 1,
    credit: 'W. B. Bradbury · Golden Shower (1862), no. 68', source: 'BGSS1862/68',
    chords: 'C C F C C C FG C C F C G C F CG C',
    tune: 'G2 E2 E2 D2|E2 G2 G4/E2 G2 G3 E|A2 A2 c2 A2|G2 E2 E4|G2 E2 E2 D2|E2 G2 G4|A2 A2 G2 D2|E2 D2 C4|G4 E4/G3 A G2 E2|A2 c2 A4|G4 E4/G3 A G2 E2|D2 E2 D4|G4 E4|A2 c2 A4/A2 c2 A3 F|G2 E2 D2 G2|E2 D2 C4'
  },
  {
    title: 'Joyful, Joyful, We Adore Thee', group: 'Praise and thanksgiving', tempo: 108, metre: '4/4', start: 2,
    credit: 'L. van Beethoven · Hymn to Joy, Gloria (1916), no. 30', source: 'G1916/30',
    chords: 'CG C FG CG CG C FG GC G CG CG G CG C FG GC',
    tune: 'E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|E3 D D4/E3 D D2 EF|E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|D3 C C4|D2 D2 E2 C2|D2 EF E2 C2|D2 EF E2 D2|C2 D2 G,4/C2 D2 G,2 B,2|E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2/C2 CE D2 EF|D3 C C4'
  },
  {
    title: 'Silent Night', group: 'Christmas', tempo: 88, metre: '3/4', start: 3,
    credit: 'F. X. Gruber · The Popular Hymnal (1918), no. 318', source: 'PH1918/318',
    chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
    tune: 'G3 A G2|E6|G3 A G2|E6|d4 d2|B6|c4 c2|G6|A4 A2|c3 B A2|G3 A G2|E6/E4 D E|A4 A2|c3 B A2|G3 A G2|E6|d4 d2|f3 d B2|c6/c4 B c|e6|c2 G2 E2|G3 F D2|C6-|C6'
  },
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

// Reading arrangements. Tune sources identify the historical melodies, not
// the new accompaniments. Each entry supplies its own playable texture choices.
const english = ['The English Hymnal with Tunes (1906)', 'https://hymnary.org/hymnal/EH1906'];
const carols = ['Christmas Carols New and Old, first series (1871)', 'https://imslp.org/wiki/Christmas_Carols_New_and_Old_(Stainer,_John)'];
function study(title,group,name,edition,tempo,metre,start,chords,tune,extra={}) {
  window.baselineHymns.push({title,group,credit:name+' · '+edition[0],url:edition[1],
    tempo,metre,start,chords,tune,piano:[0,1,3,4,5,6],...extra});
}
study('All People That on Earth Do Dwell','Praise and thanksgiving','Old Hundredth',english,84,'4/4',2,
  'CG GC CG FG CG CG CG FC',
  'C2 C2 B,2 A,2|G,2 C2 D2 E2|E2 E2 E2 D2|C2 F2 E2 D2|C2 D2 E2 E2|D2 C2 B,2 A,2|G2 F2 E2 D2/G2 F2 E2 C D|F2 E2 D2 C2');
study('O God, Our Help in Ages Past','Prayer and protection','St Anne',english,82,'4/4',2,
  '- FC GC CF DG FC GD FG C',
  'G2|E2 A2 G2 c2|c2 B2 c4|G2 c2 G2 A2|^F2 G4 B2|c2 A2 d2 B2|c2 A2 B4|G2 A2 c2 d2/G2 A2 c2 de|B2 c4',{scope:'Complete verse · St Anne · No. 450'});
study('When I Survey the Wondrous Cross','Devotion','Rockingham',english,72,'4/4',2,
  '- D D A G D A A D E A D D',
  'D2|F2 G2 E2 D2-|D2 F2 A2 B2|A4 A2 d2-|d2 c2 B4|A2 A2 G2 F2|F2 E4 E2|A4 B2 c2-|c2 A2 d4|^G2 A4 G2-|G2 F2 E4|D2 D E F2 E2/D2 D2 F2 E2|D6',{key:'D',scope:'Complete verse · Rockingham · No. 107'});
study('Abide with Me','Evening and prayer','Eventide · William Henry Monk',english,72,'4/4',3,
  'C FG C G C F G C C F D G C F G C',
  'E4 E2 D2|C4 G4|A2 G2 G2 F2|E8/E6 D E|E4 F2 G2|A4 G4|F2 E2 D2 E2|C8|G4 G2 F2|E4 F4|A2 G2 F2 E2|D8|E4 E2 D2|C4 F4|E2 D2 C2 B,2|C8');
study('O Come, All Ye Faithful','Christmas','Adeste fideles',english,104,'4/4',3,
  '- C G C G A G DG G C F G C C C F F G C G C',
  'C2|C4 G,2 C2|D4 G,4|E2 D2 E2 F2|E4 D2 C2|C4 B,2 A,2|B,2 C2 D2 E2|B,4 A,4|G,6 G2|G2 F2 E2 F2|E4 D2 E2|D2 C2 B,2 C2|B,4 G,2 C2|C2 B,2 C2 D2|C4 G,2 E2|E2 D2 E2 F2|E4 D2 F2|F2 E2 F2 G2|A4 F2 E2|D4 C2 B,2/D4 C2 A, B,|C6');
study('Hark! The Herald Angels Sing','Christmas','Mendelssohn · Felix Mendelssohn',english,112,'4/4',3,
  'C C CG G C F GC C C G C G F C G C F C G C',
  'G,2 C2 C3 B,|C2 E2 E2 D2|G2 G2 G3 F|E2 D2 E4|G,2 C2 C3 B,|C2 E2 E2 D2|G2 D2 D3 B,|B,2 A,2 G,4|G2 G2 G2 C2|F2 E2 E2 D2|G2 G2 G2 C2|F2 E2 E2 D2|A2 A2 A2 G2|F2 E2 F4|D2 E2 F2 G2|C2 C2 C4|A2 A2 A2 G2|F2 E2 F4|D2 E2 F2 G2/D2 E2 FG G2|C2 C2 C4');
study('The First Nowell','Christmas','Traditional English carol',carols,90,'3/4',3,
  'C G F C F C G C C G F C F C G C C G F C F C G C',
  'E D C2 D E|F2 G2 A B|c2 B2 A2|G4 E D|C2 D E F2|G2 A B c2|B2 A2 G2|G4 E D|C2 D E F2|G2 A B c2|c2 B2 A2|G4 E D|C2 D E F2|G2 A B c2|B2 A2 G2|G4 E D|C2 D E F2|G4 c B|A4 A2|G4 E D|C2 D E F2|G2 A B c2|B2 A2 G2/G2 A2 B G|C6');
study('Good King Wenceslas','Christmas','Tempus adest floridum',carols,116,'4/4',2,
  'C F C G C F C C G F C G C F G C',
  'C2 C2 C2 D2|C2 C2 G,4|A,2 G,2 A,2 B,2|C4 C4|C2 C2 C2 D2|C2 C2 G,4|A,2 G,2 A,2 B,2|C4 C4|G2 F2 E2 D2|E2 D2 C4|A,2 G,2 A,2 B,2|C4 C4|G,2 G,2 A,2 B,2|C2 C2 D4|G2 F2 E2 D2/G2 F2 ED D2|C4 C4');
study('Away in a Manger','Christmas','Mueller',['Little Children’s Book (1885)','https://hymnary.org/tune/mueller_murray'],94,'3/4',2,
  '- C C F C G G C C C C F C G C G C',
  'G2|G3 F E2|E2 D2 C2|C2 B,2 A,2|G,4 G,2|G,3 A, G,2|G,2 D2 B,2|A,2 G,2 C2|E4 G2|G3 F E2|E2 D2 C2|C2 B,2 A,2|G,4 G,2|D3 C B,2|C2 D2 E2|D2 G,2 B,2/D2 G,2 A, B,|C4');
study('Joy to the World','Christmas','Antioch · Lowell Mason',['The National Psalmist (1848)','https://hymnary.org/tune/antioch_mason'],108,'4/4',3,
  'C G C G C G C G C C C C G C',
  'c2 B3 A G2|F2 E2 D2 C2|G3 A A3 B|B6 c2|c2 B2 A2 G2|G F E2 c2 c2|B2 A2 G2 G F|E6 E E|E E E F G4|F2 E2 D2 D D|D D E F E4|D2 C2 c4|A2 G2 F2 E2/A2 G2 F2 D E|D4 C4');
study('God Save the King','Prayer and protection','National Anthem',english,84,'3/4',2,
  'C G C G C G C G C C G C F C G C',
  'C2 C2 D2|B,3 C D2|E2 E2 F2|E3 D C2|D2 C2 B,2|C6|G2 G2 G2|G3 F E2|F2 F2 F2|F3 E D2|E2 F2 E2|D2 C2 E2|F2 G2 A2|E2 D2 C2|D4 B,2/D3 E D B,|C6');
study('For the Beauty of the Earth','Praise and thanksgiving','Dix · Conrad Kocher',english,104,'4/4',2,
  'GD CG CG D GD CG CG D GD G CG DG',
  'G2 F G A2 G2/G2 F2 A2 G2|c2 c2 B4|E2 F2 G2 E2|D2 D2 D4|G2 F G A2 G2|c2 c2 B4|E2 F2 G2 E2|D2 D2 D4|B2 A2 G2 B2|d3 c B4|E2 F2 G2 c2|B2 A2 G4',{key:'G',scope:'Complete verse · Dix · No. 39 with repeat'});

const classical = {category:'Classical pieces',scope:'Theme study'};
const beethoven = ['Breitkopf & Härtel · Beethoven Werke (1860s)','https://imslp.org/wiki/Beethovens_Werke'];
study('Ode to Joy','Orchestral themes','Ludwig van Beethoven · Symphony No. 9 · Finale',beethoven,108,'4/4',2,
  'C G F G C G F C G C G G C G F C',
  'E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|E3 D D4|E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|D3 C C4|D2 D2 E2 C2|D2 EF E2 C2|D2 EF E2 D2|C2 D2 G,4/C2 D2 G,2 B,2|E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|D3 C C4',classical);
// Nohl (1867), pp. 28–33. Write out both repeats so the player and
// the scrolling score always advance through the same bars. This reading
// simplifies ornaments, repeated chords and the triplet runs.
const aMinor='A,, E, A, z3', dominant='E,, E, ^G, z3';
const refrain=[
  ['e ^d e B =d c','z6'],['A2 z C E A',aMinor],['B2 z E ^G B',dominant],
  ['c2 z E e ^d',aMinor],['e ^d e B =d c','z6'],['A2 z C E A',aMinor],['B2 z E c B',dominant]
];
const transition=[
  ['A2 z B c d',aMinor],['e3 G f e','C, G, C z3'],['d3 F e d','G,, G, B, z3'],
  ['c3 E d c',aMinor],['B2 z E e z','E,, E, E z2 E'],["z e e' z2 ^d","e z ^d e z2"],
  ['e z2 ^d e d','z ^d e z3']
];
const singing=[
  ['A2 z [FAc] [GBc] [EFc]',"A,, E, A, _B, A, G,"],
  ['c4 f3/2 e/','F, A, c A, c A,'],['e2 d2 _b3/2 a/','F, _B, d B, d B,'],
  ['agfe dc','F, f _B, f B, f'],['_B2 A G G A','F, A, c A, c A,'],
  ['c4 e ^d','E, G, c G, c G,'],['e3 e g B','E, G, c G, B, E'],
  ['c4 e3/2 B/','F, d G, e G, f'],['c g A g B g','[CE]2 z2 [DF] [EG]'],
  ["e/ g/ c'/ b/ a/ g/ f/ e/ d/ g/ f/ d/","[CEG]2 [G,B,]2 [A,C]2"],
  ['c g A g B g','C2 z2 [EG] [DF]'],
  ["e/ g/ c'/ b/ a/ g/ f/ e/ d/ g/ f/ d/","[CE]2 [G,B,]2 [A,C]2"],
  ['d/ f/ e/ ^d/ e/ B/ e/ d/ e d','[^GB]2 z4'],
  ['e3 B/ e/ ^d2','z6'],['e3 B/ e/ ^d2','z6'],['e ^d e d e d','z6']
];
const pedal='A,,A,,A,, A,,A,,A,,';
const storm=[
  ['A2 z4',pedal],['[EG_B]6',pedal],['[FAd]4 [^ce] [df]',pedal],
  ['[^Gdf]4 [Gdf]2',pedal],['[A=ce]6',pedal],['[Fe]4 [Ed] [Dc]','[D,,D,]6'],
  ['[C^FA]4 [CA]2','[^D,,^D,]6'],['[CA] [Ed] [Fc] [DB]2 z','[E,,E,]2 z2 [E,^G,] [E,G,]'],
  ['[CA]6','[A,,,A,,]2 A,,A,,A,,A,,'],['[EG_B]6',pedal],['[FAd]4 [^ce] [df]',pedal],
  ['[Aeg]4 [Aeg]2',pedal],['[Aeg]6','_B,,B,,B,, B,,B,,B,,'],
  ['[G_e]4 [Fd] [Ec]','_B,,B,,B,, B,,B,,B,,'],['[DF_B]4 [DFB]2','B,,B,,B,, B,,B,,B,,'],
  ['[DF^G]4 [DFG]2','=B,,B,,B,, B,,B,,B,,'],['[C=EA]4 z2','C,4 z2'],
  ['[EA]2 z4','[E,^G,]2 z4'],
  ['A, C E A e B','A,,,2 z2 [A,CE]2'],["A c e a e' b",'[A,CE]2 z2 [A,CE]2'],
  ["a c' e' a' e' b",'[A,CE]2 z2 [A,CE]2'],
  ["_b a ^g =g ^f =f",'[A,CE]2 z4'],['^e =e _e d ^c =c','z6']
];
const eliseBars=[['e ^d','z2'],...refrain,['A2 z2 e ^d',aMinor],...refrain,
  ...transition,...refrain,...transition,...refrain,...singing,...refrain,...transition,
  ...refrain,...storm,...refrain,...transition,...refrain,['A2 z2','A,,,2 z2']];
const elise={
  value:18,key:'Am',metre:'3/8',unit:16,label:'Complete form in 3/8',
  scope:'Both repeats and episodes · Simplified ornaments, runs and chords',
  right:eliseBars.map(bar=>bar[0]),left:eliseBars.map(bar=>bar[1])
};
study('Für Elise','Piano repertoire','Ludwig van Beethoven · WoO 59',['Ludwig Nohl · Neue Briefe Beethovens (1867)','https://imslp.org/wiki/F%C3%BCr_Elise,_WoO_59_(Beethoven,_Ludwig_van)'],66,'3/4',5,
  '- E A E A E A E A',
  'e ^d|e ^d e B =d c|A4 z2|B4 z2|c4 e ^d|e ^d e B =d c|A4 z2|B4 c B/B3 A c B|A4',{...classical,scope:'Opening study · A minor',edition:elise});
// Mozarts Werke, Serie XXI, no. 6 (1878), p. 236. The two repeated
// sections are expanded for playback. Grace notes precede the dotted figures.
const mozartTheme = {
  value:10,metre:'2/4',unit:16,key:'C',sections:[[0,8],[0,8],[8,24],[8,24]],
  label:'Printed theme · Both repeats',scope:'Complete theme · 24 bars with repeats · Variations in complete piano score',
  right:['c4 c4','g4 g4','a4 a4','g4 g4','f4 f4','e4 e4','d4 d3e','c8',
    'g4 g4','f4 f4','e4 e4','d4 d4','g4 g4','f4 f4','e4 {edc}e3f','e4 d4',
    'c4 c4','g4 g4','a4 a4','g4 g4','f4 f4','e4 e4','d4 {dcB}d3e','c8'],
  left:['C,4 C4','E4 C4','F4 C4','E4 C4','D4 B,4','C4 A,4','F,4 G,4','C,8',
    'E4 G,4','D4 G,4','C4 G,4','B,4 G,4','E4 G,4','D4 G,4','C4 C3D','[G,C]4 [G,B,]4',
    'C,4 C4','E4 C4','F4 C4','E4 C4','D4 B,4','C4 A,4','F,4 G,4','C,8']
};
study('Ah, vous dirai-je, maman','Piano repertoire','Wolfgang Amadeus Mozart · K. 265 · Theme',['Mozarts Werke, Series XXI (1878)','https://vmirror.imslp.org/files/imglnks/usimg/b/b3/IMSLP56885-PMLP55775-Mozart_Werke_Breitkopf_Serie_21_KV265.pdf'],104,'4/4',1,
  'C F F G C G C G C F F C',
  'C2 C2 G2 G2|A2 A2 G4|F2 F2 E2 E2|D2 D2 C4|G2 G2 F2 F2|E2 E2 D4|G2 G2 F2 F2|E2 E2 D4/E2 E2 D2 EF|C2 C2 G2 G2|A2 A2 G4|F2 F2 E2 E2|D2 D2 C4',{...classical,edition:mozartTheme});
study('Largo · New World Symphony','Orchestral themes','Antonín Dvořák · Symphony No. 9 · II',['Simrock (1894)','https://imslp.org/wiki/Symphony_No.9,_Op.95_(Dvo%C5%99%C3%A1k,_Anton%C3%ADn)'],66,'4/4',3,
  'C C G C C C G C F C F G C C G C',
  'E3 G G4|E3 D C4|D3 E G3 E|D8|E3 G G4|E3 D C4|D3 E D3 C|C8|A3 c c4|B3 G G4|A3 c B3 G|A8|E3 G G4|E3 D C4|D3 E D3 C/D3 E D2 E D|C8',classical);
study('Morning Mood','Orchestral themes','Edvard Grieg · Peer Gynt Suite No. 1 · Op. 46',['C. F. Peters (1888)','https://imslp.org/wiki/Peer_Gynt_Suite_No.1,_Op.46_(Grieg,_Edvard)'],54,'6/8',3,
  'C C C C C C F GC',
  'G2 E D2 C|D E D E G A|G2 E D2 C|D E D E D C|G2 E D2 C|D E D E G A|c2 A G2 E|D3 C3/D E D C3',classical);
// Bach-Gesellschaft XIV (1866), pp. 3–4. Each row gives the two
// bass entries and three upper pitches of a half-bar. Rearticulate
// the pattern on beat three, then break it for the written cadence.
const figures = [
  'C E G c e','C D A d f','B, D G d f','C E G c e',
  'C E A e a','C D ^F A d','B, D G d g','B, C E G c',
  'A, C E G c','D, A, D ^F c','G, B, D G B','G, _B, E G ^c',
  'F, A, D A d','F, _A, D F B','E, G, C G c','E, F, A, C F',
  'D, F, A, C F','G,, D, G, B, F','C, E, G, C E','C, G, _B, C E',
  'F,, F, A, C E','^F,, C, A, C _E','_A,, F, B, C D','G,, F, G, B, D',
  'G,, E, G, C E','G,, D, G, C F','G,, D, G, B, F','G,, _E, A, C ^F',
  'G,, =E, G, C G','G,, D, G, C F','G,, D, G, B, F','C,, C, G, _B, E'
].map(row=>row.split(' '));
const prelude={
  value:18,key:'C',metre:'4/4',unit:16,label:'Complete prelude · Semiquavers',
  scope:'All 35 bars · Simplified bass holds',
  right: figures.map(([, ,a,b,c])=>{
    const group=a+b+c;
    return 'z2 '+group+' '+group+' z2 '+group+' '+group;
  }).concat(['z2 F,A,C F C A, C z7','z2 GB df dB dBGB DFED','!fermata![EGc]16']),
  left: figures.map(([a,b])=>a+' '+b+'7 '+a+' '+b+'7')
    .concat(['C,, C,7 C, A, F, A, F, D, F, D,','C,, B,,7 B,,8','[C,,C,]16'])
};
// The slower practice line follows the same harmonic course. Raise
// the low arpeggios one octave to keep them playable on B-flat clarinet.
const preludeLine=figures.map(([, ,a,b,c],i)=>{
  const notes=[a,b,c].map(n=>i<15?n:n.endsWith(',')?n.slice(0,-1):n.toLowerCase());
  return [...notes,...notes,notes[0],notes[1]].join(' ');
}).concat(['F A c f c A c A','G B e g e B G D/G B e g e d B D','c8']);
study('Prelude in C major','Piano repertoire','Johann Sebastian Bach · BWV 846',['Bach-Gesellschaft, Vol. 14 (1866)','https://imslp.org/wiki/Das_wohltemperierte_Klavier_I,_BWV_846-869_(Bach,_Johann_Sebastian)'],68,'4/4',4,
  'C D G C A D G C A D G A D D C F D G C C F D G G C G G D C G G C F G C',
  preludeLine.join('|'),{...classical,scope:'All 35 bars · Broken-chord arrangement',edition:prelude});

// S.141/3, Breitkopf & Härtel 1911, ed. Busoni, plate F.L.38.
// Opening through the initial bell figure, at sounding pitch.
// Fingering, grace notes and articulation omitted from the practice reduction.
window.bellStudy = {
  title:'La Campanella', category:'Classical pieces', group:'Piano repertoire',
  credit:'Franz Liszt · Grandes études de Paganini · S.141/3 · Busoni (1911)',
  url:'https://s9.imslp.org/files/imglnks/usimg/d/de/IMSLP05380-Liszt_-_S141_Grandes_Etude_de_Paganini.pdf#page=16',
  scope:'Opening study · Choose Complete piano score for the whole étude',tempo:66,
  treble:["z4 z2 z2 [d'd'']2 [d'd'']2","[d'd'']2 z2 z2 z2 [d'd'']2 [d'd'']2",
    "[d'd'']2 z2 [d'd'']2 [d'd'']2 z2 [d'd'']2","[d'd'']2 !fermata!z2",
    "D d d d'' d d'' d d'' c d'' c d''","B d'' B d'' A d'' G d'' ^^F d'' G d''",
    "A d'' D d'' d d'' e d'' d d'' c d''","B d'' B d'' A d'' G d'' ^^F d'' G d''"],
  bass:['z2 [Dd]2 [Dd]2 [Dd]2 z2 z2','z2 [Dd]2 [Dd]2 [Dd]2 z2 z2',
    'z2 [Dd]2 z2 z2 [Dd]2 z2','!fermata!z4','z12','[G,B,B]2 z2 z2 [B,Gd]2 z2 z2',
    '[DA^^f]2 z2 z2 [^^FA]2 z2 z2','G2 z2 z2 [B,C^E]2 z2 z2']
};

// Historical melodies in their printed keys. The part after / is a simpler
// reading for early players. Chord roots and practice accompaniments are editorial.
function reading(title,group,reference,key,metre,tempo,start,chords,tune,extra={}) {
  const category = {
    'Children’s lullabies':'Lullabies','Adult lullabies':'Lullabies',
    'Nursery rhymes':'Children’s music','Piano repertoire':'Classical pieces'
  }[group];
  study(title,group,reference[0],reference.slice(1),tempo,metre,start,chords,tune,
    {category,key,reading:true,scope:'Melody · One verse',...extra});
}
const hastings = page => ['Thomas Hastings', 'The Mother’s Nursery Songs (1835), p. '+page,
  'https://www.gutenberg.org/files/42612/42612-h/images/'+String(page).padStart(3,'0')+'.png'];
const cradle='Children’s lullabies';
reading('Lullaby, Lullaby',cradle,hastings(7),'G','2/4',64,1,
  'G G D G G G D G G G D G',
  'BB d2/B2 d2|BB d2|AA cc/A2 c2|B3 z|BB dd|BB d2|A2 c2|B3 z|BB dd|BB d2|A2 d2|G4',
  {duet:'GG B2|GG B2|FF AA|G3 z|GG BB|GG B2|F2 A2|G3 z|GG BB|GG B2|F2 F2|G4'});
reading('Sleep, Baby, Sleep',cradle,hastings(8),'A','2/4',62,2,
  'A A A A A E A E A E A',
  'c2 ee/c2 e2|c2 z2|c2 ee/c2 e2|c2 z2|cc ee|dd cB/d2 B2|cc ee|dd cB/d2 B2|c4|e3 e|c4',
  {duet:'A2 cc|A2 z2|A2 cc|A2 z2|AA cc|BB AG|AA cc|BB AG|A4|G3 G|A4'});
reading('Hushaby',cradle,hastings(9),'G','6/8',46,3,
  'G D G G G D G G G',
  'B3A G2 B3A G2/B4 G2 B4 G2|A2 c4 F2 A4|G6-G4 z2|d4 B2 d4 B2|g3f e2 d4 z2/g4 e2 d4 z2|d4 G2 d2 c2 B2|G6-G4 z2|D4 D2 G2 B2 A2|G6-G6',{unit:16});
reading('Softly in the Cradle Lie',cradle,hastings(11),'A','6/8',50,3,
  'A E A E A E A E A',
  'B4 G2 E4 B2|ed c4 B4 G2/e2 c4 B4 G2|A4 B2 c4 B2|B3A G2 F4 z2/B4 G2 F4 z2|B4 G2 E4 F2|G4 ^A2 B4 z2/G6 B4 z2|c4 d2 e2 c2 A2|G6 F6|E6 E6',{unit:16});
reading('O, Do Not Wake',cradle,hastings(12),'C','6/8',48,2,
  '- C C F C C G C G F C C',
  'G|c2 c cB c/c3 B2 c|d2 B G2 E|F2 F AG F/F3 A2 F|E3 D2 G|c2 c cB c|d2 B G2 f|e2 e g f2|d3 c3|A3 G2 G|c e2 d c2|c3-c2');
const nursery=name=>['Traditional','The Baby’s Opera (1877) · Walter Crane',
  'https://www.gutenberg.org/files/25418/25418-h/images/'+name+'.jpg'];
reading('Lavender’s Blue','Nursery rhymes',nursery('lavender'),'G','3/4',84,1,
  'G G D D G G D G',
  'G2 d2 d2|d2 c B A G/d2 c2 B2|G2 e2 e2|e6|G2 d2 d2|d2 c B A G/d2 c2 B2|B2 A2 G2|G6',
  {scope:'Melody · Note values doubled'});
reading('Here We Go Round the Mulberry Bush','Nursery rhymes',nursery('mulberrymusic'),'E','6/8',84,3,
  'E E F B E E B E A E B E A B B E',
  'EEE E2 G/E3 E2 G|B2 G E2 E|FFF F2 G/F3 F2 G|F2 D B,3|EEE E2 G|B2 G E2 G|FGF EDC/F3 E2 C|B,3 B,2 z|FFF F2 G|F2 D B,3|BBB B2 c|B2 G E3|FFG A2 B|c2 d e2 c|BcB AGF/B3 A2 F|E3 E2 z',
  {scope:'Two strains · Melody'});
reading('Hickory Dickory Dock','Nursery rhymes',nursery('dickory'),'D','6/8',88,2,
  'G B D G D A G D',
  'FGAA Bc/F2 A B2 c|d3-d2 F|FGA Bc d/F2 A B2 d|d3-d2 A|d2 d c2 c|B2 B A3|ABA GFE/A3 G2 E|D3-D2 z');
reading('Three Blind Mice','Nursery rhymes',nursery('threeblindmice'),'D','6/8',80,2,
  'D D D D D D D D D D D D',
  'F3 E3|D3-D z2|A3 GFE/A3 G2 E|F3 z2 A|d2 d cBc/d3 c2 c|d2 A A2 A|ddd cBc/d3 c2 c|d2 A A2 A|ddd cBc|d A2 A2 F|F3 E3|D3-D z2');
reading('Oranges and Lemons','Nursery rhymes',nursery('oranges'),'A','3/4',108,3,
  'A A E A A A E A E E D E E E D E A A E A A A E A A A D D A A D A',
  'e2 c2 e2|c2 A2 Bc/c2 A2 c2|d2 B2 e2|c2 A4|e2 e2 c2|c2 A2 Bc|d2 B2 e2|c2 A4|B2 G2 B2|G2 E2 FG/G2 E2 G2|A2 F2 B2|G2 E4|B2 G2 B2|E4 FG|A2 F2 B2|E6|e2 c2 e2|c2 A2 Bc/c2 A2 c2|d2 B2 e2|c2 A4|e2 e2 c2|c2 A2 Bc|d2 B2 e2|c2 A4|e2 c2 g2|e2 c2 de|d2 f2 c2|d4 e2|e2 c2 g2|e2 c2 de|f2 e2 d2|c6',{scope:'Complete melody · Return and coda'});

const spiritual='African American spirituals';
const seaIslands=(number,page)=>['Traditional · Allen, Ware & Garrison',
  'Slave Songs of the United States (1867), no. '+number,
  'https://vmirror.imslp.org/files/imglnks/usimg/7/75/IMSLP320887-PMLP519225-Slave_Songs_of_the_United_States_slavesongsunite00allegoog.pdf#page='+page];
reading('Roll, Jordan, Roll',spiritual,seaIslands(1,51),'D','2/4',96,5,
  '- D G A D G A D D D G A D G A D D D G D D D G A D D G D D D G A D',
  'A2|d d3 d d f e/d4 d2 f2|d2 d2 d2 A B/d2 d2 d2 A2|=cc c2 B2 B2/=c4 B4|A4 F4|G4 G2 A2|F4 D2 F2|E4 C2 C2|D4 z2 A2|d d3 d d f e/d4 d2 f2|d2 d2 d2 A B/d2 d2 d2 A2|=cc c2 B2 B2/=c4 B4|A4 F4|G4 G2 A2|F4 D2 F2|E4 C2 C2|D4 z2 F2|D3 D F2 A2/D4 F2 A2|B4 z2 B2|A3 A F2 D2/A4 F2 D2|E2 A4 F2|D3 E F2 G2/D4 F2 G2|A B A4 G G/A2 A4 G2|F F F2 E2 E2/F4 E4|D4 z2 F2|D3 D F2 A2/D4 F2 A2|B4 z2 B2|A3 A F2 D2/A4 F2 D2|E2 A4 F2|D3 E F2 G2/D4 F2 G2|A B A4 G G/A2 A4 G2|F F F2 E2 E2/F4 E4|D4 z2',
  {unit:16,scope:'Verse and response · Repeats written out'});
reading('Jehovah, Hallelujah',spiritual,seaIslands(2,52),'F','3/4',112,2,
  '- F F C F F F C F F F C F F F C F F F F F F C F F F F F F F C F F',
  'A2|c2 A2 c c/c2 A2 c2|d2 B2 d2|c2 A2 A2|G4 E2|F2 F2 B d/F2 F2 d2|c2 c2 A2|B2 A2 G2|F4 A2|c2 A2 c c/c2 A2 c2|d2 B2 d2|c2 A2 A2|G4 E2|F2 F2 B d/F2 F2 d2|c2 c2 A2|B2 A2 G2|F4 C2|A2 G2 E E/A2 G2 E2|F4 G A|B2 A2 G G|E4 E2|F F F2 B d/F2 F2 d2|c c c2 A2|B B A2 G2|F4 C2|A2 G2 E E/A2 G2 E2|F4 G A|B2 A2 G G|E4 E2|F F F2 B d/F2 F2 d2|c c c2 A2|B B A2 G2|F4',
  {scope:'Verse and response · Repeats written out'});
reading('I Hear from Heaven Today',spiritual,seaIslands(3,52),'F','2/4',92,4,
  '- F F C C F F C F F F C C F F C F F F C C F F C F',
  'A2 c2|d6 A2|d2 c2 A2 F F/d2 c2 A2 F2|G G F2 G A2 G/G2 F2 A2 G2|G4 A2 c2|d6 f2|d2 c2 A2 F F/d2 c2 A2 F2|F F C2 D F2 F/F2 C2 D2 F2|F4 A2 c2|d6 A2|d2 c2 A2 F F/d2 c2 A2 F2|G G F2 G A2 G/G2 F2 A2 G2|G4 A2 c2|d6 f2|d2 c2 A2 F F/d2 c2 A2 F2|F F C2 D F2 F/F2 C2 D2 F2|F4 F2 GA|A2 A A A A G G/A2 A2 A2 G2|A2 F2 F2 F F|G G F2 G A2 G|G4 z2 G2|G2 G G G G F G/G2 G2 G2 G2|A2 F2 D2 F F|F F C2 D F2 F|F4',{unit:16,scope:'Response with repeat and complete verse'});
reading('Blow Your Trumpet, Gabriel',spiritual,seaIslands(4,53),'G','2/4',106,5,
  '- G G G G G D G G G G G G G D G G G D G D G D G G G D G D G D G G',
  'G2|B2 B2 A2 A2|B2 B2 A3 A/B2 B2 A4|B2 B2 A2 G2|F2 G2 A2 G A/F2 G2 A2 A2|B2 B2 A2 A2|G3 E D2 F F/G4 D2 F2|G3 B A3 G/G2 B2 A2 G2|G4 z2 G2|B2 dd B2 A2/B2 d2 B2 A2|B2 dd A2 A2/B2 d2 A2 A2|B2 B2 A2 G2|F2 G2 A2 G A/F2 G2 A2 A2|B2 B2 A2 A2|G3 E D2 F F/G4 D2 F2|G3 B A3 G/G2 B2 A2 G2|G4 z2 z2|B3 B B2 B2/B4 B2 B2|c2 d3 z3/c2 d2 z4|e4 e2 e2|=f e d2 c c B B/=f2 d2 c2 B2|B2 B2 A2 A2|G3 E D2 F F|G3 B A3 G|G4 z2 z2|B3 B B2 B2/B4 B2 B2|c2 d3 z3/c2 d2 z4|e4 e2 e2|=f e d2 c c B B/=f2 d2 c2 B2|B2 B2 A2 A2|G3 E D2 F F|G3 B A3 G|G4 z2',
  {unit:16,scope:'Verse and response · Repeats written out'});

const evening='Evening and prayer';
reading('Pleyel’s Hymn','Children’s hymns',hastings(43),'D','2/4',76,3,
  'D G A D D G A D D G A D D G A D',
  'c4 e4|B6 c2/B4 c4|d4 B3 c/d4 c4|c6 z2|c4 e4|B6 c2|d4 B3 c|A6 z2|B4 c4|A6 B2|G4 F4|E6 z2|c4 e4|B6 c2|d4 B3 c/d4 c4|A6 z2',{unit:16});
reading('Now I Lay Me Down',evening,hastings(61),'A','4/4',64,2,
  'A E A D A D A EA',
  'A2 A2 A2 A2|B2 c B A3 B/B2 c2 A2 B2|c2 c2 c2 c2|d2 e d c3 d/d2 e2 c2 d2|e2 e2 d2 d2|c2 c2 B3 B|c B d2 B2 A2|B2 A G A4');
reading('The Sun Hath Gone to Rest',evening,hastings(62),'Eb','6/8',54,3,
  '- B F E E B B B E B F E E B B B E',
  'G A|B4 G2 B4 G2|c6-c4 B2|A4 G2 F2 G2 A2/A4 G2 F4 A2|G6-G4 G A|B4 G2 B4 G2|e4 B2 e4 B2|g4 g2 f2 e2 f2/g6 f4 f2|e6-e4 G A|B4 G2 B4 G2|c6-c4 B2|A4 G2 F2 G2 A2/A4 G2 F4 A2|G6-G4 G A|B4 G2 B4 G2|e4 B2 e4 B2|g4 g2 f2 e2 f2/g6 f4 f2|e6-e4',
  {unit:16,scope:'Both phrases · Repeat included'});
reading('And Now the Day Is Ending',evening,hastings(66),'F','4/4',72,2,
  '- F F F C F F C F F C F C F F C F',
  'F4|A2 c2 c2 d2|c4 A2 F2|E2 F2 B2 A2|G4 F2 E2|A2 c2 c2 d2|c4 A2 G2|A2 d2 c2 =B2/A2 d2 c4|c4 c4|f2 c2 B2 A2|d4 c2 e2|f2 c2 c B A2/f2 c2 B2 A2|G4 F2 E2|A2 c2 c2 d2|c4 A2 F2|G2 B2 A2 G2|F4');
reading('The Lord’s Prayer','Devotion',hastings(69),'C','3/4',74,3,
  '- C C G C D G C C C C G C',
  'G4|G4 E4 G4|G4 E4 c3 d/G4 E4 c4|c4 B3 c c4/c4 B4 c4|d6 c2 B4/d4 c4 B4|A4 c4 ^F4|G8 G4|G4 C4 c4|c4 G4 e2 d2/c4 G4 e4|c4 e4 f4|g6 e2 c4/g4 e4 c4|d6 c2 d4|c8',
  {unit:16,scope:'Upper voice · Prayer setting'});
reading('Hosanna','Praise and thanksgiving',hastings(72),'D','4/4',96,3,
  '- D D D A D G D A D D G A D',
  'd4|B2 G2 G2 F G/B2 G2 G2 G2|A3 B A2 B2/A2 B2 A2 B2|c2 A2 B2 G2|B4 A4|d4 e3 f/d4 e4|g4 e4|d3 B G2 d2/d2 B2 G2 d2|e f g2 f2 e2|d4 d4|B2 G2 G2 D G|A3 B A2 B2|e2 d2 B2 A2|E4',
  {scope:'Upper voice · Praise hymn'});

reading('Wiegenlied · Brahms’ Lullaby','Adult lullabies',
  ['Johannes Brahms · Op. 49 No. 4','Brahms Werke XXIV (1926–27), plate J.B. 148, p. 14',
   'https://ks15.imslp.org/files/imglnks/usimg/a/a0/IMSLP81910-PMLP22223-Brahms_Werke_Band_24_Breitkopf_JB_148_Op_49_filter.pdf#page=10'],
  'Eb','3/4',72,4,'- E E E E B B B E A E B E A E B E',
  'GG|B3 G G2/B4 G2|B2 z2 GB|e2 d3 c/e2 d2 c2|c2 B2 FG|A2 F2 FG|A2 z2 FA|dc B2 d2/d2 B2 d2|e2 z2 EE|e4 c A/e4 A2|B4 G E|A2 B2 c2|B4 EE|e4 c A|B4 G E|A2 G2 F2|E4',
  {scope:'Vocal melody · One verse without grace notes'});
const rocking='D,, A, [DF] [CG] A,2';
reading('Berceuse in D flat major','Adult lullabies',
  ['Frédéric Chopin · Op. 57','Godowsky edition (1923), p. 1',
   'https://s9.imslp.org/files/imglnks/usimg/7/74/IMSLP105578-PMLP02636-Godowsky_Chopin_Berceuse.pdf#page=6'],
  'Db','6/8',44,6,'D D D D','f3 eaf/f3 e2 f|efd cde/e2 d c2 e|A d2 ega/A d2 e2 a|bag fed/b2 g f2 d',
  {scope:'Theme · Bars 3–6',edition:{value:19,metre:'6/8',unit:8,key:'Db',label:'Theme with rocking bass',
    scope:'Bars 1–6 · Piano opening without pedal or fingering',right:['z6','z6','f3 eaf','efd cde','A d2 ega','bag fe[cd]'],left:Array(6).fill(rocking)}});
reading('Piano Sonata in C major · K. 545','Piano repertoire',
  ['Wolfgang Amadeus Mozart','Mozarts Werke XX (1878), p. 2',
   'https://vmirror.imslp.org/files/imglnks/usimg/a/a9/IMSLP56442-PMLP01855-Mozart_Werke_Breitkopf_Serie_20_KV545.pdf#page=1'],
  'C','4/4',106,4,'C GC FC GC','c4 e2 g2|B3 c c2 z2/B4 c2 z2|a4 g2 c2|g2 fe e2 z2/g4 e2 z2',
  {scope:'Opening four bars · Simplified theme',edition:{value:17,metre:'4/4',unit:16,key:'C',
    label:'Allegro · Alberti bass',scope:'Opening four bars · Both parts from the score',
    right:['!p!(c8 e4) g4','(B6 cd c4) z4',"(a8 g4) c'4",'(g4 !trill!f2 ef e4) z4'],
    left:['C2G2E2G2 C2G2E2G2','D2G2F2G2 C2G2E2G2','C2A2F2A2 C2G2E2G2','B,2G2D2G2 C2G2E2G2']}});
reading('Praise, Member',spiritual,seaIslands(5,54),'G','2/4',104,4,
  'G G G G G G D G G G G G G G D G G G G D D G D G G G G D D G D G',
  'd4 B2 d2|ed d4 B2/e2 d2 d2 B2|G2 G2 G2 A2|B D3 D2 z2/B2 D2 D2 z2|d4 B2 d2|ed d4 c2|B2 B2 A3 A|G4 z4|d4 B2 d2|ed d4 B2/e2 d2 d2 B2|G2 G2 G2 A2|B D3 D2 z2/B2 D2 D2 z2|d4 B2 d2|ed d4 c2|B2 B2 A3 A|G4 d3 c|B2 G2 G2 G A|B G3 G2 G G/B2 G2 G4|F2 D2 D2 G2|F F A2 A3 A|F2 D2 F2 A2|d4 d3 c|B2 B2 A3 G/B4 A2 G2|G4 d3 c|B2 G2 G2 G A|B G3 G2 G G/B2 G2 G4|F2 D2 D2 G2|F F A2 A3 A|F2 D2 F2 A2|d4 d3 c|B2 B2 A3 G/B4 A2 G2|G4 z4',
  {unit:16,scope:'Verse and response · Repeats written out'});
reading('Wrestle On, Jacob',spiritual,seaIslands(6,54),'Bb','2/4',98,4,
  'B B F B F B B F B F B B B F F B B F F B B',
  'z2 F2 B2 B2|B d c B A2 B2/B2 c2 A2 B2|c3 c G2 G2/c4 G2 G2|A2 A2 B4|F4 z4|z2 F2 B2 B2|B d c B A2 B2/B2 c2 A2 B2|c3 c G2 G2/c4 G2 G2|A2 A2 B4|F6 F2|D2 F2 B2 c2|d3 B c4/d4 c4|d2 c4 z2|F6 F2|D2 F2 e2 e2|d2 d2 c2 c2|B4 z4|F6 F2|D2 F2 e2 e2|d2 d2 c2 c2|B4 z4',
  {unit:16,scope:'Verse and response · Repeats written out'});
reading('The Lonesome Valley',spiritual,seaIslands(7,55),'A','2/4',82,5,
  'A A A A A A A A A A E E A A E A A A E E A A E A',
  'c4 c e3/c4 e4|c B A B B c3/c2 B2 A2 c2|A4 B2 c B/A4 B4|A2 F2 E F3|c4 c e3/c4 e4|c B A B B c3/c2 B2 A2 c2|A4 B2 c B/A4 B4|A2 F2 E F3|F2 F F F2 E2/F4 F2 E2|F A A4 C2|E2 E E E2 C2|E E E C3 E2|F2 F G A2 B2|c4 A2 A2|B2 A2 F2 E2|F4 z4|F2 F F F2 E2/F4 F2 E2|F A A4 C2|E2 E E E2 C2|E E E C3 E2|F2 F G A2 B2|c4 A2 A2|B2 A2 F2 E2|F4 z4',
  {unit:16,scope:'Verse and response · Repeats written out'});
reading('Children, Listen','Children’s hymns',hastings(71),'D','6/8',66,2,
  'D G A G G A D G D D A D',
  'd2 d d2 c/d3 d2 c|B2 B B2 z|A2 A A2 B|c B2 A2 z|B2 B B2 A|B c2 d2 z|e2 e d2 c|B3 A3|G3 G2 z|g2 f g e c/g3 e2 c|B3 A3|G3-G3',
  {scope:'Upper voice · One verse'});
reading('Creation','Praise and thanksgiving',hastings(41),'G','6/8',68,3,
  '- G D G G D D G G G C D G',
  'D3|G2 G G B A/G3 G2 A|G3 D3|G2 G G B A/G3 G2 A|G3 B3|A2 G2 F2|E3 z3|d2 d d g e/d3 g2 e|d3-d c B|d2 d d g e|d3-d2 c|B2 B A G A/B3 A2 A|G3',
  {scope:'Praise hymn · Rhythm study'});

// Complete historical piano editions, ordered from the opening through the final bar.
// Reserve the correct space before each protected page decodes.
function plates(title,id,credit,heights){
  const work = window.baselineHymns.find(h=>h.title===title) || window.bellStudy;
  if(work.title!==title) throw Error('Unmatched piano score: '+title);
  work.print={id,credit,heights};
}
plates('Für Elise','elise','Ludwig Nohl · Neue Briefe Beethovens (1867), pp. 28–33',[1334, 2722, 2722, 2722, 2722, 1742]);
plates('Largo · New World Symphony','largo','Complete second movement · Paul Juon · Simrock (1899)',[2252, 2252, 2252, 2252]);
plates('Morning Mood','morning','Complete first movement · Adolf Ruthardt · Peters, plate 7190 (c. 1890)',[2397, 2397, 2397, 2397]);
plates('La Campanella','bells','Complete étude · Busoni · Breitkopf & Härtel (1911)',[2256, 2316, 2359, 2331, 2274, 2346, 2289, 2351, 2310]);
plates('Berceuse in D flat major','berceuse','Complete Op. 57 · Godowsky (1923)',[2252, 2252, 2252, 2252, 2252, 2252, 2252]);
plates('Piano Sonata in C major · K. 545','sonata','All three movements · Mozarts Werke XX (1878)',[2167, 2167, 2167, 2167, 2167, 2167, 2167, 2167]);
plates('Ah, vous dirai-je, maman','variations','Theme and twelve variations · Mozarts Werke XXI (1878)',Array(8).fill(2277));
