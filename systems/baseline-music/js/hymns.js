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
    title:'Valse lente, Op. 33',credit:'Oskar Merikanto · 1898',category:'Classical',group:'Dances and Marches',tempo:104,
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
    title:'Before Your majesty I stand',credit:'Ian Townend · Psalm 93:1–2',category:'Hymns',group:'Contemporary Worship',tempo,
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
    title:'Jesu, My Joy',credit:'J. S. Bach · Cantata 147 · Arr. Lynn Palmer',category:'Hymns',group:'Bach Chorales and Cantatas',tempo:84,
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
    title:'Silent night · No. 597',credit:'Franz Gruber · Stille Nacht',category:'Hymns',group:'Christmas Carols',tempo,verses:3,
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
  function add(title,credit,key,metre,tempo,melody,bass,lyrics,category,group){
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
      title,credit,category,group,tempo,lyrics,verses:lyrics?.length>1?lyrics.length:undefined,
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
    ["A-|way in a *|man-ger No *|crib for a|bed The *|lit-tle Lord|Je-sus Laid *|down His sweet|head; The|stars in the *|bright sky Look’d *|down where He|lay, The *|lit-tle Lord|Je-sus, A- *|sleep on the|hay.".split('|')],'Hymns','Christmas Carols');

  // Pike, p. 7. The repeat returns to the first measure, taking ending 2.
  const opening='.C2 .E2 .G2 .c2|(BA) (GF) (E2 D2)|.C2 .E2 .G2 .c2|';
  const bass='!tenuto!C,4 .C,2 .E,2|.F,2 .D,2 .A,4|C,4 .C,2 .E,2|';
  add('The Beginners’ March','Eleanor Franklin Pike · No. 4','C','4/4',114,
    '!mf!'+opening+'(BA) (G^F) G4|'+opening+'G4 z4|'+
    '(D2 DE) F2 D2|ED .E.F (G2 E2)|(DE F2) (EF G2)|(^FG AB) G2 z2|.C2 .E2 .G2 .c2|'+
    '(BA) (GF) E2 D2|(EF) G2 (AB) c2|(ed) (cB) !tenuto!c4|(cd e2) (dB G2)|(AB c2) G4|'+
    '(FA) (GF) (EA) c2|(BA) (^GA) B4|(cd e2) (B^G E2)|(FG A2) E4|'+
    '(ed) .c.B (AB) .c.d|(cB) .A.^G (A2 B2)|!mf!c4 c4|(BA) (GF) (E2 D2)|E4 .G2 .c2|'+
    '(dc) (BA) B4|!p!(cd c2) A2 A2|!crescendo(!(de) (dc) (Bc) !crescendo)!d2|(GA) .B.c (AB) .c.d|(ed) cB !tenuto!c4',
    bass+'D,2 D,2 (G,=F,E,D,)|'+bass+'G,4 z4|'+
    'G,4 G,4|C,2 .C,.D, E,2 C,2|G,2 z2 G,2 z2|.D,2 .D,2 (G,=F,) (E,D,)|C,4 C,2 .E,2|'+
    'F,2 D,2 A,4|(C,D,) E,2 F,2 E,2|.G,2 .G,2 C,4|C,4 G,4|F,4 .E,2 .E,2|'+
    '.D,2 .D,2 E,2 E,2|.^D,2 .D,2 (E,^F,) (^G,E,)|(A,,B,,) (C,D,) E,4|.D,2 .D,2 (E,2 ^G,2)|'+
    '.C,2 .E,2 .F,2 .D,2|.E,2 .E,2 (A,2 =G,2)|.C,2 .E,2 .G,2 .C2|(A,G,) (F,E,) F,4|.C,2 .E,2 .G,2 .C2|'+
    '(D,E, ^F,2) (G,2 =F,2)|.E,2 .C2 .F,2 .C2|.^F,2 .D2 .G,2 (G,=F,)|.E,2 .E,2 .F,2 .D,2|.G,2 .G,,2 !tenuto!C,4',
    undefined,'Classical','Dances and Marches');
})();

// Scores from the supplied pages. The full version keeps independent voices.
// Derive practice lines only after expanding the printed returns.
(()=>{
  function score(title,credit,key,metre,tempo,category,group,scope,treble,bass,inner,lower,lyrics){
    const bars=s=>s.split('|');
    const right=bars(treble), left=bars(bass);
    const pulse=metre==='6/8'?'3/8':'1/4';
    const full={right,left};
    if(inner || lower) Object.assign(full,{alto:inner ? bars(inner) : undefined,pulse,tempo,amenBars:0});
    if(lower) full.tenor=bars(lower);
    const strip=s=>s.replace(/\{[^}]*\}/g,"").replace(/"[^"]*"|![^!]+!|\((?!3)|[).]/g,'');
    const notes=/[_=^]?[A-Ga-g][,']*/g;
    const melody=right.map(s=>s.replace(/\[([^\]]+)\]/g,(chord,body)=>
      body.includes(':') ? chord : body.match(notes).at(-1)));
    const simple=melody.map(strip);
    const guide=line=>line.map((s,i)=>{
      const directives=s.match(/\[[KM]:[^\]]+\]/g)?.join('')||'';
      const note=strip(s).replace(/\[[KM]:[^\]]+\]/g,'').match(notes)?.[0]||'z';
      const rhythm=simple[i].replace(/\[[KM]:[^\]]+\]/g,'');
      // Three equal quavers or semiquavers occupy two of their written units.
      const duration=Array.from(rhythm
        .matchAll(/[A-Ga-gzx][,']*(\d*)(\/?)/g),([,n,slash])=>Number(n||1)/(slash?2:1))
        .reduce((a,b)=>a+b,0) -
        Array.from(rhythm.matchAll(/\(3[_=^]?[A-Ga-gzx][,']*(\/?)/g),m=>m[1]?0.5:1)
          .reduce((a,b)=>a+b,0);
      return directives+note+duration;
    });
    const slow=guide(simple), foundation=guide(left);
    window.baselineHymns.push({
      title,credit,key,category,group,tempo,lyrics,verses:lyrics?.length>1?lyrics.length:undefined,
      edition:{metre,unit:8,key,scope,...full},
      parts:{
        piano:[
          {value:4,label:'One note per bar',right:slow,left:foundation,noLyrics:true},
          {value:7,label:'Melody and sustained bass',right:simple,left:foundation},
          {value:10,label:'Printed piano parts',original:true,...full}
        ],
        clarinet:[
          {value:3,label:'One note per bar',right:slow,noLyrics:true},
          {value:6,label:'Melody',right:simple},
          {value:8,label:'Melody with phrasing',original:true,right:melody}
        ]
      }
    });
  }

  const chorus='No- *|well, * No- *|well, No- *|well, No-|well,|Born is the|King * of|Is- * ra-|el.';
  const stanzas=[
    'The *|first * No- *|well the *|an- * gel|did say *|Was~to cer-tain|poor shep-herds|in fields as~they|lay; In *|fields * where *|they lay, *|keep- * ing|their sheep, *|On a cold|win-ter’s night|that was so|deep.',
    'They *|look- * èd *|up and *|saw * a|star, * *|Shin-ing in|the east, be-|yond * them|far: And *|to * the *|earth it *|gave * great|light, * *|And so it|con-tin-ued|both day and|night:',
    'And *|by * the *|light of *|that * same|star, * *|Three Wise Men|came * from|coun- * try|far; To *|seek * for *|a king *|was * their|in-tent, *|And to fol-|low the star|where-so-ever~it|went:',
    'This *|star * drew *|nigh to *|the * north-|west; * *|O’er Beth-le-|hem * it|took * its|rest, And *|there * it *|did both *|stop * and|stay * *|Right o-ver|the place where|Je- * sus|lay:',
    'Then *|en- * tered *|in those *|Wise * Men|three, * *|Fell rev-er-|ent-ly up-|on * their|knee, And *|of- * fered *|there in *|his * pre-|sence * *|Both gold and|myrrh * and|frank-in- *|cense:',
    'Then *|let * us *|all with *|one * ac-|cord, * *|Sing prais-es|to our heav-|en-ly *|Lord, That *|hath * made *|heav-en and|earth * of|naught, * *|And with his|blood * man-|kind * hath|bought:'
  ];
  score('The First Nowell · No. 36','English third mode melody · John Stainer','C','3/4',92,'Hymns','Christmas Carols','No. 36 · six stanzas and refrain',
    'ED|(C3 D) EF|G4 AB|c2 B2 A2|G4 AB|c2 B2 A2|G2 A2 B2|c2 G2 F2|E4 ED|(C3 D) EF|G4 AB|c2 B2 A2|G4 AB|c2 B2 A2|G2 A2 B2|c2 G2 F2|E4 ED|(C3 D) EF|G4 cB|A4 A2|G6|c2 B2 A2|(G2 A2) B2|(c2 G2) F2|E4',
    'C,2|B,,4 A,,2|G,,2 G,2 F,2|E,2 E,2 F,2|C,4 F,E,|E,2 C,2 D,2|E,2 F,2 D,2|E,F, G,2 G,2|C,4 G,,2|B,,4 A,,A,,|G,,2 G,2 F,2|E,2 E,2 F,2|C,4 F,E,|E,2 C,2 D,2|E,2 F,2 D,D,|E,F, G,2 G,,2|C,4 G,,2|B,,4 A,,2|D,4 C,2|F,3 G, A,B,|B,4 A,2|A,2 G,2 F,2|C2 C,2 E,2|F,G, A,2 G,,2|C,4',
    'C2|G,4 C2|D4 D2|G2 G2 F2|E4 CD|G2 E2 F2|G2 C2 F2|E2 E2 D2|C4 B,2|G,4 CC|D4 D2|G2 G2 F2|E4 CD|G2 E2 F2|G2 F2 FF|E2 E2 D2|C4 B,2|G,4 C2|B,4 E2|F4 F2|E4 G2|E2 E2 F2|E4 F2|E4 D2|C4',
    'G,F,|E,4 C2|B,4 A,2|G,2 G,2 A,B,|C4 A,G,|G,2 G,2 B,2|C2 A,2 F,2|G,2 C2 G,2|G,4 G,F,|E,4 CC|C2 B,2 A,2|G,2 G,2 A,B,|C4 A,G,|G,2 G,2 B,2|C2 C2 DD|G,2 D2 G,2|G,4 G,F,|E,4 A,2|F,4 A,2|A,3 B, CC|D4 C2|C2 C2 C2|C4 F,2|A,4 A,2|G,4',
    stanzas.map(s=>(s+' '+chorus).split('|')));

  // The first four measures repeat. The two half-notes either side
  // of the final line break belong to the same measure.
  const green=(head,bridge,closing)=>head+'|'+head+'|'+bridge+'|'+(closing||head);
  score('Forest Green · No. 32','English traditional melody · R. V. W.','F','4/4',92,'Hymns','Traditional Hymn Tunes','Forest Green · No. 32 · DCM',
    'C2|'+green('F2 F2 F2 G2|AG AB c2 A2|B2 AF GF G2|F6 FG',
      'c3 d cB AG|FG AB c2 C2|F2 A2 G2 F2|C4 C4','F2 F2 F2 G2|AG AB c2 A2|B2 AF GF G2|F6').replace('F6 FG','F6 C2'),
    'E,2|'+green('F,2 B,2 A,2 G,2|F,2 D,2 C,2 D,2|G,,2 A,,2 B,,2 C,2|F,6 E,2',
      'A,,3 B,, C,2 D,E,|(F,2 D,2) C,2 C,B,,|A,,2 F,,2 B,,2 D,2|C,4 (D,2 F,2)',
      'F,2 B,2 A,2 G,2|F,2 D,2 C,2 D,2|G,,2 A,,D, C,2 C,2|F,6'),
    'C2|'+green('C2 D2 C2 DE|F2 F2 E2 D2|D2 F2 F2 E2|F6 F2',
      'E3 D E2 C2|(C2 F2) E2 C2|C2 C2 B,2 A,B,|C4 C4',
      'C2 D2 C2 DE|F2 F2 E2 D2|D2 F2 F2 E2|F6').replace('F6 F2','F6 C2'),
    'G,2|'+green('A,2 B,2 C2 B,2|C2 F,2 G,2 F,2|B,2 C2 D2 CB,|A,6 A,2',
      'A,3 F, C2 CB,|(A,2 F,2) G,2 E,2|F,2 F,2 D,E, F,2|E,4 (F,2 G,2)',
      'A,2 B,2 C2 B,2|C2 F,2 G,2 F,2|B,2 CA, C2 CB,|A,6').replace('A,6 A,2','A,6 G,2'));

  score('Winchester Old · No. 42','Thomas Este’s Psalter · 1592','F','4/4',82,'Hymns','Traditional Hymn Tunes','Winchester Old · No. 42 · CM',
    'F2|A3 A G2 F2|B2 B2 A2 G2|A2 c2 c2 =B2|c6 A2|d3 c B2 A2|G2 F2 E2 A2|G2 F2 F2 E2|F6',
    'F,2|F,3 F, C,2 D,2|B,,2 B,,2 F,2 C,2|F,2 A,2 G,2 G,2|C,6 F,2|B,3 F, D,2 F,2|C,2 D,2 A,,2 F,2|C,2 D,2 B,,2 C,2|F,6',
    'C2|F3 F E2 D2|D2 F2 F2 E2|F2 E2 G2 G2|E6 F2|F3 F F2 F2|E2 D2 ^C2 =C2|E2 D2 D2 C2|C6',
    'A,2|C3 C C2 A,2|B,2 D2 C2 C2|C2 C2 D2 D2|C6 C2|B,3 A, B,2 C2|C2 A,2 A,2 A,2|C2 A,2 B,2 G,2|A,6');
  // Alan Gray's optional descant changes the starred D to the lower B flat.
  const winchester=window.baselineHymns.at(-1);
  const descant='A2|c3 d e2 f2|f2 d2 c2 e2|f2 e2 g3 f|e6 c2|B3 c d2 f2|e2 d2 ^c2 =c2|c2 A2 d2 c2|c6'.split('|');
  const variant={...winchester.edition,left:winchester.edition.left.slice(),descant,
    value:14,label:'With Alan Gray’s descant'};
  variant.left[5]='B,3 F, B,,2 F,2';
  winchester.parts.piano.push(variant);

  score('Here Yet Awhile, Lord, Thou Art Sleeping','J. S. Bach · St. Matthew Passion, No. 14','Eb','3/4',58,'Hymns','Bach Chorales and Cantatas','Very slow and flowing · No. 14',
    '!p!(e f/g/ fe dc|=B6)|(_B c/_d/ dc cB|B/A/G) (A4|!mf!G2) (f4|fd ec !tenuto!A2-|AF Gc BA)|(G2 F) (d ec)|!mf!(=AB) (Bd) (ec)|=A2 B !f!_b ag|(de) BA GF|!fermata!E3 "^dim. e rit."!tenuto!f !tenuto!e!tenuto!d|!p!(=Bc) (GE) !tenuto!D!tenuto!C|!fermata!!pp!C6',
    'C,2 C,2 C,2|C,A, F,D, =B,,G,,|C,2 C,2 C,2|C,2 C,2 C,2|=B,,G,, B,,D, G,=B,|C2 C,2 C,2|(D,2 E,2) A,,2|B,,B,, B,, z z2|B,,2 B,,2 B,,2|B,,3 D, E,F,|G,2 G,,A,, B,,2|!fermata!C,3 G,, =A,,=B,,|C,2 C,F,, G,,2|!fermata![C,E,]6',
    'G6|G6|=E6|F2 F4|x6|x6|x6|x6|x6|x6|x6|x6|x6|x6');

  score('Minuet · Serenade for Wind','W. A. Mozart · No. 3','C','3/4',100,'Classical','Dances and Marches','Tempo di minuetto · No. 3',
    '!p!(G2|c2) .c2 (G2|d2) .d2 (G2|e2) e2 (gf)|(e2 d2) g2|.c2 .c2 e2|.A2 .A2 c2|(B2 (dB) (cA)|G2) z2 D2|G2 G2 A2-|A2 B2 d2|G2 G2 A3/ B/|G2 z2 !mp!G2|c2 .c2 G2|.d2 .d2 G2|e2 e2 (gf)|(e2 d2) g2|.c2 .c2 e2|.A2 .A2 c2|B2 (dB) (cA)|G2 z2 !p!D2|G2 .G2 A2-|A2 B2 d2|G2 .G2 A3/ B/|G4',
    'z2|[CE]4 z2|[B,D]4 z2|.C2 .A,2 .F,2|!tenuto!G,4 z2|.E,2 .E,2 z2|.C,2 .C,2 z2|D,4 [D,C]2|[G,B,]2 z2 z2|G,2 D,2 D,2|G,4 z2|D,4 [D,C]2|[G,B,]2 z2 z2|[CE]4 z2|[B,D]4 z2|C2 A,2 F,2|G,4 z2|E,4 z2|.C,2 .C,2 z2|D,4 [D,C]2|[G,B,]2 z2 z2|[G,B,]4 [D,D]2|[G,D]4 z2|[B,,G,]4 [D,C]2|[G,B,]2 G,,2',
    'x2|G4 G2|G4 G2|G2 c2 (ed)|(c2 B2) z2|G4 z2|E4 E2|G2 z2 z2|x6|G2 G2 ^F2-|F2 G2 z2|x6|x6|x6|x6|G2 c2 (ed)|(c2 B2) z2|G2 G2 z2|(E2 E2) E2|G2 x4|x6|x4 ^F2-|F2 G2 z2|D4 D2|x4');

  // The sign precedes the pickup. Both sections return in full.
  const twice=(a,b)=>[a,a,b,b].join(' ');
  score('Theme · Concerto for Oboe and Strings','Corelli · No. 2','G','4/4',102,'Classical','Concertos','Allegretto · first section repeated and D.S.',
    twice('!mf!D2|.G2 .D2 .G2 .D2|!tenuto!A6 D2|(B2 G)A BA GB|A4 z2 .D2|.B2 .D2 .B2 (AG)|A2 (BG) (GF) (ED)|G2 F2 (E/F/E/F/E) D|D4 z2',
      'D2|!mf!(GF) (GA) (BA) (GF)|E6 E2|(AG) (AB) (cB) (AG)|!tenuto!F6 z2|!f!(d2 .G2 !tenuto!c2) BA|.B2 .D2 !tenuto!G4-|(GB) (AF) .D2 "^rit."[CG]F|[B,G]6'),
    twice('z2|[G,B,]2 z2 [G,B,]2 z2|([D,F,]2 [E,G,]2 [F,A,]2) z2|G,4 [G,D]4|D,2 E,2 F,2 z2|G,2 z2 G,2 z2|F,2 z2 (B,A,) (G,F,)|E,2 (F,G,) A,2 A,2|[D,F,]4 z2',
      'z2|G,6 B,,2|(C,B,,) (C,D,) (E,D,) (C,B,,)|C,4 A,,2 A,,2|(D,C,) (D,E,) (F,E,) (F,D,)|([B,,G,]4 [D,F,]2) z2|(G,4 G,2) B,,2|[C,E,]2 C2 .[D,B,]2 .[D,A,]2|.G,2 .D,2 .G,,2'),
    null,
    twice('x2|x8|x8|x8|D6 x2|x8|x8|x8|x6','x2|x8|x8|x8|x8|x8|x8|x8|x6'));

  const minuet=(a,b)=>[a,a,b,a].join(' ');
  score('Minuet · Allegretto','Boccherini · No. 6','C','3/4',108,'Classical','Dances and Marches','Allegretto · repeat and da capo',
    minuet("c'/b/c'/d'/|!mf!.c' !tenuto!(c2 e2 .g)|(gf) !accent!f2 {/g}f/e/f/g/|.f !accent!G2 .d2 .f|(fe) e2 (c'3/ a/)|(g^f) .f .f c'3/ a/|(g^f) .f .f c'3/ a/|.a .g .c .c' {/b}a g/a/|(g2 g) z",
      '!mp!"^dolce"([c_e]3/ G/|[Bd]4) (c3/ G/|B4) ([c_e]3/ G/|[Bd]4) "^dim."(c3/ A/|[GB]2) z2 (c\'/b/c\'/d\'/|.c\') !tenuto!(c2 e2 g)|(gf) !accent!f2 {/g}(f/e/f/g/|f) !tenuto!(G2 d2 f)|(fe) !tenuto!e2 (g3/ d/|(cB) .B .B !accent!g3/ d/|(cB) .B .B g3/ "^poco rall."d/|ec (Af) {de}d c/d/|(c2 c) z'),
    minuet('z2|.C, .G, .[CE] G, .[CE] G,|[B,D] G, [B,D] G, [B,D] G,|[B,D] G, [B,D] G, [B,D] G,|C G, C G, z2|D, D [A,C] D ^F, D|D, D [A,C] D ^F, D|[G,B,] z [C,C] z [D,^F,C]2|.[G,B,] .D [G,B,] z',
      'z2|F G, F G, _E G,|D G, D G, C G,|F G, F G, _E G,|D G, G2 z2|.C, .G, [CE] G, [CE] G,|[B,D] G, [B,D] G, [B,D] G,|[B,D] G, [B,D] G, [B,D] G,|C G, C G, F, [A,D]|G, G E G G, G|G, G E G G, G|C z [D,F,D] z [G,B,G]2|[CE] z C, z'));

  score('Chorale · St. Matthew Passion','J. S. Bach · No. 13','C','4/4',56,'Hymns','Bach Chorales and Cantatas','Very slow and sustained · No. 13',
    '!mf!(E2|A2 G2 F2 E2|D4 F2) (B2|c2 B c/d/ c2 BA|A6) (E2|A2 G2 F2 E2|D4) (E2 B2|c2 B c/d/ c2 BA|A4) z2 (c2|"^cresc."(BA) G2 =A2 B2|c4 B2) (G2|A2 G2 (AG) F2|E6) (=c2|!<(!(Bc) d2!<)! c2 B2|A4 B z E2|"^rall."F2 !>(!E2 D2 (GF)|!>)!E6)',
    'A,2|F,2 E,2 D,2 C,2|F,2 G,2 C,2 ^G,,2|A,,2 D,2 E,2 E,2|A,,6 A,G,|F,2 E,2 D,2 C,2|F,2 G,2 C,2 ^G,,2|A,,2 D,2 E,2 E,2|A,,4 z2 E,2|^D,2 E,2 _E,2 =D,2|=E,4 E,2 C,2|F,2 (E,D,) ^C,2 D,2|A,,6 ^F,2|G,2 B,2 A,2 G,2|C4 G, z C,2|B,,2 C,2 F,2 G,2|C,6',
    'C2|(CD) E2 (A,B,) C2|(C2 B,2) C2 E2|E2 F2 E2 E2|C6 C2|(CD) E2 (A,B,) C2|(C2 B,2) C2 E2|E2 F2 E2 DC|C4 x2 G2|^F2 E2 =F2 F2|(G2 F2) G2 E2|ED (^CD) E2 D2|^C6 A2|G2 G2 (G^F) G2|(G2 ^F2) G z C2|D2 C2 C2 B,2|C6',
    'A,2|A,2 C2 G,2 G,2|F,2 G,2 G,2 E,2|E,2 G,2 A,2 ^G,2|A,6 A,2|A,2 C2 G,2 G,2|F,2 G,2 G,2 E,2|E,2 G,2 A,2 ^G,2|A,4 z2 G,2|B,2 B,2 C2 C2|C4 C2 (C_B,)|=A,2 _B,2 A,2 A,2|A,6 D2|D2 D2 D2 D2|(E2 D2) D z G,2|G,2 G,2 A,2 G,2|G,6');

  const flowing='[M:4/4][K:F]"^Andante flowing"';
  score('Berceuse de Jocelyn','B. Godard · The Golden Lullaby, No. 12','C','3/4',78,'Classical','Arias and Songs','Andantino and Andante flowing',
    '(e6|d2 e2 d2|e6)|(d2 B2 c2|A3 B c2)|(B3 c d2|c3 d e2)|(dg eg fg|dg eg fg|dg) ef de|cd Bc "^rall."(_BA)|(FG Ad ef|[_Bea]6-|!fermata![_Bea]6)|'+flowing+
    '"_cantabile"(A2 cA Bc ec|f8)|(fc =Bc ed c_B|A4 A3) ^G|(A2 cA Bc ec|f4) (f4|a4 g2 fd|"^rall."cA e3/d/ c3 E|"^a tempo"F6) !accent!c2|z2 c2 z2 g2|!f!z2 !accent!f4 !accent!f2|e4 !p!(A2 c2)|d4 !fermata![Bg]3 [Af]|[Af]2 z2 (Ac fa|!pp![ca]4 !fermata![af\']4)',
    'A6|F2 A2 F2|A6|F2 D2 E2|F2 D2 E2|G2 E2 F2|A2 F2 G2|B2 c2 A2|B2 c2 A2|B2 cA BG|AF GE F2|D4 D2|C6-|!fermata!C6|[M:4/4][K:F clef=bass]'+
    'F,C FC G,B, EB,|(A,C F2) (B,D F2)|A,C F2 _B,D FD|=B,D F2 CE C2|F,C GC G,B, EB,|A,C F2 B,D F2|=B,D FD B,4|C4 C,G, B,2|(A,C, F,2) (A,,F, A,2)|(G,,C, B,2) (C,B, C2)|[F,,C,]4 [D,A,]4|[A,,E,]4 z4|[B,,F,]4 !fermata![C,E,]3 F,|F,A, CF z4|[F,C]2 F,,2 !fermata![F,C]4');
  window.baselineHymns.at(-1).edition.leftClef='treble';

  // Bar numbers include the pickup. A second stem can continue while the
  // other voice moves. Invisible rests keep these voices aligned.
  function inner(count, length, entries, pickup=0){
    return Array.from({length:count},(_,i)=>entries[i+1] ||
      'x'+(i===0 && pickup ? pickup : i===count-1 ? length-pickup : length)).join('|');
  }

  // Elijah, p. 15. The recitative is included in the keyboard setting.
  score('If with All Your Hearts Ye Truly Seek Him','Mendelssohn · Elijah, No. 10','C','3/4',82,'Hymns','Oratorio Arias','Recitative · cantabile e legato',
    '!mf!(!1!G4 !5!e2|!4!d4 c2|B3 !2!B (!3!c!1!A)|(!3!G2 !1!E2) z2|!>(!(GA) (Bc) (dc)|c2 B2 !>)!z2|d2 c2 A2|G4) z2|'+
    '((G4 e2)|d4 c2|B3 B (cA)|G2 E2) z2|!f!(!tenuto!c!tenuto!c BA !1!G!2!^F|!>(!^F2 G2) !>)!z2|(!tenuto!e2 !tenuto!d2 !tenuto!c2|B4) (c2|c2 ^F2 (AG)|G4) z2|'+
    '!mf!(!5!c2 z2 !<(!(B^G)|!<)!!>(!(^G2 A) !>)!(e dB))|(!4!B2 !5!c) (c cB|AG ^FF AF|!>(!E2 ^D2) !>)!z2|(!4!c2 z2 "^cresc."Bc|(B2 A2)) z2|(!tenuto!c2 z2 Bc|"^rit."!>(!B6|!fermata!A4) !>)!z2|'+
    '!pp!"^a tempo"((G4 e2)|d4 c2|B3 B cA|!>(!(G2 E2)) !>)!z2|!mf!(!1!(GA) !<(!(Bc) (dc)|!<)!c2 B2 z2|d2 (ed) (cB)|c6)|!f!((Gf) (ed) (cB)|c4 A2)|!<(!(G2 AB !<)!!>(!d3/ c/|[Ec]6- !>)!|!fermata![Ec]6)',
    'C,E, G,C- C2|F,A, C F- F2|G,B, D F- F2|C,3 G, C2|E,4 [F,A,]2|G,2 G,2 z2|[F,A,]6|G,6|'+
    'C C, E, C- C2|F,A, C F- F2|G,B, D F- F2|C,3 (G, C2)|[A,,E,]2 [B,,^D,]4|([B,,^D,]2 E,2) z2|G,2 ^F,2 E,2|^D,4 E,2|=D,4 [D,C]2|[G,B,]4 z2|'+
    '!1!!5![E,C]2 z2 (B,^G,)|(^G,2 A,2) G,2|^G,2 A,2 z2|A,4 A,2|[B,,-G,]2 [B,,^F,]2 z2|[B,,^D,^F,]6|[B,,^D,^F,]6|[B,,^D,^F,]6|[B,,^D,^F,]6-|!fermata![B,,D,F,]4 z2|'+
    'C,E, G,C- C2|F,A, D F- F2|G,B, D F- F2|C,E, G,C- C2|E,4 [F,A,]2|G,2 G,2 z2|F,2 F,2 G,2|A,6|[B,,G,]4 [F,G,]2|[E,G,]2 F,2 ^F,2|(G,4 [G,,G,]2)|[C,G,]6-|!fermata![C,G,]6',
    inner(41,6,{39:'G4 G2'}),
    inner(41,6,{5:'C4 x2',8:'B,2 C2 D2',33:'C4 x2',35:'A,4 x2',36:'A,2 B,2 "^rall."A,2',38:'x2 A,4'}));

  // Op. 64, p. 28. Keep the overlapping dotted beats and final grace group.
  const violinOpening='(!3!e3 !4!f!2!d!1!B|!5!a3 !4!g3|g) (fe dAf|(e3 d2)) z';
  const violinBass='!5!C,3 z3|!5!C,3 C,3|C,3 F,3|G,3 G,2 F,';
  const violinInner='!5!C,!3!G,!1!C !2!A,!3!F,!4!D,|C,!4!^D,!3!^F, E,CG,|C,_B,B, A,3|G,CE z B,2';
  score('Andante · Violin Concerto, Op. 64','Mendelssohn · No. 21','C','6/8',54,'Classical','Concertos','Legatissimo · No. 21',
    violinOpening+'|(Gce d2 (B/A/|Gce d2) B/A/|Gce g2 "^dim."e/d/|cAg e2) (G|'+
    '!p!e3 fdB|a3 g3|gfe dAf|f3 e3)|"^cresc."(Adf [^ce]2 c/A/|Adf a2 g/c/|cfa c\'3)|'+
    '!f!(c\'c\'c\' (c\'b)a|"^dim."gec e2 d|!p!c3) !accent!(^c3-|c3 ^d3|e2 !f!g- gfe|def c3/ B/ e/ d/|c2) c !mf!(!tenuto!^c2 c|d2) d (^d3|e2 g- gfe|def "^rit."c3/ B/ !5!e/ !4!d/|{/Bcd}c3 [Ec]3-)|!fermata![Ec]6',
    violinBass+'|E,3 F,3|CE,G, F,G,B,|E,3- E,3|F,3 G,2 z|!5!C,3 z3|!5!C,3 C,3|C,3 F,2 D,|B,,A,^G, A,A,=G,|'+
    '[C,F,]A,A, A,,A,G,|!tenuto![D,F,]A,[F,A,] !tenuto![C,E,]!tenuto!_B,2|[C,F,]3 F,2 E,|[^D,B,]3 =D,3|[D,C]2 [D,F,] E,2 [E,G,]|C,3 A,,3|D,A,F, B,,B,A,|'+
    '[C,G,]2 [C,E,] F,3|F,^C,D, G,G,F,|[C,E,]G,E, A,,A,G,|D,A,F, B,,B,A,|[C,G,]2 E, F,3|F,^C,D, G,G,[G,,G,]|"_Ped."[C,G,]3 [C,G,]3|!fermata![C,G,]6',
    inner(27,6,{20:'cc_B A3',24:'e c_B A3',25:'A3 G3'}),
    violinInner+'|E,G,G, F,G,B,|x6|C3 _B,CC|A,C2 B,2 x|'+violinInner.split('|').slice(0,3).join('|')+
    '|x6|x6|x6|x3 z A,2|x3 z z G,|x6|CA,F, A,,A,G,|x6|x6|x6|x6|x6|x6|x6|x6|x6');

  // Gluck–Brahms, pp. 24–25. Join complementary half-bars at the
  // double bars, then return in G major and finish at Fine.
  const gavotte='!p!!<(!(!3!B!2!A) !1!B!2!c|dg .f.e !<)!!>(!.[Bd]2 .[Bd]2|!>)!!tenuto![Bd]2 .B.c (dB ed)|c2 .B.A (dc) .B.A|'+
    '(B2 G2) (BA) Bc|(dg) .f.e (.d2 .d2)|d2 (ga bg) .d\'.b|a2 .g.f (fe) .d.^c|'+
    'd4 !p!(BA) .B.c|(dg) .f.e (.[Bd]2 .[Bd]2)|!tenuto![Bd]2 .B.c (dB ed)|c2 .B.A (dc) .B.A|'+
    '!accent!(B2 G2) (BA) .B.c|(dg) .f.e (.d2 .d2)|d2 (ga bg) d\'b|a2 .g.f (fe) .d.^c|'+
    'd4 !p!"^dolce"(da c\'a|bb gf gd bg|ag fe da c\'a|ba gf "^rit."gd bg|!fermata!b4) (BA) .B.c|'+
    '(dg) fe .d2 .d2|!tenuto!d2 (Bc dB ed)|!tenuto!d2 .c.B (BA) !tenuto!G!tenuto!F|G4';
  const gBass='G,F, G,A,|[G,B,]2 z2 G,,B,, D,G,|G,,2 z2 G,2 G,2|F,4 [D,F,]2 [D,F,]2|'+
    'G,4 (G,F,) G,A,|[G,B,]2 z2 G,,B,, D,G,|G,,2 z2 [G,B,]2 [G,B,]2|[F,D]2 z2 A,2 A,2|'+
    '[D,F,A,]4 G,F, G,A,|[G,B,]2 z2 G,,B,, D,G,|G,,2 z2 G,2 G,2|F,4 [D,F,]2 [D,F,]2|'+
    'G,4 (G,F,) G,A,|[G,B,]2 z2 G,,B,, D,G,|G,,2 z2 [G,B,]2 [G,B,]2|[F,D]2 z2 A,2 A,2|'+
    '[D,F,A,]4 [D,F,]2 [D,F,]2|!tenuto![D,G,]4 .[E,A,]2 .[E,A,]2|!tenuto![D,F,]4 .[D,F,]2 .[D,F,]2|[D,G,]4 [B,,G,]2 [B,,G,]2|'+
    '!fermata![D,F,]4 G,F, G,A,|[G,B,]2 z2 G,,B,, D,G,|G,,2 z2 [D,G,]2 [D,G,]2|[D,F,]2 z2 [D,C]2 z2|[G,B,]4';
  const minor='!p!(!4!.b2 .g2)|!tenuto!^f2 z2 (!3!.f2 .d2)|g2 z2 (.d2 .B2)|e4 d4|'+
    '(B2 G2) (b2 g2|e4) (.f2 .c2)|d2 z2 (.f2 .d2)|g2 z2 A2 z2|B2 z2';
  const minorBass='G,B, DB,|D,A, CA, D,A, CA,|G,B, DB, G,B, DB,|C,G, CG, D,^F, CF,|'+
    'G,B, DB, G,B, DB,|C,G, CG, F,A, EA,|B,D B,F, D,F, B,D|E,B, EB, F,D FD|B,D B,A,';
  score('Gavotte · Gluck–Brahms','Gluck · Brahms · pp. 24–25','G','4/4',90,'Classical','Dances and Marches','Gavotte · repeat and D.C. al Fine',
    gavotte+' [K:Bb]'+minor+' '+minor+' (b2 g2)|c\'2 a2 .g2 .^f2|g4 [K:G]'+gavotte,
    gBass+' [K:Bb]'+minorBass+' '+minorBass+' G,F, DB,|C,E, CE, .[D,B,]2 .[D,A,]2|[G,B,]4 [K:G]'+gBass);

  // Quartet in F, pp. 19–20. The lower stave begins and returns in treble.
  const cBar='[CE]2 G2 [CE]2 G2', fBar='[CF]2 A2 [CF]2 A2';
  const cClose='[CE]2 [CE]2 [CE]2 z2';
  const light='(agfe) (edcB)';
  score('Serenade · Quartet in F','Haydn · No. 15','C','4/4',88,'Classical','Serenades and Romances','Andante cantabile · Lightly',
    '!p!"^cantabile"!3!e3/ f/|(!5!g!3!e !1!c4) (!3!ge|af c4) !3!f!5!a|'+light+'|(Bc G4) g3/ g/|'+
    '(g a/g/) .f.e (ed) .c.B|(B2 c2) z2 (e3/ f/|ge c4) (ge|af c4) (fa)|'+light+'|'+
    '(d/c/B/c/) G4 g3/ g/|(g a/g/) .f.e edcB|(c2 c2) z2 (c3/ d/|ec ge d4)|'+
    '(dc ec A3) (c|Bd !tenuto!d4) (dc|BA !tenuto!A4) BG|[^Fd]4 [Gc]_B AG|[^Fe]3 [FA] ([Gc]_B AG)|'+
    '(G2 ^F2) z2 (d2|d\'2) d\'3/ d\'/ c\'_b a g|[d^f]2 c\'3/ c\'/ [fc\']4|=b2 ab c\'a g^f|g2 G3/ G/ !fermata!G2 (e3/ f/|'+
    'ge c4) (ge|af c4) fa|'+light+'|(Bc) G4 g3/ g/|(ag) .f.e (gf) .e.d|(ec\') !accent!c\'4 (ef)|'+
    '(ag) .f.e (fd) .c.B|!<(!c3 (e !<)!(gf) .d.B|c3) (e/g/ gf dB|([FB]4 !fermata![Ec]2))',
    ['z2',cBar,fBar,'[CE]2 G2 [G,F]4',cClose,'[CE]2 G2 G,2 F2',cClose,cBar,fBar,'[CE]2 G2 [G,F]4',cClose,
      '[CE]2 G2 G,2 F2','[CE]2 [CG]2 [CE]2 z2','[CE]2 G2 [B,D]2 G2','[G,E]2 G2 [K:C clef=bass]^F,2 D2',
      '[G,B,]2 D2 G,2 z2','[C,E,]2 A,2 [^C,E,]4','D,A, DA, [_E,C]4','D,4 _E,4','D,4 C2 z2',
      'G,D _B,D G,D _B,D','A,D CD D,D A,D','G,D B,D C,C E,C','G,D B,D !fermata![G,B,]2 z2',
      '[K:C clef=treble]'+cBar,fBar,'[CE]2 G2 G,2 F2',cClose,'C4 D4','C4 C4','C4 G,2 F2','C4 G,4','C4 x4','[K:C clef=bass]C2 G,2 !fermata!C,2'].join('|'),
    null,inner(34,8,{19:'x A,D A, x G,^C G,',20:'x G,C G, x4',
      29:'E2 G2 F2 G2',30:'E2 G2 E2 G2',31:'E2 G2 x4',
      32:'E2 G2- G2 F2',33:'EG EG DF DF'},2));
  window.baselineHymns.at(-1).edition.leftClef='treble';
  const quartet=window.baselineHymns.at(-1);
  // ABCJS takes staff clef changes from its first voice.
  const clefs=quartet.edition.tenor;
  clefs[14]='x4 [K:C clef=bass]x4';
  clefs[24]='[K:C clef=treble]x8';
  clefs[33]='[K:C clef=bass]x6';
  quartet.edition.left=quartet.parts.piano.at(-1).left=quartet.edition.left.map(s=>s.replace(/\[K:C clef=[a-z]+\]/g,''));

  // Eine kleine Nachtmusik, p. 21. Chord pairs have a single stem.
  const answer='!2!e3 !4!g f!1!d fa|g3/ e/ g) z ';
  const broken='CG,C E DB,D F';
  score('Romance · Eine kleine Nachtmusik','W. A. Mozart · No. 16','C','4/4',80,'Classical','Serenades and Romances','Andante · No. 16',
    '!p!(!3!!tenuto!e2 z2 !tenuto!e2 z2|'+answer+'[ac\'] !accent!([bd\']2 [gb])|[fa] !accent!([fa]2 [eg]) ([eg][df]) ([df][ce])|'+
    '([ea]3/ f/) e z !f!!tenuto!f z !tenuto!f z|('+answer+'(d\'g) (ge)|'+
    '(da g/f/e/d/ c2) (e/d/c/d/|c2) z2 (^c/d/f/e/ ^d/e/g/f/)|'+
    '(f2 a3/ g/ !tenuto!g2) (f/e/d/c/|[ce]2[Bd]) z (^c/d/f/e/ ^d/e/g/f/|'+
    '!tenuto!"^cresc."f2 b3/ c\'/ !tenuto!c\'2) (b/a/g/^f/)|!f!(g/a/g/^f/ "^dim."g/^g/b/=f/) !p!e z .e z|'+
    '(e3 g fd fa|g3/ e/ g) z (g c\' b f)|([ce]g) ([Af]a) c2 ([Ae]/d/c/d/|c2) z2 !f!_b2 z2|a2 z2 c\'2 z2|'+
    '!p!(c2 d/c/B/c/ [Ge]2 [Fd]3/ [Ec]/|!mp!"^dolce"[Ec]4) !tenuto!e z !tenuto!e z|'+
    '(e3 g fd fb|b2 d\') z (!tenuto!e2 e2)|"^poco rall."(e3 g) fd gB|[FBd]4 [EGc]2 z2',
    '!tenuto!C2 z2 !tenuto!C2 z2|'+broken+'|[CE]2 [CE] z C2 C2|C2 C2 B,2 C2|'+
    '[G,C]2 [G,B,] z CG, CG,|'+broken+'|[CE]2 [CE] z [E,G,C]2 [E,G,C]2|[F,A,D]2 [F,A,D]2 [G,CE]2 [G,B,F]2|'+
    '[CE]2 [CE]2 z4|[B,D]G,[B,D]G, [CE]G,G G,|G2 G z z4|[B,D]G,[DF]G, [CE]G,D2|[G,B,]2 z2 CG,CG,|'+
    '^CG,C G, DG,DG,|[CE]G,[CE]G, E2 D2|C2 F,2 G,2 G,2|[E,C]2 z2 [E,C]2 z2|[F,C]2 z2 [^F,E]2 z2|'+
    '[G,F]4 [G,B,]4|C,G,C G, CG,CG,|CG,C E DB,D G|GE[CE] z CG,CG,|CG,C E [G,D]4|!tenuto!C z !tenuto!G, z C,2 z2');

  // Andante Pastorale, p. 16. Triplets here occupy one quaver.
  const turn16="g (3g/a/b/ g/b/a/d/";
  score('In Peace Your Sheep May Graze','J. S. Bach · No. 11','G','4/4',74,'Classical','Arias and Songs','Andante Pastorale · slow and peaceful',
    '!p!"_gracioso"!4!!2![Bd] ([Bd]/B/ [Bd] [Bd]/B/) ([Bd][ce]) ([ce][eg])|'+
    '[Ac] (c/A/ [Ac] c/A/) ([Ac]f) ([cf]a)|!mf!!tenuto!'+turn16+' !p!'+turn16+'|'+
    "!mf!g (3b/c'/d'/ b/g/a/f/ !p!g (3[GB]/c/d/ B/!1!G/!4!A/!2!F/|"+
    '!mf!"_cantabile"!tenuto!G2 !tenuto!B!tenuto!A !tenuto!A3 (B|[Ac]2 [ce]d [GB]2 AG|BG FE A3 B|'+
    '[DF]2 [^CE]3/ D/ D4)|D2 (=FE E3) (^F|G2 BA F2) ED|!tenuto!d2 ed d!tenuto!B !tenuto!A!tenuto!G|'+
    '!tenuto!d2 ed d!tenuto!B !tenuto!A!tenuto!G|(c3 d BA GA|F3 G) G ([Bd]/B/ [Bd]) (d/B/|'+
    '[Bd])[ce] ([ce][eg]) e c BA|[Gd]3 [Ge] [GB]2 [FA]3/ G/|G ([Bd]/B/ [Bd]) [Bd]/B/ ([Bd][ce]) [ce][eg]|'+
    '[Ac] (c/A/ [Ac]) (c/A/) ([Ac]f) ([cf]a)|!tenuto!'+turn16+' '+turn16+'|'+
    '"^rall."g (3b/c\'/d\'/ b/g/a/f/ !fermata!g (3[GB]/c/d/ B/G/A/F/|!pp!!fermata![B,G]8',
    'G,2 G,2 G,2 G,2|G,2 G,2 G,2 G,2|G,G, F,F, E,E, D,D,|E,E, D,D, E,C, D,D,|'+
    'B,[G,B,] G,G, [G,C][G,C] [G,C][A,D]|[F,D][F,D] [F,D][F,D] [G,D][G,D] [G,^D]2|'+
    '[G,E][G,E] [G,B,][G,B,] [G,^C][G,C] [F,D][G,D]|A,A, A,,A,, [D,F,][D,F,] =C,C,|'+
    'B,,B,, G,,G,, C,C, B,,B,,|A,,A,, A,,A,, D,D, C,C,|[B,,G,][B,,G,] [C,G,][B,,G,] [B,,G,]!tenuto!D !tenuto!C!tenuto!B,|'+
    '[G,B,][G,B,] [G,C][G,B,] [G,B,]!tenuto!D !tenuto!C!tenuto!B,|[G,D][G,D] DD G,A, B,C|DD D,D, G,G, !accent!=F G,|'+
    '!accent!E G, G,G, C A, DC|B,B, B,C DD D,D,|G,G, x G, G,G, G,G,|x G, G,G, G,G, G,G,|'+
    '[G,B,]G, F,F, E,E, D,D,|E,E, D,D, !fermata!E,E, D,D,|!fermata![G,,D,]8',
    null,inner(21,8,{17:'x2 !tenuto!=F2 !tenuto!E2 !tenuto!D2',18:'!tenuto!D2 z2 !tenuto!D2 z2'}));

  // Elijah, pp. 12–13. The two stems in the right hand often cross.
  const restTheme='(E4 F2 D2|C6) (C2|A2 A2 B2 c2|G4 G2) A2|G4 F2 E2';
  const restInner='C4 B,4|x8|F4 F4|F2 (D2 E2) z2|^C4- C4';
  const restBass='[C,G,]4 [D,G,]4|[C,E,]2 E,2 G,2 z2|F,4 G,2 A,2|B,4 C2 z2';
  score('O Rest in the Lord','Mendelssohn · Elijah, No. 8','C','4/4',72,'Hymns','Oratorio Arias','Andantino · crotchet = 72',
    '!pp!(!1!C2|'+restTheme.slice(1)+'|F2 A4 A2|G4 c2 c2|c4 B2 A2|G2 E2 F3 E|[CE]4 z2 (A2|G2 E2 F3 E|'+
    'E6) (EE|E2 c2 B2 A2|G2 G4) (A2|E6 E2|C4) z2 "^cresc."E2|D2 G2 ^F2 (G2|'+
    'c4 c4|B2) B2 A2 G2|[^D^F]6 [DF]2|[EG]2 E2 ^D2 E2|G4 (G4-|G2) G2 ^F2 E2|'+
    '^D6 (E2|^F2 G2 A2 c2|B4 ^D2) E2|^F2 G2 A2 c2|B6 !p!B,2|G4 A2 ^F2|'+
    'B6 E2|(G2 G2 ^F3 E|E6 E2|G2 G2 ^F3 E|E4) z2 !pp!(!1!C2|'+
    restTheme.slice(1)+'|E4 G2 G2|"_cresc."(_B4 A2 G2|G4 A4)|!ff!([Fd]4 [Fc]2 [FB]2|c2 E2 G2 F2|'+
    'E4 E3) !4!G|"^cresc."[CG] z !tenuto!c2 !tenuto!B2 !tenuto!c2|!ff!f4 e2 d2|c2 E2 G2 F2|E6 D2|'+
    'C4 z2 !p!(C2|E4 F2 D2|G4) z2 (C2|E4 F2 D2|[EG]6 G2)|'+
    '!ff!([Fc]8)|"_rit. e dim."[Ec]4 D2 A2|(!tenuto![B,EG]4 !tenuto![A,EG]4|D6 E2)|!fermata!!1!C2 (!2!E2 !1!G2 (3!3!Bcd|!fermata![Cc]6)',
    'z2|'+restBass+'|A,8|A,2 F,2 D,2 C,2|B,,2 G,2 A,,4|G,,6 z2|G,,4 G,,4|C,2 G,,2 C,2 z2|A,,4 A,,4|'+
    '[C,G,]6 [B,,^G,]2|[A,,A,]4 [B,,^G,]4|[C,G,]2 [F,G,]2 [D,F,]2 F,2|G,4 [G,,F,]4|[C,E,]4 z4|z2 B,2 A,2 G,2|'+
    '^F,2 ^D,2 E,2 =D,2|C,4 C,4|B,,6 z2|B,,2 G,2 ^F,2 E,2|^D,4 E,2 =D,2|C,4 A,,4|'+
    'B,,6 z2|B,2 A,2 ^G,2 F,2|^D,2 ^C,2 B,,2 C,2|^D,2 E,2 ^F,2 E,2|^D,2 ^C,2 B,,2 z2|E,4 [C,E,]4|'+
    '[G,,E,]4 [A,,E,]4|[B,,E,]4 [B,,^D,]4|C,6 A,,2|A,,8|A,,4 z4|'+restBass+'|[A,,E,]4 D,2 ^C,2|'+
    '[A,,E,]4 E,2 z2|C,4 D,2 E,2|[E,_B,]4 [F,A,]4|[A,C]8|A,4 G,4|'+
    'G,4 F,4|[E,G,] z E,2 D,2 C,2|[B,,G,]4 [C,G,]2 [D,G,]2|[E,G,]4 [F,A,]4|G,,8|'+
    '[C,E,]4 z4|C,4 C,4|[C,E,]6 z2|C,8|C,6 z2|[F,A,]4 (E,2 D,2)|D,4 [F,A,]4|"_Ped."G,4 "_Ped."G,,4|"_Ped."[G,,F,]8|"_Ped."!fermata![C,E,]8|!fermata!C,,6',
    'x2|'+restInner+'|D4 D2 z2|F4 F2 F2|F4 z4|B,4 B,4|x8|B,4 B,4|'+
    'C6 x D|C4 ^D4|E2 C2 C2 C2|C6 C2|x8|x8|G2 ^F2 G2 F2|E4 x4|x8|x8|x8|x4 C4|'+
    'A,6 z2|x8|x8|x8|x8|C4 D4|B,6 C2|C4 C4|C6 C2|B,4 B,4|C4 x4|'+restInner+'|'+
    '^C4 E2 z2|C8|C4 C4|x8|E4 C4|C4 C3 C|x8|G4 G2 G2|G4 C4|C4 B,2 B,2|'+
    'x8|x8|x8|x8|x8|x8|x8|x8|A,8|x8|x6',
    inner(61,8,{50:'E,6 D,2',52:'_B,4 A,4',53:'G,2 G,2 _B,2 z2',54:'_B,4 A,2 _A,2',55:'G,2 G,2 _B,2 z2'},2));

  // Semele, pp. 10–11. The return rewrites the opening turn and
  // the inner voice at the cadence. There are six systems on each page.
  const walk=[
    'B6 d2|c2 B2 A2 G2|F6) z2|(G4 B2 AG|A6) (d2|'+
    'B2 A2 G2 F2|[^CE]8)|G4 G2 FE|F2 !tenuto!B2 A2 !tenuto!d2|F4 E3 F|D4 z4|'+
    '!mp!(d4 c3 B|c6) (A2|F2 D2 c2 BA|B4) z4|(d4 G3 =F|E6) .c2|'+
    '"^cresc."(.c2 .B2) B2 (AG)|(FE) D2 z G FG|(AG) F2 z B AB|(cB A2- A2) z2|'+
    '!f!"^rit."(d4 (cB) (AG)|F6) e2|(d2 G2) E2 (c2|B4 A3 G|G6) z2',
    'E6 z2|x8|x8|D4 D4|x8|D6 D2|x8|^C4 C4|D4 D2 G2|D4 ^C3 D|x8|'+
    'x8|x8|x8|x8|D4 D3 =F|C6 x2|E4 E4|D2 x6|x8|x8|G4 x4|x8|x8|D4 D4|x8',
    'G,2 D,2 G,2 F,2|E,2 D,2 C,2 B,,2|D,2 E,2 F,2 z2|F,2 D,2 G,2 D,2|F,2 E,2 F,2 z2|'+
    'G,4 E,2 D,2|A,,2 B,,2 ^C,2 A,,2|E,4 A,,4|D,2 G,2 F,2 G,,2|A,,4 A,4|[D,F,]4 z4|'+
    'G,,2 D,2 F,2 G,2|D,2 E,2 F,2 z2|D,4 [D,F,]4|G,4 D,2 C,2|[B,,G,]4 [B,,G,]4|[C,G,]6 z2|'+
    '!tenuto!A,,2 !tenuto!B,,2 !tenuto!C,4|D,4 B,,4|[D,F,]4 G,4|[D,F,]4 !tenuto!D,2 !tenuto!C,2|[B,,G,]4 [C,G,]4|[C,D,A,]6 z2|[B,,G,]4 [C,G,]4|[D,G,]4 [D,F,]4|[G,B,]6 z2'
  ];
  const returns=(part,start,bridge,reprise,end)=>[start,walk[part],bridge,reprise,walk[part],end].join('|');
  score('Where’er You Walk','G. F. Handel · Semele, No. 7','G','4/4',72,'Classical','Arias and Songs','Andante cantabile · Semele',
    returns(0,'!mf!(!2!G4 A3 !3!B/c/',
      '!p!(B4 c3 B/A/|B6) (!tenuto!B2|!tenuto!A2 !tenuto!G2 !tenuto!F2 !tenuto!E2)|^d6 (F2|B6 A2|GF E4 B2)|(e6 d2|cB A4 d2)|c2 B2 A2 ^G2|A2 =F2 E2 [Fd]2|[Ec]4 [EB]3 A|[CA]4 z4',
      '!mf!(!2!G4 A3 !3!B/c/','!f!(G4 A3 B/c/|B6) "^dim."g2|f2 B2 A2 e2|!p!d6 c2|!pp!"^rit."B3 A A3 G|!fermata![B,G]8'),
    returns(2,'[G,B,]4 [F,A,]4',
      '[E,G,]4 [E,F,]4|[E,G,]6 !tenuto!B,2|C4 C4|B,2 F,2 B,,2 z2|B,,2 ^C,2 ^D,2 B,,2|E,2 F,2 G,2 z2|F,2 F,2 ^G,2 E,2|A,2 B,2 C2 z2|D2 C2 B,2 A,2|A,2 D,2 E,2 [D,A,]2|[E,A,]4 [E,^G,]3 A,|[A,,E,A,]4 z4',
      '[G,B,]4 [F,A,]4','[G,B,]2 A,,2 B,,2 C,2|F,2 E,2 F,2 z2|D,4 C,4|G,,4 D,,4|G,,2 C,2 D,2 D,,2|!fermata![G,,D,]8'),
    returns(1,'D4 D4','E4 E4|E6 x2|x8|[B,^D]6 x2|x8|x8|E6 E2|E6 z2|x8|x8|x8|x8','D4 D4','x8|x8|x8|x8|x8|x8'));

  // Philip Keveren, pp. 1–3. In bars 28–32 the tune passes between hands.
  score('Living Hope','Phil Wickham & Brian Johnson · arr. Philip Keveren','C','4/4',80,'Hymns','Contemporary Worship','With praise · contemporary worship',
    '"^C"!mf!z4 z !1!C CG|"^Fadd2"[CG]4- [CG]CCG|"^C"[CG]4- [CG]CCG|"^Fadd2"[CG]4- [CG]CCE|'+
    'E2 E2- ECDE|"^G"E2 D2- D!1!C!2!EG|"^F"A2 A2- "^Am"AGGE|"^Gsus"D4 z !1!C CE|'+
    '"^C"E2 E2- ECDE|E2 D2- DCED|"^F"C3 E "^Gsus"D3 C|"^C"C4 z !1!C !2!EG|"^F"A2 A2- AAA G|'+
    '"^C"G2 E2- EAAG|"^Am"G2 E2 F2 E2|"^Gsus"D4 z C CE|"^C"E2 E2- ECDE|'+
    '"^G"E2 D4 ED|"^F"C3 E "^Gsus"D2 C2|"^C"C6 !f!!4!cB|"^F"A4 "^C"G2 Gc|'+
    '"^G"BBBc "^Am"c2 cB|"^F"A4 "^C"G2 Gc|"^G"BBBc "^Am"c2 "^G"!3!cB|'+
    '"^F"AAAc "^C"c2 cc|"^G"dedc "^Am"c2 cB|"^F"c3 c "^Gsus"c2 "^G"B2|'+
    '"^C"c6 z2|"^F"FA c2 "^C"EG c2|"^G"[Gd]4 "^Am"[Ae]4|"^F"FA c2 "^C"EG c2|'+
    '"^G"[Gd]4 "^Am"[Ae]2 !3!cB|"^F"AAAc "^C"c2 cc|"^G"dedc "^Am"c2 cB|"^F"c3 c "^Gsus"c2 "^G"B2|"^C"!fermata![Ec]8',
    '[C,G,]2 [C,G,]6|[F,,C,]2 [F,,C,]6|[C,G,]2 [C,G,]6|[F,,C,]2 [F,,C,]6|'+
    '[C,G,]2 [C,G,]6|[G,,D,]2 [G,,D,]6|[F,,C,]4 [A,,E,]4|[G,,D,]2 [G,,D,]6|'+
    '[C,G,]2 [C,G,]6|[G,,D,]2 [G,,D,]6|[F,,C,]4 [G,,D,]4|[C,G,]2 [C,G,]6|F,C F,4 F,C|'+
    'E,G, C4 C,B,,|A,,E, G,4 E,A,,|[G,,D,]8|[C,G,]2 [C,G,]6|'+
    '[G,,D,]2 [G,,D,]6|[F,,C,]4 [G,,D,]4|[C,,G,,]8|F,A, C2 E,G, C2|'+
    'G,B, D2 A,C E2|F,A, C2 E,G, C2|G,B, D2 [A,E]2 [G,D]2|'+
    'F,A, C2 E,G, C2|G,B, D2 A,C E2|F,A, C2 [G,D]4|'+
    '[EG]2 [DF]2 [CE]2 CB,|A,4 G,2 G,C|B,B,B,C C2 CB,|A,4 G,2 G,C|'+
    'B,B,B,C C2 A,G,|F,A, C2 E,G, C2|G,B, D2 A,C E2|"^rit."F,A, C2 [G,D]4|!fermata![C,G,]8',
    undefined,undefined,[(
      '* * *|* * * * *|* * * * *|* * How great the|chasm * * that lay be-|tween us, * how high the|moun-tain * I could not|climb. In des-per-|'+
      'a-tion * I turned to|heav-en, * and spoke Your|name in-to the|night. Then, through the|dark-ness, * Your lov-ing|'+
      'kind-ness * tore through the|shad-ows of my|soul. The work is|fin-ished, * the end is|writ-ten. Je-sus|Christ, my liv-ing|hope. Hal-le-|'+
      'lu-jah! Praise the|One who set me free. Hal-le-|lu-jah! Death has|lost its grip on me. You have|'+
      'bro-ken ev-’ry chain, there’s sal-|va-tion in Your name. Je-sus|Christ, my liv-ing|'+
      'hope.~Hal~le-|lu- * * jah! * Praise~the|One~who~set~me free.~Hal~le-|lu- * * jah! * Death~has|lost~its~grip~on me. You have|'+
      'bro-ken ev-’ry chain, there’s sal-|va-tion in Your name. Je-sus|Christ, my liv-ing|hope.'
    ).split('|')]);
})();

// Eyes On Me. Each setting has its own metre, form and practice levels.
(()=>{
  const bars=s=>s.trim().split(/\s*\|\s*|\n\s*/);
  const easy={
    fullLastBar:true,value:7,original:true,label:'Beginner',scope:'Solo piano · Freely · 78 bpm',
    metre:'4/4',unit:8,key:'D',tempo:78,pulse:'1/4',amenBars:0,
    right:bars(`
      !mp!Ac|[Fd]2 B2 F2 A2|E6 z C|D2 E2 F2 AF
      F8|EF D4 B,D|[DE]4-[DE]3 A,|D2 E2 F2 Ac
      c6 A2|cd B2-BAB2|A6 A2|d3 dc2 B2
      B A3-A2 GA|[GA]3 [GA][FA]2 [EG]2|GE F2-F2 DE|F2 EF G2 FE
      ED3-D2 B,D|[B,F]4-[B,F]EFA|[_B,E]6 z A,|D2 E2 F2 A2
      F4-[DF]2 CD|EF D4 B,D|E3 DC2 A2|D2 E2 F2 A2
      [EB]6 A2|[Ac]d[GB]2-[GB]A B2|A2 D2 C2 A2|d3 d c2 B2
      B A3-A2 FA|[DB]3 B AG D2|[CF]2 E4 Ac|d2 e2 f2 ga-
      a4-aag d|f6 ed|d8-|[Fd]4 (3D2 F2 A2
      !mf![Ec]3 [Ec][Ec]4-|[Dc]4 (3[GB]2 [Ac]2 [Gd]2|[FA]3 [EG][EG]4-|[EG]4 (3F2 F2 G2
      A3 G/F/ G4-|G4 (3G2 A2 B2|[Dc]3 A[EG]4-|[DG]4 (3D2 F2 A2
      [Ec]3 [DB][DB]4-|[DB]4 (3B2 c2 d2|[Ec]3 A-A2 [Ec]2|[^DB]3 =c BFG A
      AG =d2 A3 E/F/|F4 FEDC|E4-E3 D|D8-
      D4 z !p!DFA|c3 B B4-|B4 (3B2 c2 d2|c3 A-A2 c2
      B6 A2|AG =d2 G3 D/E/|F4 FEDC|E4-E3 D
      D4 DE=FG|^F8|!pp!!fermata![efa]8
    `),
    left:bars(`
      z2|B,8|z2 D2 C2 z2|D,8
      B,,8|E,8|A,,2 E,2 G,4|D,8
      E,8|G,8|A,8|[B,D]8
      [F,E]3 [F,E]-[F,E]4|G,8|D,8|C,8
      [E,G,]3 [E,G,]-[E,G,]4|^G,,2 D,2 F,4|=G,,2 D,2 E,4|[D,F,]6 C,2
      [B,,F,]8|[E,G,]4 E,4|A,,2 E,2 G,4|[D,F,]4 [D,A,]4
      F,,2 C,2 F,4|G,,4 D,4|A,,8|B,,2 F,2 A,4
      F,,2 C,2 E,4|G,,6 ^G,,2|A,,4 A,,4|[F,,D,]4 [F,,D,]4
      [E,G,]3 [E,G,]-[E,G,]4|z2 B,A,G,4|z2 A,2 G,F,E,2|D,4 z4
      G,,2 D,4 F,2|[E,G,]4 [E,G,]4|[D,A,]4 D,2 C,2|B,,8
      =C,2 G,4 B,,2|A,,8|[D,F,]2 [D,F,]2 [C,E,]2 [C,E,]2|[B,,F,]2 [B,,F,]2 [A,,F,]2 [A,,F,]2
      G,,6 G,,2|^G,,8|[F,A,]3 [F,A,]-[F,A,]4|[C,A,]8
      E,8|z2 [A,,F,]2 [A,,G,]4|z2 [G,B,]2 [G,_B,]4|z4 [F,A,]2 [E,G,]2
      [D,F,]4 z4|[G,D]8|[^G,D]8|[A,D]8
      B,8|G,8|z2 [G,_B,]2 [G,A,]4|z2 _B,2 A,2 G,2
      F,4 [=C,_B,]2 [_B,,_A,]2|[D,=A,]8|!fermata!D,,8
    `),
    alto:[],tenor:[]
  };
  function inner(part,name,notes){
    part[name]=part.right.map((_,i)=>notes[i] || (i?'x8':'x2'));
  }
  inner(easy,'alto',{4:'x4 C2 D2',14:'x4 C2 D2',20:'C2 E2 x4',33:'x2 dc B4',34:'x2 c2 BA G2',
    40:'E8',41:'D4 C4',53:'F8',54:'=F8',55:'^F8',56:'F6 x2'});
  inner(easy,'tenor',{3:'x4 A,4',4:'x2 F,2 A,4',5:'x4 G,4',7:'x4 A,4',8:'x2 B,2 G,4',
    9:'x4 D4',10:'x2 D2 C4',14:'x4 A,4',15:'x2 G,2 _B,4',26:'x2 E,2 G,4',39:'x2 F,2 A,4',
    41:'x2 E,2 G,4',44:'x2 D,6',45:'x2 E,4 E,2',48:'F,4 _B,4',56:'E4 ^D4',57:'B,4 _B,4'});

  // Mandy Li, two pianos. Repeat from bar 5, substituting 42–43 for 40–41.
  const unfold=line=>[...line.slice(0,41),...line.slice(4,39),...line.slice(41)];
  const band={
    value:15,label:'Higher intermediate',scope:'Band version · Two pianos · Mandy Li',
    metre:'6/8',unit:8,key:'D',tempo:60,beat:'3/8',
    right:unfold(bars(`
      z6|z6|z6|z6|D2 E2 FA
      !arpeggio![B,DF]6|EF D2 B,D|E4-EA,|D2 E2 FA|[EGB]6
      cd B2 AB|[DF]4-FF|!arpeggio![FAd]2 d2 cB|!arpeggio![CEB]2 B2 FA|[EGB]2 B2 AF
      [CE]4-EA,|D2 E2 FA|B4 AF|[CF]4 ED|D6-
      D3 DFA|[GB]2 B4|z3 Bcd|[DFB]2 A4|z3 FFG|[=CG]2 G4
      z3 [^CA]Bc|!arpeggio![DFB]2 A4|z3 DFA|[GB]2 B4|z3 [GB]cd|[FA]4 Ac
      [_EFB]6|BAd G3-|G4 DE|F6|[CF]3 EDC|E6-
      E6|[A,D]6-|[A,D]6|a6-|a6
    `)),
    left:unfold(bars(`
      [D,F,A,]|[D,F,B,]|[E,G,B,] [E,G,B,] [E,G,B,] [E,G,B,] [E,G,B,] [E,^G,=C]|[E,A,C] z z4|[D,F,A,]
      [D,F,B,]|[E,G,B,]|[A,B,] [E,B,] [A,B,] [E,B,] [A,B,] [E,B,]|[D,F,A,]|[E,A,C]
      [D,G,B,]|[D,E,B,] [D,E,B,] [D,E,B,] [D,F,B,] [D,F,B,] [D,F,B,]|[E,G,B,]|[E,A,C]|[E,A,C]
      [C,E,A,]|[D,F,A,]|[D,G,B,]|[C,E,A,]|[D,F,A,]
      [D,F,A,]|[D,G,B,]|[D,G,B,]|[D,F,A,]|[D,F,A,]|[=C,E,G,]
      [^C,E,G,]|[D,F,A,]|[D,F,A,]|[D,G,B,]|[D,G,B,]|[C,G,B,]
      [_E,F,B,]|[D,G,B,]|[D,G,B,]|[D,^G,]6|[E,A,]6|[D,G,B,]
      [D,G,B,]|[D,F,A,]|[D,F,A,] [D,F,A,] [D,F,A,] [C,E,G,] [C,E,G,] [C,E,G,]|[D,F,A,]6-|[D,F,A,]6
    `).map(c=>c.endsWith(']') && !c.includes(' ')?Array(6).fill(c).join(' '):c)),
    secondRight:unfold(bars(`
      z3 [DFA] [DFA] [DFA]|z3 [DFB] [DFB] [DFB]|[EGB] [EGB] [EGB] [EGB] [EGB] [E^G=c]|[EAc] z z4|z DFA z2
      z DF B2 z|z DG B2 z|z CEG z2|z DFA z2|z CE G z2
      z DG B2 z|z CEG z2|z DF A2 z|z CEG z2|z DG B2 z
      z CEG z2|z DFA z2|z DG B2 z|z CEG z2|z DFA z2
      z [DFA] [DFA] [DFA] [DFA] [DFA]|EGBdBG|EGBdBG|D F A d A F|D F A d A F|=C E G =c G E
      ^C E G c G E|D F A d A F|D F A d A F|EGBdBG|EGBdBG|C F A d A F
      _E F B _e B F|DGBdBG|DGBdBG|[D^G]6|[EA]6|DGBdBG
      DGBdBG|DFAdAF|z3 A,DF|[DFA]6-|[DFA]6
    `)),
    secondLeft:unfold(bars(`
      D,,4 A,,,^A,,,|C,,6|E,,3 E,,E,,D,,|C,, z2 A,,,B,,,C,,|D,,4 A,,,^A,,,
      C,,4 E,,_E,,|E,,4 A,,,^A,,,|=A,,,4 C,,D,,|D,,4 E,,=F,,|F,,4 C,A,,
      G,,4 B,,^A,,|=A,,4 B,,C,|A,,4-A,,D,|F,3 C,2 A,,|A,,4-A,,D,
      A,,3 A,,B,,C,|D,4-D,D,|G,,4-G,,G,,|A,,3 A,,B,,C,|D,4 D,C,
      =C,C,C,C,C,C,|G,,4-G,,B,,|D,3 B,,2 G,,|D,4-D,D,|A,,4 D,C,|=C,4-C,C,
      A,,4 B,,C,|D,3 A,,C,B,,|=C,4 C,G,,|G,,4-G,,B,,|D,3 B,,2 G,,|A,,4-A,,E,
      B,,3 B,,^A,,=A,,|G,,4-G,,B,,|D,3 B,,2 G,,|^G,,6|A,,6|G,,4-G,,B,,
      D,3 E,2 A,,|D,4-D,D,|D,3 A,,B,,C,|D,6-|D,6
    `))
  };

  const solo={
    value:13,label:'Intermediate',scope:'Solo piano · frankygman · 80 bpm',
    metre:'4/4',key:'C',unit:8,tempo:80,pulse:'1/4',amenBars:0,
    right:bars(`
      !mp!eB/c/ A2 z2 !arpeggio![deb]2-|[deb]4 z4|eB/c/ A2 ^f2 !arpeggio![dea]2-|[dea]4 z4|[cdb]4 z [Aa][dc'][Gg]
      [^Fdf]2 [Gdg]2-[Gdg]2 [GB]d|[Fc]B[Ac]2-[Ac]2 [Af]2|[FA]4 [DEF]4-|[DEF]4 z2 z G|[CEc]2 [Dd]2 [EGe]2 [Gg][ce]-
      [ce]4 z4|[Dd][Ee]c2-c2 [FA][Ec]|[DAd]4 z2 z G|[CEc]2 [Dd]2 [EGe]2 [Gg][ceb]-|[ceb]4 z4
      [Bga][cgb][Afg]3 [Be][cf][Be]-|[Be]4 z2 z [Geg]|[cec']3 [cec'][Acg]2 [GBe][GBe]-|[GBe][FAd]-[FAd]4 [Bdf][ceg]|[Bga]3 [Bga][Gdf]2 [Acd]2
      [Fcdg][De][Ef]4 z [Fe]|[Geg]2 [_Bd][ce][Adf]2 [Ge][Fd]|[Ac][Bd]-[Bd]4 [FA][GB]|[B,GAc]3 !arpeggio![Befb]-[Befb]Bce|[DGAd]4 [CE]2 z G
      [CEc]2 [Dd]2 [EGe]2 [Gg][ce]-|[ce]4 z4|[Dd][Ee]c2-c2 [FA][Ec]|[DAd]4 z2 z G|[CEc]2 [Dd]2 [EGe]2 [Gg][ceb]-
      [ceb]4 z4|[Bga][cgb][Afg]3 [Be][cf][Be]-|[Be]4 z2 z [Geg]|[cec']3 [cec'][Acg]2 [GBe][GBe]-|[GBe][FAd]-[FAd]4 [Bdf][ceg]
      [Bga]3 [Bga][Gg][Ee][B,Ac][Ee]|[DAd]4 z4|[CEc]2 [Dd]3 [Ge][Af][Bg]-|[Bg]4 z [cdg][Af]c|[GBd]6 [FGd]2
      [Ec]4 z4|[_B,CG]4 (3[EGc]2 [Ece]2 [Geg]2|[Bga]3 [Afg][Afg]4-|[Afg]4 (3[Afg]2 [Bga]2 [ceb]2
      [Afg]3 [Geg][Geg]4-|[Geg]4 z [EGe][Ff][GBg]|[Gcdg]3 !arpeggio![FAdf][FAdf]4-
      [FAdf]4 (3[Gdf]2 [G=Bg]2 [Aea]2|[Aea]3 [Gdf][Gdf]4-|[Gdf]3 c(3[CEc]2 [Ece]2 [Geg]2
      [Bga]3 [Afg][Afg]4-|[Afg]4 (3[Afg]2 [Bga]2 [ceb]2|[Aceg]2 [Aceg]2-[Aceg]2 [Aceg]2
      [Aceg]4 z4|[Gcdg][Fde][cgb][Fe][GBe]3 [Cc]/[Dd]/|[EGce]3 e-e[DGB][CGA][B,GB]
      [DFBd]8|[Gc]8|z4 e2 g2
      a4 abag-|g f-f2 !trill!e2 d2-|dcBe[Ac]2 dc|A2 e2-e2 eg|[eg]4-[eg][ec'][db][ca]|[da]2 [dg]2-[dg]2 fe
      g4 z gfe-|ef-f2 e2 dc|d4 z edB|[Gd]4 z edB|[GB]3 A-A2 z2
      [EG]4 F4|[CE]4 [FGc]4|[Fe]8|[Ee]8|[A,CE]8|[CE]8
    `),
    left:bars(`
      [K:C clef=treble]z6 !arpeggio![B,GB]2-|[B,GB]4 z4|z6 !arpeggio![A,CEG]2-|[A,CEG]4 z4|[K:C clef=bass]F,,C,G,A,-A,2 F,2
      E,,B,,^F,G,-G,F,G,D,|D,F,A,C-CCEG,|F,,D,F,A,G,,D,F,G,|B,F,D,B,,G,, z3|C,,G,,E,G,,-G,,G,,E,G,,
      A,,E,B,C-CB,-B,E,|F,,C,G,A,-A,G,F,C,|G,,D,G,A,B,2 G,F,|C,,G,,E,G,,-G,,G,,E,G,,|F,,C,E,G,-G,E,-E,C,
      F,,C,G,A,-A,G,F,2|G,,D,G,D C2 z2|C,G,D E-E2 C2|C,,G,,E,C,-C,E,C,G,,|F,,C,G,A,-A,G,F,D,
      C,G,CE F2 D2|_B,,F,_B,C-CB,F,2|A,,C,A,B,C2 G,F,|G,,D,G,F,-F,A,-A,F,|G,,D,A,C B,2 G,2
      C,,G,,E,G,,-G,,G,,E,G,,|A,,E,B,C-CB,-B,E,|F,,C,G,A,-A,G,F,C,|G,,D,G,A,B,2 G,F,|C,,G,,E,G,,-G,,G,,E,G,,
      F,,C,E,G,-G,E,-E,C,|F,,C,G,A,-A,G,F,2|G,,D,G,D C2 z2|C,G,D E-E2 C2|C,,G,,E,C,-C,E,C,G,,
      F,,C,G,A,-A,G,F,C,|G,,D,G,C B,2 G,2|C,,G,,E,G,,-G,,G,,E,E,,|A,,E,C B,G,2 F,2|G,,D,F,D,B,F,D,G,,
      C,,G,,C,D,C,G,CE|FG,E,C,_B,G,E,C,|(3F,,A,,C, (3F,A,C, (3F,A,F, (3C,F,A,,|(3F,,A,,C, (3F,A,C, (3F,A,F, (3CA,F,
      (3C,,G,,C, (3D,E,G, (3CG,E, (3G,E,C,|(3C,,G,,C, (3D,E,G, (3CG,E, (3G,E,C,|(3_B,,F,_B, (3CB,F, (3B,F,D, (3F,D,B,,
      (3G,,D,F, (3G,B,D (3B,G,F, (3D,B,,D,|(3C,E,G, (3B,G,E, (3C,E,G, (3B,G,E,|(3_B,,E,G, (3CG,E, (3B,,E,G, (3CG,E,
      (3F,,A,,C, (3F,C,F, (3A,F,C, (3F,C,A,,|(3F,,A,,C, (3F,C,F, (3A,F,A, (3CA,F,|(3E,,B,,E, (3G,E,B,, (3E,B,,G,, (3E,,G,,B,,
      (3A,,E,A, (3B,A,E, (3A,E,C, (3E,C,A,,|(3F,,C,G, (3A,G,C, (3G,C,A,, (3C,A,,F,,|F,,C,E,C,G,2 G,,2
      C,,/G,,/C,/D,/E,/C,/E,/G,/C/G,/C/D/E/C/E/G/|G/E/C/G,/C/G,/E,/C,/G,/E,/C,/G,,/E,/C,/G,,/E,,/|C,,8
      [K:C clef=treble]!arpeggio![FAc]4 [CFG]4|!arpeggio![CEGB]4 z4|!arpeggio![G,CE]4 [G,FG]4|!arpeggio![A,CEG]4 [CEG]4|!arpeggio![A,CEG]4 [CFG]4|!arpeggio![E,B,DG]4 [B,D]4
      !arpeggio![E,B,DG]4 [B,D]4|!arpeggio![G,CEG]4 [DFG]4|_A,C_EG-G2 z2|[K:C clef=bass]_B,,D,F,C-C2 z2|A,,E,A,B,-B,2 z2
      F,,C,G,A,-A,2 z2|G,,D,G,A,-A,2 z2|[B,,G,A,B,]4 D,4|!arpeggio![C,E,G,C]8|[G,,C,]8|!arpeggio![C,,G,,D,]8
    `)
  };
  solo.alto=solo.right.map((_,i)=>({
    13:'G4 F4',29:'G4 F4',37:'G4 F4',41:'F4 E4',54:'x4 [ce]4',60:'e2 e6'
  })[i+1] || 'x8');

  // Printed bars 35–58 repeat with a second ending, then D.S. al Coda.
  const perform=score=>{
    const b=bars(score);
    return [...b.slice(0,77),...b.slice(34,58),b[77],...b.slice(43,58),...b.slice(78)];
  };
  const kanemasu={
    value:10,label:'Late beginner',scope:'Solo piano · Kenji Kanemasu · Andante · 88 bpm',
    metre:'4/4',unit:8,key:'C',tempo:88,beat:'1/4',amenBars:0,
    right:perform(`
      !p!z8|z e B/c/ A A4|[c^fb]8|z e B/c/ A A ^f3
      [c^fb]8|!mf!b4-b a d' g|[A^f]2 [Bg]4 Bd|[Fc]B c4 =f2
      [FA]2 G6|[B,DG]6 z !mp!G|c2 d2 e2 ge-|e6 z2
      cd c4 Bd-|de-e4 z G|c2 d2 e2 ga|a6 z2
      ab g2 z fgf-|f6 z f|c'3 c' b2 aa-|ag g4 de
      f3 f e2 d2|fd e4 z e|e2 de f2 ed|dc c4 Ac-
      c4 z deg|d6 z !mf!G|c2 d2 e2 ge-|e6 z2
      de c4 Ac-|cd d4 z G|c2 d2 e2 ga-|a6 z2
      ab g2 z fgf|f6 z g|[ec']3 [ec'][db]2[ca][ca]-|[ca][Bg]-[Bg]4 ea
      [ca]3 [ca][Bg][Af]c[Ge]-|[Ge][Fd][Fd]4 z G|c2 d2 z efg|g4 z gec
      e6 d2|c6 z2|!arpeggio![DF_B]4 c3/2e/-eg|[db]3 [ca][ca]4
      z4 [ca]3/2[db]/[db][ec']|[ea]3 [eg][eg]4|z4 z [ce][ce][df]|[dg]3 [df][df]4
      z4 [Af]3/2[Bg]/[Bg][ca]|[fa]2 [eg][eg]-[eg]4|z2 z c c3/2e/eg|[db]3 [ca][ca]4
      z2 z f [ca]3/2[db]/[db][ec']|[db]2 [ca]2 z2 [db]2-|[^cb]6 z g
      gf c'2 f2 z c/d/|e3 c z cBA|!arpeggio![FAc]8
      [Ec]8|z4 !mp!e2 g2|a4-abag|ge-e d/e/d c3
      z Ace d2 cA|A e-e6|eg a4-a/ e'/d'/c'/|d'2 [eg]4 fe
      f4 fedB|c2 d6-|d6 z =G|c2 d2 e2 ge-
      e6 z2|de c4 Ac-|c6 z2|c2 d2 e2 ga
      a6 z a|bc' a2 z gag-|g6 z !mf!g|[Ec]4 c3/2e/-eg
      [Ec]4 z g a/g/^f/g/|b4 z ^fga|e4 z2 ^f/g/a/b/|e2 d/e/^f/g/ f/g/ d'-d' f/g/
      e'2 d'/b/a/b/ ^f/g/f-f g/a/|^f3 e d/g/a/b/ g/d/ A|!p!!fermata![DEB]8
    `),
    left:perform(`
      [G,CD]8-|[G,CD]8|[G,CD]8-|[G,CD]8
      [A,E]8|F,CE C E C E C|E,B,D B, D B,D B,|D,A,C A, C A,C A,
      [G,C]8|G,,D, G,6|C,E,G,C-C4|A,,E,A,C-C2 A,2
      F,A,C F-F4|G,CD C [G,B,]4|C,E,G,C-C4|E,G,B,E-EC G,2
      F,A,C F-F4|G,A,C F G,A,C2|A,,E,A,C-C4|E,G,B,E-E2 B,2
      F,A,C F-F C A,2|!arpeggio![CFG]2 !arpeggio![CG]2-[CG]E C2|_B,D F2 FD B,2|A,CE C A,4
      ^F,A,CE-E4|!arpeggio![_A,CF]2 F2 C2 _A,2|C,E,G,C-C4|A,,E,A,C-C2 A,2
      F,A,C F-F4|G,B,D B,G,B,D2|C,E,G,C-C4|E,G,B,E-EC G,2
      F,A,C F-F4|G,CE A,A,CE2|A,,E,A,C-C4|E,G,B,E-E4
      F,A,C F-F4|F,A,C A, F,A,C A,|E,G,C E, E,4|D,F,A,C-C4
      G,CE G-G4|C,G,C E-EC G,2|G,,F,_B,F, C,G,B,2|F,A,C A, F A,C A,
      E,G,B,G, E G,CG,|C,E,G,E, C E,G,E,|C,E,G,E, C E,G,E,|_B,,D,F,D, _B,D,F,D,
      G,,D,F,D, G,D,F,D,|C,E,G,E, C E,G,E,|G,,F,_B,F, C,G,C G,|F,A,C A, F A,C A,
      F,A,C A, F A,C A,|C,E,G,E, C E,G,E,|A,,E,A,E, A,E,A,E,
      D,F,A,F, C F,A,F,|G,CE A, [G,B,]4|F,A,C A, C A,C A,
      C,G,C G, D G,C G,|C,E,G,C-C4|F2 !arpeggio![FAc]2-[FAc]4|!arpeggio![EGB]3 [EG]-[EG]4
      [DF]4 [EG]4|!arpeggio![A,C]3 !arpeggio![A,CE]-[A,CE]4|F,A,C F-F4|E,G,C D-D G,C2
      D,A,C F-F4|G,A,C F F E C D|G,B,D ^G,D2 F2|!arpeggio![ACE]8
      !arpeggio![G,CE]8|F,A,C F-F4|G,CD C G,B,D2|C,E,G,C-C4
      E,G,B,E-EC G,2|F,A,C F-F4|G,CD C G,B,D2|C,G,C2 !arpeggio![G,_BF]2 !arpeggio![_B,DF]2
      !arpeggio![C,G,C]8|!arpeggio![C,G,]8-|[C,G,]8|[C,G,]8-
      [C,G,]8|[C,G,]8|!fermata!!arpeggio![C,G,]8
    `)
  };
  // The wind practice line follows the upper part of each supplied setting.
  const piano=[easy,kanemasu,solo,band];
  const clarinet=piano.map(({right,key,metre,unit,tempo,beat,label,original},i)=>({
    fullLastBar:i===0,value:[6,9,11,14][i],label,original,key,metre,unit,tempo,beat,
    scope:['Solo melody','Solo melody · Kenji Kanemasu','Solo melody · frankygman','Band melody · Mandy Li'][i],
    right:right.map(bar=>bar.replaceAll('!arpeggio!','').replace(/\[([^\]]+)\]/g,
      (_,chord)=>chord.match(/[_=^]?[a-gA-G][,']*/g).at(-1)))
  }));
  window.baselineHymns.push({
    title:'Eyes On Me',credit:'Final Fantasy VIII · Nobuo Uematsu',category:'Video Game Music',group:'Final Fantasy',
    edition:easy,tempo:easy.tempo,parts:{piano,clarinet},multipleEditions:true
  });
})();

// Spinach Rag, supplied three-page piano score. Keep the shared treble
// passages playable by hand. Each sextuplet spans two sixteenth triplets.
(()=>{
  const common={key:'D',metre:'4/4',unit:16,tempo:84,original:true};
  const piano={
    ...common,value:25,label:'Piano',scope:'Piano · Both hands · 50 bars',
    right:[
      "!f!AB=c^c c=c^cd e^def- fefg", // 1
      "agfg- gfed c2a2 A4", // 2
      "[Bb][Aa]2[=F=f] \"^accel.\"[^F^f]3[Bb]- [Bb][Aa]2[=F=f] [^F^f]4", // 3
      "[Bb][Aa]2[=F=f] [^F^f][Aa][Bb][dd'] [cc']2\"^a tempo\"[ee']2 [Aa]4", // 4
      "[Aa][Gg]2[^D^d] [Ee]3[Aa]- [Aa][Gg]2[Dd] [Ee]4", // 5
      "[Aa][Gg]2[=C=c] [^C^c][Ee][Ff][Gg] [Ff][Bb]2[Aa] [Ee]2[Ff][Gg]", // 6
      "[Bb][Aa]2[=F=f] [^F^f]3[Bb]- [Bb][Aa]2[=F=f] [^F^f]4", // 7
      "[Bb][Aa]2[=F=f] [^F^f][Aa][Bb][dd'] [cc']2[ee']2 [Aa]4", // 8
      "{ab}c'bac' b2ga- agfa g2e=f", // 9
      "[^F^f][Dd]2[Ff] [Ee][=C=c][^C^c][Ee] .[Dd]4 !accent![Acea]4", // 10
      "[Bb][Aa]2[=F=f] [^F^f]3[Bb]- [Bb][Aa]2[=F=f] [^F^f]4", // 11
      "[Bb][Aa]2[=F=f] [^F^f][Aa][Bb][dd'] [cc']2[ee']2 [Aa]4", // 12
      "[Aa][Gg]2[^D^d] [Ee]3[Aa]- [Aa][Gg]2[Dd] [Ee]4", // 13
      "[Aa][Gg]2[=C=c] [^C^c][Ee][Ff][Gg] [Ff][Bb]2[Aa] [Ee]2[Ff][Gg]", // 14
      "[Bb][Aa]2[=F=f] [^F^f]3[Bb]- [Bb][Aa]2[=F=f] [^F^f]4", // 15
      "[Bb][Aa]2[=F=f] [^F^f][Aa][Bb][dd'] [cc']2[ee']2 [Aa]4", // 16
      "{ab}c'bac' b2ga- agfa g2e=f", // 17
      "[^F^f][Dd]2[Ff] [Ee][=C=c][^C^c][Ee] .[Dd]4 !accent![dfad']2AB", // 18
      "[K:A] c2c2 cBAB cE2=F ^F2E2", // 19
      "c2c2 cBAB cefa g2e2", // 20
      "d2d2 dcBc dF2=G ^G2F2", // 21
      "dcBd- dcBd c2D2^D2E2", // 22
      "c2c2 cBAB cE2=F ^F2E2", // 23
      "c2c2 cBAB cefa g4", // 24
      "{ef}gfeg f2de- edce d2B=c", // 25
      "^cA2c B=G^GB .A4 !accent![Acea]4", // 26
      "z fga bagf ^efge c2^de", // 27
      "f^efa gfe^d c2c'2 c4", // 28
      "z fga bagf ^efge c2^de", // 29
      "f^efg agab c'8", // 30
      "z Bcd edef [ca][Bg]2[Af] [Fe]2[CA]2", // 31
      "[DB][Ec][Fd]2 [^EG]3[GB] [FA][GB][Ac]2 [DF]4", // 32
      "z Bcd edef z ABc f^efa", // 33
      "gc^eg c'bag f4 !fermata![=GAca]4", // 34
      "(3a'b'a' (3f'd'b (3abd' (3f'a'b' (3a'b'a' (3f'd'b a4", // 35
      "(3a'b'a' (3f'd'b (3abd' (3f'a'b' (3=g'a'g' (3e'c'a =g4", // 36
      "(3=g'a'g' (3e'c'a (3=gac' (3e'g'a' (3g'a'g' (3e'c'a g4", // 37
      "[ec'][_e=c'][=e^c'][db] [ca][=Ge]2[G=f] A/^f/A/f/A/f/A/f/ A/f/A/f/A/f/A/f/", // 38
      "(3a'b'a' (3f'd'b (3abd' (3f'a'b' (3a'b'a' (3f'd'b a4", // 39
      "(3a'b'a' (3f'd'b (3abd' (3f'a'b' (3=g'a'g' (3e'c'a =g4", // 40
      "(3=g'a'g' (3e'c'a (3=gac' (3e'g'a' (3g'a'g' (3e'c'a g2 [Ee][=F=f]", // 41
      "[Ff][Dd]2[Ff] [Ee][=C=c][^C^c][Ee] .[Dd]4 !fermata![Acea]4", // 42
      "[K:D] \"^rubato\"[Bb][Aa]2[=F=f] [^F^f]3[Bb]- [Bb][Aa]2[=F=f] [^F^f]4", // 43
      "[Bb][Aa]2[=F=f] [^F^f][Aa][Bb][dd'] [cc']2\"^a tempo\"[ee']2 [Aa]4", // 44
      "[Aa][Gg]2[^D^d] [Ee]3[Aa]- [Aa][Gg]2[Dd] [Ee]4", // 45
      "[Aa][Gg]2[=C=c] [^C^c][Ee][Ff][Gg] [Ff][Bb]2[Aa] [Ee]2[Ff][Gg]", // 46
      "[Bb][Aa]2[=F=f] [^F^f]3[Bb]- [Bb][Aa]2[=F=f] [^F^f]4", // 47
      "[Bb][Aa]2[=F=f] [^F^f][Aa][Bb][dd'] [cc']2[ee']2 [Aa]4", // 48
      "{ab}c'bac' b2ga- agfa g2e=f", // 49
      "[^F^f][Dd]2[Ff] [Ee][=C=c][^C^c][Ee] .[Dd]4 !accent![Acea]4" // 50
    ],
    left:[
      "A,,B,,=C,^C, C,=C,^C,D, E,^D,E,F,- F,E,F,G,", // 1
      "A,G,F,G,- G,F,E,D, C,2A,2 A,,4", // 2
      "D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 3
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 4
      "E,2[G,A,]2 A,,2[G,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 5
      "E,2[G,A,]2 A,,2[G,A,]2 D,2[F,A,]2 A,,2B,,C,", // 6
      "D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 7
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 8
      "[K:D clef=treble] {cd}edce d2Bc- cBAc B2E=F", // 9
      "[K:D clef=bass] D,2[F,A,]2 A,,2!tenuto![C,G,]2 .[D,F,]4 !accent![A,,A,]4", // 10
      "D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 11
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 12
      "E,2[G,A,]2 A,,2[G,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 13
      "E,2[G,A,]2 A,,2[G,A,]2 D,2[F,A,]2 A,,2B,,C,", // 14
      "D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 15
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 16
      "[K:D clef=treble] {cd}edce d2Bc- cBAc B2E=F", // 17
      "[K:D clef=bass] D,2[F,A,]2 A,,2!tenuto![C,G,]2 .[D,F,]4 !accent![D,,D,]4", // 18
      "[K:A] A,2[CE]2 G,2[CE]2 F,2[A,C]2 E,2[A,C]2", // 19
      "A,2[CE]2 G,2[CE]2 F,2[A,C]2 E,2[G,D]2", // 20
      "B,2[DF]2 ^A,2[DF]2 =A,2[B,D]2 G,2[B,D]2", // 21
      "B,2[DF]2 E,2[G,D]2 [A,C]2B,,2=C,2^C,2", // 22
      "A,2[CE]2 G,2[CE]2 F,2[A,C]2 E,2[A,C]2", // 23
      "A,2[CE]2 G,2[CE]2 F,2[A,C]2 E,2[G,D]2", // 24
      "[K:A clef=treble] {GA}BAGB A2FG- GFEG F2z2", // 25
      "[K:A clef=bass] A,2[CE]2 E,2!tenuto![G,D]2 .[A,C]4 !accent![A,,A,]4", // 26
      "F,2[A,C]2 C,2[A,C]2 G,2[B,C]2 C,2[B,C]2", // 27
      "A,2[CF]2 F,2[CF]2 G,2[B,^E]2 C,2[B,E]2", // 28
      "F,2[A,C]2 C,2[A,C]2 G,2[B,C]2 C,2[B,C]2", // 29
      "A,2[CF]2 F,2[CF]2 G,2[B,=F]2 C,2[B,F]2", // 30
      "B,2[DF]2 ^A,2[DF]2 =A,2[CF]2 F,2E,2", // 31
      "D,2[F,B,]2 [C,,C,]2[=F,,=F,]2 [^F,,^F,]2[E,,E,]2 [D,,D,]2[C,,C,]2", // 32
      "[B,,,B,,]2[DF]2 G,2[DF]2 A,2[CF]2 F,2[CF]2", // 33
      "=F,2[B,C]2 [C,,C,][D,,D,][^D,,^D,][^E,,^E,] [^F,,^F,]4 !fermata![A,,,A,,]4", // 34
      "D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 35
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[=G,A,]2 A,,2[G,A,]2", // 36
      "E,2[=G,A,]2 A,,2[G,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 37
      "A,,2[=G,A,]2 A,,2[G,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 38
      "D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 39
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[=G,A,]2 A,,2[G,A,]2", // 40
      "A,,2[=G,A,]2 A,,2[G,A,]2 A,,2[G,A,]2 A,,2[G,A,]2", // 41
      "D,2[F,A,]2 A,,2!tenuto![C,=G,]2 .[D,F,]4 !fermata![A,,A,]4", // 42
      "[K:D] D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 43
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 44
      "E,2[G,A,]2 A,,2[G,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 45
      "E,2[G,A,]2 A,,2[G,A,]2 D,2[F,A,]2 A,,2B,,C,", // 46
      "D,2[F,A,]2 A,,2[F,A,]2 D,2[F,A,]2 A,,2[F,A,]2", // 47
      "D,2[F,A,]2 A,,2[F,A,]2 E,2[G,A,]2 A,,2[G,A,]2", // 48
      "[K:D clef=treble] {cd}edce d2Bc- cBAc B2E=F", // 49
      "[K:D clef=bass] D,2[F,A,]2 A,,2!tenuto![C,G,]2 .[D,F,]4 !accent![D,,D,]4" // 50
    ]
  };
  // Follow the upper voice. Omit the piano octave lift for the wind part.
  const clarinet={
    ...common,value:21,label:'Melody',scope:'B♭ clarinet · Upper voice · 50 bars',
    right:piano.right.map((bar,i)=>{
      const melody=bar.replace(/\[([_=^a-gA-G,']+)\]/g,
        (_,chord)=>chord.match(/[_=^]?[a-gA-G][,']*/g).at(-1));
      if(![35,36,37,39,40,41].includes(i+1)) return melody;
      return melody.replace(/^(.*?)(e=f)?$/,(_,run,lead)=>run.replace(/[a-g]'?/g,n=>
        n.length===2?n[0]:n.toUpperCase())+(lead || ''));
    })
  };
  window.baselineHymns.push({
    title:'Spinach Rag',credit:'Final Fantasy VI · Nobuo Uematsu',category:'Video Game Music',group:'Final Fantasy',
    edition:piano,tempo:piano.tempo,parts:{piano:[piano],clarinet:[clarinet]}
  });
})();

// Tifa’s Theme, supplied five-page piano score. Numbers follow the printed bars.
// Keep independent sustained notes out of the moving lines.
(()=>{
  const right=[], left=[], alto=[], tenor=[];
  function bar(r,l,a='x8',t='x8'){
    right.push(r); left.push(l); alto.push(a); tenor.push(t);
  }
  function reprise(from,to){
    for(let n=from-1;n<to;n++) bar(right[n],left[n],alto[n],tenor[n]);
  }
  const broken='F,,C,G,A,';
  const ascent='F,,C,F,G,';
  const answer='A C3 z C AG';
  const phrase='A _D3 z D _ED';
  const pickup='z4 z C AG';
  const high='[ca][Bg][A^f][Bg] [db]2 [ca][Bg]';
  const flowing='G,,D,G,A, B,A,G,D,';
  const climb='G,,D,G,A, B,D G2';
  const response='B,,_D,F,G, B,_D F2';
  bar('"^Gently, with expression"!mp!!arpeggio![cfc\']8','"_With pedal"!arpeggio![EFA]8');
  bar('!arpeggio!g6 b2','!arpeggio![FAc]8','[_de]8');
  bar('[fa]8-','[Fc]4 C3 C,');
  bar('[fa]8',ascent+' A,CG E-');
  bar('!arpeggio![cfc\']8','!arpeggio![EFA]4 F,CG A');
  bar('g6 b2','[_EF]4 B,3 _E,','_d8','B4 x4');
  bar('[_db][ca][Bg][ca]- [ca]4',ascent+' A,C F "^RH"c');
  bar('B2 A2 [EG]2 E2-','G,,D,F,A, [C,B,]4','[DF]4 x4');
  bar('E4 z C AG','C,,8');
  // 10–15
  bar(answer,broken+'- A,4');
  bar(phrase,'F,,_D,G,B,- B,4');
  bar('C8',broken+'- A,4');
  bar(pickup,broken+' [D,B,]2 [E,C]2');
  bar(answer,broken+'- A,2 C,2');
  bar('[CA] c3 z A [df][ce]','A,,E,A,C- C2 A,,2');
  // 16–23
  bar('[Bd]4 D2 C2','B,,F,B,D ^F,A,,2 D,');
  bar('B,4 z D BA',flowing);
  bar('B D3 z D BA','G,,D,A,B,- B,2 D,2');
  bar('B G3 z G FG','C,G,B, E [E,D]2 [D,C]2');
  bar('A8','F,,^C,G,A,- A,G,A,C,');
  bar('z4 FA [da]2','F,,D,A,D x4');
  bar('ag^fg b2 ag','[_E,B,D]4 A,4');
  bar('g2 =f4 [CD]F','[D,B,D]6 [_A,,F,]2');
  bar('G4- GG [=Bg]f','G,,D, A,2 G,D F2','C3 C =B, x3');
  bar('"^rit."[_Bdf]4 [GBe]!<(!c[ca][Bg]!<)!','C,G,_B,D C,2 C,,2');
  bar('!mf!"^a tempo"[ca] [Ac]3 z c [ca][Bg]',ascent+' A,C F2');
  bar('[ca] [B_d]3 z [Bd] [c_e][Bd]','F,,_D,F,G, B,_D G2');
  bar('[Ac]8',ascent+' A,C "^RH"Fc');
  bar('B2 A2 [CDF]c[cb][Bg]','G,,D,F,A, [C,B,]2 C,,2','[DF]4 x4');
  bar('[ca] [Ac]3 z c [ca][Bg]',ascent+' A,C F2');
  bar('[ca] [ec\']3 z a [af\'][ge\']','A,,E,A,=B, C E B2');
  bar('[fd\']4 [^Fd]D[Fc]D','B,,F,_B,D C2 A,2','x8','x4 D,4');
  // 33–43
  bar('[GB]4 z d ba',flowing);
  bar('[db] [Bd]3 z d ba',climb);
  bar('[_db] [Bg]3 z g fg',response);
  bar('[ca]4 [Ace]4','A,,E,A,C _E,A,C A');
  bar('[Ad^f]6 !mp![ca]2','D,A,D^F- F4');
  bar(high,'[_E,B,D]8');
  bar('[Bg]2 [A=f]4 [ca][db]','D,A,D E F A3');
  bar('[ca][Bg][A^f][Bg] !arpeggio![cc\']ag a','[_CE]8');
  bar('g3/2a/4g/4 =f4 df','[CE]6 [CF]2','c2 A4 A2');
  bar('g8','G,,D,F,C [G,=B,]D F "^RH"=B');
  bar('[_Bdf]4 [GBe]4','C,G,A,_B, C4');
  // 44–51
  bar('f4 F4-',broken+' C A, B,2','x8','x4 E,2 D,2');
  bar('[A,F]4 z c bg','[F,,C,]8');
  bar('a [Ad]3 z g AB','B,,F,A,D- D4');
  bar('[Gc]4 z f Ad','A,,E,G,C D,A, D2','x4 F4');
  bar('cBgc- cBAB','G,,F,B,D [C,G,]2 [^C,A,]2','x4 E2 E2');
  bar('[FA] [ce]3 z c bg','D,A,D F G2 [^C,A,]2');
  bar('a [Ad]3 z g AB','B,,F,A,D E A, F2');
  bar('[Gc]4 z A ce','A,,E,G,C D,A, C2','x4 ^F4');
  // 52–63
  bar('[Ad^f] [D^F=B]3 z2 [EB]2','G,,D,^F,=B, (3C,G,B, (3DB,G,');
  bar('[c_e]"^cresc."[_B_d][^Ac][Bd] =f2 e2','_B,,F, _B,2 (3_E,B,_D (3GDB,','=F4 [GB]4');
  bar('[^d^f][^ce][Bd][ce] [ce^g]2 [cf^a]2','^C,^G, =B,2 (3^F,,C,^F, (3^A,^C^F','!arpeggio![^G^B]4 x4');
  bar('!arpeggio!"^(cresc.)"[=Be^g=b][B^f=a][Beg][B=df] [=GBe][GBd][GA^c][GBd]',
    '(3E,,=B,,E, (3^F,=G,=B, E4');
  bar('"^dim."[Gdg]4- [Gdg][d_b][bg\'][ge\']','(3_B,,D,G, (3_B,DG- G4');
  bar('!mp!"^a tempo"[a^f\'] [^fg]3 z [eg] [ge\'][e^c\']','A,,^F,D=B, [E,^C]2 A,2');
  bar('[d^fd\']=b^ab f4','^G,,^F,=B,D ^CB, ^F2','x4 z [=Bd] [^A^c][Bd]');
  bar('[A_Be]6 [Bd]2','(3=G,,D,G, (3A,_B,D (3GDB, (3G,D,G,,');
  bar('[df][ce][Bd][ce] [Bd][Ac][G=B][Ac]','(3C,,G,B, F2 C,B, E2');
  bar('[G_B][FA][EG][FA] GFEF','(3C,,G,B, _D2 C,A, =B,2','x4 E =D3');
  bar('[_B,DF]4 [CE]4-','C,2 G,,2 C,,4-','G,8-');
  bar('[CE]4 z C AG','C,,8','G,4 x4');
  // 64–73
  reprise(10,11);
  bar('C8',broken+'- A,G,A,C,');
  reprise(13,13);
  bar(answer,'F,,C,A,G, A,2 C,2');
  bar('[CA] c3 z A [df][ce]','A,,E,C=B, [A,C]2 A,,2');
  bar('[Bd]4 D^FAc','B,,F,[_B,D]^C A,,D, =C2');
  bar('[c_e]2 [Bd]2 !<(!z d b!<)!a',flowing);
  bar('!mf!'+right[33],climb);
  reprise(35,35);
  // 74–85
  bar('[ca]4 [cg]4','A,,E,A,C _E,A, C2','x4 F3 F');
  bar('!>(![Ad^f]6 !>)!!mp![ca]2',left[36]);
  reprise(38,43);
  bar('[Af]4 [Ac]2 [GB]2',broken+' E C D2','x8','x4 F,4');
  bar('F4 A2 G2',broken+' z G, A,2','x4 [_DF]4','x4 B,,4');
  bar('[CA]4 F4-',broken+' C A, B,2','x8','x4 E,2 D,2');
  bar('[A,F]4 !fermata!!arpeggio![A,F]4','[F,,_D,]4 !fermata!!arpeggio![F,,C,]4');

  // ABCJS reads clefs from the upper voice on each staff.
  tenor[0]='[K:F clef=treble]x8';
  tenor[2]='x7 [K:F clef=bass]x';
  tenor[5]='[K:F clef=treble]B4 x3 [K:F clef=bass]x';
  const melody=right.map(line=>line.replace(/!arpeggio!/g,'').replace(/\[([^\]]+)\]/g,
    (_,notes)=>notes.match(/[_=^]?[A-Ga-g][,']*/g).at(-1)));
  const wind=melody.map(line=>line.replace(/([a-g])'/g,'$1'));
  const plain=wind.map(line=>line.replace(/"[^"]*"|![^!]+!/g,''));
  const sustained=lines=>lines.map(line=>line.replace(/\[K:[^\]]+\]|"[^"]*"|![^!]+!/g,'').match(/[_=^]?[A-Ga-g][,']*/)[0]+'8');
  const scope='2016 piano arrangement · 85 bars';
  const tempo=84;
  window.baselineHymns.push({
    title:'Tifa’s Theme',credit:'Final Fantasy VII · Nobuo Uematsu',category:'Video Game Music',group:'Final Fantasy',tempo,
    // The score specifies ritardando and fermata without exact durations.
    // Each entry stretches a beat range, then resumes the printed pulse.
    phrasing:[{beat:96,length:4,extra:.6},{beat:338,length:2,extra:1.5}],
    edition:{metre:'4/4',unit:8,key:'F',scope,right,left,alto,tenor},
    parts:{
      piano:[
        {value:11,label:'Melody and sustained bass',right:melody,left:sustained(left)},
        {value:17,label:'Melody and accompaniment',right:melody,left,tenor,tempo,pulse:'1/4',amenBars:0},
        {value:22,label:'Upper intermediate · Full piano score',original:true,right,left,alto,tenor,tempo,pulse:'1/4',amenBars:0}
      ],
      clarinet:[
        {value:7,label:'Sustained notes',right:sustained(plain)},
        {value:13,label:'Melody',right:plain},
        {value:15,label:'Melody with expression',original:true,right:wind}
      ]
    }
  });
})();
// Ahead On Our Way · Final Fantasy V: Dear Friends, supplied pages 1–4.
// Each row is one printed bar. Independent sustained notes share the upper staff.
(()=>{
  const bars=[];
  const add=(right,left,alto='x8')=>bars.push({right,left,alto});
  function opening(last='_e4 e2 f2'){
    add('!mp!g4 A2 B2','[CDG]8','[cd]8');
    add('d6 a2','[CD^FA]8');
    add('g8','[C_EG_B]8');
    add(last,'[C_EGA]8');
  }
  opening();
  add('[_eg]4 [cc\']4','[_EG_B]8');
  add('a6 f2','[_EFA]8','c6 x2');
  add("[_eg]4 [dd']4",'[_EFG_B]8');
  add("[fa]4 {c'f'a'}c''4",'[_EFG]8');
  opening('_e4 [_Fe]2 [Gf]2');
  add("!<(![_B_eg]4 [Be_b]4",'[K:C clef=bass][_E,_E]4 [G,,G,]4');
  add('[Ada]6 [Fcf]2!<)!','[F,,B,,F,]4 [D,,^A,,D,A,]4');
  add('!f![Gcdg]8-','[G,,G,]8-');
  add('!>(![Gcdg]6!>)! g2','[G,,G,]6 z2');

  const twice=pattern=>'('+pattern+') ('+pattern+')';
  const harp=twice('EGBd'), rise=twice('EFAc');
  const low=twice('DFAc'), high=twice('GABd');
  // 17–32
  add("d'4 a4",harp);
  add("f'4 f'2 e'2",harp);
  add("d'2 e'2 b4-",rise);
  add('b8',rise);
  add("c'2 d'2 a4-",low);
  add("a2 g2 a2 c'2",low);
  add('b2 g6-',high);
  add('g2 "^rit."g2 a2 b2',high);
  add("d'4 g4",harp);
  add("f'4 e'2 d'2",harp);
  add("c'2 d'2 a4-",rise);
  add('a8',rise);
  add("c'4 f4",low);
  add("g'2 f'2 e'2 f'2",low);
  add("d'8",'x8','A,DGA !<(!=Bdga!<)!');
  add("=Bdga !>(!=b4!>)!",'x8');
  // 33–42
  add("!arpeggio![egb]6 a2",'d6 d2');
  add('g4 f4','z8');
  add("!arpeggio![^FAce^f]2 [defad']2 [cefac']4-",'z8');
  add("[ce^fac']4 [Bb]2 [^F^f]2",'z8');
  const roll=note=>"z4 !arpeggio!["+note+note+"']4";
  add(roll('a'),'[B,F]8','[cda]8');
  add(roll('a'),'[_A,E]8','[Bda]8');
  add(roll('a'),'[_G,_D]8','[Bfa]8');
  add('"^rit."'+roll('a'),'[F,C]8','[_Aea]8');
  const wave=twice('B,CB,C'), upper=twice('CDCD');
  add('"^a tempo"'+roll('a'),'[K:Bb clef=bass]'+wave);
  add(roll('a'),wave);
  // 43–54
  add(roll('a'),wave,'[FBcf]6 GA');
  add(roll('a'),wave,'[E=Gc]6 [Ff]2');
  add(roll('a'),wave,'[FB_df]8');
  add(roll('a'),wave,'[FAc_d]6 de');
  add('[F_A_df]4 [Ad_a]4',wave);
  add(roll('a'),wave,'[GBeg]6 e2');
  add("[F_A_df]4 [Bb]4",wave);
  add("z2 z (3g/b/e'/ g'4",wave,'[GBeg]8');
  add(roll("c'"),upper,'[Gcdg]6 =Bc');
  add(roll("c'"),upper,'[^FAd]6 [Aa]2');
  add(roll("c'"),upper,'[GBeg]8');
  add('"^rit."z4 [c\'c\'\']2 z2',upper,'[GAce]6 "^a tempo"!f![Ee][Ff]');
  // 55–62
  const octaves='[E,E]2 [D,D]2 [C,C]2 [B,,B,]2';
  const answer='[A,,A,]2 [G,,G,]2 [F,,F,]2 z2';
  add('[GBeg]4 [Bb]4',octaves);
  add('[Aca]6 [Ff]2',answer);
  add("[GBeg]4 [ee']4",octaves);
  add('[Aca]6 [Ff]2',answer);
  add("!<(![GBeg]4 [fad']4",'[E,,E,]2 [D,,D,]2 [C,,C,]2 [B,,,B,,]2');
  add("[Aca]4 [ace']2 [fd']2!<)!",'[A,,,A,,]2 [G,,,G,,]2 [F,,,F,,]2 [A,,,A,,]2');
  add("!ff!!accent![gc'd'g']8",'G,,,G,,G,,,G,, G,,,G,,G,,,G,,',"z B/d/ e/g/c'/d'/ g'/d'/c'/g/ e/d/B");
  add("!accent![G=Bdg]4 !accent![gg'] z !accent![Gg]2",'G,,,G,,G,,,G,, !accent![G,,,G,,] z z2',"z G/=B/ d/g/=b/d'/ x4");
  // 63–78
  const first=twice('E,,B,,G,B,,'), second=twice('E,,C,F,C,'), third=twice('D,,A,,F,A,,');
  function refrain(){
    add("!ff![dfad']4 [Gg]4",first);
    add("[fac'f']4 [ee']2 [dd']2",first);
    add("[cfc']2 [dd']2 [Aca]4",second);
    add("[c'c'']2 [d'd'']2 [aa']4",second);
  }
  refrain();
  add("[cfc']2 [dd']2 [Aca]4-",third);
  add("[Aca]2 [Gg]2 [Aa]2 [cc']2",third);
  const fourth=twice('G,,D,B,D,');
  add('[Bdb]2 [Gg]6-',fourth);
  add('[Gg]2 [GBdg]2 [Aa]2 [Bb]2',fourth);
  refrain();
  add("[cfc']4 [Ff]4",third);
  add("[gd'g']2 [ff']2 [ee']2 [ff']2",third);
  add("[dg=bd']8",'(G,,D,G,A,) x4','x4 =B,DGA');
  add("!>(!=Bdga =bd'g'2!>)!",'x8');
  // 79–85
  add("!mp!!arpeggio![dgbd']6 c'2",'(C,,G,,C,D, E,G,CD)');
  add('b4 g4','[K:Bb clef=treble]EGcd edc z');
  add("^f2 d'2 c'4",'ABcd ef^fa');
  add('"^rit."z8',"bd'c'b a^f=fe");
  add(roll('b'),'[B,F]8','!>(![cdb]8');
  add(roll('b'),'[_A,E]8','[ceb]8!>)!');
  add('!p!!fermata![cdb]8','[K:Bb clef=bass]!fermata![B,,,F,,B,,]8');

  // Change key on each staff, including when practising just one hand.
  const line=(voice,notes)=>notes.map((bar,i)=>i===16
    ? '[K:Bb'+(voice==='left'?' clef=treble':'')+']'+(voice==='right'?'[Q:1/4=120]':'')+bar : bar);
  const part=name=>line(name,bars.map(row=>row[name]));
  const full={right:part('right'),alto:part('alto'),left:part('left'),tempo:106,pulse:'1/4',amenBars:0};

  // Choose the moving line under the sustained chords and bring high octaves
  // within the practice range. The two unaccompanied runs cross between voices.
  const pitch=/[_=^]?[A-Ga-g][,']*/g;
  const plain=s=>s.replace(/![^!]+!|"[^"]+"|\{[^}]+\}|\[K:[^\]]+\]/g,'');
  const melody=bars.map(({right,alto},i)=>{
    const n=i+1;
    if(n===31) return 'A,DGA =Bdga';
    if(n===62) return 'z G/=B/ d/g/=b/d\'/ g z g2';
    if(n===77) return 'd4 =B,DGA';
    if(n===82) return "bd'c'b a^f=fe";
    const body=([43,44,45,46,48,51,52,53,54,61,83,84].includes(n)?alto:right);
    return body.replace(/\[([^\]]+)\]/g,(_,chord)=>chord.match(pitch).at(-1))
      .replace(/([a-g])''/g,"$1'").replace(/([efgab])'/g,'$1');
  });
  const simple=melody.map(plain);
  const held=s=>((plain(s).match(pitch)||['z'])[0])+'8';
  const slow=line('right',simple.map(held));
  const foundation=line('left',bars.map(({left})=>(left.match(/\[K:[^\]]+\]/)?.[0]||'')+held(left)));
  const tune=line('right',simple);
  // ABCJS keeps the opening key during visual transposition. Spell the
  // two flats explicitly for clarinet so it sounds at concert pitch.
  const wind=notes=>notes.map((bar,i)=>i<16?bar:
    (i===16?'[Q:1/4=120]':'')+bar.replace(/![^!]+!|"[^"]+"|[_=^]?[BEbe]/g,
      token=>token.length===1?'_'+token:token));
  window.baselineHymns.push({
    title:'Ahead On Our Way',credit:'Nobuo Uematsu · Final Fantasy V: Dear Friends',
    category:'Video Game Music',group:'Final Fantasy',tempo:106,key:'C',
    edition:{metre:'4/4',unit:8,key:'C',leftClef:'treble',...full,
      scope:'Final Fantasy V: Dear Friends · Solo piano · 85 bars'},
    parts:{
      piano:[
        {value:5,label:'One note per hand per bar',right:slow,left:foundation},
        {value:13,label:'Melody and sustained bass',right:tune,left:foundation},
        {value:24,label:'Printed piano parts',original:true,...full}
      ],
      clarinet:[
        {value:4,label:'One note per bar',right:wind(simple.map(held))},
        {value:12,label:'Melody',right:wind(simple)},
        {value:15,label:'Melody with dynamics',original:true,right:wind(melody)}
      ]
    }
  });
})();
