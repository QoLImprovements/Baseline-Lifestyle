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
    const sounding = marks.filter(mark => mark.start<=t && t<mark.end);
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
    load(tune, selected, key) {
      const changed = identity !== key;
      if (changed) {
        pause();
        resumeAfterEdit = false;
        instrument = selected;
        identity = key;
      }
      const seconds = 60/tune.getBpm()/tune.getBeatLength();
      const audio = tune.setUpAudio({});
      notes = audio.tracks.flatMap((track,i) => track.filter(n => n.cmd==='note').map(n => {
        const root = roots[instrument].reduce((a,b) => Math.abs(n.pitch-a)<=Math.abs(n.pitch-b) ? a : b);
        return {start:n.start*seconds,end:(n.start+n.duration)*seconds,pitch:n.pitch,
          velocity:n.volume || 80,bass:i>0,sample:instrument+'-'+root};
      })).sort((a,b)=>a.start-b.start);
      clearNotes();
      marks = [];
      rows = [];
      initialView = undefined;
      const systems = notation.querySelectorAll('.abcjs-staff-wrapper');
      let offset = 0, rowSeconds = seconds;
      for (const line of tune.lines) {
        if (!line.staff) continue;
        let rowEnd = offset;
        const changes = new Map();
        const el = systems[rows.length];

        for (const voice of line.staff.flatMap(staff=>staff.voices)) {
          let start = offset, multiplier = 1, unitSeconds = rowSeconds, beat = 0;
          for (const n of voice) {
            // ABCJS already scales audio events at inline tempo changes.
            if (n.el_type==='tempo' && n.bpm && n.duration?.[0]) {
              changes.set(beat,60/n.bpm/n.duration[0]);
            }
            if (n.el_type!=='note') continue;
            if (n.startTriplet) multiplier = n.tripletMultiplier;
            unitSeconds = changes.get(beat) || unitSeconds;
            const end = start+n.duration*unitSeconds*multiplier;
            beat += n.duration*multiplier;
            if (n.endTriplet) multiplier = 1;
            if (n.pitches) marks.push({start,end,el:n.abselem.elemset[0]});
            start = end;
          }
          rowEnd = Math.max(rowEnd,start);
        }
        if (el) rows.push({middle:(offset+rowEnd)/2,el});
        offset = rowEnd;
        for (const value of changes.values()) rowSeconds = value;
      }
      duration = notes.reduce((end,n)=>Math.max(end,n.end),offset);
      position.max = duration;
      play.disabled = !notes.length;
      if (changed) reset();
      else if (elapsed || running) paint(cursor(),running);
    }
  };
};
