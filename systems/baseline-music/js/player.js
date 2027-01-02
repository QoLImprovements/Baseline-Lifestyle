// The engraved tune is the source of both concert-pitch audio and row timings.
// ABCJS supplies whole-note units, including ties and the pickup.
window.createScorePlayer = function (reader, notation) {
  'use strict';
  const get = id => reader.querySelector('#'+id);
  const [play, rewind, sound, follow, repeat, volume, speed, position, clock, message, transport] =
    ['perform','rewind','sound','follow','repeat','volume','rate','position','clock','audioMessage','transport'].map(get);
  const actionLabel = play.querySelector('span');
  function setAction(action) {
    actionLabel.textContent = action;
    play.dataset.action = action;
  }
  const enabled = el => el.getAttribute('aria-pressed') === 'true';
  const toggle = el => el.setAttribute('aria-pressed',String(!enabled(el)));
  const roots = {piano:[41,45,49,53,57,61,65,69,73,77], clarinet:[53,58,62,65,70,74,77]};
  const buffers = new Map();
  let context, output, room, bus, timer;
  const sources = new Set();
  const mobile = navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches;
  let identity, instrument, notes, rows, marks, duration, active = [];
  let elapsed = 0, rate = 1, anchor = 0, running = false, loading = false;
  let initialView, counting = false;
  let frame, generation = 0, audioClock = false;

  const keyboard = get('keyboard'), showKeys = get('showKeys');
  const keys = new Map(), lit = new Set();
  let keyboardNotes = [], preview = false;

  function buildKeyboard() {
    let whites = 0;
    for (let pitch=21; pitch<=108; pitch++) {
      const black = [1,3,6,8,10].includes(pitch%12);
      const key = document.createElement('span');
      key.className = black ? 'black' : 'white';
      key.style.left = (whites-(black ? .33 : 0))*100/52+'%';
      if (!black) whites++;
      if (pitch%12===0) {
        const octave = pitch/12-1;
        key.dataset.octave = octave;
        const marker = document.createElement('span');
        marker.style.left = (whites-.5)*100/52+'%';
        marker.textContent = octave===4 ? 'C4 · Middle C' : 'C'+octave;
        if (octave===4) marker.className = 'middle';
        get('octaves').append(marker);
      }
      keys.set(pitch,key);
      get('keys').append(key);
    }
  }

  // Use the engraved staff, not pitch or audio track order. A staff can
  // contain multiple voices, and the left hand can use a treble clef.
  function suggestFingers(parts) {
    for (const group of parts.values()) {
      group.sort((a,b)=>a.start-b.start || a.pitch-b.pitch);
      let held = [], centre, last;
      for (let i=0; i<group.length;) {
        const first = group[i];
        held = held.filter(n=>n.end>first.start+.0001);
        const chord = [];
        while (i<group.length && group[i].start<first.start+.0001) chord.push(group[i++]);
        const pitches = [...new Set([...held,...chord].map(n=>n.pitch))].sort((a,b)=>a-b);
        // Look ahead within a comfortable position for single notes.
        let low = pitches[0], high = pitches.at(-1);
        for (const n of group.slice(i,i+4)) {
          if (Math.max(high,n.pitch)-Math.min(low,n.pitch)>8) break;
          low = Math.min(low,n.pitch);
          high = Math.max(high,n.pitch);
        }
        if (centre==null || pitches[0]<centre-4 || pitches.at(-1)>centre+4) {
          centre = (low+high)/2;
        }
        const left = first.hand==='left';
        const assigned = new Map(held.map(n=>[n.pitch,left ? 6-n.finger : n.finger]));
        let previous = 0;
        for (const [index,pitch] of pitches.entries()) {
          const next = pitches.findIndex((p,j)=>j>index && assigned.has(p));
          const limit = next<0 ? 5-(pitches.length-index-1) : assigned.get(pitches[next])-(next-index);
          let target = 3+Math.round(4*(pitch-centre)/Math.max(8,high-low));
          if (last && pitches.length===1 && Math.abs(pitch-last.pitch)<=3) {
            if (pitch===last.pitch) target = last.finger;
            else if (pitch>last.pitch && last.finger<5) target = Math.max(last.finger+1,target);
            else if (pitch<last.pitch && last.finger>1) target = Math.min(last.finger-1,target);
          }
          const finger = assigned.get(pitch) || Math.min(limit,Math.max(previous+1,target));
          if (finger>previous && finger<=5) assigned.set(pitch,finger);
          previous = Math.max(previous,finger);
        }
        for (const n of chord) {
          const f = assigned.get(n.pitch);
          if (f) n.finger = left ? 6-f : f;
        }
        last = pitches.length===1 ? {pitch:first.pitch,finger:assigned.get(first.pitch)} : null;
        held.push(...chord.filter(n=>n.finger));
      }
    }
  }

  const handsGuide = ['left','right'].map(side=>({
    side, label:get(side+'Digits'), tips:get('pianoGuide').querySelectorAll('.'+side+' circle')
  }));
  function indicate({label,tips},digits) {
    if (label.textContent===digits) return;
    label.textContent = digits;
    tips.forEach((tip,i)=>tip.classList.toggle('used',digits.includes(String(i+1))));
  }
  function clearKeys() {
    for (const key of lit) {
      delete key.dataset.hand;
      key.textContent = '';
    }
    lit.clear();
    for (const hand of handsGuide) indicate(hand,'');
  }

  function paintKeys(t) {
    if (keyboard.hidden) return;
    const current = new Map();
    for (const n of keyboardNotes) {
      if (n.start>t+.0001) break;
      if (n.end<=t+.0001 || !keys.has(n.pitch)) continue;
      const key = keys.get(n.pitch);
      const entry = current.get(key) || {};
      entry[n.hand] = n.finger || '';
      current.set(key,entry);
    }
    if (instrument==='piano') {
      for (const hand of handsGuide) {
        indicate(hand,[...current.values()].map(entry=>entry[hand.side]).filter(Boolean).join(' '));
      }
    }
    for (const key of lit) {
      if (current.has(key)) continue;
      delete key.dataset.hand;
      key.textContent = '';
      lit.delete(key);
    }
    for (const [key,entry] of current) {
      const both = 'left' in entry && 'right' in entry;
      const hand = both ? 'both' : Object.keys(entry)[0];
      const label = both ? entry.left+'\n'+entry.right : String(entry[hand]);
      if (key.dataset.hand!==hand) key.dataset.hand = hand;
      if (key.textContent!==label) key.textContent = label;
      lit.add(key);
    }
  }

  const panel = get('passage'), ring = get('holdRing');
  let selection, gesture, zones = [];
  const begin = () => selection?.from.start ?? 0;
  const finish = () => selection?.to?.end ?? duration;
  const handheld = matchMedia('(pointer:coarse) and (hover:none)');
  const portrait = matchMedia('(orientation:portrait)');
  const viewport = get('scoreViewport');
  const sideways = () => reader.classList.contains('sideways');
  let landscapeRequested = false;
  function orientGuide(active) {
    // Use the long edge immediately, including when device rotation is locked.
    reader.classList.toggle('sideways',active && portrait.matches);
    if (active===landscapeRequested) return;
    landscapeRequested = active;
    try {
      if (active) screen.orientation?.lock?.('landscape').catch(()=>{});
      else screen.orientation?.unlock?.();
    } catch { /* The rotated viewport still works without the orientation API. */ }
  }
  function updateKeyboard() {
    showKeys.hidden = handheld.matches && !reader.matches(':fullscreen,.expanded');
    if (showKeys.hidden) showKeys.setAttribute('aria-pressed','false');
    get('windGuide').hidden = instrument!=='clarinet';
    keyboard.hidden = showKeys.hidden || !enabled(showKeys);
    get('pianoGuide').hidden = keyboard.hidden || instrument!=='piano';
    orientGuide(handheld.matches && !keyboard.hidden && !reader.hidden && !reader.classList.contains('printed'));
    if (preview && !keyboard.hidden) paintKeys(cursor());
    initialView = undefined;
  }
  handheld.addEventListener('change',updateKeyboard);
  portrait.addEventListener('change',updateKeyboard);
  window.addEventListener('pagehide',()=>orientGuide(false));
  window.addEventListener('pageshow',updateKeyboard);

  // Geometry belongs to this engraving only. Keep the passage in musical time
  // so rotation and fullscreen can rebuild it with different system breaks.
  function mapBars() {
    zones = [];
    for (const row of rows) {
      const staff = row.el.querySelector('.abcjs-staff')?.getBBox();
      if (!staff) continue;
      const bounds = row.el.getBBox();
      row.heads = Array.from(row.el.querySelectorAll('.abcjs-notehead'),el=>({
        box:el.getBBox(),note:el.closest('[data-onset]')
      }));
      let x = staff.x;
      for (const [i,start] of row.starts.entries()) {
        const line = row.el.querySelector('.abcjs-bar.abcjs-v0.abcjs-m'+i);
        const right = line?.getBBox().x ?? staff.x+staff.width;
        zones.push({start,end:row.starts[i+1] ?? row.end,number:zones.length+1,
          x,right,y:bounds.y,bottom:bounds.y+bounds.height,row});
        x = right;
      }
    }
  }
  function endpoint(x,y) {
    const svg = notation.querySelector('svg');
    if (!svg || !zones.length) return;
    const matrix = svg.getScreenCTM();
    const p = new DOMPoint(x,y).matrixTransform(matrix.inverse());
    let best, distance = Infinity;
    for (const z of zones) {
      const d = Math.max(z.y-p.y,p.y-z.bottom,0)*4+Math.max(z.x-p.x,p.x-z.right,0);
      if (d<distance) { best=z; distance=d; }
    }
    // Give small noteheads a touch margin without claiming the entire stem
    // or the bounding box of attached text as a note.
    let note, nearest = 10/Math.hypot(matrix.a,matrix.b);
    for (const head of best.row.heads) {
      const b = head.box;
      const delta = Math.hypot(p.x-b.x-b.width/2,p.y-b.y-b.height/2);
      if (head.note && delta<nearest) { nearest=delta; note=head.note; }
    }
    note ||= document.elementFromPoint(x,y)?.closest('.abcjs-note[data-onset]');
    if (note && notation.contains(note)) {
      return {start:Number(note.dataset.onset),end:Number(note.dataset.release),note:true};
    }
    return {start:best.start,end:best.end};
  }
  function locate(point) {
    const zone = zones.findLast(z=>z.start<=point.start+.0001) || zones[0];
    if (!point.note) return zone;
    const mark = marks.find(m=>Math.abs(m.start-point.start)<.0001 && Math.abs(m.end-point.end)<.0001);
    if (!mark) return zone;
    const box = (mark.el.querySelector('.abcjs-notehead') || mark.el).getBBox();
    return {...zone,x:box.x-6,right:box.x+box.width+6,y:box.y-7,bottom:box.y+box.height+7};
  }
  function drawPassage() {
    notation.querySelectorAll('.passage-shade,.passage-grip').forEach(el=>el.remove());
    if (!gesture) panel.hidden = !selection;
    position.min = begin();
    position.max = finish();
    if (!selection || !zones.length) return;
    const a = locate(selection.from), b = selection.to ? locate(selection.to) : a;
    const svg = a.row.el.ownerSVGElement;
    get('passageLabel').textContent = selection.to
      ? a.number===b.number ? 'Within bar '+a.number : 'Bars '+a.number+'–'+b.number
      : 'From bar '+a.number;
    for (const row of rows) {
      if (row.end<=begin()+.0001 || row.start>=(selection.to ? finish() : selection.from.end)-.0001) continue;
      const box = row.el.getBBox();
      const x = row===a.row ? a.x : box.x;
      const right = row===b.row ? b.right : box.x+box.width;
      const y = selection.to ? box.y : a.y;
      const height = selection.to ? box.height : a.bottom-y;
      const rect = document.createElementNS(svg.namespaceURI,'rect');
      for (const [key,value] of Object.entries({x,y,width:Math.max(8,right-x),height,rx:4,class:'passage-shade'})) rect.setAttribute(key,value);
      row.el.prepend(rect);
    }
    if (!selection.to) return;
    const first = a.row.el.querySelector('.abcjs-staff').getBBox();
    const last = [...b.row.el.querySelectorAll('.abcjs-staff')].at(-1).getBBox();
    for (const [side,x,y] of [['from',a.x,first.y-12],['to',b.right,last.y+last.height+8]]) {
      const grip = document.createElement('span');
      grip.className = 'passage-grip';
      grip.dataset.side = side;
      grip.style.left = 'clamp(14px,'+100*x/svg.viewBox.baseVal.width+'%,calc(100% - 14px))';
      grip.style.top = 'clamp(14px,'+100*y/svg.viewBox.baseVal.height+'%,calc(100% - 14px))';
      notation.append(grip);
    }
  }
  function cue(resume) {
    elapsed = begin();
    initialView = undefined;
    paint(elapsed,false);
    setAction('Play');
    if (resume) start(false);
  }
  get('clearPassage').onclick = ()=>{
    const resume = running || loading;
    pause();
    selection = null;
    drawPassage();
    cue(resume);
  };
  function extend(g,point) {
    if (!point) return;
    const a = g.anchor;
    selection = point.start<a.start || (point.start===a.start && point.end<a.end)
      ? {from:point,to:a} : {from:a,to:point};
    drawPassage();
  }
  function stopGesture(commit=false) {
    const g = gesture;
    if (!g) return;
    gesture = null;
    cancelAnimationFrame(g.frame);
    ring.hidden = true;
    if (!g.active) return;
    if (!commit) {
      selection = g.before;
      drawPassage();
      paint(elapsed,false);
      if (g.resume && !document.hidden) start(false);
      return;
    }
    drawPassage();
    cue(g.resume);
  }
  function advance(now) {
    const g = gesture;
    if (!g) return;
    if (!g.active) {
      const progress = Math.min(1,(now-g.time)/2000);
      ring.style.setProperty('--progress',progress*360+'deg');
      if (progress>=1) {
        ring.hidden = true;
        g.active = true;
        g.resume = running || loading;
        pause();

        if (selection && !selection.to) extend(g,g.point);
        else { selection = {from:g.point}; drawPassage(); }
      }
    }
    if (g.drag) {
      const host = scoreHost() || document.scrollingElement;
      const top = sideways() ? transport.offsetHeight : Math.max(0,transport.getBoundingClientRect().bottom);
      const bottom = sideways() ? host.clientHeight : Math.min(innerHeight,host.getBoundingClientRect().bottom);
      const y = sideways() ? innerWidth-g.x : g.y;
      const dy = Math.min(12,Math.max(-12,Math.min(0,y-top-34)/3+Math.max(0,y-bottom+34)/3));
      if (dy) host.scrollTop += dy;
      if (dy || g.dirty) {
        g.dirty = false;
        const edge = Math.min(bottom-2,Math.max(top+2,y));
        extend(g,sideways() ? endpoint(innerWidth-edge,g.y) : endpoint(g.x,edge));
      }
    }
    g.frame = requestAnimationFrame(advance);
  }
  function down(e) {
    if (gesture || e.button!==0 || !e.isPrimary) return stopGesture();
    const x=e.clientX, y=e.clientY, side=e.target.dataset.side;
    const point=endpoint(x,y);
    if (!point) return;
    const anchor = side ? selection[side==='to'?'from':'to'] :
      selection && !selection.to ? selection.from : point;
    gesture = {id:e.pointerId,x,y,point,anchor,side,time:performance.now(),before:selection};
    notation.setPointerCapture(e.pointerId);
    if (side) {
      gesture.active = true;
      gesture.resume = running || loading;
      pause();
    } else {
      ring.style.left=(sideways() ? y : x)+'px';
      ring.style.top=(sideways() ? innerWidth-x+viewport.scrollTop : y)+'px';
      ring.style.setProperty('--progress','0deg');
      ring.hidden=false;
    }
    gesture.frame=requestAnimationFrame(advance);
  }
  notation.addEventListener('pointerdown',down);
  notation.addEventListener('pointermove',e=>{
    const g=gesture;
    if (!g || g.id!==e.pointerId) return;
    if (!g.drag && Math.hypot(e.clientX-g.x,e.clientY-g.y)<8) return;
    if (!g.active) return stopGesture();
    g.drag=g.dirty=true;
    g.x=e.clientX;
    g.y=e.clientY;
  });
  notation.addEventListener('pointerup',e=>{
    if (gesture?.id!==e.pointerId) return;
    if (gesture.drag && gesture.dirty) extend(gesture,endpoint(e.clientX,e.clientY));
    stopGesture(true);
  });
  notation.addEventListener('pointercancel',()=>stopGesture());
  notation.addEventListener('contextmenu',e=>e.preventDefault());
  notation.addEventListener('touchmove',e=>{
    if (gesture?.active && e.cancelable) e.preventDefault();
  },{passive:false});
  document.addEventListener('scroll',()=>{ if (gesture && !gesture.active && !running) stopGesture(); },true);
  window.addEventListener('blur',()=>{
    if (gesture) gesture.resume = false;
    stopGesture();
  });

  function setVolume() {
    if (context) output.gain.setTargetAtTime((volume.value/100)**1.5,context.currentTime,.015);
  }
  function createSpace() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    try { context = new Audio({latencyHint:'playback'}); }
    catch { context = new Audio(); }
    context.onstatechange = () => {
      if (running && audioClock && context.state !== 'running') {
        pause();
        message.textContent = 'Audio interrupted. Tap to continue.';
      }
    };
    output = context.createGain();
    const limit = context.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.ratio.value = 5;
    output.connect(limit).connect(context.destination);
    setVolume();
    if (mobile) return;
    // Short, diffuse stereo reflections leave space between successive attacks.
    const impulse = context.createBuffer(2,Math.round(context.sampleRate*1.25),context.sampleRate);
    for (let channel=0; channel<2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i=Math.round(context.sampleRate*.018); i<data.length; i++) {
        data[i] = (Math.random()*2-1) * (1-i/data.length)**3;
      }
    }
    room = context.createConvolver();
    room.buffer = impulse;
    const wet = context.createGain();
    wet.gain.value = .18;
    room.connect(wet).connect(output);
  }

  function loadSample(name) {
    if (!buffers.has(name)) {
      const request = fetch('/systems/baseline-music/notes/'+name+'.mp3')
        .then(response => {
          if (!response.ok) throw Error('Sample unavailable');
          return response.arrayBuffer();
        }).then(bytes => new Promise((resolve,reject)=>context.decodeAudioData(bytes,resolve,reject)))
        .then(buffer => {
          // Blend into the material immediately preceding the loop start.
          if (name.startsWith('clarinet-') && buffer.duration>5.8) {
            const samples=t=>Math.round(buffer.sampleRate*t);
            const span=samples(.03), end=samples(5.8), start=samples(1.5);
            for (let ch=0; ch<buffer.numberOfChannels; ch++) {
              const data=buffer.getChannelData(ch);
              for (let i=1;i<=span;i++) {
                const mix=i/span;
                data[end-i]=mix*data[end-i]+(1-mix)*data[start-i];
              }
            }
          }
          return buffer;
        })
        .catch(error => { buffers.delete(name); throw error; });
      buffers.set(name,request);
    }
    return buffers.get(name);
  }

  function silence() {
    clearInterval(timer);
    if (!bus) return;
    const end = context.currentTime+.035;
    bus.gain.setValueAtTime(bus.gain.value,context.currentTime);
    bus.gain.linearRampToValueAtTime(0,end);
    for (const source of sources) source.stop(end);
    sources.clear();
    bus = null;
  }

  function schedule(bank) {
    const wind = instrument === 'clarinet';
    bus = context.createGain();
    bus.connect(output);
    if (room) bus.connect(room);
    bus.gain.value = mobile ? .72 : 1;
    let index=0, through=0;
    function fill() {
      const clock=context.currentTime;
      if (clock+.9 < through) return;
      through=Math.max(anchor,clock)+1.8;
      while (index<notes.length) {
        const n=notes[index];
        const start=anchor+(n.start-elapsed)/rate;
        if (n.start>=finish()-.0001) { index=notes.length; break; }
        if (start>through) break;
        index++;
        const when=Math.max(anchor,start,clock+.005);
        const length=anchor+(Math.min(n.end,finish())-elapsed)/rate-when;
        if (length>.005) queue(n,when,length);
      }
      if (index===notes.length) clearInterval(timer);
    }
    timer=setInterval(fill,120);
    fill();

    function queue(n,when,length) {
      const source = context.createBufferSource();
      const sample=bank.get(n.sample);
      source.buffer = sample.buffer;
      source.playbackRate.value = 2**((n.pitch-sample.root)/12);
      if (wind && source.buffer.duration>5.8) {
        source.loop = true;
        source.loopStart = 1.5;
        source.loopEnd = 5.8;
      }
      const envelope = context.createGain();
      source.connect(envelope);
      if (!mobile && !wind && context.createStereoPanner) {
        const pan=context.createStereoPanner();
        pan.pan.value=Math.max(-.32,Math.min(.32,(n.pitch-60)*.015));
        envelope.connect(pan).connect(bus);
      } else envelope.connect(bus);
      const gain = envelope.gain;
      const peak = (wind ? .57 : n.bass ? .29 : .46) * Math.min(1.2,n.velocity/90);
      const attack = Math.min(length*.22,wind ? .035 : .004);
      const sustain = length*(wind ? .85 : .92);
      gain.setValueAtTime(0,when);
      gain.linearRampToValueAtTime(peak,when+attack);
      gain.linearRampToValueAtTime(peak*(wind ? .92 : .82),when+sustain);
      const release = when+length+(wind ? .014 : Math.min(.4,length*.55));
      const end = selection?.to ? Math.min(release,anchor+(finish()-elapsed)/rate) : release;
      gain.exponentialRampToValueAtTime(.0001,end);
      source.start(when);
      source.stop(end+.01);
      sources.add(source);
      source.onended=()=>{ sources.delete(source); source.disconnect(); };
    }
  }

  const time = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const now = () => audioClock ? context.currentTime : performance.now()/1000;
  const cursor = () => running ? Math.min(finish(),elapsed+Math.max(0,now()-anchor)*rate) : elapsed;
  function clearNotes() {
    for (const mark of active) {
      mark.el.classList.remove('sounding');
      mark.halo?.remove();
    }
    active = [];
    preview = false;
    clearKeys();
  }

  function scoreHost() {
    if (sideways()) return viewport;
    return reader.matches(':fullscreen,.expanded') ? reader : reader.closest('.bl-scroll');
  }
  function scrollScore(t) {
    // Use actual system positions after responsive engraving. Keep the first
    // system still for half its playing time, then ease into a continuous pan.
    const host = scoreHost();
    const rotated = sideways();
    const rowTop = box => rotated ? innerWidth-box.right : box.top;
    const scroller = host && host.scrollHeight > host.clientHeight && getComputedStyle(host).overflowY !== 'visible'
      ? host : document.scrollingElement;
    const top = rotated || scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
    const inset = getComputedStyle(transport).position === 'sticky' ? transport.offsetHeight : 0;
    const room = scroller.clientHeight-inset;
    const first = rows[0].el.getBoundingClientRect();
    const height = rotated ? first.width : first.height;
    const target = Math.max(12,(room-height)*.5);
    const origin = rowTop(first)-top-inset;
    if (initialView === undefined) {
      initialView = origin >= 0 && origin+height <= room ? origin : target;
    }
    // Pass each row near the centre at its musical midpoint. Match velocity
    // across unequal rows with monotone cubic interpolation, easing only at
    // the two ends. All positions are absolute so frame drops cannot add drift.
    let index = 0;
    while (index+1 < rows.length && rows[index+1].middle <= t) index++;
    const point = i => rowTop(rows[i].el.getBoundingClientRect()) - (i ? target : initialView);
    const slope = i => (point(i+1)-point(i))/(rows[i+1].middle-rows[i].middle);
    function velocity(i) {
      if (i===0 || i===rows.length-1) return 0;
      const a = slope(i-1), b = slope(i);
      return a*b > 0 ? 2*a*b/(a+b) : 0;
    }
    let y = point(index);
    if (index+1 < rows.length && t > rows[index].middle) {
      const span = rows[index+1].middle-rows[index].middle;
      const u = (t-rows[index].middle)/span;
      y += (point(index+1)-y)*u*u*(3-2*u)
        + span*u*(1-u)*((1-u)*velocity(index)-u*velocity(index+1));
    }
    scroller.scrollTop += y-top-inset;
  }
  function paint(t,scroll) {
    position.value = t;
    clock.textContent = time(t/rate)+' / '+time(finish()/rate);
    position.setAttribute('aria-valuetext',clock.textContent);
    const sounding = marks.filter(mark => mark.start<=t+.0001 && t+.0001<mark.end);
    if (sounding.length!==active.length || sounding.some((mark,i)=>mark!==active[i])) {
      clearNotes();
      active = sounding;
      for (const mark of active) {
        const el = mark.el;
        el.classList.add('sounding');
        const box = el.getBBox();
        const halo = document.createElementNS(el.namespaceURI,'rect');
        const width = Math.max(21,box.width+9);
        for (const [key,value] of Object.entries({
          x:box.x+(box.width-width)/2, y:box.y-5, width, height:box.height+10,
          rx:5, class:'note-halo','aria-hidden':'true'
        })) halo.setAttribute(key,value);
        el.before(halo);
        mark.halo = halo;
      }
    }
    preview = true;
    paintKeys(t);
    if (scroll && !gesture && enabled(follow) && rows.length) scrollScore(t);
  }
  function tick() {
    if (counting) {
      const remaining = Math.ceil(anchor-now());
      if (remaining>0) {
        const label = 'Starting in '+remaining;
        if (message.textContent!==label) message.textContent=label;
        frame=requestAnimationFrame(tick);
        return;
      }
      counting=false;
      message.textContent='';
      setAction('Pause');
    }
    const t = cursor();
    paint(t,true);
    if (t < finish()) frame = requestAnimationFrame(tick);
    else {
      // Let scheduled releases and the room decay finish naturally.
      running = false;
      clearInterval(timer);
      sources.clear();
      bus = null;
      elapsed = begin();
      clearNotes();
      if (enabled(repeat)) start(false);
      else setAction('Replay');
    }
  }
  function pause() {
    generation++;
    elapsed = cursor();
    running = loading = counting = false;
    cancelAnimationFrame(frame);
    silence();
    setAction(elapsed > begin() ? 'Resume' : 'Play');
    message.textContent = '';
  }
  async function start(prepare = true) {
    const ticket = ++generation;
    if (elapsed >= finish()) elapsed = begin();
    if (elapsed===begin()) initialView = undefined;
    const delay = prepare && elapsed===begin() ? 5 : 0;
    loading = true;
    setAction('Cancel');
    audioClock = enabled(sound);
    if (audioClock) {
      try {
        if (!context || context.state==='closed') createSpace();
        const ready = context.resume();
        message.textContent = 'Preparing '+instrument+'…';
        const names = [...new Set(notes.map(n=>n.sample))];
        const bank=new Map();
        const missing=[];
        async function worker(){
          while (names.length && ticket===generation) {
            const name=names.shift();
            try {
              bank.set(name,{buffer:await loadSample(name),root:Number(name.split('-')[1])});
            } catch { missing.push(name); }
          }
        }
        let timeout;
        try {
          await Promise.race([
            Promise.all([ready,...Array.from({length:mobile ? 2 : 5},worker)]),
            new Promise((_,reject)=>{ timeout=setTimeout(()=>reject(Error('Audio timeout')),30000); })
          ]);
        } finally { clearTimeout(timeout); }
        if (ticket !== generation) return;
        if (context.state!=='running') throw Error('Audio suspended');
        // A missing sample can use a nearby note of the same instrument.
        // Transpose from its actual root and retry the missing file next play.
        if (!bank.size) throw Error('No samples');
        const available=[...bank.values()];
        for (const name of missing) {
          const pitch=Number(name.split('-')[1]);
          bank.set(name,available.reduce((a,b)=>Math.abs(pitch-a.root)<=Math.abs(pitch-b.root)?a:b));
        }
        anchor = now()+(delay || .12);
        schedule(bank);
      } catch {
        if (ticket !== generation) return;
        pause();
        message.textContent = 'Audio unavailable. Retry or switch Sound off for silent practice.';
        return;
      }
    } else anchor = now()+delay;
    counting = delay>0;
    if (counting) {
      paint(begin(),true);
      clearNotes();
    }
    message.textContent = '';
    setAction(counting ? 'Cancel' : 'Pause');
    loading = false;
    running = true;
    tick();
  }
  function reset() {
    pause();
    elapsed = begin();
    paint(elapsed,false);
    clearNotes();
    setAction('Play');
  }
  play.onclick = () => running || loading ? pause() : start();
  rewind.onclick = () => { reset(); if (enabled(follow)) scrollScore(begin()); };
  repeat.onclick = () => toggle(repeat);
  follow.onclick = () => {
    initialView = undefined;
    toggle(follow);
  };
  sound.onclick = () => {
    const resume = running || loading;
    pause();
    toggle(sound);
    if (resume) start();
  };
  volume.oninput = setVolume;
  let resumeAfterEdit = false;
  function adjust(event) {
    resumeAfterEdit ||= running || loading;
    pause();
    if (event.target===speed) {
      rate = speed.value/100;
      get('rateText').textContent = speed.value+'%';
    } else elapsed = Number(position.value);
    paint(elapsed,event.target===position);
  }
  function commit() {
    if (resumeAfterEdit) start();
    resumeAfterEdit = false;
  }
  position.oninput = speed.oninput = adjust;
  position.onchange = speed.onchange = commit;
  window.addEventListener('resize',() => { initialView = undefined; });
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden && (running || loading)) pause(); });

  return {
    pause,
    toggleKeys() {
      if (!keys.size) buildKeyboard();
      toggle(showKeys);
      updateKeyboard();
      if (rows.length && enabled(follow)) scrollScore(cursor());
    },
    updateKeyboard,
    load(tune, selected, key, hands, descant) {
      if (gesture) gesture.resume=false;
      stopGesture();
      const changed = identity !== key;
      if (changed) {
        pause();
        resumeAfterEdit = false;
        selection = null;
        instrument = selected;
        identity = key;
      }
      updateKeyboard();
      const parts = new Map();

      const seconds = 60/tune.getBpm()/tune.getBeatLength();
      const audio = tune.setUpAudio({});
      notes = audio.tracks.flatMap((track,i) => track.filter(n => n.cmd==='note').map(n => {
        const root = roots[instrument].reduce((a,b) => Math.abs(n.pitch-a)<=Math.abs(n.pitch-b) ? a : b);
        return {start:n.start*seconds,end:(n.start+n.duration)*seconds,pitch:n.pitch,
          velocity:n.volume || 80,bass:i>0,sample:instrument+'-'+root};
      })).sort((a,b)=>a.start-b.start);
      const wasPreview = preview;
      clearNotes();
      marks = [];
      rows = [];
      initialView = undefined;
      const systems = notation.querySelectorAll('.abcjs-staff-wrapper');
      let offset = 0;
      for (const line of tune.lines) {
        if (!line.staff) continue;
        const starts = [];
        let rowEnd = offset;
        const el = systems[rows.length];

        const firstStaff = (descant && hands!=='left') || (hands==='both' && line.staff.length===3) ? 1 : 0;
        for (const [staffIndex,staff] of line.staff.entries()) {
          const part = staffIndex-firstStaff;
          const hand = hands==='both' ? (part%2 ? 'left' : 'right') : hands;
          for (const voice of staff.voices) {
            let start = offset, multiplier = 1;
            let newBar = true;
            for (const n of voice) {
              if (n.el_type==='bar') newBar = true;
              if (n.el_type!=='note') continue;
              if (newBar && voice===line.staff[0].voices[0]) starts.push(start);
              newBar = false;
              const target = n.abselem?.elemset[0];
              const onset = n.midiPitches?.[0]?.start;
              if (target) target.dataset.onset = onset==null ? start : onset*seconds;
              if (selected==='piano' && part>=0 && n.midiPitches) {
                if (!parts.has(part)) parts.set(part,[]);
                for (const tone of n.midiPitches) {
                  parts.get(part).push({hand,pitch:tone.pitch,start:tone.start*seconds,
                    end:(tone.start+tone.duration)*seconds});
                }
              }
              if (n.startTriplet) multiplier = n.tripletMultiplier;
              const end = start+n.duration*seconds*multiplier;
              if (n.endTriplet) multiplier = 1;
              if (target) target.dataset.release = end;
              if (n.pitches && target) marks.push({start:Number(target.dataset.onset),end,el:target});
              start = end;
            }
            rowEnd = Math.max(rowEnd,start);
          }
        }
        if (el) rows.push({starts,start:offset,end:rowEnd,middle:(offset+rowEnd)/2,el});
        offset = rowEnd;
      }
      mapBars();
      suggestFingers(parts);
      keyboardNotes = selected==='clarinet'
        ? notes.map(({start,end,pitch})=>({start,end,pitch,hand:'concert'}))
        : [...parts.values()].flat().sort((a,b)=>a.start-b.start);
      duration = notes.reduce((end,n)=>Math.max(end,n.end),offset);
      drawPassage();
      play.disabled = !notes.length;
      if (changed) reset();
      else if (elapsed || running || wasPreview) paint(cursor(),running || wasPreview);
    }
  };
};
