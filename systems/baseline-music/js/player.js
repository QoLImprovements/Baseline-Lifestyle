// The engraved tune is the source of both concert-pitch audio and row timings.
// ABCJS supplies whole-note units, including ties and the pickup.
window.createScorePlayer = function (reader, notation) {
  'use strict';
  const get = id => reader.querySelector('#'+id);
  const [play, rewind, sound, follow, repeat, volume, speed, position, clock, message, transport] =
    ['perform','rewind','sound','follow','repeat','volume','rate','position','clock','audioMessage','transport'].map(get);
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

  const bar = get('bar'), keyboard = get('keyboard'), showKeys = get('showKeys');
  const keys = new Map(), lit = new Set();
  let bars = [], keyboardNotes = [], preview = false;

  function buildKeyboard() {
    let whites = 0;
    for (let pitch=21; pitch<=108; pitch++) {
      const black = [1,3,6,8,10].includes(pitch%12);
      const key = document.createElement('span');
      key.className = black ? 'black' : 'white';
      key.style.left = (whites-(black ? .33 : 0))*100/52+'%';
      if (!black) whites++;
      if (pitch===60) key.dataset.middle = 'C4';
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

  function clearKeys() {
    for (const key of lit) {
      delete key.dataset.hand;
      key.textContent = '';
    }
    lit.clear();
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

  function seek(t) {
    const resume = running || loading;
    pause();
    elapsed = t;
    initialView = undefined;
    paint(t,true);
    play.textContent = 'Play';
    if (resume) start(false);
  }
  notation.addEventListener('click',event=>{
    const target = event.target.closest('[data-onset]');
    if (target) seek(Number(target.dataset.onset));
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
        if (start>through) break;
        index++;
        const when=Math.max(anchor,start,clock+.005);
        const length=anchor+(n.end-elapsed)/rate-when;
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
      const end = when+length+(wind ? .014 : Math.min(.4,length*.55));
      gain.exponentialRampToValueAtTime(.0001,end);
      source.start(when);
      source.stop(end+.01);
      sources.add(source);
      source.onended=()=>{ sources.delete(source); source.disconnect(); };
    }
  }

  const time = s => Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const now = () => audioClock ? context.currentTime : performance.now()/1000;
  const cursor = () => running ? Math.min(duration,elapsed+Math.max(0,now()-anchor)*rate) : elapsed;
  function clearNotes() {
    for (const mark of active) {
      mark.el.classList.remove('sounding');
      mark.halo?.remove();
    }
    active = [];
    preview = false;
    clearKeys();
  }

  function scrollScore(t) {
    // Use actual system positions after responsive engraving. Keep the first
    // system still for half its playing time, then ease into a continuous pan.
    const host = reader.matches(':fullscreen,.expanded') ? reader : reader.closest('.bl-scroll');
    const scroller = host && host.scrollHeight > host.clientHeight && getComputedStyle(host).overflowY !== 'visible'
      ? host : document.scrollingElement;
    const top = scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;
    const inset = getComputedStyle(transport).position === 'sticky' ? transport.offsetHeight : 0;
    const room = scroller.clientHeight-inset;
    const first = rows[0].el.getBoundingClientRect();
    const target = Math.max(12,(room-first.height)*.5);
    const origin = first.top-top-inset;
    if (initialView === undefined) {
      initialView = origin >= 0 && origin+first.height <= room ? origin : target;
    }
    // Pass each row near the centre at its musical midpoint. Match velocity
    // across unequal rows with monotone cubic interpolation, easing only at
    // the two ends. All positions are absolute so frame drops cannot add drift.
    let index = 0;
    while (index+1 < rows.length && rows[index+1].middle <= t) index++;
    const point = i => rows[i].el.getBoundingClientRect().top - (i ? target : initialView);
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
    clock.textContent = time(t/rate)+' / '+time(duration/rate);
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
    const index = bars.findLastIndex(start=>start<=t+.0001);
    if (index>=0 && bar.options[0].text!==('Bar '+(index+1))) bar.options[0].text = 'Bar '+(index+1);
    if (scroll && enabled(follow) && rows.length) scrollScore(t);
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
      play.textContent='Pause';
    }
    const t = cursor();
    paint(t,true);
    if (t < duration) frame = requestAnimationFrame(tick);
    else {
      // Let scheduled releases and the room decay finish naturally.
      running = false;
      clearInterval(timer);
      sources.clear();
      bus = null;
      elapsed = 0;
      clearNotes();
      if (enabled(repeat)) start(false);
      else play.textContent = 'Replay';
    }
  }
  function pause() {
    generation++;
    elapsed = cursor();
    running = loading = counting = false;
    cancelAnimationFrame(frame);
    silence();
    play.textContent = elapsed > 0 ? 'Resume' : 'Play';
    message.textContent = '';
  }
  async function start(prepare = true) {
    const ticket = ++generation;
    if (elapsed >= duration) elapsed = 0;
    if (!elapsed) initialView = undefined;
    const delay = prepare && !elapsed ? 5 : 0;
    loading = true;
    play.textContent = 'Cancel';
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
      paint(0,true);
      clearNotes();
    }
    message.textContent = '';
    play.textContent = counting ? 'Cancel' : 'Pause';
    loading = false;
    running = true;
    tick();
  }
  function reset() {
    pause();
    elapsed = 0;
    paint(0,false);
    clearNotes();
    play.textContent = 'Play';
  }
  play.onclick = () => running || loading ? pause() : start();
  rewind.onclick = () => { reset(); if (enabled(follow)) scrollScore(0); };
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
      keyboard.hidden = !enabled(showKeys);
      initialView = undefined;
      if (preview) paintKeys(cursor());
      if (rows.length && enabled(follow)) scrollScore(cursor());
    },
    seekBar() {
      const index = bar.selectedIndex-1;
      if (index<0) return;
      bar.selectedIndex = 0;
      seek(bars[index]);
      if (!enabled(follow) && rows.length) scrollScore(elapsed);
    },
    load(tune, selected, key, hands, descant) {
      const changed = identity !== key;
      if (changed) {
        pause();
        resumeAfterEdit = false;
        instrument = selected;
        identity = key;
      }
      showKeys.hidden = selected!=='piano';
      keyboard.hidden = showKeys.hidden || !enabled(showKeys);
      const parts = new Map();
      bars = [];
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
              if (newBar && voice===line.staff[0].voices[0]) bars.push(start);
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
              if (n.pitches && target) marks.push({start:Number(target.dataset.onset),end,el:target});
              start = end;
            }
            rowEnd = Math.max(rowEnd,start);
          }
        }
        if (el) rows.push({middle:(offset+rowEnd)/2,el});
        offset = rowEnd;
      }
      const currentBar = new Option('Bar 1','');
      currentBar.hidden = currentBar.disabled = true;
      bar.replaceChildren(currentBar,...bars.map((_,i)=>new Option('Bar '+(i+1),i)));
      bar.selectedIndex = 0;
      suggestFingers(parts);
      keyboardNotes = [...parts.values()].flat().sort((a,b)=>a.start-b.start);
      duration = notes.reduce((end,n)=>Math.max(end,n.end),offset);
      position.max = duration;
      play.disabled = !notes.length;
      if (changed) reset();
      else if (elapsed || running || wasPreview) paint(cursor(),running || wasPreview);
    }
  };
};
