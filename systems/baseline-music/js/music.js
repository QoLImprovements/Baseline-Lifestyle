(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const [library, category, search, instrument, level, hands, reader, expand, notation] =
    ['library','category','searchMusic','instrument','level','hands','reader','expand','notation'].map(byId);
  const pick = byId('pick');
  const player = window.createScorePlayer(reader, notation);
  const alphabetical = new Intl.Collator('en-GB', {sensitivity:'base', numeric:true});
  const hymns = [...window.baselineHymns].sort((a,b) => alphabetical.compare(a.title,b.title));
  const slug = h => h.title.toLowerCase().replace(/[^a-z]+/g, '-');
  const piano = () => instrument.value === 'piano';
  const pianoParts = ['Held bass notes','Open fifths','Alternating bass and fifth',
    'Bass with paired notes','Broken chords','Flowing quavers','Melodic variation with flowing quavers'];
  const windParts = ['Melody','Phrased melody with dynamics','Melodic variation with dynamics'];
  // Some tunes skip textures that do not suit their metre or character.
  const steps = h => piano() ? (h.piano || [0,1,2,3,4,5,6]) : [0,1,2];
  const parts = () => steps(piece).map(i => (piano() ? pianoParts : windParts)[i]);
  let piece;

  // Root, third, fifth and octave, voiced within a single octave for one hand.
  const chords = {
    C:['C,','E,','G,','C'], D:['D,','F,','A,','D'], E:['E,','G,','B,','E'],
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
      return figure.slice(0,length/beat).map(note => note + beat).join(' ');
    }
    // Keep the bass below the melody even when it descends below middle C.
    const pattern = metre === '6/8' ? [0,1,2,3,2,1] : [0,2,1,2,3,2,1,2];
    return pattern.slice(0,length).map((n,i) => {
      const pitch = n === 3 && !root.endsWith(',,') ? root : notes[n];
      return (i && i%beat === 0 ? ' ' : '') + pitch;
    }).join('');
  }

  function score(step, width) {
    const grand = piano() && hands.value === 'both';
    const left = piano() && hands.value === 'left';
    const changes = piece.chords.split(' ');
    const bars = piece.tune.split('|');
    const beat = piece.metre === '6/8' ? '3/8' : '1/4';
    const lines = ['X:1','M:'+piece.metre,'L:1/8','Q:'+beat+'='+piece.tempo];
    if (grand) lines.push('%%score { RH | LH }','V:RH clef=treble','V:LH clef=bass');
    lines.push(left ? 'K:C clef=bass' : 'K:C');
    const upper = [], lower = [];
    const perLine = width < 470 ? 2 : width < 690 ? 3 : 4;
    bars.forEach((bar,i) => {
      const [plain, variant] = bar.split('/');
      let melody = step === (piano() ? 6 : 2) && variant ? variant : plain;
      const last = i === bars.length-1;
      const duration = [...melody.matchAll(/[A-Ga-gz],?(\d*)/g)].reduce((n,m)=>n+Number(m[1]||1),0);
      if (!piano() && step > 0) {
        const position = i - Number(changes[0] === '-');
        if (position % 4 === 0) melody = (position === 0 ? '!mp!' :
          position >= bars.length-5 ? '!p!' : '!mf!') + melody;
        if (position % 4 === 3 && !last && !melody.endsWith('-')) melody += ' !breath!';
      }
      const end = last ? ' |]' : ' |';
      upper.push(melody + end);
      lower.push([...changes[i]].map(chord =>
        bass(chord,duration/changes[i].length,step,piece.metre,last)).join(' ') + end);
      if (last || upper.length === perLine + Number(i < perLine+1 && changes[0] === '-')) {
        if (grand) lines.push('[V:RH] '+upper.join(' '),'[V:LH] '+lower.join(' '));
        else lines.push((left ? lower : upper).join(' '));
        upper.length = lower.length = 0;
      }
    });
    return lines.join('\n');
  }

  function engrave() {
    const width = notation.clientWidth;
    if (!piece || !width) return;
    if (!window.ABCJS) {
      notation.textContent = 'Sheet music could not load. Please refresh the page.';
      return;
    }
    const [tune] = ABCJS.renderAbc(notation, score(steps(piece)[Number(level.value)-piece.start],width), {
      staffwidth:Math.max(320,width-35),responsive:'resize',stretchlast:true,
      visualTranspose:piano()?0:2,add_classes:true,foregroundColor:'#2d102e',
      paddingright:9,paddingleft:9,paddingtop:10,paddingbottom:15
    });
    player.load(tune, instrument.value, [piece.title,instrument.value,level.value,hands.value].join('|'));
  }

  function list() {
    library.replaceChildren();
    pick.replaceChildren();
    for (const h of hymns) {
      if ((category.value && category.value !== h.group) ||
        !h.title.toLowerCase().includes(search.value.trim().toLowerCase())) continue;
      pick.add(new Option(h.title + ' · ' + h.start + '–' + (h.start+steps(h).length-1),slug(h)));
      const button = document.createElement('button');
      const detail = document.createElement('small');
      detail.textContent = h.group + ' · ' + h.start + '–' + (h.start + steps(h).length-1);
      button.append(h.title,detail);
      if (piece === h) button.setAttribute('aria-current','true');
      button.onclick = () => {
        piece = h;
        show(h.start);
        save();
        library.querySelector('[aria-current]')?.focus({preventScroll:true});
        reader.scrollIntoView({block:'nearest'});
      };
      library.append(button);
    }
    pick.disabled = !pick.length;
    if (!pick.length) library.textContent = 'No hymns match your search.';
    if (![...pick.options].some(o => o.value === slug(piece))) {
      pick.add(new Option(pick.length ? 'Select a hymn' : 'No matching hymns',''),0);
      pick.options[0].disabled = true;
      pick.value = '';
    } else pick.value = slug(piece);
    library.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }

  function show(value) {
    hands.parentElement.hidden = !piano();
    level.replaceChildren(...parts().map((_,i)=>new Option(piece.start+i,piece.start+i)));
    level.value = Number.isInteger(value) && value >= piece.start && value < piece.start+parts().length ? value : piece.start;
    byId('levelInfo').textContent = parts()[level.value-piece.start] + (piano() ? '' : ' · Written in D major for B♭ clarinet');
    byId('pieceTitle').textContent = piece.title;
    const credit = byId('credit');
    credit.textContent = 'Baseline Music · Original hymn';
    if (piece.source) {
      const link = document.createElement('a');
      link.textContent = piece.credit;
      link.href = 'https://hymnary.org/hymn/' + piece.source;
      credit.replaceChildren(link);
    }
    list();
    engrave();
  }

  function save() {
    const url = new URL(location.href);
    url.searchParams.set('piece',slug(piece));
    url.searchParams.set('instrument',instrument.value);
    url.searchParams.set('level',level.value);
    if (piano()) url.searchParams.set('hands',hands.value);
    else url.searchParams.delete('hands');
    history.pushState(history.state,'',url);
  }
  function restore() {
    const q = new URLSearchParams(location.search);
    piece = hymns.find(h => slug(h) === q.get('piece')) || window.baselineHymns[0];
    instrument.value = q.get('instrument') === 'clarinet' ? 'clarinet' : 'piano';
    hands.value = ['left','right'].includes(q.get('hands')) ? q.get('hands') : 'both';
    category.value = search.value = '';
    show(Number(q.get('level')));
  }

  const groups = [...new Set(hymns.map(h => h.group))].sort(alphabetical.compare);
  for (const group of groups) category.add(new Option(group,group));
  pick.onchange = () => {
    piece = hymns.find(h => slug(h) === pick.value);
    show(piece.start);
    save();
  };
  search.oninput = category.onchange = list;
  instrument.onchange = () => { show(piece.start); save(); };
  level.onchange = hands.onchange = () => { show(Number(level.value)); save(); };
  window.addEventListener('popstate',restore);
  function fullscreenState() {
    const active = document.fullscreenElement === reader || reader.classList.contains('expanded');
    expand.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
    expand.setAttribute('aria-pressed',String(active));
  }
  expand.onclick = async () => {
    if (document.fullscreenElement === reader) await document.exitFullscreen();
    else if (reader.classList.contains('expanded')) reader.classList.remove('expanded');
    else {
      try { await reader.requestFullscreen(); }
      catch { reader.classList.add('expanded'); }
    }
    fullscreenState();
  };
  document.addEventListener('fullscreenchange',fullscreenState);
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') {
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
