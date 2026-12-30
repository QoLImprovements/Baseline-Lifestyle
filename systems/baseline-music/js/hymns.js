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
    'A,2 E2 A2 E2|A,2 E2 A2 E2|D,2 A,2 D2 A,2|D,4 A,2 D2|E,2 B,2 E2 B,2|E,4 E4|A,3 E A4|A,4 A,4|F,2 C2 F2 C2|F,4 F4|B,3 F B2 F2|B,4 B,4',
    'D4 D,4|D4 D4|E,3 B, E2 B,2|E,3 B, E2 B,2',
    'E4 E,4|E4 E,4|A,4 A,4|A,4 A,4|A,8-|A,8'
  );
  const simple=right.map(bar=>bar.replace(/^z3 ([A-G]) /,(_,note)=>'z2 '+note+'2 ').replace('B2 B2 (c B2) A','B2 B2 B2 A2'));
  const bass=left.map(bar=>bar.match(/^[A-G],?/)[0]+'8'+(bar.endsWith('-')?'-':''));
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
    'G,2 G2 E2','B,2 E2 E,2','A,2 B,2 C2','D2 F2 D2',
    'G2 E2 C2','B,2 E2 D2','C2 ^C2 D2','(3G,B,D (3GDB, (3G,B,D',
    'G2 F2 E2','F2 E2 D2','E2 F2 G2','D2 D4','D,2 D2 D2',
    'G2 F2 E2','B,4 !mf!B2','(3ABc B2 A2','G4 !p!E2',
    'B,2 E2 E,2','A,2 B,2 C2','D2 F2 D2','G2 E2 C2',
    'B,2 E2 D2','C2 ^C2 D2','G4 z2','A4 B2',
    'c6','B2- (3Bcd B2','A2 A2 D2','C2 =F2 E2',
    'D2 ^D2 E2','[K:G clef=treble][A,C]4 [B,D]2','[CE]4 [CE]2','D2- (3DE=F D2',
    '[K:G clef=bass]c2 c2 C2','=F2 D2 G2','C2 z2 D2',
    'G2 F2 E2','B,2 E2 E,2','A,2 B,2 C2','D2 F2 D2',
    'G2 E2 C2','B,2 E2 D2','C2 ^C2 D2','!fermata!G,6'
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
    title:'Jesu, My Joy',credit:'J. S. Bach · Cantata 147 · Arr. Lynn Palmer',category:'Classical',tempo:84,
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
  const tenor=['B4 B2 F6','B4 B2 F6','A4 A2 c6','B4 B2 B6','B4 BB e3 e B2','B4 B2 F6',
    'G4 BB e4 B2','B3 B B2 F6','A3 A A2 c3 c d2','(d6 B6)','D3 D E2 B,3 B, D2','D6- D6'];
  const bass='B,4 B,2 B,6';
  const left=[bass,bass,'F4 F2 F6','B,4 B,2 z6','E4 EE E3 E E2',bass,
    'E4 EE E4 E2','B,3 B, B,2 B,6','F3 F F2 F3 F F2','(B6 B,6)','F,3 F, F,2 F,3 F, F,2','B,6- B,6'];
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

// Practice reductions from the supplied pages. Keep the melody independent
// so the clarinet and right-hand views share the same musical timeline.
(()=>{
  function add(title,credit,key,metre,tempo,melody,bass,lyrics,category='Classical'){
    const right=melody.split('|'), left=bass.split('|');
    const plain=right.map(s=>s.replace(/!.*?!/g,'').replace(/[()]/g,''));
    const sustained=bars=>bars.map(bar=>{
      const change=bar.match(/(?:\[M:.*?\])?\[K:.*?\]/)?.[0]||'';
      const tokens=[...bar.replace(change,'').matchAll(/([_=^]?[A-Ga-gz][,']*)(\d*)(\/?)/g)];
      const length=tokens.reduce((n,[,,d,slash])=>n+(Number(d)||1)/(slash?2:1),0);
      return change+(tokens.find(t=>t[1]!=='z')||tokens[0])[1]+length;
    });
    const line=sustained(left), guide=sustained(plain);
    const marked=right.map((s,i)=>i===0?'!mp!'+s:s);
    window.baselineHymns.push({
      title,credit,category,tempo,lyrics,verses:lyrics?.length>1?lyrics.length:undefined,
      edition:{metre,unit:8,key,scope:'Practice arrangement · '+right.length+' bars',right,left},
      parts:{
        piano:[
          {value:4,label:'One note per bar',right:guide,left:line,noLyrics:true},
          {value:7,label:'Melody and sustained bass',right:plain,left:line},
          {value:10,label:'Melody and accompaniment',original:true,right,left}
        ],
        clarinet:[
          {value:3,label:'One note per bar',right:guide,noLyrics:true},
          {value:6,label:'Melody',right:plain},
          {value:8,label:'Melody with expression',original:true,right:marked}
        ]
      }
    });
  }

  add('Away in a Manger · No. 18','No. 18 · Christmas carol','F','3/4',86,
    'C2|F2 F2 (GA)|F2 F2 (AB)|c2 c2 d2|B4 (GA)|B2 B2 c2|A2 A2 (FG)|G2 D2 F2|E4 C2|F2 F2 (GA)|F2 F2 (AB)|c2 c2 d2|B4 (GA)|B2 B2 c2|A2 A2 (FG)|G2 D2 E2|F4',
    'z2|A4 AB|A4 z2|A4 ^F2|G4 z2|E6|F6|A4 =B2|c4 _B2|A4 AB|A4 z2|A4 ^F2|G4 z2|E6|F4 A2|B4 B2|A4',
    ["A-|way in a *|man-ger No *|crib for a|bed The *|lit-tle Lord|Je-sus Laid *|down His sweet|head; The|stars in the *|bright sky Look’d *|down where He|lay, The *|lit-tle Lord|Je-sus, A- *|sleep on the|hay.".split('|')],'Hymns');

  const nowell='C3 D EF|G4 AB|c2 B2 A2|G4 AB|c2 B2 A2|G2 A2 B2|c2 G2 F2|E4';
  const chorus='No- *|well, * No- *|well, No- *|well, No-|well, *|Born is the|King * of|Is- * ra-|el.';
  const stanzas=[
    'The *|first * No- *|well the *|an- * gel|did say *|Was~to cer-tain|poor shep-herds|in fields as~they|lay; In *|fields * where *|they lay, *|keep- * ing|their sheep, *|On a cold|win-ter’s night|that was so|deep.',
    'They *|look- * èd *|up and *|saw * a|star, * *|Shin-ing in|the east, be-|yond * them|far: And *|to * the *|earth it *|gave * great|light, * *|And so it|con-tin-ued|both day and|night:',
    'And *|by * the *|light of *|that * same|star, * *|Three Wise Men|came * from|coun- * try|far; To *|seek * for *|a king *|was * their|in-tent, *|And to fol-|low the star|where-so-ever~it|went:',
    'This *|star * drew *|nigh to *|the * north-|west; * *|O’er Beth-le-|hem * it|took * its|rest, And *|there * it *|did both *|stop * and|stay * *|Right o-ver|the place where|Je- * sus|lay:',
    'Then *|en- * tered *|in those *|Wise * Men|three, * *|Fell rev-er-|ent-ly up-|on * their|knee, And *|of- * fered *|there in *|his * pre-|sence * *|Both gold and|myrrh * and|frank-in- *|cense:',
    'Then *|let * us *|all with *|one * ac-|cord, * *|Sing prais-es|to our heav-|en-ly *|Lord, That *|hath * made *|heav-en and|earth * of|naught, * *|And with his|blood * man-|kind * hath|bought:'
  ];
  add('The First Nowell · No. 36','English third mode melody · John Stainer','C','3/4',92,
    'ED|'+nowell+' ED|'+nowell+' ED|C3 D EF|G4 cB|A4 A2|G4 G2|c2 B2 A2|G2 A2 B2|c2 B2 A2|G4',
    'C,2|F,4 A,2|G,4 E2|F2 E2 D2|B,4 CD|E2 C2 D2|E2 F2 E2|D2 E2 C2|G,4 C,2|F,4 A,2|G,4 E2|F2 E2 D2|B,4 CD|E2 C2 D2|C2 D2 B,2|E2 F2 G,2|C4 G,2|C4 A,2|B,4 C2|D4 D2|E4 A2|G2 F2 E2|B4 D2|E2 F2 G,2|C4',
    stanzas.map(s=>(s+' '+chorus).split('|')),'Hymns');

  // Compact quarter-note bass lines, with explicit lengths for longer notes.
  const beats=s=>s.split(' ').map(bar=>bar.replace(/([_=^]?[A-Ga-gz],?)(\d*)/g,(_,n,d)=>n+2*(Number(d)||1))).join('|');
  add('Forest Green · No. 32','English traditional melody · R. V. W.','F','4/4',92,
    'C2|F2 F2 F2 G2|AG AB c2 A2|B2 AG F2 G2|F6 FG|F2 F2 F2 G2|AG AB c2 A2|B2 AG F2 G2|F6 FG|c3 d cB AG|FG AB c2 A2|F2 G2 A2 F2|C6 C2|F2 F2 F2 G2|AG AB c2 A2|B2 AG F2 G2|F6',
    beats('E FAGE FDA,D G,A,BC D3D FAGE FDA,D G,A,BC D3D A,BCD FDBC A,F,B,D D3E FAGE FDA,D G,A,DC F3'),null,'Hymns');

  add('Winchester Old · No. 42','Thomas Este’s Psalter · 1592','F','4/4',82,
    'F2|A3 A G2 F2|B2 A2 G2 F2|G2 c2 B2 =B2|c6 A2|d3 c B2 A2|G2 F2 E2 A2|G2 F2 G2 E2|F6',
    beats('F EA,CB, B,B,EB, DFEE C3F D2DE CDB,F CDB,C F3'),null,'Hymns');

  add('Here Yet Awhile, Lord, Thou Art Sleeping','J. S. Bach · St. Matthew Passion, No. 14','Eb','3/4',58,
    'e f/ g/ fe dc|=B6|_B c/ _d/ dc cB|B/ A/ G A4|G2 f4|fe dc A2|AF Gc BA|G2 F B cA|=A B B d ec|=A2 B _b ag|ef cA GF|E3 f ec|=B c GE DC|!fermata!C6',
    'C2 C2 C2|CA FD =B,G,|C2 C2 C2|F,2 F,2 F,2|=B,G, B,D G=B|c2 C2 C2|D2 D2 A,2|B, B, B, z z2|B,2 B,2 B,2|B,3 D EF|G2 G,A, B,2|C3 G, =A,=B,|C2 C,F, G,2|C6');

  const march='C2 E2 G2 c2|BA GF E2 D2|C2 E2 G2 c2|';
  const marchBass='C2CE FDC2 C2CE ';
  add('The Beginners’ March','Eleanor Franklin Pike · No. 4','C','4/4',114,
    march+'BA G^F G4|'+march+'G4 z4|D2 DE F2 D2|ED EF G2 E2|DE F2 EF G2|^FG AB G2 z2|C2 E2 G2 c2|BA GF E2 D2|EF G2 AB c2|ed cB c4|cd e2 dB G2|AB c2 G4|FA GF EG c2|BA ^GA B4|cd e2 B^G E2|FG A2 E4|ed cB AB cd|BA G^F G2 B2|c4 c4|BA GF E2 D2|E4 G2 c2|dc BA B4|cd c2 A2 A2|de dc Bc d2|GA Bc AB cd|ed cB c4',
    beats(marchBass+'DDGF '+marchBass+'G2z2 G2G2 CCEC EzEz DDGF C2CE FDC2 CEFE GGC2 C2G2 F2EE DDEE ^DDEF A,B,C2 DDEE CEFD EEG=G CG,Ec AGG2 C,G,Ec DEFG EcFc ^DcEE CCFD GG,C2'));

  add('Minuet · Serenade for Wind','W. A. Mozart · No. 3','C','3/4',100,
    'G2|c2 c2 G2|d2 d2 G2|d2 c2 ed|c2 B2 f2|c2 c2 d2|A2 A2 c2|B2 dB cA|G2 z2 D2|G2 G2 ^F2|G2 G2 d2|G2 G2 A3/ A/|G2 z2 G2|c2 c2 G2|d2 d2 G2|e2 d2 fe|e2 d2 g2|c2 c2 e2|A2 A2 c2|B2 dB cA|G2 z2 D2|G2 G2 A2|G2 G2 d2|G2 G2 A3/ B/|G4',
    beats('z c2z B2z cAD G2z CCz CCz D2D Gzz GDD G2z D2D Gzz c2z B2z cAD G2z C2z CCz D2D Gzz A2D G2z D2D')+'|G2 G,2');

  const corelli='GF GA BA GF|E6 E2|AG AB cB AG|F6 ';
  const continuo='G6 B,2|CB, CD ED CB,|C4 A,2 A,2|DC DE FE FD';
  add('Theme · Concerto for Oboe and Strings','Corelli · No. 2','G','4/4',102,
    'D2|G2 D2 G2 D2|A6 D2|B2 GA BA GB|A4 z2 D2|B2 D2 B2 AG|A2 BG GF ED|G2 F2 E/ F/ E/ F/ ED|D4 z2 D2|'+corelli+'z2|d2 G2 c2 BA|B2 D2 G4|GA FD B,2 ED|G6 D2|'+corelli.trim(),
    'z2|G2 z2 G2 z2|D2 E2 F2 z2|G4 G4|D2 E2 F2 z2|G2 z2 G2 z2|D2 z2 BA GF|E2 FG A2 A2|D4 z2 z2|'+continuo+'|B,4 D2 z2|G4 G2 B,2|C2 c2 D2 D2|G2 D2 G,2 z2|'+continuo.slice(0,-3));

  const dance="a c2 e2 f|fe e2 d/ c/ d/ e/|d G2 d2 f|ed d2 g3/ e/|f^d ed g3/ e/|fd dc' b3/ g/|ag c a f e/ f/|e2 e z ";
  const danceBass='CE cE cE|GE GE GE|GE GE GE|AE AE z2|D d Ad ^Dd|D d Ad ^Dd|F z C z D2|GA F z ';
  add('Minuet · Allegretto','Boccherini · No. 6','C','3/4',108,
    "d'/ c'/ d'/ e'/|"+dance+"dB|d4 c3/ G/|B4 _e3/ G/|d4 c3/ A/|G2 z2 a/ g/ a/ b/|c' c2 e2 g|gf f2 e/ d/ e/ f/|e G2 d2 f|ed d2 e3/ B/|dc cc g3/ d/|dc cc g3/ d/|ec Gf d c/ d/|c2 c z d'/ c'/ d'/ e'/|"+dance.trim(),
    'z2|'+danceBass+'z2|gG gG _eG|dG dG cG|fG fG _eG|BG c2 z2|CG cG cG|BG BG BG|BG BG BG|CG CG FD|Gg eg Gg|Gg eg Gg|c z F z G2|c z C z z2|'+danceBass.trim());

  add('Chorale · St. Matthew Passion','J. S. Bach · No. 13','C','4/4',56,
    'E2|A2 B2 A2 G2|F4 G2 c2|d2 c d/ e/ c2 cB|A6 G2|A2 G2 F2 E2|D4 G2 B2|c2 B c/ d/ B2 BA|A4 z2 d2|dc B2 =c2 d2|c4 B2 G2|A2 G2 B A G2|E6 =c2|de f2 e2 d2|A4 c2 G2|A2 G2 F2 AG|E6',
    beats('A, FCAF FGC^D A,DA,^D A,3F FCDB, FGC^D A,DA,^D A,2zC ^FF_FA, =F2DD =B,CEG A,3^F GAGG C2GC G,ADC C3'),null,'Hymns');

  const pasture="g a/ b/ g/ a/ g/ d/ f e/ f/ g/ e/ d/ B/|";
  add('In Peace Your Sheep May Graze','J. S. Bach · No. 11','G','4/4',74,
    'd c/ d/ e d/ e/ f g a b|e e/ c/ e e/ c/ e g g b|'+pasture+
    'g a/ b/ a/ g/ a/ g/ a d/ e/ d/ B/ c/ A/|G2 BA A3 B|c2 ec B2 BA|BAGF A3 B|F2 E3/ D/ D4|D2 =F E E3 ^F|G2 BA F2 ED|d2 ed dB AG|d2 ed dB AG|c3 d BA GF|F3 G G B/ G/ B A/ G/|d e f g e c BA|d3 e B2 A3/ G/|G B/ A/ B/ B/ A/ B/ c2 e f|c c/ A/ c c/ A/ c f f/ a/ z|g a/ b/ g/ a/ g/ d/ g a/ b/ a/ g/ f/ d/|g a/ b/ a/ g/ a/ f/ g d/ e/ f/ B/ A/ G/|G8',
    beats('GGAA cdef')+'|ee dc AA GG|EE DD ED GD|G G GG AA GG|DD DD GG GG|EE EE DD DG|GG AA FF DD|G,G, G,G, CC G,G,|A,A, A,A, DD CC|GG GG GG dc|GG GG GG dc|DD DD GG GG|DD G,G, GG cG|cG GG cA dc|GG GG cd GG|GG =gG GG GG|dG GG GG GG|GG GG EE GG|EE GG EE GG|G,8');

  add('Andante · Violin Concerto, Op. 64','Mendelssohn · No. 21','C','6/8',54,
    'e3 edB|g3 e3|edc BGd|c3 c2 z|Gce d2 B/ G/|Gce d2 A/ F/|EAc e2 c/ B/|AcG d2 G|e3 edB|g3 e3|edc BGd|d3 c3|Ace ^d2 d/ B/|Ace g2 f/ c/|Ace g3|aaa agf|ecA c2 B|c3 ^c3-|c3 ^d3|ec_A gec|Bcd A2 G/ A/|c2 c ^c2 c|d2 d ^d3|ec_A gec|ded A G c/ B/|G/ A/ G A2 A2|A6',
    'CEG FDB,|A,^C^D CEC|C_BB D2 B,|CEG CG,C|CEC CEC|cEC GEG|C3 _B,B,B,|FA2 G2 z|CEG FDB,|A,^C^D CEC|C_BB D2 B,|A,F^G FF^F|DFF A,FF|DFF D_B2|F3 FAE|^D3 =D2 A|C2 F EF2|CEG A,FE|DFD B,GF|C2 C F3|D^AD EDC|CEG A,FE|DFD B,GF|C2 C F3|D^AD EDC|C3 C3|C6');

  // The slow introduction changes to F and common time at the double bar.
  const flowing='[M:4/4][K:F]';
  add('Berceuse de Jocelyn','B. Godard · The Golden Lullaby, No. 12','C','3/4',78,
    'e6|e2 e2 d2|e6|e2 c2 d2|A3 B c2|B3 c d2|c3 d e2|Bd cd cd|Bd cd cd|Be cd Bc|cd AB _BA|FG GA Bc|e6-|e6|'+flowing+
    'A2 cA Bc dc|e8|ed ^c d ed _c B|A4 G3 ^G|A2 cA Bc ed|f4 f4|a4 g2 fd|cA ed c3 E|F6 c2|z2 c2 z2 g2|z2 f4 f2|e4 A2 c2|d4 g3 f|f2 z2 Ac fa|a4 !fermata!f4',
    'A,6|D4 D2|A,6|D2 B,2 C2|D2 C2 E2|G2 E2 D2|F2 C2 E2|G2 c2 F2|G2 c2 F2|G2 cB AG|FE FE F2|D4 D2|C6-|C6|'+flowing+
    'FA cA GA cA|FA c2 FB d2|FA c2 _BA dc|=Bd f2 ce c2|FA fc Ac ec|Ac f2 Bc f2|=Bd fd B4|c4 C G c2|AC F2 A,F A2|G,C A2 CE c2|F,4 D4|A,4 z4|B,4 C3 F|FA cf z4|F2 F,2 F4');

  add('If with All Your Hearts Ye Truly Seek Him','Mendelssohn · Elijah, No. 10','C','3/4',82,
    'A4 e2|d4 c2|B3 B cA|GE z4|FG AB cA|G2 E2 z2|d2 c2 A2|G4 z2|G4 e2|d4 c2|B3 B cA|GE z4|AA GF E^D|^F2 G2 z2|e2 d2 c2|B4 c2|c2 ^F2 AG|G4 z2|c2 z2 A^F|^G A B2 cG|B2 cc cB|AG ^FF AG|E2 ^D2 z2|c2 z2 Bc|BA z4|c2 z2 Bc|B6-|A4 z2|G4 e2|d4 c2|B3 B cA|GE z4|FG AB cA|G2 E2 z2|c2 dc BA|A6|Gf ed cB|A4 G2|G2 AB c3/ d/|e6|!fermata!c6',
    'CE GA c2|FA ce e2|GB df d2|C3 G A2|E4 F2|C2 D2 z2|F6|G2 c2 d2|cC Ec c2|FA cd d2|GB df d2|C3 G c2|A,2 B,4|D2 E2 z2|G2 ^F2 E2|^D4 E2|=D4 D2|G4 z2|E2 z2 E^F|^F2 G2 E2|^G2 A2 z2|A4 A2|B,2 B,2 z2|B,6|B,6|B,6|B,6-|E4 z2|CE Gc c2|DF Ad d2|GB df d2|CE Gc c2|E4 F2|C2 D2 z2|F2 D2 G2|A6|B,4 E2|E2 F2 ^F2|G4 G,2|C6-|C6');

  add('Romance · Eine kleine Nachtmusik','W. A. Mozart · No. 16','C','4/4',80,
    'e2 z2 e2 z2|e3 f ed eg|e3/ d/ e z g a2 g|g a2 g gg gg|e3/ f/ e z e z e z|e3 f ed eg|e3/ d/ e z a fe d|c f e/ d/ c/ B/ c2 d/ c/ B/ c/|c2 z2 ^c/ d/ e/ d/ ^c/ d/ f/ e/|e2 g3 f e2|e/ d/ c/ B/ c2 c z ^c/ d/ e/ f/|e2 g3/ a/ a2 g/ f/ e/ ^d/|e/ f/ e/ ^d/ e/ ^f/ g/ =f/ e z e z|e3 g fe fg|e3/ f/ e z g c\' b g|e f g a c2 d/ e/ d/ e/|c2 z2 _b2 z2|a2 z2 c\'2 z2|c2 d/ c/ B/ c/ e2 d3/ c/|c4 e z e z|e3 g fe fg|g2 a z c2 c2|e3 g fe gc|e4 c2 z2',
    beats('c2c2 cGcE c2FG FGGC GGcc cGcE c2FG DFCD c2z2 GCGC c2G2 GCGD G2c2 ^CGGD c2cG cFCG C2C2 F2^F2 c2G2 CGCG cGcE c2cG cGc2 CGB,z'));

  add('Serenade · Quartet in F','Haydn · No. 7','C','4/4',88,
    'c3/ e/|ec A4 fe|ge c4 ga|agfe fedc|AB c4 gg|g a/ g/ fe edcB|B2 c2 z2 e3/ f/|ge c4 ge|ag c4 ga|agfe edcB|c/ B/ A/ B/ G4 g3/ g/|g a/ g/ fe edcB|c2 c2 z2 c3/ d/|ec ge d4|cB cA F3 c|Bd d4 Bd|BA G4 cA|d4 c=B AB|d3 B c=B AG|F2 ^D2 z2 d2|e2 e3/ e/ d_c B^A|^c2 f3/ f/ f4|=f2 fg agf^e|f2 G3/ G/ G2 d3/ e/|ge c4 ge|ag c4 ga|agfe edcB|AB G4 g3/ g/|agfe gfed|ce a4 fg|agfe fedc|c3 e gfec|e3 f/ g/ ge cA|c4 !fermata!c2',
    'z2|'+beats('CECE CECE CEG,2 CCCz CEG,E CECz CECE EFEF CEG,2 CCCz CEG,E CECz CEAE A,E^Fd GcEz DG^C2')+
    '|DFAF _E4|DFAF _E^CGC|DFAD A2 z2|Gd fg dg fg|DABF GDFG|DABE DGDA|DAGB G4|'+beats('CECE EFEF CEG,E CCCz CECE CECE CEG,E CEG,E')+'|CEFG EFGF|c2 G2 C2');

  // Both halves of the minor strain are printed on p. 25. Take the
  // repeat before the link back to the opening and stop at Fine.
  const gavotte="GF GA|Bd cB G2 G2|B2 AB cB dc|B2 AG dc BA|G2 E2 G2 D2|Bd cB B2 B2|B2 de fd ga|g2 f2 ed c^A|d4 BA Bc|dg fe d2 d2|B2 AB cB dc|B2 AG dc BA|B2 G2 BA Bc|dg fe d2 d2|d2 ga bg a2|f2 ed cB A^F|d4 fa bc'|d'e' d'c' b g d'b|c'b ag f b c'a|b a gf e d cB|a4 BB de|fa gf e2 e2|e2 cd ec ec|d2 cB AG FE|G4";
  const bassG=beats('GB GCGE GzGG D2DD G2GD GzGG GzGG D2DD D2GD GzGG GzGG D2DD G2GD GzGG GzGG D2DD G2DD G2GG D2DD G2GG D2GD GzGG GzGG D2DD G2');
  const middle="g2 g2|^f2 z2 g2 d2|g2 z2 d2 B2|e4 d4|B2 G2 g2 e2|c4 d2 A2|B2 z2 d2 B2|e2 z2 A2 z2|B2 z2 ";
  const middleBass='G2 B2|D2 G2 D2 G2|G2 B2 G2 B2|C2 G2 D2 F2|G2 B2 G2 B2|C2 G2 F2 A2|B2 F2 B2 F2|B2 F2 D2 F2|B2 F2 ';
  add('Gavotte · Gluck–Brahms','Gluck · Brahms · pp. 24–25','G','4/4',90,
    gavotte+' [K:Bb]'+middle+middle+'g2 e2|a2 f2 g2 ^f2|g4 [K:G]'+gavotte,
    bassG+' [K:Bb]'+middleBass+middleBass+'G2 F2|C2 E2 G2 D2|G4 [K:G]'+bassG);

  add('O Rest in the Lord','Mendelssohn · Elijah, No. 8','C','4/4',72,
    'C2|D4 E2 D2|C6 C2|G2 A2 B2 c2|G2 F2 G2 A2|G4 F2 E2|F2 A4 A2|G4 c2 c2|c4 B2 z2|G2 F2 F3 E|E4 z2 A2|G2 E2 F3 E|E6 EE|E2 c2 B2 A2|G4 G4|E6 E2|E4 z2 E2|D2 F2 ^F2 G2|B2 ^F2 G2 A2|B2 c2 B2 A2|^G6 A2|B2 G2 ^F2 G2|c4 B4|B2 c2 ^A2 B2|E6 E2|^A2 B2 c2 e2|e4 ^A2 B2|^c2 d2 e2 g2|g6 A2|g4 a2 ^g2|B6 E2|G2 G2 ^F3 E|E4 E4|G2 G2 ^F3 E|E4 z2 C2|D4 E2 D2|C6 C2|G2 A2 B2 c2|G2 F2 E2 F2|E4 F2 E2|E4 G2 G2|_B4 A2 G2|A4 A4|c4 A2 G2|A2 E2 G2 F2|E4 E3 A|G z B2 B2 c2|f4 e2 d2|c2 G2 A2 F2|E6 D2|C4 z2 C2|E4 F2 D2|G4 z2 C2|E4 F2 D2|G6 B2|c8|c4 E2 A2|E4 E4|C6 D2|C2 EF GA c2|!fermata!c6',
    beats('z C2G2 CEGz F2GG c2cz A4 FDCA, G,CzG, G,2A,z E2G,2 CG,Cz E2E2 C2B,2 A,2^F2 EGCF C2C2 C2z2 zGGG ^F^G^A=B C2A,2 B,3z EE^DC ^DE=FE C2A,2 B,2z2 E^F^GE ^C=DCE ^DE^FE ^F^GEz E2E2 E2A,2 E2^D2 C2A,2 G,4 C2z2 C2G2 CEGz F2GG G2cz A,2CC A,2Cz C2DE _B,2F2 G,4 A,2D2 C2G2 CGEC C2EG C2CF C3G C2z2 _B,2C2 C2_Ez _B,2C_E C3z F2ED D2F2 C2G,2 G,4 C4 C3'));

  add('Where’er You Walk','G. F. Handel · Semele, No. 7','G','4/4',72,
    'G4 A3 B/ c/|A6 B2|G2 F2 E2 D2|G6 z2|G4 B2 AG|A6 d2|B2 A2 G2 F2|E8|B4 B2 AG|F2 B2 A2 d2|F4 E3 F|E4 z4|d4 c3 B|c6 A2|F2 D2 c2 BA|B4 z4|d4 G3 G|E6 B2|c2 B2 B2 AG|G2 E2 E2 z A|G3 A B2 AF|A2 G2 z A BA|cB A2 G2 z2|c2 B/ c/ A/ B/ G2 F2|E4 c4|d2 B2 G2 e2|d4 c3 B|B4 z4|B4 B2 AG|A6 B2|A2 G2 F2 E2|^D6 A2|B6 B2|BA G2 d4|g6 g2|fe d2 g2 z2|f2 e2 d2 ^c2|B2 ^G2 A2 d2|e4 c2 B2|A4 z4|G4 F2 G2|A4 A2 cB|A6 B2|G2 F2 E2 D2|G6 z2|c4 c2 BA|A6 d2|B2 A2 G2 F2|E8|E4 E2 FE|G2 B2 A2 d2|F4 E3 F|E4 z4|d4 c3 B|c6 A2|F2 D2 c2 BA|B4 z4|d4 G3 G|E6 B2|c2 B2 B2 AG|G2 E2 E2 z A|G3 A B2 AF|A2 G2 z A BA|cB A2 G2 z2|cB A2 A2 z2|d4 cB AG|G6 c2|d4 A4|B4 A3 G|F6 z2|G4 A3 A/ B/|B6 f2|d2 B2 A2 e2|d6 c2|B3 A A3 G|!fermata!G8',
    beats('G2F2 CEGD CBA,G, G,GGz G,DGA, DGDA E2DB, AA,^CD E2A,2 DGDG, E2A,2 D2z2 G,DFG DEFz D2D2 GDB,z C2C2 C3z A,B,C2 D2G2 D2G2 D2D2 D2DD G2C2 D3z D2C2 G2D2 G3z D2C2 B,3z A,2A,2 B,EG,z A,^C^DA, EFGz EF^GE CDEz cBAE GDDG A2^GA D2z2 G2D2 G,DED CDAB, DDA,B, DEFz GDGD DDGD D2ED A,B,^CD A,2z2 DGDG, A,2A2 D2z2 G,DFG DEDz D2D2 GDB,z C2C2 C3z A,B,C2 D2G2 D2G2 D2D2 D2D2 D2DG, G2C2 D3z G,2C2 G2D2 G3z GDDG, DEDz B,2A,2 G,2D,2 G,CDG, G,4'));
})();
