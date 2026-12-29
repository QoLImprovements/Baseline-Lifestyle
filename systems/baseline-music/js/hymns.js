// One chord symbol per bar, or two for a half-bar change. ABC lengths are quavers.
// After a slash is the written variation for that bar. All parts in concert C
// until the clarinet transposition at engraving time. Levels are local to Music.
window.baselineHymns = [
  {
    title: 'Amazing Grace', group: 'Grace', tempo: 76, metre: '3/4', start: 2,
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
    title: 'Joyful, Joyful, We Adore Thee', group: 'Praise', tempo: 108, metre: '4/4', start: 2,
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
    title: 'Raise a Song at Daybreak', group: 'Praise', tempo: 100, metre: '4/4', start: 2,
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
    title: 'All the Hills Shall Sing', group: 'Praise', tempo: 112, metre: '4/4', start: 2,
    chords: 'C G F C A D G G C E F C D G C C',
    tune: 'C2 E2 G4|B2 A2 G4|F2 A2 c2 A2|G6 z2|A2 E2 C4|D2 F2 A4|B2 A2 G2 F2|D6 z2/D4 E2 F2|E2 G2 c4|B2 G2 E4|F2 A2 c2 A2|G6 E2/G3 A G2 E2|F2 D2 A4|G2 D2 B,4|C2 E2 G2 E2|C8'
  },
  {
    title: 'Open Gates', piano: [0,1,2,3,4,6], group: 'Praise', tempo: 96, metre: '3/4', start: 1,
    chords: 'C F G C A D G G C F G A F G C C',
    tune: 'E2 G2 E2|F4 C2|D2 G2 D2|E6/E2 DC DE|C2 E2 C2|D4 F2|G2 F2 D2|G6|E2 G2 E2|F4 A2|G2 D2 G2|A6/A3 G E2|F2 E2 C2|D4 G2|E2 D2 C2|C6'
  },
  {
    title: 'Still Waters at Dusk', piano: [0,1,2,3,4,6], group: 'Prayer', tempo: 62, metre: '4/4', start: 1,
    chords: 'C A F G C F G C',
    tune: 'E4 D2 C2|E4 A4/E3 G A2 G2|F2 E2 F2 A2|G6 z2|G4 E2 C2|F4 E2 C2/F3 G E2 C2|D2 G2 D2 B,2|C8'
  },
  {
    title: 'A Shelter in the Rain', piano: [0,1,2,4,5,6], group: 'Prayer', tempo: 66, metre: '3/4', start: 2,
    chords: 'A E F C D A D E A C F C D E A A',
    tune: 'A4 E2|G4 B2|A2 G2 F2|E6/E3 D C2|F4 D2|E4 C2|D2 E2 F2|E6|A4 c2|G4 E2|F2 A2 c2|G6/G2 ED CE|F4 A2|G2 E2 B2|A4 E2|A6'
  },
  {
    title: 'Evening Benediction', piano: [0,1,3,5,6], group: 'Prayer', tempo: 60, metre: '6/8', start: 3,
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
study('All People That on Earth Do Dwell','Praise','Old Hundredth',english,84,'4/4',2,
  'CG GC CG FG CG CG CG FC',
  'C2 C2 B,2 A,2|G,2 C2 D2 E2|E2 E2 E2 D2|C2 F2 E2 D2|C2 D2 E2 E2|D2 C2 B,2 A,2|G2 F2 E2 D2/G2 F2 E2 C D|F2 E2 D2 C2');
study('O God, Our Help in Ages Past','Trust','St Anne',english,82,'4/4',2,
  '- C G C G C F G C',
  'G,2|E2 A2 G2 C2|C2 B,2 C2 G,2|C2 G2 A2 F2|G2 B,2 C2 E2|G2 E2 F2 G2|A2 G2 F2 E2|D2 G,2 B,2 D2/D2 G,2 B,2 C D|C6',{scope:'Opening phrase · Simplified hymn study'});
study('When I Survey the Wondrous Cross','Passion','Rockingham',english,72,'4/4',2,
  'C G C G C F G C',
  'C2 E2 F2 D2|C2 E2 G4|A2 G2 G2 C2|B,2 A,2 G,4|G,2 C2 D2 E2|F2 G2 A4|G2 F2 E2 D2/G2 F2 E2 C D|C8',{scope:'Opening phrase · Simplified hymn study'});
study('Abide with Me','Evening','Eventide · William Henry Monk',english,72,'4/4',3,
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
study('God Save the King','National hymns','National Anthem',english,84,'3/4',2,
  'C G C G C G C G C C G C F C G C',
  'C2 C2 D2|B,3 C D2|E2 E2 F2|E3 D C2|D2 C2 B,2|C6|G2 G2 G2|G3 F E2|F2 F2 F2|F3 E D2|E2 F2 E2|D2 C2 E2|F2 G2 A2|E2 D2 C2|D4 B,2/D3 E D B,|C6');
study('For the Beauty of the Earth','Praise','Dix · Conrad Kocher',english,104,'4/4',2,
  'C F F G C F G C',
  'C2 B,2 C2 D2|C2 F2 F4|E2 A2 B2 c2|A2 G2 G4|G2 F2 E2 D2|C2 F2 F4|E2 D2 C2 B,2/E2 D2 C2 A, B,|C8',{scope:'Opening phrase · Simplified hymn study'});

const classical = {category:'Classical pieces',scope:'Theme study'};
const beethoven = ['Breitkopf & Härtel · Beethoven Werke (1860s)','https://imslp.org/wiki/Beethovens_Werke'];
study('Ode to Joy','Ludwig van Beethoven','Symphony No. 9 · Finale',beethoven,108,'4/4',2,
  'C G F G C G F C G C G G C G F C',
  'E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|E3 D D4|E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|D3 C C4|D2 D2 E2 C2|D2 EF E2 C2|D2 EF E2 D2|C2 D2 G,4/C2 D2 G,2 B,2|E2 E2 F2 G2|G2 F2 E2 D2|C2 C2 D2 E2|D3 C C4',classical);
study('Für Elise','Ludwig van Beethoven','WoO 59 · opening',['Ludwig Nohl · Neue Briefe Beethovens (1867)','https://imslp.org/wiki/F%C3%BCr_Elise,_WoO_59_(Beethoven,_Ludwig_van)'],66,'3/4',5,
  '- E A E A E A E A',
  'e ^d|e ^d e B =d c|A4 z2|B4 z2|c4 e ^d|e ^d e B =d c|A4 z2|B4 c B/B3 A c B|A4',{...classical,scope:'Opening study · A minor'});
// Mozarts Werke, Serie XXI, no. 6 (1878), p. 236. The two repeated
// sections are expanded for playback. Grace notes precede the dotted figures.
const mozartTheme = {
  right:['c4 c4','g4 g4','a4 a4','g4 g4','f4 f4','e4 e4','d4 d3e','c8',
    'g4 g4','f4 f4','e4 e4','d4 d4','g4 g4','f4 f4','e4 {edc}e3f','e4 d4',
    'c4 c4','g4 g4','a4 a4','g4 g4','f4 f4','e4 e4','d4 {dcB}d3e','c8'],
  left:['C,4 C4','E4 C4','F4 C4','E4 C4','D4 B,4','C4 A,4','F,4 G,4','C,8',
    'E4 G,4','D4 G,4','C4 G,4','B,4 G,4','E4 G,4','D4 G,4','C4 C3D','[G,C]4 [G,B,]4',
    'C,4 C4','E4 C4','F4 C4','E4 C4','D4 B,4','C4 A,4','F,4 G,4','C,8']
};
study('Ah, vous dirai-je, maman','Wolfgang Amadeus Mozart','K. 265 · Theme',['Mozarts Werke, Series XXI (1878)','https://vmirror.imslp.org/files/imglnks/usimg/b/b3/IMSLP56885-PMLP55775-Mozart_Werke_Breitkopf_Serie_21_KV265.pdf'],104,'4/4',1,
  'C F F G C G C G C F F C',
  'C2 C2 G2 G2|A2 A2 G4|F2 F2 E2 E2|D2 D2 C4|G2 G2 F2 F2|E2 E2 D4|G2 G2 F2 F2|E2 E2 D4/E2 E2 D2 EF|C2 C2 G2 G2|A2 A2 G4|F2 F2 E2 E2|D2 D2 C4',{...classical,edition:mozartTheme});
study('Largo · New World Symphony','Antonín Dvořák','Symphony No. 9 · II',['Simrock (1894)','https://imslp.org/wiki/Symphony_No.9,_Op.95_(Dvo%C5%99%C3%A1k,_Anton%C3%ADn)'],66,'4/4',3,
  'C C G C C C G C F C F G C C G C',
  'E3 G G4|E3 D C4|D3 E G3 E|D8|E3 G G4|E3 D C4|D3 E D3 C|C8|A3 c c4|B3 G G4|A3 c B3 G|A8|E3 G G4|E3 D C4|D3 E D3 C/D3 E D2 E D|C8',classical);
study('Morning Mood','Edvard Grieg','Peer Gynt Suite No. 1 · Op. 46',['C. F. Peters (1888)','https://imslp.org/wiki/Peer_Gynt_Suite_No.1,_Op.46_(Grieg,_Edvard)'],54,'6/8',3,
  'C C C C C C F G',
  'G2 E D2 C|D E D E G A|G2 E D2 C|D E D E D C|G2 E D2 C|D E D E G A|c2 A G2 E|D3 C3/D E D C3',classical);
study('Prelude in C major','Johann Sebastian Bach','BWV 846 · opening harmony',['Bach-Gesellschaft, Vol. 14 (1866)','https://imslp.org/wiki/Das_wohltemperierte_Klavier_I,_BWV_846-869_(Bach,_Johann_Sebastian)'],68,'4/4',4,
  'C D G C A D G C',
  'G c e G c e G c|A d f A d f A d|G d f G d f G d|G c e G c e G c|A e a A e a A e|^F A d F A d F A|G B d G B d G B|E G c E G c E G/E G c e G c E G',{...classical,scope:'Broken-chord study · opening eight bars'});

// S.141/3, Breitkopf & Härtel 1911, ed. Busoni, plate F.L.38.
// Opening through the initial bell figure, at sounding pitch.
// Fingering, grace notes and articulation omitted from the practice reduction.
window.bellStudy = {
  title:'La Campanella', category:'Classical pieces', group:'Franz Liszt',
  credit:'Grandes études de Paganini · S.141/3 · Busoni (1911)',
  url:'https://s9.imslp.org/files/imglnks/usimg/d/de/IMSLP05380-Liszt_-_S141_Grandes_Etude_de_Paganini.pdf#page=16',
  scope:'Opening study · Full score on page 16',tempo:66,
  treble:["z4 z2 z2 [d'd'']2 [d'd'']2","[d'd'']2 z2 z2 z2 [d'd'']2 [d'd'']2",
    "[d'd'']2 z2 [d'd'']2 [d'd'']2 z2 [d'd'']2","[d'd'']2 !fermata!z2",
    "D d d d'' d d'' d d'' c d'' c d''","B d'' B d'' A d'' G d'' ^^F d'' G d''",
    "A d'' D d'' d d'' e d'' d d'' c d''","B d'' B d'' A d'' G d'' ^^F d'' G d''"],
  bass:['z2 [Dd]2 [Dd]2 [Dd]2 z2 z2','z2 [Dd]2 [Dd]2 [Dd]2 z2 z2',
    'z2 [Dd]2 z2 z2 [Dd]2 z2','!fermata!z4','z12','[G,B,B]2 z2 z2 [B,Gd]2 z2 z2',
    '[DA^^f]2 z2 z2 [^^FA]2 z2 z2','G2 z2 z2 [B,C^E]2 z2 z2']
};

// The index has no note data. Collection entries link to the score catalogue,
// and modern titles are reading-list entries for use with a personal PDF.
window.musicIndex = [];
function collection(group,work,url,titles){
  titles.split('|').forEach((title,i)=>window.musicIndex.push({
    category:'Classical pieces',group,title,credit:work+' · No. '+(i+1),url
  }));
}
const keys = 'C major|A minor|G major|E minor|D major|B minor|A major|F♯ minor|E major|C♯ minor|B major|G♯ minor|F♯ major|E♭ minor|D♭ major|B♭ minor|A♭ major|F minor|E♭ major|C minor|B♭ major|G minor|F major|D minor';
collection('Frédéric Chopin','Preludes · Op. 28','https://imslp.org/wiki/Preludes%2C%20Op.28%20%28Chopin%2C%20Fr%C3%A9d%C3%A9ric%29',
  keys.split('|').map((k,i)=>'Prelude No. '+(i+1)+' in '+k).join('|'));
collection('Robert Schumann','Kinderszenen · Op. 15','https://imslp.org/wiki/Kinderszenen_Op.15_%28Schumann%2C_Robert%29',
  'Of Foreign Lands and Peoples|A Curious Story|Blind Man’s Buff|Pleading Child|Happy Enough|An Important Event|Träumerei|At the Fireside|Knight of the Hobby Horse|Almost Too Serious|Frightening|Child Falling Asleep|The Poet Speaks');
collection('Friedrich Burgmüller','25 Études · Op. 100','https://imslp.org/wiki/25_%C3%89tudes_Faciles%2C_Op.100_%28Burgm%C3%BCller%2C_Friedrich%29',
  'La Candeur|Arabesque|La Pastorale|La Petite Réunion|Innocence|Progrès|Le Courant Limpide|La Gracieuse|La Chasse|Tendre Fleur|La Bergeronnette|Adieu|Consolation|La Styrienne|Ballade|Douce Plainte|Babillarde|Inquiétude|Ave Maria|Tarentelle|Harmonie des Anges|Barcarolle|Le Retour|L’Hirondelle|La Chevaleresque');
collection('Pyotr Ilyich Tchaikovsky','Children’s Album · Op. 39','https://imslp.org/wiki/Album_pour_Enfants%2C_Op.39_%28Tchaikovsky%2C_Pyotr_Ilyich%29',
  'Morning Prayer|Winter Morning|The Hobby Horse|Mama|March of the Wooden Soldiers|The Sick Doll|The Doll’s Funeral|Waltz|The New Doll|Mazurka|Russian Song|The Accordion Player|Kamarinskaya|Polka|Italian Song|Old French Song|German Song|Neapolitan Song|The Old Nurse’s Tale|Baba Yaga|Sweet Dreams|Song of the Lark|The Organ Grinder Sings|In Church');
collection('Ludwig van Beethoven','Seven Bagatelles · Op. 33','https://imslp.org/wiki/7_Bagatelles%2C_Op.33_%28Beethoven%2C_Ludwig_van%29',
  ['E♭ major','C major','F major','A major','C major','D major','A♭ major'].map((k,i)=>'Bagatelle No. '+(i+1)+' in '+k).join('|'));
collection('Johann Sebastian Bach','The Well-Tempered Clavier · Book I','https://imslp.org/wiki/Das_wohltemperierte_Klavier_I%2C_BWV_846-869_%28Bach%2C_Johann_Sebastian%29',
  Array.from({length:24},(_,i)=>'Prelude and Fugue · BWV '+(846+i)).join('|'));
collection('Wolfgang Amadeus Mozart','Ah, vous dirai-je, maman · K. 265','https://imslp.org/wiki/12_Variations_on_%27Ah%2C_vous_dirai-je_maman%27%2C_K.265%2F300e_%28Mozart%2C_Wolfgang_Amadeus%29',
  Array.from({length:12},(_,i)=>'Ah, vous dirai-je · Variation '+(i+1)).join('|'));

function reading(category,group,credit,titles){
  for(const title of titles.split('|')) window.musicIndex.push({category,group,credit,title});
}
reading('Contemporary classical','Ludovico Einaudi','Ludovico Einaudi · Contemporary piano',
  'Nuvole Bianche|Una Mattina|I Giorni|Le Onde|Divenire|Experience|Primavera|Fly|Elegy for the Arctic|Walk|Night');
reading('Film music','Disney','The Lion King','Circle of Life|Can You Feel the Love Tonight|Hakuna Matata');
reading('Film music','Disney','Frozen','Let It Go|Do You Want to Build a Snowman?');
reading('Film music','Disney','Aladdin','A Whole New World|Friend Like Me');
reading('Film music','Disney','Beauty and the Beast','Beauty and the Beast|Be Our Guest');
reading('Film music','Disney','The Little Mermaid','Part of Your World|Under the Sea');
reading('Film music','Disney','Moana','How Far I’ll Go');
reading('Film music','Pixar','Up · Michael Giacchino','Married Life');
reading('Film music','Pixar','Toy Story · Randy Newman','You’ve Got a Friend in Me');
reading('Film music','Studio Ghibli','Spirited Away · Joe Hisaishi','One Summer’s Day');
reading('Film music','Studio Ghibli','Howl’s Moving Castle · Joe Hisaishi','Merry-Go-Round of Life');
reading('Film music','John Williams','Star Wars','The Imperial March|Across the Stars|Duel of the Fates');
reading('Film music','John Williams','Harry Potter','Hedwig’s Theme');
reading('Film music','Hans Zimmer','Interstellar','Cornfield Chase|Stay');
reading('Film music','Hans Zimmer','Inception','Time');
reading('Game music','Square Enix','Final Fantasy VII · Nobuo Uematsu','Aerith’s Theme|Tifa’s Theme|One-Winged Angel|Main Theme of Final Fantasy VII');
reading('Game music','Square Enix','Final Fantasy VIII · Nobuo Uematsu','Eyes on Me|Fisherman’s Horizon|The Man with the Machine Gun');
reading('Game music','Square Enix','Final Fantasy IX · Nobuo Uematsu','Melodies of Life|You’re Not Alone');
reading('Game music','Square Enix','Final Fantasy X · Nobuo Uematsu','To Zanarkand|Suteki da ne');
reading('Game music','Square Enix','Kingdom Hearts · Yoko Shimomura','Dearly Beloved|Traverse Town');
reading('Game music','Square Enix','Chrono Trigger · Yasunori Mitsuda','Corridors of Time|Wind Scene|Frog’s Theme');
