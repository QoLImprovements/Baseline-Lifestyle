window.baselineHymns = [];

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

/* No. 32, supplied score. Keep the independent treble voices and the
   written bass. Bars 13–16 close passes one and two, 17–22 close pass three. */
(()=>{
  const form=(body,repeat,ending)=>{
    const verse=body.split('|'), turn=repeat.split('|');
    return [...verse,...turn,...verse,...turn,...verse,...ending.split('|')];
  };
  const right=form(
    'z3 A A2 B2|c2 B2 A2 G2|F8-|F8|z3 G G2 A2|B2 A2 G2 F2|E8-|E8|z3 F G2 A2|A2 G2 F2 E2|D8-|D8',
    'z2 F2 F2 F2|F2 F2 G2 A2|B8-|B8',
    'z2 G2 G2 A2|B2 B2 (c B2) A|A8-|A8-|A8-|A8'
  );
  const alto=form(
    'C3 C C2 D2|E2 D2 C2 B,2|[A,D]3 A, A,2 B,2|C2 D2 [CE]2 [DF]2|[DF]4 [DE]2 [DE]2|[DE]2 [DE]2 [DE]2 D2|[A,C]4 [B,D]2 [B,D]2|[A,C]2 D2 C2 B,2|A,3 A, A,2 B,2|C2 B,2 A,2 C2|B,6 [CE]2|[B,D]2 [CE]2 [B,D]2 [CE]2',
    '[DF]2 D2 D2 D2|D2 D2 D2 [DF]2|[DFA]6 [DEA]2|[DEG]6 D2',
    '[DE]2 [DE]2 [DE]2 [DF]2|[DG]2 [DG]2 [EG] [DG]3|[DF]6 [DF]2|[B,D]4 [DF]4|[CE]8-|[CE]8'
  );
  const left=form(
    'A,,2 E,2 A,2 E,2|A,,2 E,2 A,2 E,2|D,,2 A,,2 D,2 A,,2|D,,4 A,,2 D,2|E,,2 B,,2 E,2 B,,2|E,,4 E,4|A,,3 E, A,4|A,,4 A,,4|F,,2 C,2 F,2 C,2|F,,4 F,4|B,,3 F, B,2 F,2|B,,4 B,,4',
    'D,4 D,,4|D,4 D,4|E,,3 B,, E,2 B,,2|E,,3 B,, E,2 B,,2',
    'E,4 E,,4|E,4 E,,4|A,,4 A,,4|A,,4 A,,4|A,,8-|A,,8'
  );
  const simple=right.map(bar=>bar.replace(/^z3 ([A-G]) /,(_,note)=>'z2 '+note+'2 ').replace('B2 B2 (c B2) A','B2 B2 B2 A2'));
  const bass=left.map(bar=>bar.match(/^[A-G],*/)[0]+'8'+(bar.endsWith('-')?'-':''));
  const marked=right.map((bar,i)=>({0:'"^Majestically"',16:'"^2"',32:'"^3"',44:'"^Final ending"'}[i]||'')+bar);
  const tempo=60, pulse='1/2', scope='Majestically · 3 passes · 50 bars';
  const full={right,alto,left,pulse,tempo,amenBars:0};
  window.baselineHymns.push({
    title:'Before Your majesty I stand',credit:'Ian Townend · Psalm 93:1–2',category:'Hymns',tempo,
    edition:{metre:'2/2',unit:8,key:'A',beat:pulse,scope,...full},
    parts:{
      piano:[
        {value:6,label:'Simplified melody and sustained bass',right:simple,left:bass},
        {value:10,label:'Melody and written bass',right,left},
        {value:16,label:'Full piano score',original:true,...full}
      ],
      clarinet:[
        {value:5,label:'Simplified rhythm',right:simple},
        {value:8,label:'Melody',right},
        {value:9,label:'Melody with rehearsal marks',original:true,right:marked}
      ]
    }
  });
})();

// Lynn Palmer, H.F. & Co. 726, pp. 2–3. The repeat starts after the bass solo.
(()=>{
  const turn='(3BGA (3Bdc (3ced', rise='(3dgf (3gdB (3GAB';
  const fall='(3cde (3dcB (3ABG', arch='(3FGA (3DFA (3cBA';
  const close='(3Edc (3BAG (3DGF';
  const treble=[
    '"^Moderato"!p!(3zGA (3Bdc (3ced',rise,fall,arch,
    turn,rise,close,'G6',
    '!mf!B4 c2','d4 d2','c4 B2','!p!(3ADE (3FAG (3AcB','(3cAF (3DFA (3cBA',
    turn,rise,close,'(3GBA (3Bdc (3ced',
    rise,fall,arch,turn,
    rise,close,'(3GBd (3gdB (3GB^c','(3dDE (3FA^G (3GBA',
    '(3AcB (3cAE (3CDE','(3=Fdc (3dB^G (3E^FG','(3AcB (3ced (3d=fe','(3ea^g (3aec (3ABc',
    '(3=fed (3cBA (3EA^G','!mf!(3Ace a z z2','(3zcd (3eg=f (3g_ba',"(3ac'=b (3c'a=f (3def",
    '(3eg=f (3gec "^dim."(3GA_B','(3Ac=B (3cA=F (3DEF','(3ECD (3EG^F (3GBA',
    '!mp!'+turn,rise,fall,arch,
    '!p!'+turn,rise,'"^rit."(3Edc (3BAG (3D-[DG][B,F]','!fermata![B,G]6'
  ];
  const low=[
    'G,,2 G,2 E,2','B,,2 E,2 E,,2','A,,2 B,,2 C,2','D,2 F,2 D,2',
    'G,2 E,2 C,2','B,,2 E,2 D,2','C,2 ^C,2 D,2','(3G,,B,,D, (3G,D,B,, (3G,,B,,D,',
    'G,2 F,2 E,2','F,2 E,2 D,2','E,2 F,2 G,2','D,2 D,4','D,,2 D,2 D,2',
    'G,2 F,2 E,2','B,,4 !mf!B,2','(3A,B,C B,2 A,2','G,4 !p!E,2',
    'B,,2 E,2 E,,2','A,,2 B,,2 C,2','D,2 F,2 D,2','G,2 E,2 C,2',
    'B,,2 E,2 D,2','C,2 ^C,2 D,2','G,4 z2','A,4 B,2',
    'C6','B,2- (3B,CD B,2','A,2 A,2 D,2','C,2 =F,2 E,2',
    'D,2 ^D,2 E,2','[K:G clef=treble][A,C]4 [B,D]2','[CE]4 [CE]2','D2- (3DE=F D2',
    '[K:G clef=bass]C2 C2 C,2','=F,2 D,2 G,2','C,2 z2 D,2',
    'G,2 F,2 E,2','B,,2 E,2 E,,2','A,,2 B,,2 C,2','D,2 F,2 D,2',
    'G,2 E,2 C,2','B,,2 E,2 D,2','C,2 ^C,2 D,2','!fermata!G,,6'
  ];
  const played=bars=>[...bars.slice(0,23),...bars.slice(8,23),...bars.slice(23)];
  const right=played(treble), left=played(low);
  const single=treble.slice();
  single[42]='"^rit."'+close;
  single[43]='!fermata!G6';
  const wind=played(single);
  const plain=wind.map(bar=>bar.replace(/"[^"]*"|![^!]+!/g,''));
  const beats=plain.map(bar=>bar.replace(/\(3([_=^]?[A-Ga-gz][,']?)(?:[_=^]?[A-Ga-gz][,']?){2}/g,(_,note)=>note+'2'));
  const scope='Moderato · 44 written bars · 59 with repeat';
  window.baselineHymns.push({
    title:'Jesu, My Joy',credit:'J. S. Bach · Cantata 147 · Arr. Lynn Palmer',category:'Hymns',tempo:84,
    edition:{metre:'3/4',unit:8,key:'G',scope,right,left},
    parts:{
      piano:[
        {value:8,label:'Main beats with written bass',right:beats,left},
        {value:13,label:'Triplets and bass',right:plain,left},
        {value:17,label:'Piano arrangement',original:true,right,left}
      ],
      clarinet:[
        {value:5,label:'Main beats',right:beats},
        {value:12,label:'Triplets',right:plain},
        {value:14,label:'Treble line with expression',original:true,right:wind}
      ]
    }
  });
})();

// No. 597 in B flat, 6/4. Keep all four lines independent for the piano.
(()=>{
  const phrase='(F3 G) F2 D6', response='G4 GG (B3 A) G2';
  const right=[phrase,phrase,'c4 c2 A6','B4 B2 F6',response,phrase,response,phrase,
    'c3 c c2 d3 B A2','(B6 d6)','B3 F D2 F3 E C2','B,6- B,6'];
  const harmony='(D3 E) D2 B,6';
  const alto=[harmony,harmony,'C4 C2 E6','D4 D2 D6','E4 EE (G3 F) E2',harmony,
    'B,4 EE (G3 F) E2',harmony,'F3 F F2 G3 G F2','F6- F6','B,3 B, B,2 A,3 A, A,2','z12'];
  const tenor=['B,4 B,2 F,6','B,4 B,2 F,6','A,4 A,2 C6','B,4 B,2 B,6','B,4 B,B, E3 E B,2','B,4 B,2 F,6',
    'G,4 B,B, E4 B,2','B,3 B, B,2 F,6','A,3 A, A,2 C3 C D2','(D6 B,6)','D,3 D, E,2 B,,3 B,, D,2','D,6- D,6'];
  const bass='B,,4 B,,2 B,,6';
  const left=[bass,bass,'F,4 F,2 F,6','B,,4 B,,2 z6','E,4 E,E, E,3 E, E,2',bass,
    'E,4 E,E, E,4 E,2','B,,3 B,, B,,2 B,,6','F,3 F, F,2 F,3 F, F,2','(B,6 B,,6)','F,,3 F,, F,,2 F,,3 F,, F,,2','B,,6- B,,6'];
  const simple=right.map(bar=>bar.replace(/[()]/g,'').replace(/([A-Ga-g])3 [A-Ga-g] /g,(_,note)=>note+'4 ').replace('G4 GG','G4 G2'));
  const plain=right.map(bar=>bar.replace(/[()]/g,''));
  const tempo=80,full={right,alto,tenor,left,amenBars:0,pulse:'1/4',tempo};
  window.baselineHymns.push({
    title:'Silent night · No. 597',credit:'Franz Gruber · Stille Nacht',category:'Hymns',tempo,verses:3,
    edition:{metre:'6/4',unit:8,key:'Bb',scope:'No. 597 · 12 bars per verse',...full},
    parts:{
      piano:[
        {value:5,label:'Simplified melody and bass',right:simple,left},
        {value:9,label:'Melody and bass',right,left},
        {value:14,label:'Four-part setting',original:true,...full}
      ],
      clarinet:[
        {value:4,label:'Simplified rhythm',right:simple},
        {value:7,label:'Melody',right:plain},
        {value:8,label:'Melody with phrasing',original:true,right}
      ]
    }
  });
})();

// Words follow the melody, one entry per bar. A star carries a syllable
// over another note. The third pass of No. 32 has no printed third stanza.
(()=>{
  const [,majesty,,night]=window.baselineHymns;
  const refrain="Lord, I’ll give|wor-ship un-to|You.|*";
  majesty.lyrics=[[
    "Be-fore Your|maj-es-ty I|stand,|*|be-fore Your|throne I lift my|hands,|*|and I will|lift my voice to|You,|*",
    refrain,"For You are|clothed in right-eous|ness|*|And all Your|peo-ple You will|bless;|*|I will de-|clare Your maj-es-|ty|*",
    "For in Your|pre-sence I can|be.|*",...Array(12).fill(''),
    "Lord, I’ll give|wor-ship un- * to|You.|*|*|*"
  ].join('|').split('|')];
  night.lyrics=[
    "Si- * lent night,|ho- * ly night!|Sleeps the world;|hid from sight,|Ma-ry and Jo- * seph|in sta-ble bare|watched o’er the child * be-|lov-ed and fair|sleep-ing in hea-ven-ly|rest, *|sleep-ing in hea-ven-ly|rest. *",
    "Si- * lent night,|ho- * ly night!|Shep-herds first|saw the light,|heard re-sound-ing * clear|and * long *|far and near the * an-|gel- * song: *|Christ the Re-deem-er is|here, *|Christ the Re-deem-er is|here. *",
    "Si- * lent night,|ho- * ly night!|Son of God,|O how bright|love is smil-ing * from|Your * face! *|Strikes for us now * the|hour * of grace,|Sav-iour, since You are *|born, *|Sav-iour, since You are *|born. *"
  ].map(v=>v.split('|'));
  for(const parts of Object.values(night.parts)) parts[0].noLyrics=true;
  for(const parts of Object.values(majesty.parts)) parts[0].lyrics=[majesty.lyrics[0].map(s=>s.replace('un- * to','un-to'))];
})();

// Two-staff miniatures from the supplied teaching pages.
(()=>{
  function add(title,credit,key,metre,tempo,melody,bass,lyrics,category){
    const right=melody.split('|'), left=bass.split('|');
    const simplify=s=>s.replace(/!.*?!/g,'').replace(/[().]/g,'');
    const plain=right.map(simplify);
    const sustained=bars=>bars.map(bar=>{
      const change=bar.match(/(?:\[M:.*?\])?\[K:.*?\]/)?.[0]||'';
      const tokens=[...bar.replace(change,'').matchAll(/([_=^]?[A-Ga-gz][,']*)(\d*)(\/?)/g)];
      const length=tokens.reduce((n,[,,d,slash])=>n+(Number(d)||1)/(slash?2:1),0);
      return change+(tokens.find(t=>t[1]!=='z')||tokens[0])[1]+length;
    });
    const line=sustained(left.map(simplify)), guide=sustained(plain);
    window.baselineHymns.push({
      title,credit,category,tempo,lyrics,verses:lyrics?.length>1?lyrics.length:undefined,
      edition:{metre,unit:8,key,scope:credit.split(' · ').at(-1)+' · '+right.length+' bars',right,left},
      parts:{
        piano:[
          {value:4,label:'One note per bar',right:guide,left:line,noLyrics:true},
          {value:7,label:'Melody and sustained bass',right:plain,left:line},
          {value:10,label:'Printed piano parts',original:true,right,left}
        ],
        clarinet:[
          {value:3,label:'One note per bar',right:guide,noLyrics:true},
          {value:6,label:'Melody',right:plain},
          {value:8,label:'Melody with phrasing',original:true,right}
        ]
      }
    });
  }

  add('Away in a Manger · No. 18','Christmas carol · No. 18','F','3/4',86,
    'C2|F2 F2 (GA)|F2 F2 (AB)|c2 c2 d2|B4 (GA)|B2 B2 c2|A2 A2 (FG)|G2 D2 F2|E4 C2|F2 F2 (GA)|F2 F2 (AB)|c2 c2 d2|B4 (GA)|B2 B2 c2|A2 A2 (FG)|G2 D2 E2|F4',
    'z2|A,4 B,C|A,4 z2|A,4 ^F,2|G,4 z2|E,6|F,6|B,4 =B,2|C4 _B,2|A,4 B,C|A,4 z2|A,4 ^F,2|G,4 z2|E,6|F,4 A,2|B,4 B,2|A,4',
    ["A-|way in a *|man-ger No *|crib for a|bed The *|lit-tle Lord|Je-sus Laid *|down His sweet|head; The|stars in the *|bright sky Look’d *|down where He|lay, The *|lit-tle Lord|Je-sus, A- *|sleep on the|hay.".split('|')],'Hymns');

  // Pike, p. 7. The repeat returns to the first measure, taking ending 2.
  const opening='.C2 .E2 .G2 .c2|(BA) (GF) (E2 D2)|.C2 .E2 .G2 .c2|';
  const bass='!tenuto!C,4 .C,2 .E,2|.F,2 .D,2 .A,4|C,4 .C,2 .E,2|';
  add('The Beginners’ March','Eleanor Franklin Pike · No. 4','C','4/4',114,
    '!mf!'+opening+'(BA) (G^F) G4|'+opening+'G4 z4|'+
    '(D2 DE) F2 D2|ED .E.F (G2 E2)|(DE F2) (EF G2)|(^FG AB) G2 z2|.C2 .E2 .G2 .c2|'+
    '(BA) (GF) E2 D2|(EF) G2 (AB) c2|(ed) (cB) !tenuto!c4|(cd e2) (dB G2)|(AB c2) G4|'+
    '(FA) (GF) (EA) c2|(BA) (^GA) B4|(cd e2) (B^G E2)|(FG A2) E4|'+
    '(ed) .c.B (GA) .c.d|(BA) .G.^F (G2 B2)|!mf!c4 c4|(BA) (GF) (E2 D2)|E4 .G2 .c2|'+
    '(dc) (BA) B4|!p!(cd c2) A2 A2|!crescendo(!(de) (dc) (Bc) !crescendo)!d2|(GA) .B.c (AB) .c.d|(ed) cB !tenuto!c4',
    bass+'D,2 D,2 (G,=F,E,D,)|'+bass+'G,4 z4|'+
    'G,4 G,4|C,2 .C,.D, E,2 C,2|G,2 z2 G,2 z2|.D,2 .D,2 (G,=F,) (E,D,)|C,4 C,2 .E,2|'+
    'F,2 D,2 A,4|(C,D,) E,2 F,2 E,2|.G,2 .G,2 C,4|C,4 G,4|F,4 .E,2 .E,2|'+
    '.D,2 .D,2 E,2 E,2|.^D,2 .D,2 (E,^F,) (^G,E,)|(A,,B,,) (C,D,) E,4|.D,2 .D,2 (E,2 ^G,2)|'+
    '.C,2 .E,2 .F,2 .D,2|.E,2 .E,2 (A,2 =G,2)|.C,2 .E,2 .G,2 .C2|(A,G,) (F,E,) F,4|.C,2 .E,2 .G,2 .C2|'+
    '(D,E, ^F,2) (G,2 =F,2)|.E,2 .C2 .F,2 .C2|.^F,2 .D2 .G,2 (G,=F,)|.E,2 .E,2 .F,2 .D,2|.G,2 .G,,2 !tenuto!C,4',
    undefined,'Classical');
})();
