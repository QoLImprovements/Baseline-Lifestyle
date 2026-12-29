// One chord symbol per bar, or two for a half-bar change. ABC lengths are quavers.
// After a slash is the written variation for that bar. All parts in concert C
// until the clarinet transposition at engraving time. Levels are local to Music.
window.baselineHymns = [
  {
    title: 'Amazing Grace', group: 'Gospel', tempo: 76, metre: '3/4', start: 2,
    credit: 'New Britain · The Southern Harmony (1854), no. 8', source: 'SH1835/8',
    chords: '- C C C C F C C G C C C C F G C C',
    tune: 'G,2|C4 E C|E4 D2|C4 A,2|G,4 G,2|C4 E C|E4 D E|G6/G4 A G|G4 E2|G4 E G|c4 G2|E4 E C|E4 D2/E3 F D2|C4 A,2|G,4 G,2|C6-/C3 D E D|C4'
  },
  {
    title: 'Jesus Loves Me', group: 'Gospel', tempo: 92, metre: '4/4', start: 1,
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
    title: 'Carry the Light', group: 'Gospel', tempo: 104, metre: '4/4', start: 3,
    chords: 'C F C G A F CG C F C D G A F CG C',
    tune: 'E2 G2 G3 E|F2 A2 c4|G3 E C2 E2|D6 G,2|A,2 C2 E3 G|A2 G2 F2 A2|G2 E2 D3 B,|C6 z2|c2 A2 A3 F|G2 E2 C4/C2 E2 G2 c2|F3 D A2 F2|D6 G2|c2 B2 A3 G|F2 E2 F2 A2/F2 EF A2 c2|G3 E D2 B,2|C8'
  },
  {
    title: 'Morning at the River', group: 'Gospel', tempo: 68, metre: '6/8', start: 3,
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
