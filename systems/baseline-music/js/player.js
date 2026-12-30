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
  let context, output, room, bus, sources = [];
  let identity, instrument, notes, rows, marks, duration, active = [];
  let elapsed = 0, rate = 1, anchor = 0, running = false, loading = false;
  let initialView, counting = false;
  let frame, generation = 0, audioClock = false;

  function setVolume() {
    if (context) output.gain.setTargetAtTime((volume.value/100)**1.5,context.currentTime,.015);
  }
  function createSpace() {
    context = new AudioContext();
    output = context.createGain();
    const limit = context.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.ratio.value = 5;
    output.connect(limit).connect(context.destination);
    setVolume();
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
        }).then(bytes => context.decodeAudioData(bytes))
        .catch(error => { buffers.delete(name); throw error; });
      buffers.set(name,request);
    }
    return buffers.get(name);
  }

  function silence() {
    if (!bus) return;
    const end = context.currentTime+.035;
    bus.gain.linearRampToValueAtTime(0,end);
    for (const source of sources) source.stop(end);
    sources = [];
    bus = null;
  }

  function schedule(bank) {
    const wind = instrument === 'clarinet';
    bus = context.createGain();
    bus.connect(output);
    bus.connect(room);
    for (const n of notes) {
      if (n.end <= elapsed) continue;
      const when = anchor+Math.max(0,n.start-elapsed)/rate;
      const length = (n.end-Math.max(n.start,elapsed))/rate;
      const source = context.createBufferSource();
      source.buffer = bank.get(n.sample);
      source.playbackRate.value = 2**((n.pitch-n.root)/12);
      if (wind) {
        source.loop = true;
        source.loopStart = 1.5;
        source.loopEnd = 5.8;
      }
      const envelope = context.createGain();
      const pan = context.createStereoPanner();
      pan.pan.value = wind ? 0 : Math.max(-.32, Math.min(.32, (n.pitch-60)*.015));
      source.connect(envelope).connect(pan).connect(bus);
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
      sources.push(source);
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
      sources = [];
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
        if (!context) createSpace();
        const ready = context.resume();
        message.textContent = 'Preparing '+instrument+'…';
        const names = [...new Set(notes.map(n=>n.sample))];
        const samples = await Promise.all([ready,...names.map(loadSample)]);
        if (ticket !== generation) return;
        anchor = now()+(delay || .075);
        schedule(new Map(names.map((name,i)=>[name,samples[i+1]])));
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
          velocity:n.volume || 80,bass:i>0,root,sample:instrument+'-'+root};
      }));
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

        for (const voice of line.staff.flatMap(staff=>staff.voices)) {
          let start = offset, multiplier = 1;
          for (const n of voice) {
            if (n.el_type!=='note') continue;
            if (n.startTriplet) multiplier = n.tripletMultiplier;
            const end = start+n.duration*seconds*multiplier;
            if (n.endTriplet) multiplier = 1;
            if (n.pitches) marks.push({start,end,el:n.abselem.elemset[0]});
            start = end;
          }
          rowEnd = Math.max(rowEnd,start);
        }
        if (el) rows.push({middle:(offset+rowEnd)/2,el});
        offset = rowEnd;
      }
      duration = notes.reduce((end,n)=>Math.max(end,n.end),offset);
      position.max = duration;
      play.disabled = !notes.length;
      if (changed) reset();
      else if (elapsed || running) paint(cursor(),running);
    }
  };
};
