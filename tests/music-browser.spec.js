const { test, expect } = require('@playwright/test');
const {readFileSync}=require('node:fs');
const review=require('../systems/baseline-music/reviewed.json');
const route = '/baseline-music/system';

async function expectMusicBackground(page) {
  const ink = selector => page.locator(selector).evaluate(el => getComputedStyle(el).fill);
  expect(await ink("#bl-beats-toggle svg")).toBe(await ink("#bl-contact-toggle svg"));
  const selected = page.locator('#instrument option:checked');
  await expect(selected).toHaveCSS('background-image','none');
  await expect(selected).toHaveCSS('background-color','rgb(255, 204, 80)');
  await expect(selected).toHaveCSS('color','rgb(45, 16, 46)');
  const gradient = selector => page.locator(selector).evaluate(el => getComputedStyle(el).backgroundImage);
  const header = await gradient('.hero');
  expect(header).toMatch(/^linear-gradient\(90deg,/);
  expect(await gradient('.bl-homebar')).toBe(header);
  expect(await gradient('body')).toBe(header);
  for (const selector of ['#musicLibrary', '#bl-pages-toggle', '.bl-pages-menu', '#category', '#perform', '#expand']) {
    expect(await gradient(selector)).toBe(header);
  }
  for(const selector of ['#reader','#hymns']) {
    expect(await gradient(selector)).not.toBe(header);
  }
}

for (const width of [390,820,1440]) {
  test('Music library, practice controls and history at ' + width, async ({page}) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({width,height:850});
    await page.goto('/');
    await expect(page.locator('.card--music')).toHaveCount(0);
    await expect(page.locator('#bl-communal-toggle,#bl-communal-menu')).toHaveCount(0);
    await page.route('**/sitewide/api/protected_access.php', req=>req.fulfill({json:{
      ok:true,section:'recipe_box',redirect:'/baseline-recipe-box/recipes'
    }}));
    if(width<=900){
      await page.click('#bl-mobile-actions-toggle');
      await page.locator('#bl-mobile-actions-menu').getByText('Protected sections',{exact:true}).click();
    } else await page.click('#blProtectedKey');
    await expect(page.locator('#blProtectedChoices')).toBeHidden();
    await page.fill('#blProtectedCode','1234');
    await page.click('#blProtectedSubmit');
    await expect(page.locator('#blProtectedChoices button')).toHaveText(['The Music Room','The Family Kitchen']);
    await page.getByRole('button',{name:'The Music Room',exact:true}).click();
    await expect(page).toHaveURL(new RegExp(route+'$'));
    await expect(page.locator('#reader')).toBeHidden();
    await expect(page.locator('#notation svg')).toHaveCount(0);
    await expect(page.locator('#library a').first()).toBeVisible();
    const entries=await page.locator('#library a').evaluateAll(links=>links.map(a=>a.getBoundingClientRect()));
    expect(entries.every((r,i)=>!i || (r.left===entries[0].left && r.top>=entries[i-1].bottom))).toBe(true);
    await expectMusicBackground(page);
    await expect(page.locator('#hands')).toHaveValue('both');
    await expect(page.locator('#bl-pages-toggle')).toContainText('The Music Room');
    await expect(page).toHaveTitle('The Music Room');
    await expect(page.locator('h1.title')).toHaveText('The Music Room');
    await expect(page.locator('.bl-pages-menu a[href="/baseline-music/system"]')).toHaveCount(1);
    await expect(page.locator('#category option')).toHaveText(['All categories','Classical','Hymns','Video Game Music']);
    await page.selectOption('#category','Classical');
    await expect(page.locator('#group option')).toHaveText(['All subcategories','Arias and Songs','Concertos','Dances and Marches','Serenades and Romances']);
    await page.selectOption('#group','Concertos');
    await expect(page.locator('#library strong')).toHaveText(['Andante · Violin Concerto, Op. 64','Theme · Concerto for Oboe and Strings']);
    await page.selectOption('#group','');
    await page.fill('#searchMusic','valse');
    await page.locator('#library a').click();
    await expect(page.locator('#notation svg')).toBeVisible();
    await expect(page.locator('#hymns')).toBeHidden();
    await page.click('#musicLibrary');
    await expect(page.locator('#searchMusic')).toHaveValue('valse');
    await expect(page.locator('#category')).toHaveValue('Classical');
    await page.locator('#library a').click();
    await expect(page.locator('#pieceTitle')).toHaveText('Valse lente, Op. 33');
    await page.click('#controlsToggle');
    const selected=await page.locator('#level option').last().getAttribute('value');
    await page.selectOption('#level',selected);
    await page.selectOption('#hands','left');
    await expect(page.locator('.abcjs-v1')).toHaveCount(0);
    await expect(page.locator('.abcjs-v2')).toHaveCount(0);
    await page.reload();
    await expectMusicBackground(page);
    await expect(page.locator('#level')).toHaveValue(selected);
    await expect(page.locator('#hands')).toHaveValue('left');
    await page.click('#controlsToggle');
    await page.selectOption('#hands','right');
    await page.goBack();
    await expect(page.locator('#hands')).toHaveValue('left');
    await page.goForward();
    await expect(page.locator('#hands')).toHaveValue('right');
    await page.selectOption('#instrument','clarinet');
    await expect(page.locator('#hands')).toBeHidden();
    await expect(page.locator('#notation svg')).toBeVisible();
    await page.click('#expand');
    await expect(page.locator('#expand')).toHaveText('Exit fullscreen');
    await page.click('#expand');
    await expect(page.locator('#expand')).toHaveText('Fullscreen');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test('Withdrawn scores have no entry or fallback playback, including old links',async({page})=>{
  await page.goto(route);
  for(const slug of ['la-campanella','ah-vous-dirai-je-maman','ode-to-joy','largo-new-world-symphony',
    'morning-mood','berceuse-in-d-flat-major','piano-sonata-in-c-major-k-545']){
    await expect(page.locator('#library a[href*="piece='+slug+'"]')).toHaveCount(0);
    await page.goto(route+'?piece='+slug+'&view=print');
    await expect(page.locator('#missingScore')).toBeVisible();
    await expect(page.locator('#reader')).toBeHidden();
    await expect(page.locator('#printedPages img')).toHaveCount(0);
  }
  await page.locator('#library a').first().click();
  await expect(page.locator('#missingScore')).toBeHidden();
  await expect(page.locator('#notation svg')).toBeVisible();
});

test('A rejected score file leaves no playable fallback',async({page})=>{
  await page.route('**/systems/baseline-music/js/hymns.js*',r=>r.fulfill({status:503,body:''}));
  await page.goto(route);
  await expect(page.locator('#missingScore')).toContainText('library is unavailable');
  await expect(page.locator('#reader')).toBeHidden();
  await expect(page.locator('#library a')).toHaveCount(0);
});

test('The published catalogue contains exactly the reviewed scores and renders every level',async({page})=>{
  await page.goto(route);
  const titles=await page.evaluate(()=>window.baselineHymns.map(h=>h.title));
  expect(titles).toEqual(review.scores.map(item=>item.title));
  await expect(page.locator('#library a')).toHaveCount(titles.length);
  await checkLevels(page,titles.length);
});

test('Removed scores cannot be selected through old links',async({page})=>{
  await page.goto(route);
  const window={baselineHymns:[]};
  require('node:vm').runInNewContext(readFileSync('tests/support/withdrawn-music.js','utf8'),{window});
  const slugs=window.baselineHymns.map(h=>h.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-'));
  expect(slugs).toHaveLength(54);
  const blocked=await page.evaluate(slugs=>slugs.every(slug=>{
    history.replaceState(null,'','?piece='+slug+'&view=print');
    dispatchEvent(new PopStateEvent('popstate'));
    return !document.querySelector('#missingScore').hidden && document.querySelector('#reader').hidden &&
      !document.querySelector('#printedPages img') && ![...document.querySelectorAll('#library a')].some(a=>new URL(a.href).searchParams.get('piece')===slug);
  }),slugs);
  expect(blocked).toBe(true);
});

async function checkLevels(page,count){
  test.setTimeout(240000);
  await expect(page.locator('#system input[type=file],#system iframe')).toHaveCount(0);
  expect(await page.locator('#library a').count()).toBe(count);
  const issues = await page.evaluate(()=>{
    const warnings = [];
    const original = ABCJS.renderAbc;
    ABCJS.renderAbc = function (target,abc,options) {
      const tunes = original(target,abc,options);
      const tune = tunes[0];
      if (tune.warnings || !target.querySelector('svg')) warnings.push([abc,tune.warnings]);
      // ABC lyric rows follow the notes, including the closing barline.
      const music=abc.split('\n').filter(line=>!line.startsWith('w:')).join('\n').trimEnd();
      if(!music.endsWith('|]')) warnings.push(['missing final bar',music.slice(-65)]);
      const work=window.baselineHymns.find(h=>h.title===document.getElementById('pieceTitle').textContent);
      const edition=work.parts || (document.getElementById('instrument').value==='piano' &&
        work.edition?.value===Number(document.getElementById('level').value));
      const active=work.parts?.[document.getElementById('instrument').value]
        .find(part=>part.value===Number(document.getElementById('level').value)) || work.edition;
      const ending=edition ? work.edition.amenBars||0 : 0;
      const bars=edition ? active.right.length : work.tune.split('|').length;
      const expectedBars=(bars-ending)*(work.verses||1)+ending;
      if(!edition && !work.verses && !work.credit){
        const tracks=tune.setUpAudio({}).tracks.filter(track=>track.some(e=>e.cmd==='note'));
        const expected=work.tune.split('|').length*Number(work.metre.split('/')[0])/Number(work.metre.split('/')[1]);
        const duration=tune.lines.flatMap(line=>line.staff[0].voices[0])
          .filter(e=>e.el_type==='note').reduce((total,e)=>total+e.duration,0);
        if(duration!==expected || tracks.length!==(document.getElementById('instrument').value==='piano'?2:1))
          warnings.push([work.title,'incomplete playback',duration,tracks.length]);
      }
      if(edition && (active.alto || active.tenor)){
        const tracks=tune.setUpAudio({}).tracks.filter(track=>track.some(e=>e.cmd==='note'));
        if(tracks.length!==(2+Number(!!active.alto)+Number(!!active.tenor)+Number(!!active.descant))) warnings.push([work.title,'audio tracks',tracks.length]);
      }
      const actualBars=tune.lines.reduce((n,l)=>n+l.staff[0].voices[0].filter(e=>e.el_type==='bar').length,0);
      if(actualBars!==expectedBars) warnings.push([work.title,expectedBars,actualBars]);
      const wind = document.getElementById('instrument').value === 'clarinet';
      if(wind){
        const concert=abc.match(/^K:(\S+)/m)[1];
        const written=tune.lines[0].staff[0].key;
        const expected={Am:'B',C:'D',D:'E',Eb:'F',Db:'Eb',Bb:'C',E:'F#',F:'G',G:'A',A:'B'}[concert];
        if(written.root+(written.acc||'')!==expected) warnings.push([concert,written,expected]);
      }
      for (const line of tune.lines) {
        if (line.staff.length !== (wind ? 1 : active?.secondRight ? 4 : edition && (work.edition.voice || active.descant) ? 3 : 2)) warnings.push('staff count');
        const durations = line.staff.flatMap(staff=>staff.voices).map(voice=>{
          let scale=1, total=0;
          for(const note of voice){
            if(note.el_type!=='note') continue;
            if(note.startTriplet) scale=note.tripletMultiplier;
            total+=note.duration*scale;
            if(note.endTriplet) scale=1;
          }
          return total;
        });
        if(durations.some(n=>!Number.isFinite(n) || Math.abs(n-durations[0])>1e-9))
          warnings.push(['unequal staves',work.title,durations]);
      }
      return tunes;
    };
    for (const instrument of ['piano','clarinet']) {
      const control = document.getElementById('instrument');
      control.value = instrument;
      const links = [...document.querySelectorAll('#library a')];
      for (const link of links) {
        const url = new URL(link.href);
        const value = url.searchParams.get('piece');
        url.searchParams.set('instrument',instrument);
        history.replaceState(null,'',url);
        dispatchEvent(new PopStateEvent('popstate'));
        if (control.value!==instrument) warnings.push(['instrument',value]);
        if(!document.querySelector('#notation svg') || !document.querySelector('#transport').offsetHeight ||
           !document.querySelector('#level option')) warnings.push(['missing in-page score',value]);
        const level = document.getElementById('level');
        const levels=[...level.options].map(o=>o.value);
        // Spinach Rag has one reviewed edition for each instrument.
        const single = value==='spinach-rag' ? (instrument==='piano' ? '25' : '21') : null;
        if (new Set(levels).size!==levels.length ||
            (single ? levels.length!==1 || levels[0]!==single : levels.length<3)) {
          warnings.push(['levels',value,instrument,levels]);
        }
        for (const number of [...level.options].map(o=>o.value)) {
          level.value = number;
          level.onchange();
        }
      }
    }
    return warnings.slice(0,2);
  });
  expect(issues).toEqual([]);
}

test('Home and Music have visible navigation before scripts run',async ({browser,baseURL})=>{
  for (const width of [390,1440]) {
    const page = await browser.newPage({baseURL,javaScriptEnabled:false,viewport:{width,height:900}});
    await page.goto('/');
    await expect(page.locator('#bl-communal-menu,a[href="/baseline-music/system"]')).toHaveCount(0);
    await page.goto(route);
    await expect(page.locator('#musicLibrary')).toHaveText('Music Library');
    await expect(page.locator('#musicLibrary')).toBeVisible();
    await expect(page.locator('#system')).toHaveCSS('opacity','1');
    await expect(page.locator('#system')).toHaveCSS('transform','none');
    await expect(page.locator('#hymns h2')).toBeVisible();
    await page.close();
  }
});

// Exercise historical score features without shipping test material to readers.
test.describe('Offline score fixtures',()=>{
  test.beforeEach(async({page})=>{
    const body=['systems/baseline-music/js/hymns.js','tests/support/withdrawn-music.js']
      .map(file=>readFileSync(file,'utf8')).join('\n');
    await page.route('**/systems/baseline-music/js/hymns.js*',req=>req.fulfill({body,contentType:'application/javascript'}));
  });

  test('All regression scores render for both instruments',async({page})=>{
    await page.goto(route);
    await checkLevels(page,review.scores.length+54);
  });

test('Player follows score time, isolates hands and uses concert pitch for B♭ clarinet', async ({page})=>{
  await page.addInitScript(()=>{
    window.played = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args){
      // Capture the opening batch before later scheduler ticks can add notes.
      // The position poll can resolve at different times for each hand.
      if (!window.played.length) {
        queueMicrotask(() => { window.opening = window.played.slice(); });
      }
      window.played.push([this.playbackRate.value,this.buffer.duration]);
      return start.apply(this,args);
    };
  });
  await page.goto(route+'?piece=amazing-grace');
  const play = page.locator('#perform');
  await expect(play).toBeEnabled();
  const option = page.locator('#level option:not(:checked)').last();
  await expect(page.locator('#level option:checked')).toHaveCSS('background-color','rgb(255, 204, 80)');
  await expect(option).toHaveCSS('background-color','rgb(45, 16, 46)');
  await expect(option).toHaveCSS('color','rgb(255, 228, 173)');
  await expect(page.locator('.paper')).toHaveCSS('background-color','rgb(244, 213, 161)');
  const perform = async ()=>{
    await page.evaluate(()=>{ window.played = []; window.opening = []; });
    await play.click();
    await expect(play).toHaveText('Pause');
    await expect.poll(()=>page.locator('#position').evaluate(e=>e.valueAsNumber)).toBeGreaterThan(.12);
    const {played, opening} = await page.evaluate(()=>({played:window.played, opening:window.opening}));
    expect(played.length).toBeGreaterThan(0);
    expect(played.every(([,duration])=>duration > 6)).toBeTruthy();
    await play.click();
    await expect(play).toHaveText('Resume');
    expect(opening.length).toBeGreaterThan(0);
    return opening;
  };
  const both = await perform();
  await page.click('#controlsToggle');
  await page.selectOption('#hands','left');
  const left = await perform();
  await page.selectOption('#hands','right');
  const right = await perform();
  const bySample = (a,b) => a[0]-b[0] || a[1]-b[1];
  expect([...left,...right].sort(bySample)).toEqual(both.sort(bySample));
  await page.selectOption('#instrument','clarinet');
  const wind = await perform();
  // The first sounding G3 (55) uses the F3 sample (53).
  expect(wind[0][0]).toBeCloseTo(2**(2/12),4);
  await page.click('#rewind');
  await expect(play).toHaveText('Play');
  await expect(page.locator('#position')).toHaveValue('0');
});

test('Silent practice holds the first line then scrolls continuously at the chosen speed', async ({page})=>{
  await page.setViewportSize({width:900,height:650});
  await page.goto(route+'?piece=silent-night');
  await page.click('#expand');
  await expect(page.locator('#expand')).toHaveText('Exit fullscreen');
  await page.click('#controlsToggle');
  await page.click('#sound');
  await page.locator('#rate').press('End');
  await page.click('#controlsToggle');
  await expect(page.locator('#rateText')).toHaveText('150%');
  await page.click('#perform');
  const pos = () => page.locator('#position').evaluate(e=>e.valueAsNumber);
  const y = () => page.locator('#reader').evaluate(e=>e.scrollTop);
  await expect.poll(pos).toBeGreaterThan(.25);
  const first = await y();
  await expect.poll(pos).toBeGreaterThan(1.2);
  expect(Math.abs(await y()-first)).toBeLessThanOrEqual(1);
  await expect.poll(y,{timeout:7000}).toBeGreaterThan(first+10);
  const moving = await y();
  await expect.poll(y).toBeGreaterThan(moving+8);
  await page.click('#controlsToggle');
  await page.click('#follow');
  await page.click('#controlsToggle');
  const frozen = await y();
  const before = await pos();
  await expect.poll(pos).toBeGreaterThan(before+.4);
  expect(await y()).toBe(frozen);
  await page.click('#perform');
  await expect(page.locator('#perform')).toHaveText('Resume');
  await page.click('#rewind');
  await expect(page.locator('#position')).toHaveValue('0');
});

test('Original restores both hands and the selected score, after switching arrangements',async({page})=>{
  await page.goto(route+'?piece=fur-elise');
  await expect(page.locator('#level option:checked')).toHaveText('18 (Original)');
  await expect(page.locator('#notation svg')).toBeVisible();
  await page.click('#controlsToggle');
  await page.selectOption('#level','16');
  await page.selectOption('#hands','left');
  await page.click('#original');
  await expect(page.locator('#hands')).toHaveValue('both');
  await expect(page.locator('#level')).toHaveValue('18');
  await page.reload();
  await expect(page.locator('#level')).toHaveValue('18');
  await page.click('#musicLibrary');
  await page.selectOption('#category','Classical pieces');
  await page.selectOption('#group','Piano repertoire');
  await page.fill('#searchMusic','Prelude in C major');
  await page.locator('#library a').click();
  await expect(page.locator('#pieceTitle')).toHaveText('Prelude in C major');
  await expect(page.locator('#notation svg')).toBeVisible();
  await expect(page.locator('#transport')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#searchMusic')).toHaveValue('Prelude in C major');
  await page.goBack();
  await expect(page.locator('#notation svg')).toBeVisible();
  await expect(page.locator('#level')).toHaveValue('18');
});

test('Old practice links restore complete versions and both hands on reset',async({page})=>{
  await page.goto(route+'?piece=fur-elise&level=5&hands=right');
  await expect(page.locator('#level option:checked')).toHaveText('18 (Original)');
  await expect(page.locator('#scope')).toContainText('Both repeats');
  await page.click('#controlsToggle');
  await page.selectOption('#level','12');
  await page.click('#original');
  await expect(page.locator('#level')).toHaveValue('18');
  await page.goto(route+'?piece=silent-night&level=9&hands=right');
  await page.click('#controlsToggle');
  await expect(page.locator('#level')).toHaveAttribute('title',/Melodic variation/);
  await expect(page.locator('#hands')).toHaveValue('right');
  await page.click('#original');
  await expect(page.locator('#level option:checked')).toContainText('(Original)');
  await expect(page.locator('#hands')).toHaveValue('both');
});

test('Five-second preparation cancels cleanly, highlights notes and resumes immediately',async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await page.goto(route+'?piece=silent-night');
  await page.click('#controlsToggle');
  await page.click('#sound');
  await page.click('#controlsToggle');
  const play=page.locator('#perform'), status=page.locator('#audioMessage');
  const halo=page.locator('#notation .note-halo');
  await play.click();
  await expect(status).toHaveText('Starting in 5');
  await expect(page.locator('#position')).toHaveValue('0');
  await expect(halo).toHaveCount(0);
  await play.click();
  await expect(status).toBeEmpty();
  await expect(play).toHaveText('Play');
  const then=Date.now();
  await play.click();
  await expect(status).toHaveText('Starting in 1');
  await expect(page.locator('#position')).toHaveValue('0');
  await expect(halo.first()).toBeVisible();
  expect(Date.now()-then).toBeGreaterThanOrEqual(4900);
  await expect(halo).toHaveCount(4);
  await play.click();
  await play.click();
  await expect(play).toHaveText('Pause',{timeout:1200});
  await expect(status).toBeEmpty();
  await page.click('#rewind');
  await expect(halo).toHaveCount(0);
});

test('Full printed piano scores stay in the reader and restore the practice version',async({page})=>{
  await page.route('**/scores.php?page=*',route=>{
    const id=new URL(route.request().url()).searchParams.get('page');
    if(!/^[a-z]+-[0-9]+$/.test(id)) return route.abort();
    return route.fulfill({path:'systems/baseline-music/editions/'+id+'.png',contentType:'image/png'});
  });
  for(const width of [360,1280]){
    await page.setViewportSize({width,height:760});
    await page.goto(route+'?piece=fur-elise');
    await page.click('#controlsToggle');
    await page.click('#facsimile');
    await expect(page.locator('#perform')).toBeHidden();
    await expect(page.locator('#printedPages img')).toHaveCount(6);
    await page.reload();
    const last=page.locator('#printedPages img').last();
    await last.scrollIntoViewIfNeeded();
    await expect.poll(()=>last.evaluate(el=>el.naturalWidth)).toBe(1740);
    await page.click('#zoomScore');
    await expect(page.locator('#zoomScore')).toHaveAttribute('aria-pressed','true');
    await page.click('#practice');
    await expect(page.locator('#notation svg')).toBeVisible();
    await expect(page.locator('#perform')).toBeEnabled();
  }
});

test('The last bar plays through before Replay and the release is left intact',async({page})=>{
  await page.addInitScript(()=>{
    window.stops=[];
    const stop=AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.stop=function(...args){
      window.stops.push(args[0]);
      return stop.apply(this,args);
    };
  });
  await page.goto(route+'?piece=prelude-in-c-major');
  await page.locator('#position').evaluate(input=>{
    input.value=Number(input.max)-1.2;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
  });
  await page.click('#perform');
  await expect(page.locator('#perform')).toHaveText('Pause');
  const scheduled=await page.evaluate(()=>window.stops.slice());
  expect(scheduled.length).toBeGreaterThan(0);
  await expect(page.locator('#perform')).toHaveText('Replay');
  expect(await page.evaluate(()=>window.stops)).toEqual(scheduled);
  await expect(page.locator('.note-halo')).toHaveCount(0);
  await page.click('#perform');
  await expect(page.locator('#audioMessage')).toHaveText('Starting in 5');
});

test('Verses follow the score, playback clock and practice link',async({page})=>{
  await page.goto(route+'?piece=lavender-s-blue');
  const verses=page.locator('#verses');
  const duration=()=>page.locator('#position').evaluate(input=>Number(input.max));
  await expect(verses).toHaveValue('all');
  await expect(page.locator('#scope')).toContainText('All 3 verses');
  expect(await duration()).toBeCloseTo(3*24*60/84);
  await page.click('#controlsToggle');
  await verses.selectOption('one');
  await expect(page).toHaveURL(/verses=one/);
  expect(await duration()).toBeCloseTo(24*60/84);
  await page.reload();
  await expect(verses).toHaveValue('one');
  await page.click('#controlsToggle');
  await page.selectOption('#instrument','clarinet');
  expect(await duration()).toBeCloseTo(24*60/84);
  await page.click('#original');
  await expect(verses).toHaveValue('all');
  expect(await duration()).toBeCloseTo(3*24*60/84);
  await page.goBack();
  await expect(verses).toHaveValue('one');
  await page.goto(route+'?piece=hosanna');
  expect(await duration()).toBeCloseTo(170);
  await page.click('#controlsToggle');
  await verses.selectOption('one');
  expect(await duration()).toBeCloseTo(42.5);
  await page.goto(route+'?piece=hickory-dickory-dock');
  await page.click('#controlsToggle');
  await expect(verses).toBeHidden();
});

test('Brahms retains the piano introduction before the vocal pickup',async({page})=>{
  await page.goto(route+'?piece=wiegenlied-brahms-lullaby');
  await page.click('#controlsToggle');
  await expect(page.locator('#level')).toHaveAttribute('title',/Voice and piano/);
  const seconds=()=>page.locator('#position').evaluate(input=>Number(input.max));
  expect(await seconds()).toBeCloseTo(90);
  await page.selectOption('#verses','one');
  expect(await seconds()).toBeCloseTo(45);
  await page.selectOption('#hands','left');
  expect(await seconds()).toBeCloseTo(45);
});

test('Hymn endings play once after the selected verses',async({page})=>{
  for(const [slug,beats,close,tempo,count] of [
    ['silent-night',24,4,52,3],['amazing-grace',42,1,76,6],
    ['jesus-loves-me',32,0,76,4],['for-the-beauty-of-the-earth',48,4,96,8]
  ]){
    await page.goto(route+'?piece='+slug);
    const seconds=()=>page.locator('#position').evaluate(input=>Number(input.max));
    expect(await seconds(),slug).toBeCloseTo((beats*count+close)*60/tempo);
    await page.click('#controlsToggle');
    await page.selectOption('#verses','one');
    expect(await seconds(),slug).toBeCloseTo((beats+close)*60/tempo);
    for(const hand of ['left','right']){
      await page.selectOption('#hands',hand);
      expect(await seconds(),slug+' '+hand).toBeCloseTo((beats+close)*60/tempo);
    }
  }
});

});

test('Merikanto plays both repeats and the coda in each piano view',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(route+'?piece=valse-lente-op-33');
  await expect(page.locator('#pieceTitle')).toHaveText('Valse lente, Op. 33');
  const views=await page.evaluate(()=>{
    const render=ABCJS.renderAbc;
    let tracks;
    ABCJS.renderAbc=(...args)=>{
      const tunes=render(...args);
      tracks=tunes[0].setUpAudio({}).tracks.map(track=>{
        const bars=Array.from({length:96},()=>[]);
        for(const event of track) if(event.cmd==='note') bars[Math.floor(event.start/.75)].push(event.pitch);
        return bars;
      });
      return tunes;
    };
    const hands=document.getElementById('hands');
    return ['right','left','both'].map(value=>{
      hands.value=value;
      hands.dispatchEvent(new Event('change'));
      return tracks;
    });
  });
  const [[right],[left],both]=views;
  expect(both).toEqual([right,left]);
  for(const hand of both){
    expect(hand.slice(0,16)).toEqual(hand.slice(16,32));
    expect(hand.slice(32,60)).toEqual(hand.slice(60,88));
    expect(hand[91]).toEqual([]);
  }
  expect(left[0]).toEqual([46,53,58]);
  expect(right[40]).toEqual([80,67,71,69,72,70,74]);
  expect(right[95]).toEqual([62,70,74]);
  expect(left[95]).toEqual([34,41,46]);
  expect(Number(await page.locator('#position').getAttribute('max'))).toBeCloseTo(96*3*60/104,4);
});

for(const width of [320,390,820]){
  test('Compact player keeps music visible and settings usable at '+width,async({page})=>{
    await page.setViewportSize({width,height:780});
    await page.goto(route+'?piece=valse-lente-op-33');
    const toggle=page.getByRole('button',{name:'Adjustments',exact:true});
    const panel=page.locator('#scoreOptions');
    const paper=page.locator('.paper');
    await expect(panel).toBeHidden();
    await expect(page.locator('#notation svg')).toBeVisible();
    expect((await paper.boundingBox()).y).toBeLessThan(520);
    await toggle.click();
    await page.selectOption('#level','10');
    await page.selectOption('#hands','left');
    await page.click('#original');
    await expect(page.locator('#hands')).toHaveValue('both');
    await expect(page.locator('#level option:checked')).toContainText('Original');
    for(const id of ['instrument','level','hands','original','follow']){
      expect((await page.locator('#'+id).boundingBox()).height).toBeLessThanOrEqual(48);
    }
    await page.locator('#rate').press('End');
    await page.click('#expand');
    await expect(panel).toBeHidden();
    await expect(page.locator('#expand')).toHaveAttribute('aria-pressed','true');
    expect((await paper.boundingBox()).y).toBeLessThan(110);
    await toggle.click();
    await expect(page.locator('#rateText')).toHaveText('150%');
    expect(await panel.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    await toggle.click();
    await page.click('#expand');
    await expect(page.locator('#expand')).toHaveAttribute('aria-pressed','false');
    await expect(page.locator('#perform')).toBeEnabled();
  });
}

test('Fallback fullscreen keeps mobile controls reachable through rotation and restores navigation',async({page})=>{
  await page.addInitScript(()=>{Element.prototype.requestFullscreen=undefined;});
  await page.setViewportSize({width:360,height:780});
  await page.goto(route+'?piece=valse-lente-op-33');
  await page.click('#expand');
  await expect(page.locator('#reader')).toHaveClass(/expanded/);
  await page.click('#controlsToggle');
  await page.selectOption('#level','10');
  await page.setViewportSize({width:780,height:360});
  await page.click('#original');
  await expect(page.locator('#level option:checked')).toContainText('Original');
  await page.click('#controlsToggle');
  await page.click('#expand');
  await expect(page.locator('.bl-homebar')).toBeVisible();
  await expect(page.locator('#reader')).not.toHaveClass(/expanded/);
});

test('Touch playback produces audio, queues a short window and stops refilling on pause',async({browser,baseURL})=>{
  const page=await browser.newPage({baseURL,hasTouch:true,viewport:{width:390,height:844}});
  await page.addInitScript(()=>{
    window.starts=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(when){
      window.starts.push(when-this.context.currentTime);
      return start.apply(this,arguments);
    };
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest){
      if(dest instanceof AudioDestinationNode){
        window.meter=this.context.createAnalyser();
        connect.call(this,window.meter);
      }
      return connect.apply(this,arguments);
    };
  });
  let dropped=false;
  await page.route('**/notes/piano-*.mp3',route=>{
    if(dropped) return route.continue();
    dropped=true;
    return route.abort();
  });
  await page.goto(route+'?piece=away-in-a-manger-no-18');
  await expect(page.locator('#notation')).toContainText('crib');
  await expect(page.locator('#notation')).toContainText('hay');
  await page.locator('#position').evaluate(input=>{
    input.value=1;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
  });
  await page.tap('#perform');
  await expect(page.locator('#perform')).toHaveText('Pause');
  expect(dropped).toBe(true);
  const initial=await page.evaluate(()=>window.starts.length);
  expect(initial).toBeGreaterThan(0);
  await expect.poll(()=>page.evaluate(()=>{
    const samples=new Float32Array(window.meter.fftSize);
    window.meter.getFloatTimeDomainData(samples);
    return samples.some(x=>Math.abs(x)>.0001);
  })).toBe(true);
  await expect.poll(()=>page.evaluate(()=>window.starts.length)).toBeGreaterThan(initial);
  await page.tap('#perform');
  await expect(page.locator('#perform')).toHaveText('Resume');
  const starts=await page.evaluate(()=>window.starts);
  expect(Math.max(...starts)).toBeLessThan(2.1);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(()=>window.starts)).toEqual(starts);
  await page.close();
});

test('Tifa’s Theme opens from Final Fantasy and keeps both hands aligned through the fermata',async({page})=>{
  await page.goto(route);
  await page.selectOption('#category','Video Game Music');
  await page.selectOption('#group','Final Fantasy');
  await page.locator('#library a').filter({hasText:'Tifa’s Theme'}).click();
  await page.click('#controlsToggle');
  await expect(page.locator('#level')).toHaveValue('22');
  const duration=()=>page.locator('#position').evaluate(e=>Number(e.max));
  const full=await duration();
  expect(full).toBeCloseTo((85*4+2.1)*60/84,2);
  for(const hand of ['left','right','both']){
    await page.selectOption('#hands',hand);
    expect(await duration()).toBeCloseTo(full,2);
  }
  await page.reload();
  await expect(page.locator('#pieceTitle')).toHaveText('Tifa’s Theme');
  await expect(page.locator('#notation .abcjs-staff-wrapper').last()).toBeAttached();
});
test('Ahead On Our Way keeps the bar 17 tempo change through hand and instrument switches',async({page})=>{
  await page.goto(route+'?piece=ahead-on-our-way');
  await page.click('#controlsToggle');
  await expect(page.locator('#pieceTitle')).toHaveText('Ahead On Our Way');
  const duration=16*240/106+69*240/120;
  const checkTime=async()=>expect(Number(await page.locator('#position').getAttribute('max'))).toBeCloseTo(duration,2);
  await checkTime();
  for(const hand of ['right','left','both']){
    await page.selectOption('#hands',hand);
    await checkTime();
  }
  await page.evaluate(()=>{
    const render=ABCJS.renderAbc;
    ABCJS.renderAbc=function(...args){
      const scores=render.apply(this,args);
      window.lastPitch=scores[0].setUpAudio({}).tracks[0].filter(n=>n.cmd==='note').at(-1).pitch;
      return scores;
    };
  });
  await page.selectOption('#instrument','clarinet');
  await checkTime();
  expect(await page.evaluate(()=>window.lastPitch)).toBe(82);
});

for(const fallback of [false,true]){
  test('Desktop fullscreen groups adjustments and restores the score controls '+(fallback?'without native fullscreen':'on native exit'),async({page})=>{
    if(fallback) await page.addInitScript(()=>{Element.prototype.requestFullscreen=undefined;});
    await page.setViewportSize({width:1440,height:900});
    await page.goto(route+'?piece=ahead-on-our-way');
    const panel=page.locator('#scoreOptions'), toggle=page.locator('#controlsToggle');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeVisible();
    await expect(page.locator('#perform')).toHaveAttribute('title','Play');
    await page.click('#expand');
    await expect(panel).toBeHidden();
    await expect(page.locator('#playbackOptions')).toBeHidden();
    await expect(toggle).toHaveAttribute('title','Adjustments');
    expect((await page.locator('.paper').boundingBox()).y).toBeLessThan(85);
    for(const id of ['rewind','perform','showKeys','controlsToggle','expand']){
      const box=await page.locator('#'+id).boundingBox();
      expect(await page.evaluate(({x,y,width,height})=>document.elementFromPoint(x+width/2,y+height/2).closest('button')?.id,box)).toBe(id);
    }
    await toggle.click();
    await expect(page.locator('#playbackOptions')).toBeVisible();
    await expect(page.locator('#original svg')).toBeVisible();
    await expect(page.locator('#original')).toHaveText('');
    await expect(page.locator('#original')).toHaveAccessibleName(/Restore original/);
    await page.selectOption('#hands','left');
    await page.click('#original');
    await expect(page.locator('#hands')).toHaveValue('both');
    await page.click('#repeat');
    await expect(page.locator('#repeat')).toHaveAttribute('title','Turn repeat off');
    expect(await page.locator('#reader button').evaluateAll(buttons=>buttons.filter(b=>!b.title && !document.getElementById(b.getAttribute('aria-describedby'))?.matches('[role=tooltip]')).map(b=>b.id))).toEqual([]);
    await page.click('#expand');
    await expect(toggle).toBeVisible();
    await expect(panel).toBeHidden();
    await expect(page.locator('#repeat')).toHaveAttribute('aria-pressed','true');
  });
}

test('Practice puts the hands and keyboard next to the notation across layout changes',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{Element.prototype.requestFullscreen=undefined;});
  await page.goto(route+'?piece=ahead-on-our-way');
  await page.click('#showKeys');
  const checkOrder=async()=>{
    await expect(page.locator('#keyboard')).toBeVisible();
    const rows=await page.evaluate(()=>['.player-controls','#playbackOptions','#pianoGuide','#keys','#notation']
      .map(selector=>document.querySelector(selector).getBoundingClientRect())
      .filter(box=>box.height>0).map(box=>[box.top,box.bottom]));
    for(let i=1;i<rows.length;i++) expect(rows[i][0]).toBeGreaterThanOrEqual(rows[i-1][1]);
    expect(rows.at(-1)[0]-rows.at(-2)[1]).toBeLessThanOrEqual(4);
  };
  await expect(page.locator('#playbackOptions')).toBeHidden();
  await checkOrder();
  await page.click('#expand');
  for(const [width,height] of [[1280,800],[820,1024],[740,360],[390,780]]){
    await page.setViewportSize({width,height});
    await expect(page.locator('#playbackOptions')).toBeHidden();
    await expect.poll(()=>page.locator('#notation .abcjs-bar.abcjs-v0').count()).toBe(85);
    await checkOrder();
  }
  await expect(page.locator('#notation .abcjs-staff-wrapper')).toHaveCount(43);
  expect(errors).toEqual([]);
});

test('Complexity guide opens on hover and focus and dismisses with Escape',async({page})=>{
  await page.goto(route+'?piece=ahead-on-our-way');
  await page.getByRole('button',{name:'Adjustments',exact:true}).click();
  const info=page.getByRole('button',{name:'Complexity guide'});
  const tip=page.getByRole('tooltip');
  await expect(page.locator('#levelInfo,#scaleGuide')).toHaveCount(0);
  await expect(page.getByRole('combobox',{name:'Complexity',exact:true})).toHaveValue('24');
  await info.hover();
  await expect(tip).toBeVisible();
  await expect(tip.locator('li')).toHaveCount(6);
  await page.mouse.move(5,5);
  await expect(tip).toBeHidden();
  await info.focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await expect(page.locator('#scoreOptions')).toBeVisible();
  await expect(page.locator('#level')).toHaveValue('24');
});
