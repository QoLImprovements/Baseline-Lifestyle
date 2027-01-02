(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const [library, category, search, instrument, level, hands, reader, expand, notation] =
    ['library','category','searchMusic','instrument','level','hands','reader','expand','notation'].map(byId);
  const verses = byId('verses');
  const verseCount = () => verses.value==='one' ? 1 : (piece.verses || 1);
  const catalogue = byId('hymns'), home = byId('musicLibrary');
  const scroll = reader.closest('.bl-scroll');
  const libraryURL = home.href;
  if(!Array.isArray(window.baselineHymns) || !window.baselineHymns.length){
    reader.hidden=true;
    byId('hymns').hidden=true;
    const message=byId('missingScore');
    message.textContent='The music library is unavailable. Please try again later.';
    message.hidden=false;
    return;
  }
  const toggle=byId('controlsToggle'), options=byId('scoreOptions'), transport=byId('transport');
  const info=byId('complexityInfo'), tip=byId('complexityTip');
  let pinned=false, hideTimer;
  function closeTip(){
    clearTimeout(hideTimer);
    tip.hidden=true;
    pinned=false;
    info.setAttribute('aria-expanded','false');
  }
  function showTip(){
    clearTimeout(hideTimer);
    tip.hidden=false;
    info.setAttribute('aria-expanded','true');
    const rect=info.getBoundingClientRect();
    let left=rect.left+(rect.width-tip.offsetWidth)/2;
    let top=rect.bottom+6;
    if(top+tip.offsetHeight>innerHeight-8){
      top=rect.top-tip.offsetHeight-6;
      if(top<8 && rect.left>=tip.offsetWidth+14){
        left=rect.left-tip.offsetWidth-6;
        top=(innerHeight-tip.offsetHeight)/2;
      }
    }
    tip.style.left=Math.max(8,Math.min(left,innerWidth-tip.offsetWidth-8))+'px';
    tip.style.top=Math.max(8,top)+'px';
  }
  info.onfocus=showTip;
  info.onblur=()=>{if(!pinned) closeTip();};
  info.onclick=()=>{
    if(pinned) closeTip();
    else { pinned=true; showTip(); }
  };
  for(const el of [info,tip]){
    el.onpointerenter=e=>{if(e.pointerType==='mouse') showTip();};
    el.onpointerleave=()=>{if(!pinned) hideTimer=setTimeout(closeTip,150);};
  }
  function dismissOutside(e){
    if(!tip.hidden && !info.contains(e.target) && !tip.contains(e.target)) closeTip();
  }
  document.addEventListener('pointerdown',dismissOutside);
  document.addEventListener('focusin',dismissOutside);
  window.addEventListener('resize',closeTip);
  document.addEventListener('scroll',e=>{if(!tip.hidden && e.target!==tip) closeTip();},true);
  function settings(open){
    closeTip();
    toggle.setAttribute('aria-expanded',String(open));
    toggle.title=open?'Close adjustments':'Adjustments';
    options.hidden=!open;
  }
  toggle.onclick=()=>settings(options.hidden);
  const player = window.createScorePlayer(reader, notation);
  const keyboard=byId('keyboard'), rotateHint=byId('rotateHint');
  for(const hand of transport.querySelectorAll('.hand')){
    hand.onpointerenter=e=>{
      if(e.pointerType==='mouse') hand.title='Suggested fingers: 1 thumb, 2 index, 3 middle, 4 ring, 5 little finger';
    };
    hand.onpointerleave=()=>hand.removeAttribute('title');
  }
  let landscapeRequested=false;
  function releaseLandscape(){
    rotateHint.hidden=true;
    if(landscapeRequested) screen.orientation?.unlock?.();
    landscapeRequested=false;
  }
  byId('showKeys').onclick=async()=>{
    settings(false);
    player.toggleKeys();
    transport.scrollIntoView({block:'nearest'});
    if(keyboard.hidden){ releaseLandscape(); return; }
    if(!matchMedia('(pointer: coarse)').matches) return;
    if(!reader.matches(':fullscreen,.expanded')) await toggleFullscreen();
    if(keyboard.hidden || !reader.matches(':fullscreen,.expanded')) return;
    try {
      landscapeRequested=true;
      await screen.orientation.lock('landscape');
    } catch {
      if(landscapeRequested) rotateHint.hidden=false;
      landscapeRequested=false;
    }
  };
  const alphabetical = new Intl.Collator('en-GB', {sensitivity:'base', numeric:true});
  const group = byId('group');
  const all = [...window.baselineHymns].sort((a,b)=>alphabetical.compare(a.title,b.title));
  const normal = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const slug = h => normal(h.title).replace(/[^a-z0-9]+/g, '-');
  const family = h => h.category || 'Hymns';
  const piano = () => instrument.value === 'piano';
  const pianoParts = ['Held bass notes','Open fifths','Alternating bass and fifth',
    'Bass with paired notes','Broken chords','Flowing quavers','Melodic variation with flowing quavers'];
  const windParts = ['Melody','Phrased melody with dynamics','Melodic variation with dynamics'];
  // Some tunes skip textures that do not suit their metre or character.
  const steps = h => piano() ? (h.piano || [0,1,2,3,4,5,6]) : [0,1,2];
  function arrangements(h){
    if (h.parts) return h.parts[instrument.value];
    const wind = !piano();
    // Estimate technical demand from the written line as well as its texture.
    const pitches = h.tune.replace(/\/[^|]+/g,'').match(/[A-Ga-g],?/g) || [];
    const heights = pitches.map(n=>'CDEFGABcdefgab'.indexOf(n[0])-(n.endsWith(',')?7:0));
    const leap = Math.max(...heights.map((n,i)=>i?Math.abs(n-heights[i-1]):0));
    const difficulty = Number(h.tempo>=105)+Number(leap>=5)+Number(/\^/.test(h.tune));
    if(h.reading){
      const base=h.start+difficulty;
      const parts=wind ? [[0,'Simplified rhythm'],[1,'Melody'],[2,'Melody with dynamics']] :
        [[0,'Simplified rhythm with held bass'],[1,'Melody with held bass'],[2,'Open fifths'],
         [3,'Alternating bass'],[4,'Broken chords'],[5,'Flowing quavers']];
      const choices=parts.map(([step,label])=>({
        step,label,value:base+[0,2,3,5,7,9][step],original:step===1 && (wind || !(h.edition || h.duet))
      }));
      if(!wind && h.duet) choices.push({step:6,value:base+4,label:'Both treble parts',original:true});
      if(!wind && h.edition) choices.push({value:h.edition.value,label:h.edition.label,edition:true,original:true});
      return choices.sort((a,b)=>a.value-b.value);
    }
    const choices=steps(h).map((step,i)=>({
      value:h.start+difficulty+(wind?[0,2,4]:[0,1,3,4,6,8,10])[step],
      label:(wind?windParts:pianoParts)[step],step,original:i===0 && (wind || !h.edition)
    }));
    if(!wind && h.edition) choices.push({value:h.edition.value,label:h.edition.label,edition:true,original:true});
    return choices.sort((a,b)=>a.value-b.value);
  }
  const current = () => arrangements(piece).find(a=>a.value===Number(level.value));
  let piece;

  // Root, third, fifth and octave, voiced within a single octave for one hand.
  const chords = {
    B:['B,,','D,','F,','B,'], C:['C,','E,','G,','C'], D:['D,','F,','A,','D'], E:['E,','G,','B,','E'],
    F:['F,,','A,,','C,','F,'], G:['G,,','B,,','D,','G,'], A:['A,,','C,','E,','A,']
  };
  function bass(symbol, length, step, metre, last) {
    if (symbol === '-') return 'z' + length;
    const notes = chords[symbol];
    const [root,third,fifth] = notes;
    const open = '[' + root + fifth + ']';
    if (step === 0) return root + length;
    if (step === 1 || last) return open + length;
    const beat = metre === '6/8' ? 3 : 2;
    if (step < 5) {
      const pair = '[' + third + fifth + ']';
      const figure = [[root,fifth,root,fifth],[root,pair,pair,pair],[root,third,fifth,third]][step-2];
      return figure.slice(0,Math.ceil(length/beat)).map((note,i) => note + Math.min(beat,length-i*beat)).join(' ');
    }
    // Keep the bass below the melody even when it descends below middle C.
    const pattern = metre === '6/8' ? [0,1,2,3,2,1] : [0,2,1,2,3,2,1,2];
    return pattern.slice(0,length).map((n,i) => {
      const pitch = n === 3 && !root.endsWith(',,') ? root : notes[n];
      return (i && i%beat === 0 ? ' ' : '') + pitch;
    }).join('');
  }

  // Keep the original pulse even for an anacrusis or a short final bar.
  function readingBass(symbol,length,step,last){
    if(symbol==='-') return 'z'+length;
    const notes=chords[symbol];
    if(step<=1) {
      if(length===5 || length===10) return notes[0]+(length*3/5)+'-'+notes[0]+(length*2/5);
      return notes[0]+length;
    }
    if(step===2 || last) return '['+notes[0]+notes[2]+']'+length;
    const unit=piece.unit===16?2:1;
    const beat=step===5?unit:unit*(piece.metre==='6/8'?3:2);
    const pattern=step===3?[0,2]:step===4?[0,1,2,1]:[0,2,1,2,0,1,2,1];
    const result=[];
    for(let i=0;i*beat<length;i++) result.push(notes[pattern[i%pattern.length]]+Math.min(beat,length-i*beat));
    return result.join(' ');
  }

  function editionScore(width,part,limit){
    const both=piano() && hands.value==='both', left=piano() && hands.value==='left';
    const {metre,unit,key,leftClef='bass'}=part.metre ? part : piece.edition;
    const words=part.lyrics || piece.lyrics;
    // In left-hand practice the upper staff carrying tempo changes is absent.
    const withTempo=(bar,i)=>left ? (part.right[i].match(/\[Q:[^\]]+\]/g)||[]).join('')+bar : bar;
    function underlay(verse,i,size){
      if (!words || left || part.noLyrics) return;
      const row=words[verse-1].slice(i,i+size).join(' ').trim();
      if (row) lines.push('w: '+row);
    }
    const lines=[];
    if(part.alto || part.tenor){
      const upper=part.alto?['right','alto']:['right'], lower=part.tenor?['tenor','left']:['left'];
      const voices=both ? upper.concat(lower) : left ? lower : upper.slice();
      if(part.descant && !left) voices.unshift('descant');
      lines.push('X:1','M:'+metre,'L:1/'+unit,'Q:'+part.pulse+'='+part.tempo,
        '%%score '+(part.descant && !left?'descant ':'')+(both ? '{ ('+upper.join(' ')+') | ('+lower.join(' ')+') }' : '('+(left ? lower : upper).join(' ')+')'),
        ...voices.map(v=>'V:'+v+' clef='+(lower.includes(v)?leftClef:'treble')),'K:'+key);
      const size=Math.min(limit,width<550 ? (part.metre ? 1 : 2) : 3);
      const count=verseCount(), body=part.right.length-part.amenBars;
      for(let v=1;v<=count;v++){
        const length=v===count ? part.right.length : body;
        for(let i=0;i<length;i+=size){
          for(const voice of voices){
            const bars=part[voice].slice(i,Math.min(i+size,length));
            // ABCJS sets a line's key on the staff before creating its
            // second voice. Do not reapply the same header in that voice.
            const primary=voice==='alto'?'right':voice==='left' && part.tenor?'tenor':null;
            const header=primary && part[primary][i].match(/^\[K:[^\]]+\]/)?.[0];
            if(header && bars[0].startsWith(header)) bars[0]=bars[0].slice(header.length);
            const label=count>1 && i===0 && voice===voices[0] ? '"^Verse '+v+'"' : '';
            lines.push('[V:'+voice+'] '+label+bars.map((bar,j)=>{
              const n=i+j+1;
              if(n===body && v<count && part.firstEnding) bar=part.firstEnding[voice];
              return withTempo(bar,n-1)+(v===count && n===length?' |]':n===body?' ||':' |');
            }).join(' '));
            if(voice==='right') underlay(v,i,size);
          }
        }
      }
      return lines.join('\n');
    }
    lines.push('X:1','M:'+metre,'L:1/'+unit,'Q:'+(part.beat || piece.edition.beat || (metre.endsWith('/8')?'3/8':'1/4'))+'='+(part.tempo || piece.tempo));
    // Voice and piano editions include the vocal staff in the combined view.
    const parts=both ? (part.voice?['voice','right','left']:['right','left']) : [left?'left':'right'];
    const names={voice:'VO',right:'RH',left:'LH',secondRight:'R2',secondLeft:'L2'};
    if(part.secondRight) parts.push(...(both?['secondRight','secondLeft']:[left?'secondLeft':'secondRight']));
    if(parts.length>1) {
      if(part.secondRight) lines.push('%%score '+(both?'{ RH | LH } { R2 | L2 }':parts.map(k=>names[k]).join(' ')));
      else lines.push('%%score '+(part.voice?'VO ':'')+'{ RH | LH }');
      for(const name of parts) lines.push('V:'+names[name]+' clef='+(name.toLowerCase().endsWith('left')?leftClef:'treble'));
    }
    lines.push('K:'+key+(left && parts.length===1?' clef='+leftClef:''));
    const size=Math.min(limit,width<550 ? 2 : 4);
    const count=verseCount();
    for(let v=1;v<=count;v++){
      for(let i=0;i<part.right.length;i+=size){
        const last=i+size>=part.right.length;
        for(const name of parts){
          const label=count>1 && i===0 && name===parts[0] ? '"^Verse '+v+'"' : '';
          const line=part[name].slice(i,i+size).map((bar,j)=>withTempo(bar,i+j)).join(' | ')+(last?(v===count?' |]':' ||'):' |');
          lines.push((parts.length>1?'[V:'+names[name]+'] ':'')+label+line);
          if(name==='right') underlay(v,i,size);
        }
      }
    }
    return lines.join('\n');
  }

  function score(step, width, limit) {
    if(piece.parts || current().edition) return editionScore(width,piece.parts ? current() : piece.edition,limit);
    const grand = piano() && hands.value === 'both';
    const left = piano() && hands.value === 'left';
    const changes = piece.chords.split(' ');
    const bars = piece.tune.split('|');
    const beat = piece.metre === '6/8' ? '3/8' : '1/4';
    const lines = ['X:1','M:'+piece.metre,'L:1/'+(piece.unit||8),'Q:'+beat+'='+piece.tempo];
    const duet = piano() && step===6 && piece.duet ? piece.duet.split('|') : null;
    const clef = duet ? 'treble' : 'bass';
    if (grand) lines.push('%%score { RH | LH }','V:RH clef=treble','V:LH clef='+clef);
    lines.push('K:'+(piece.key||'C')+(left?' clef='+clef:''));
    const headerLength = lines.length;
    const upper = [], lower = [];
    const perLine = Math.min(limit,width < 470 ? 2 : width < 690 ? 3 : 4);
    bars.forEach((bar,i) => {
      const [plain, variant] = bar.split('/');
      const change = piece.reading ? step===0 : step===(piano()?6:2);
      let melody = change && variant ? variant : plain;
      const last = i === bars.length-1;
      const duration = [...melody.matchAll(/[A-Ga-gz],?(\d*)/g)].reduce((n,m)=>n+Number(m[1]||1),0);
      if (!piano() && step >= (piece.reading ? 2 : 1)) {
        const position = i - Number(changes[0] === '-');
        if (position % 4 === 0) melody = (position === 0 ? '!mp!' :
          position >= bars.length-5 ? '!p!' : '!mf!') + melody;
        if (position % 4 === 3 && !last && !melody.endsWith('-')) melody += ' !breath!';
      }
      const end = last ? ' |]' : ' |';
      upper.push(melody + end);
      if(duet) lower.push(duet[i]+end);
      else if(piece.reading) lower.push([...changes[i]].map(chord =>
        readingBass(chord,duration/changes[i].length,step,last)).join(' ')+end);
      else lower.push([...changes[i]].map(chord =>
        bass(chord,duration/changes[i].length,step,piece.metre,last)).join(' ') + end);
      if (last || upper.length === perLine + Number(i < perLine+1 && changes[0] === '-')) {
        if (grand) lines.push('[V:RH] '+upper.join(' '),'[V:LH] '+lower.join(' '));
        else lines.push((left ? lower : upper).join(' '));
        upper.length = lower.length = 0;
      }
    });
    return expandVerses(lines,headerLength);
  }

  function expandVerses(lines,headerLength){
    // Expand the engraved music so audio, seeking and follow use the same timeline.
    const count=verseCount();
    if(count>1){
      const body=lines.splice(headerLength);
      for(let v=1;v<=count;v++){
        const copy=body.slice();
        copy[0]=copy[0].replace(/^(\[V:[A-Z]+\] )?/,(_,voice)=>(voice || '')+'"^Verse '+v+'"');
        for(const line of copy) lines.push(v<count ? line.replace(/\|\]$/,'||') : line);
      }
    }
    return lines.join('\n');
  }

  function engrave() {
    const width = notation.clientWidth;
    if (!piece || !width) return;
    if (!window.ABCJS) {
      notation.textContent = 'Sheet music could not load. Please refresh the page.';
      return;
    }
    // ABCJS scales every line to the widest system in a single SVG.
    // Reflow dense passages before stretching shorter lines to that width.
    const padding = 9;
    const target = Math.max(320,width-2*padding);
    const render = (abc,staffwidth)=>ABCJS.renderAbc(notation,abc,{
      staffwidth,responsive:'resize',stretchlast:true,selectTypes:false,
      visualTranspose:piano()?0:2,add_classes:true,foregroundColor:'#2d102e',
      paddingright:padding,paddingleft:padding,paddingtop:10,paddingbottom:15
    })[0];
    const required = ()=>Math.ceil(notation.querySelector('svg').viewBox.baseVal.width-2*padding);
    let abc = score(current().step,width,4);
    let tune = render(abc,target);
    if (required()>target*1.15) {
      const bars = tune.lines.find(line=>line.staff)?.staff[0].voices[0]
        .filter(item=>item.el_type==='bar').length || 1;
      if (bars>1) {
        const limit = Math.max(1,Math.floor(bars*target/required()));
        abc = score(current().step,width,limit);
        tune = render(abc,target);
      }
    }
    if (required()>target+2) tune = render(abc,required());
    player.load(tune, instrument.value, [piece.title,instrument.value,level.value,hands.value,verseCount()].join('|'),
      hands.value, Boolean((piece.parts ? current() : piece.edition)?.descant),piece.phrasing);
  }

  function view(reading) {
    catalogue.hidden=reading;
    reader.hidden=!reading;
  }
  byId('backLibrary').onclick=()=>home.click();
  function list() {
    const query=normal(search.value.trim());
    library.replaceChildren();
    for(const h of all){
      if(category.value && family(h)!==category.value || group.value && h.group!==group.value ||
        !normal([h.title,h.group,h.credit,family(h)].join(' ')).includes(query)) continue;
      const link=document.createElement('a');
      const url=new URL(libraryURL);
      url.searchParams.set('piece',slug(h));
      if (!piano()) url.searchParams.set('instrument','clarinet');
      for (const [key,field] of [['category',category],['group',group],['search',search]]) {
        if (field.value) url.searchParams.set(key,field.value);
      }
      link.href=url.href;
      const title=document.createElement('strong');
      title.textContent=h.title;
      const detail=document.createElement('small');
      detail.textContent=h.credit || '';
      const versions=arrangements(h);
      const range=document.createElement('span');
      const low=versions[0].value, high=versions.at(-1).value;
      range.textContent=low===high ? String(low) : low+'–'+high;
      range.title=piano()?'Piano complexity':'Clarinet complexity';
      detail.append(detail.textContent ? ' · ' : '',piano()?'Piano ':'Clarinet ',range);
      link.append(title,detail);
      library.append(link);
    }
    if (!library.childElementCount) library.textContent='No matching pieces.';
  }
  function navigate(event) {
    const link=event.target.closest('a');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (link===home && !reader.hidden) {
      history.pushState(history.state,'',home.href);
      restore();
      return;
    }
    if (link===home) return;
    const state={...history.state,musicLibrary:{scroll:scroll.scrollTop,piece:link.href}};
    const filtered=new URL(link.href);
    filtered.searchParams.delete('piece');
    history.replaceState(state,'',filtered);
    history.pushState(state,'',link.href);
    restore();
    byId('pieceTitle').focus({preventScroll:true});
  }
  library.addEventListener('click',navigate);
  home.addEventListener('click',navigate);

  const printButton=byId('facsimile'), pages=byId('printedPages'), zoom=byId('zoomScore');
  function setPrint(open) {
    printButton.hidden=!piece.print;
    printButton.setAttribute('aria-pressed',String(open));
    printButton.textContent='Complete piano score';
    pages.hidden=reader.querySelector('.edition-tools').hidden=!open;
    reader.classList.toggle('printed',open);
    for(const el of [instrument,level,hands,byId('original')]) el.closest('label,button').hidden=open || (el===hands && !piano());
    if(open) closeTip();
    pages.replaceChildren();
    pages.classList.remove('zoom');
    zoom.title='Zoom in';
    zoom.setAttribute('aria-pressed','false');
    if (!open) return;
    player.pause();
    const {id,credit,heights}=piece.print;
    byId('scope').textContent='Complete piano score · '+heights.length+' pages · Read only';
    byId('credit').textContent=credit;
    heights.forEach((height,index)=>{
      const img=new Image(1740,height);
      img.alt=piece.title+' · Page '+(index+1)+' of '+heights.length;
      img.loading=index?'lazy':'eager';
      img.src='/systems/baseline-music/scores.php?page='+id+'-'+(index+1);
      img.onerror=()=>{
        const retry=document.createElement('button');
        retry.title=retry.textContent='Reload page '+(index+1);
        retry.onclick=()=>{retry.replaceWith(img);img.src=img.src;};
        img.replaceWith(retry);
      };
      pages.append(img);
    });
  }
  printButton.onclick=()=>{setPrint(true);save();byId('practice').focus({preventScroll:true});};
  byId('practice').onclick=()=>{show(Number(level.value));save();printButton.focus();};
  zoom.onclick=()=>{
    const enlarged=pages.classList.toggle('zoom');
    zoom.title=enlarged?'Zoom out':'Zoom in';
    zoom.setAttribute('aria-pressed',String(enlarged));
  };

  function show(value){
    view(true);
    byId('missingScore').hidden=true;
    setPrint(false);
    byId('pieceTitle').textContent=piece.title;
    const credit=byId('credit');
    credit.textContent=piece.credit || 'The Music Room · Original hymn';
    if(piece.source || piece.url){
      const link=document.createElement('a');
      link.textContent=piece.credit;
      link.href=piece.url || 'https://hymnary.org/hymn/'+piece.source;
      link.target='_blank';
      link.rel='noopener';
      credit.replaceChildren(link);
    }
    byId('scope').textContent=piece.scope || (piece.url?'Practice arrangement':
      piece.source?'One verse · Practice arrangement':'Short original hymn');
    hands.parentElement.hidden=!piano();
    verses.parentElement.hidden=!piece.verses;
    if(piece.verses) verses.options[0].textContent='All '+piece.verses+' verses';
    const versions=arrangements(piece);
    const original=versions.find(a=>a.original);
    const baseline=piece.multipleEditions || piece.edition?.reduction || !piano() ? 'Default' : 'Original';
    const reset=byId('original');
    reset.title=baseline==='Default'?'Reset to default':'Restore original arrangement and both hands';
    reset.setAttribute('aria-label',reset.title);
    level.replaceChildren(...versions.map(a=>new Option(a.value+(a.original && baseline==='Original'?' (Original)':''),a.value)));
    level.value=versions.some(a=>a.value===value)?value:original.value;
    const choice=current();
    if(choice.edition || piece.parts) byId('scope').textContent=choice.scope || piece.edition.scope;
    else if(piece.reading) {
      const mode=choice.step===0?'Simplified practice version':
        piano() && choice.step===6?'Printed duet':piano()?'Practice accompaniment':'Clarinet arrangement';
      byId('scope').textContent=piece.scope+' · '+mode;
    }
    if(piece.verses){
      const scope=byId('scope');
      const label=verseCount()===1 ? 'One verse' : 'All '+verseCount()+' verses';
      const detail=scope.textContent.replace(/One verse · | · One verse/,'');
      scope.textContent=[label,piece.stanzas,detail].filter(Boolean).join(' · ');
    }
    level.title=choice.label;
    engrave();
  }

  function save(){
    const url=new URL(location.href);
    url.searchParams.set('piece',slug(piece));
    for(const [key,val] of Object.entries({instrument:instrument.value,level:level.value,
      verses:piece.verses && verses.value==='one'?'one':'',hands:piano()?hands.value:'',scale:'30'})){
      if(val) url.searchParams.set(key,val);
      else url.searchParams.delete(key);
    }
    if (pages.hidden) url.searchParams.delete('view');
    else url.searchParams.set('view','print');
    history.pushState(history.state,'',url);
    setReturnLink(url);
  }
  function groups(){
    group.replaceChildren(new Option('All subcategories',''));
    const subset=all.filter(h=>!category.value || family(h)===category.value);
    for(const g of [...new Set(subset.map(h=>h.group).filter(Boolean))].sort(alphabetical.compare)) group.add(new Option(g,g));
  }
  function setReturnLink(url){
    const target=new URL(libraryURL);
    for (const key of ['category','group','search','instrument']){
      if (url.searchParams.has(key)) target.searchParams.set(key,url.searchParams.get(key));
    }
    home.href=target.href;
  }
  function restore(){
    setReturnLink(new URL(location.href));
    const q=new URLSearchParams(location.search);
    const wasLibrary=reader.hidden;
    piece=all.find(h=>slug(h)===q.get('piece'));
    instrument.value=q.get('instrument')==='clarinet'?'clarinet':'piano';
    hands.value=['left','right'].includes(q.get('hands'))?q.get('hands'):'both';
    verses.value=piece?.verses && q.get('verses')==='one'?'one':'all';
    if(!piece){
      player.pause();
      if (document.fullscreenElement===reader) document.exitFullscreen();
      reader.classList.remove('expanded');
      fullscreenState();
      view(false);
      byId('missingScore').hidden=!q.has('piece');
      const saved=history.state?.musicLibrary;
      category.value=q.get('category') || '';
      if (category.selectedIndex<0) category.selectedIndex=0;
      groups();
      group.value=q.get('group') || '';
      if (group.selectedIndex<0) group.selectedIndex=0;
      search.value=q.get('search') || '';
      list();
      scroll.scrollTop=saved?.scroll || 0;
      if (!wasLibrary) [...library.children].find(a=>a.href===saved?.piece)?.focus({preventScroll:true});
      return;
    }
    if (wasLibrary) {
      settings(false);
      scroll.scrollTop=0;
    }
    const value=Number(q.get('level'));
    // Old links used adjacent numbers for textures. Preserve those selections.
    show(!q.has('scale') && piece.start ? arrangements(piece)[value-piece.start]?.value : value);
    if(piece.print && q.get('view')==='print') setPrint(true);
  }
  for(const name of [...new Set(all.map(family))].sort(alphabetical.compare)) category.add(new Option(name,name));
  category.onchange=()=>{groups();list();};
  search.oninput=group.onchange=list;
  instrument.onchange=()=>{show();save();};
  verses.onchange=level.onchange=hands.onchange=()=>{show(Number(level.value));save();};
  byId('original').onclick=()=>{hands.value='both';verses.value='all';show();save();};
  window.addEventListener('popstate',restore);
  function fullscreenState() {
    const active = document.fullscreenElement === reader || reader.classList.contains('expanded');
    if(!active) releaseLandscape();
    const label=active ? 'Exit fullscreen' : 'Fullscreen';
    expand.querySelector('span').textContent=label;
    expand.setAttribute('aria-label',label);
    expand.title=label;
    settings(false);
    expand.setAttribute('aria-pressed',String(active));
    player.updateKeyboard();
  }
  async function toggleFullscreen(){
    if (document.fullscreenElement === reader) {
      await document.exitFullscreen();
      return;
    }
    const entering = reader.classList.toggle('expanded');
    fullscreenState();
    if (!entering || !reader.requestFullscreen) return;

    // Let touch browsers paint the score before capturing the fullscreen transition.
    if (matchMedia('(pointer: coarse)').matches) {
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      if (!reader.classList.contains('expanded')) return;
    }
    try {
      await reader.requestFullscreen();
      if (!reader.classList.contains('expanded') && document.fullscreenElement===reader) {
        await document.exitFullscreen();
      }
    } catch {
      // The existing expanded layout doubles as the non-native fallback.
    }
  }
  expand.onclick=toggleFullscreen;
  document.addEventListener('fullscreenchange',()=>{
    if (document.fullscreenElement!==reader) reader.classList.remove('expanded');
    fullscreenState();
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
      if(!tip.hidden){ event.preventDefault(); closeTip(); return; }
      reader.classList.remove('expanded');
      fullscreenState();
    }
  });
  let previousWidth;
  new ResizeObserver(() => {
    if (previousWidth !== notation.clientWidth) {
      previousWidth = notation.clientWidth;
      engrave();
    }
  }).observe(notation);
  restore();
})();
