import {
  awardXp, clone, createGameExtensionShell, escapeHtml,
  loadStoredProfile, saveStoredProfile, xpNeededForLevel
} from './game-extension-support.mjs?v=RECREATION_AUDIT_20261216_1';

export const SEQUENCE_TIERS = Object.freeze([
  {id:'starter',name:'Starter',unlockLevel:1,length:3,grid:4,moveCount:4,pace:950,xp:24,bank:9},
  {id:'field',name:'Field',unlockLevel:4,length:5,grid:4,moveCount:6,pace:820,xp:38,bank:15},
  {id:'forge',name:'Forge',unlockLevel:9,length:7,grid:5,moveCount:8,pace:700,xp:56,bank:23},
  {id:'citadel',name:'Citadel',unlockLevel:16,length:9,grid:5,moveCount:10,pace:580,xp:78,bank:34}
]);
export const COMBAT_MOVES = Object.freeze([
  {id:'jab',name:'Jab',symbol:'→'},
  {id:'cross',name:'Cross',symbol:'⤴'},
  {id:'hook',name:'Hook',symbol:'↪'},
  {id:'block',name:'Block',symbol:'⊣'},
  {id:'uppercut',name:'Uppercut',symbol:'↗'},
  {id:'slip',name:'Slip',symbol:'↙'},
  {id:'front-kick',name:'Front kick',symbol:'↑'},
  {id:'round-kick',name:'Round kick',symbol:'⤵'},
  {id:'step',name:'Step',symbol:'👣'},
  {id:'guard',name:'Guard',symbol:'◇'}
]);
export const SEQUENCE_SKILLS = Object.freeze([
  {id:'focus',name:'Focus',max:5,unlockLevel:1,description:'+8% XP for each successful sequence per skill level.'},
  {id:'banker',name:'Banker',max:5,unlockLevel:1,description:'+10% Bank reward for each successful sequence per skill level.'},
  {id:'rehearsal',name:'Rehearsal',max:1,unlockLevel:3,description:'Replay the complete demonstration once per round, for a small reward reduction.'},
  {id:'recovery',name:'Recovery',max:3,unlockLevel:5,description:'Reduce the Bank penalty for an incorrect sequence.'}
]);

function shuffled(items, random) {
  const copy=items.slice();
  for(let i=copy.length-1;i>0;i--){
    const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
export function makePath(size, length, random=Math.random){
  if(!Number.isInteger(size)||size<2||!Number.isInteger(length)||length<1||length>size*size)throw new RangeError('Invalid path dimensions');
  // Route recall includes deliberate jumps: adjacent-only paths were predictable
  // because every next choice was one of at most four neighbouring tiles.
  const cells=Array.from({length:size*size},(_,i)=>i), path=[];
  const distance=(a,b)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size);
  while(path.length<length){
    const available=cells.filter(cell=>!path.includes(cell));
    const last=path.at(-1);
    // Two out of every three transitions favour a non-neighbouring location.
    // The third allows a local step so it still feels like a winding route.
    const jumps=last===undefined?[]:available.filter(cell=>distance(last,cell)>=2);
    const choices=path.length%3!==0&&jumps.length?jumps:available;
    const index=Math.min(choices.length-1,Math.floor(Math.max(0,Math.min(.999999,random()))*choices.length));
    path.push(choices[index]);
  }
  return path;
}
// Difficulty escalates within each unlocked tier, independently of Combat Sequence.
// A new player sees five locations; each consecutive clear raises the pace,
// and every two clears add another location (up to four additional locations).
export function pathRecallChallenge(tier,streak=0){
  const completed=Math.max(0,Math.floor(Number(streak)||0));
  return Object.freeze({
    length:Math.min(tier.grid*tier.grid,tier.length+2+Math.min(4,Math.floor(completed/2))),
    paceMs:Math.max(390,tier.pace-Math.min(10,completed)*65)
  });
}
export function makeCombat(moveIds, length, random=Math.random){
  if(!Array.isArray(moveIds)||!moveIds.length||!Number.isInteger(length)||length<1)throw new RangeError('Invalid combat sequence');
  const result=[];
  for(let i=0;i<length;i++){
    const choices=moveIds.filter(move=>!(i>=2&&result[i-1]===move&&result[i-2]===move));
    const pool=choices.length?choices:moveIds;
    result.push(pool[Math.max(0,Math.min(pool.length-1,Math.floor(random()*pool.length)))]);
  }
  return result;
}
const safeNumber=(value,minimum=0)=>Math.max(minimum,Math.floor(Number(value)||0));
const tierById=(id)=>SEQUENCE_TIERS.find(t=>t.id===id)||SEQUENCE_TIERS[0];
export const cleanBonusPct=(streak)=>Math.min(100,Math.max(0,Math.floor(Number(streak)||0))*5);

export function mountSequenceGame(config){
  const {id,app,name,kind,note,benefit}=config;
  const panelId=id.replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase())+'Panel';
  const defaultProfile={
    app,level:1,xp:0,bank:0,skillPoints:1,selectedTier:'starter',
    roundsPlayed:0,roundsWon:0,bestStreak:0,streak:0,cleanStreak:0,
    bestLength:0,totalCorrect:0,totalMistakes:0,lastXp:0,lastBank:0,reverseClears:0,reverseEnabled:false,
    skills:{focus:0,banker:0,rehearsal:0,recovery:0}
  };
  function normalise(value){
    const source=value&&typeof value==='object'?value:{};
    const next={...defaultProfile,...source,app};
    for(const key of ['xp','bank','skillPoints','roundsPlayed','roundsWon','bestStreak','streak','cleanStreak','bestLength','totalCorrect','totalMistakes','lastXp','lastBank','reverseClears'])next[key]=safeNumber(next[key]);
    next.level=safeNumber(next.level,1);
    next.reverseEnabled=Boolean(source.reverseEnabled)&&next.level>=4;
    next.skills=Object.fromEntries(SEQUENCE_SKILLS.map(skill=>[skill.id,Math.min(skill.max,safeNumber(source.skills?.[skill.id]))]));
    const valid=tierById(next.selectedTier);
    next.selectedTier=valid.unlockLevel<=next.level?valid.id:'starter';
    return next;
  }
  let profile=normalise(null);
  let round=null,tab='game',message='Choose a tier, then start a new round.';
  let previewTimers=[],previewToken=0,storageAuth=null;
  const $=(selector)=>document.getElementById(panelId)?.querySelector(selector);
  const tier=()=>tierById(profile.selectedTier);
  const answerSequence=()=>round?(round.reverse?round.sequence.slice().reverse():round.sequence):[];
  const missionName=()=>kind==='path'?'Route Memory Challenge':'Movement Combination Drill';
  function cancelPreview(){
    previewToken++;
    previewTimers.forEach(timer=>clearTimeout(timer));
    previewTimers=[];
  }
  function persist(){
    saveStoredProfile(app,profile);
    shell.refreshOverview();
    document.dispatchEvent(new CustomEvent('baseline:sequence-game-progress',{detail:{app}}));
  }
  function xpLabel(){
    const needed=xpNeededForLevel(profile.level);
    return 'Rank '+profile.level+' · '+profile.xp+'/'+needed+' XP';
  }
  function progressText(){return 'Player Rank '+profile.level+' · '+profile.roundsWon+' cleared';}
  function currentSequence(settings){
    const t=tier();
    return kind==='path'?makePath(t.grid,settings.length):makeCombat(COMBAT_MOVES.slice(0,t.moveCount).map(move=>move.id),t.length);
  }
  function start(){
    if(tab!=='game'){round=null;showTab('game');}
    if(globalThis.BaselineRecreationFullscreen?.isActive(fullscreenTarget()))globalThis.BaselineFullscreenTabs?.setView?.(app,'game');
    cancelPreview();
    const t=tier();
    const settings=kind==='path'?pathRecallChallenge(t,profile.streak):{length:t.length,paceMs:t.pace};
    round={sequence:currentSequence(settings),paceMs:settings.paceMs,index:0,phase:'preview',lit:null,wrong:null,replays:0,startedTier:t.id,reverse:profile.reverseEnabled&&profile.level>=4};
    profile.roundsPlayed++;
    message=round.reverse?'Observe the sequence, then recall the entire order backwards.':'Observe the sequence, then reproduce it in the same order.';
    persist();
    preview();
  }
  function preview(){
    if(!round)return;
    cancelPreview();
    if(document.hidden)return;
    const token=previewToken;
    const t=tierById(round.startedTier),pace=round.paceMs||t.pace;
    round.phase='preview';round.index=0;round.lit=null;round.wrong=null;
    message=round.reverse?'Watch the cues, then recall them backwards.':(kind==='path'?'Watch the route, including the jumps, then recall the locations in order.':'Watch the movement cues, then recall them in order.');
    render();
    round.sequence.forEach((step,i)=>{
      previewTimers.push(setTimeout(()=>{
        if(token!==previewToken||!round)return;
        round.lit=step;
        renderGame();
      },i*pace));
      previewTimers.push(setTimeout(()=>{
        if(token!==previewToken||!round)return;
        round.lit=null;
        renderGame();
      },i*pace+Math.round(pace*.72)));
    });
    previewTimers.push(setTimeout(()=>{
      if(token!==previewToken||!round)return;
      round.phase='input';round.lit=null;
      message='Your turn: recall '+round.sequence.length+' steps '+(round.reverse?'in reverse order.':'in the original order.');
      render();
    },round.sequence.length*pace+200));
  }
  function replay(){
    if(!round||round.phase!=='input'||!profile.skills.rehearsal||round.replays>0)return;
    round.replays=1;
    preview();
  }
  function select(value){
    if(!round||round.phase!=='input')return;
    if(String(value)!==String(answerSequence()[round.index])){
      round.wrong=value;profile.totalMistakes++;
      finish(false);
      return;
    }
    round.index++;
    profile.totalCorrect++;
    if(round.index===round.sequence.length){finish(true);return;}
    message='Correct. '+round.index+' of '+round.sequence.length+' steps recalled.';
    render();
  }
  function finish(won){
    if(!round||round.phase==='finished')return;
    cancelPreview();
    round.phase='finished';
    if(won){
      const t=tierById(round.startedTier);
      const rehearsalMultiplier=round.replays?0.9:1;
      const cleanPct=cleanBonusPct(profile.cleanStreak+1);
      const challengeMultiplier=round.reverse?1.2:1;
      const xp=Math.max(1,Math.round(t.xp*(1+profile.skills.focus*.08)*(1+cleanPct/100)*challengeMultiplier*rehearsalMultiplier));
      const bank=Math.max(1,Math.round(t.bank*(1+profile.skills.banker*.1)*(1+cleanPct/100)*challengeMultiplier*rehearsalMultiplier));
      const levelBefore=profile.level;
      awardXp(profile,xp);
      profile.skillPoints+=profile.level-levelBefore;
      profile.bank+=bank;profile.lastXp=xp;profile.lastBank=bank;
      profile.roundsWon++;profile.streak++;profile.cleanStreak++;
      if(round.reverse)profile.reverseClears++;
      profile.bestStreak=Math.max(profile.bestStreak,profile.streak);
      profile.bestLength=Math.max(profile.bestLength,round.sequence.length);
      message='Sequence complete · +'+xp+' XP · +'+bank+' Bank · Clean Streak Bonus +'+cleanPct+'%'+(round.reverse?' · Reverse +20%':'')+'.'+(profile.level>levelBefore?' Rank increased!':'');
    }else{
      const penalty=Math.max(0,2-profile.skills.recovery);
      profile.bank=Math.max(0,profile.bank-penalty);
      profile.streak=0;profile.cleanStreak=0;
      profile.lastXp=0;profile.lastBank=0;
      message='Sequence interrupted at step '+(round.index+1)+'.'+(penalty?' Bank -'+penalty+'.':'')+' Review the sequence or start again.';
    }
    persist();render();
    try{globalThis.BaselineGamesAutoNext?.complete?.(app);}catch(_){}
  }
  function buySkill(skillId){
    const skill=SEQUENCE_SKILLS.find(entry=>entry.id===skillId);
    if(!skill||profile.skillPoints<1||profile.level<skill.unlockLevel||profile.skills[skill.id]>=skill.max)return;
    profile.skills[skill.id]++;profile.skillPoints--;
    persist();render();
  }
  function changeTier(nextId){
    const next=SEQUENCE_TIERS.find(item=>item.id===nextId);
    if(!next||next.unlockLevel>profile.level)return;
    cancelPreview();round=null;profile.selectedTier=next.id;
    message='Tier changed to '+next.name+'. Select New Game to begin.';
    persist();render();
  }
  function toggleReverseChallenge(){
    if(profile.level<4 || (round && (round.phase==='preview'||round.phase==='input')))return;
    profile.reverseEnabled=!profile.reverseEnabled;
    message=profile.reverseEnabled?'Reverse Recall enabled. Observe forward, answer backwards.':'Standard recall enabled. Repeat the original order.';
    persist();render();
  }
  function showTab(next){
    if(!['game','round','skills','tiers','progress'].includes(next))return;
    if(next!=='game'){exitPseudoFullscreen();if(round?.phase==='preview'){cancelPreview();round.lit=null;message='Demonstration paused. Return to Game to watch it again.';}}
    const resume=tab!=='game'&&next==='game'&&round?.phase==='preview';
    tab=next;
    const panel=document.getElementById(panelId);
    if(!panel)return;
    panel.querySelectorAll('[data-sequence-tab]').forEach(btn=>{
      btn.classList.toggle('is-active',btn.dataset.sequenceTab===tab);
      btn.setAttribute('aria-selected',String(btn.dataset.sequenceTab===tab));
    });
    panel.querySelectorAll('[data-sequence-view]').forEach(node=>{node.hidden=node.dataset.sequenceView!==tab;});
    if(resume) preview();
  }
  function fullscreenTarget(){return $('[data-sequence-view="game"]');}
  function exitPseudoFullscreen(){
    globalThis.BaselineRecreationFullscreen?.exitWithin(fullscreenTarget());
  }
  function syncFullscreen(){
    const btn=$('[data-sequence-fullscreen]'),active=globalThis.BaselineRecreationFullscreen?.isActive(fullscreenTarget());
    if(btn){const label=active?'Exit full screen':'Full screen';btn.setAttribute('aria-pressed',String(Boolean(active)));btn.setAttribute('aria-label',label);btn.title=label+' · Alt+F';}
  }
  function toggleFullscreen(){
    globalThis.BaselineRecreationFullscreen?.toggle(fullscreenTarget());
  }
  // Original movement pictograms: each cue has a recognisable body silhouette
  // and direction, rather than reusing the same platform emoji.
  const poses={
    jab:{arms:'M24 20L36 20 44 16M24 20L17 26 20 17',legs:'M25 34L15 49 8 49M25 34L36 49 43 49'},
    cross:{arms:'M24 20L15 23 7 15M24 20L32 28 30 17',legs:'M25 34L14 48 8 48M25 34L36 48 42 46'},
    hook:{arms:'M24 20L37 24 40 11 31 10M24 20L16 26 18 17',legs:'M25 34L15 49 8 49M25 34L35 47 43 49'},
    block:{arms:'M24 20L13 20 13 6M24 20L35 20 35 6',legs:'M25 34L13 48 7 48M25 34L37 48 44 48'},
    uppercut:{arms:'M24 20L35 25 35 10M24 20L16 26 20 17',legs:'M25 34L14 48 8 48M25 34L34 48 41 48'},
    slip:{head:'18 10',torso:'M19 17L27 34',arms:'M21 20L13 25 14 15M22 20L30 25 29 15',legs:'M27 34L15 48 8 48M27 34L39 48 45 48'},
    'front-kick':{arms:'M24 20L17 25 19 17M24 20L33 25 31 17',legs:'M25 34L20 49 13 49M25 34L38 32 46 22'},
    'round-kick':{arms:'M24 20L11 25M24 20L35 16 41 20',legs:'M25 34L21 49 14 49M25 34L38 26 48 30'},
    step:{arms:'M24 20L16 26 18 18M24 20L33 24 31 17',legs:'M25 34L7 43 3 43M25 34L37 49 44 49'},
    guard:{arms:'M24 20L15 26 21 12M24 20L34 26 28 12',legs:'M25 34L16 49 9 49M25 34L34 49 41 49'}
  };
  function movementCueMarkup(move){
    const pose=poses[move.id];if(!pose)return escapeHtml(move.symbol);
    const [x,y]=(pose.head||'24 10').split(' ');
    return '<svg class="sequence-movement-icon" aria-hidden="true" viewBox="0 0 52 56" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="'+x+'" cy="'+y+'" r="5" fill="currentColor" stroke="none"/><path d="'+(pose.torso||'M24 18L25 34')+'"/><path d="'+pose.arms+'"/><path d="'+pose.legs+'"/></svg>';
  }
  function moveButton(move,active){
    const lit=round?.lit===move.id;
    const wrong=round?.phase==='finished'&&round.wrong===move.id;
    return '<button type="button" class="sequence-move'+(lit?' is-lit':'')+(wrong?' is-wrong':'')+'" data-sequence-choice="'+escapeHtml(move.id)+'" '+(!active?'disabled':'')+' aria-label="'+escapeHtml(move.name)+'"><span aria-hidden="true">'+movementCueMarkup(move)+'</span><strong>'+escapeHtml(move.name)+'</strong></button>';
  }
  function gridHtml(t,active){
    const cells=Array.from({length:t.grid*t.grid},(_,i)=>{
      const lit=round?.lit===i,done=round?.phase==='input'&&answerSequence().slice(0,round.index).includes(i);
      const wrong=round?.phase==='finished'&&round.wrong===i;
      return '<button class="sequence-cell'+(lit?' is-lit':'')+(done?' is-done':'')+(wrong?' is-wrong':'')+'" type="button" data-sequence-choice="'+i+'" aria-label="Row '+(Math.floor(i/t.grid)+1)+', column '+(i%t.grid+1)+'" '+(!active?'disabled':'')+'><span aria-hidden="true">'+(lit?'●':done?'✓':'')+'</span></button>';
    }).join('');
    return '<div class="sequence-grid" style="--sequence-cols:'+t.grid+'" role="group" aria-label="Path recall grid">'+cells+'</div>';
  }
  function renderGame(){
    const el=$('[data-sequence-board]');if(!el)return;
    const focused=el.contains(document.activeElement)?document.activeElement?.getAttribute('data-sequence-choice'):null;
    const active=round?.phase==='input',t=round?tierById(round.startedTier):tier();
    const nextSettings=kind==='path'?pathRecallChallenge(t,profile.streak):{length:t.length,paceMs:t.pace};
    const totalCues=round?.sequence.length||nextSettings.length;
    const paceMs=round?.paceMs||nextSettings.paceMs;
    const board=kind==='path'?gridHtml(t,active):
      '<div class="sequence-moves" role="group" aria-label="Combat movement options">'+COMBAT_MOVES.slice(0,t.moveCount).map(move=>moveButton(move,active)).join('')+'</div>';
    const phase=round?(round.phase==='preview'?'Observe':round.phase==='input'?'Your turn':'Round finished'):'Ready';
    const cue=round?.phase==='preview'&&round.lit!==null
      ?(kind==='path'?'Row '+(Math.floor(round.lit/t.grid)+1)+', column '+(round.lit%t.grid+1):COMBAT_MOVES.find(move=>move.id===round.lit)?.name||'')
      :'';
    el.innerHTML='<div class="sequence-mission"><span>'+escapeHtml(missionName())+'</span><strong>'+escapeHtml(t.name)+' · '+totalCues+' cues'+(kind==='path'?' · '+(paceMs/1000).toFixed(2)+'s / cue':'')+'</strong></div>'+
      '<div class="sequence-round-counter"><strong>'+escapeHtml(phase)+'</strong><span>'+(round?round.index+' / '+round.sequence.length+' recalled':totalCues+' steps')+'</span></div>'+
      '<div class="sequence-status" role="status" aria-live="polite">'+escapeHtml(message)+'</div>'+(kind==='path'?'<div class="sequence-tempo" aria-label="Path challenge progression">Next clear: faster cues · Every 2 clears: longer route · Current streak '+profile.streak+'</div>':'')+'<div class="sequence-challenge"><span>Clean Streak <strong>'+profile.cleanStreak+'</strong></span><span>Clean Bonus <strong>+'+cleanBonusPct(profile.cleanStreak)+'%</strong></span></div><span class="sr-only" role="status" aria-live="polite">'+escapeHtml(cue)+'</span>'+board+
      (round&&round.phase==='input'&&profile.skills.rehearsal?
      '<button class="action ghost" data-sequence-replay type="button" '+(round.replays?'disabled':'')+'>↻ Replay demonstration'+(round.replays?' (used)':'')+'</button>':'')+
      (round&&round.phase==='finished'?'<p class="inline-note">Use New Game for a new sequence. The Round tab shows the completed demonstration.</p>':'');
    if(active&&focused!==null)el.querySelector('[data-sequence-choice="'+focused+'"]')?.focus({preventScroll:true});
  }
  function renderSpecificActions(){
    const btn=$('[data-sequence-reverse]');
    if(!btn)return;
    const busy=round && (round.phase==='preview'||round.phase==='input');
    btn.disabled=profile.level<4 || !!busy;
    btn.setAttribute('aria-pressed',String(profile.reverseEnabled));
    btn.textContent=(kind==='path'?'Reverse Trail':'Counter Sequence')+' · '+(profile.level<4?'Unlock Rank 4':profile.reverseEnabled?'ON':'OFF');
  }
  function renderRound(){
    const el=$('[data-sequence-view="round"] [data-sequence-round]');if(!el)return;
    if(!round){el.innerHTML='<p class="inline-note">Start a round to see its results here.</p>';return;}
    let content='';
    if(round.phase==='finished'){
      content=kind==='path'
       ?'<div class="sequence-answer">'+answerSequence().map(n=>'R'+(Math.floor(n/tierById(round.startedTier).grid)+1)+' C'+(n%tierById(round.startedTier).grid+1)).map(escapeHtml).join(' → ')+'</div>'
       :'<div class="sequence-answer">'+answerSequence().map(id=>escapeHtml(COMBAT_MOVES.find(m=>m.id===id)?.name||id)).join(' → ')+'</div>';
    }else content='<p class="inline-note">The answer is revealed after the round is finished.</p>';
    el.innerHTML='<h3>Round</h3><p>'+round.index+' of '+round.sequence.length+' steps correct · '+escapeHtml(round.phase)+'</p>'+content+
      '<p class="inline-note">'+(round.reverse?'Reverse challenge · ':'Standard recall · ')+'Clean Streak Bonus +'+cleanBonusPct(profile.cleanStreak)+'% · Last reward: +'+profile.lastXp+' XP · +'+profile.lastBank+' Bank</p>';
  }
  function renderSkills(){
    const el=$('[data-sequence-view="skills"] [data-sequence-skills]');if(!el)return;
    el.innerHTML='<h3>Skills · '+profile.skillPoints+' points available</h3><div class="sequence-option-list">'+SEQUENCE_SKILLS.map(skill=>{
      const level=profile.skills[skill.id],locked=profile.level<skill.unlockLevel;
      return '<div class="sequence-option"><div><strong>'+escapeHtml(skill.name)+' · '+level+'/'+skill.max+'</strong><p>'+escapeHtml(skill.description)+'</p><span class="inline-note">Unlocks at Rank '+skill.unlockLevel+'</span></div>'+
        '<button type="button" class="action secondary" data-sequence-skill="'+skill.id+'" '+(locked||level>=skill.max||!profile.skillPoints?'disabled':'')+'>Upgrade</button></div>';
    }).join('')+'</div>';
  }
  function renderTiers(){
    const el=$('[data-sequence-view="tiers"] [data-sequence-tiers]');if(!el)return;
    el.innerHTML='<h3>Difficulty tiers</h3><div class="sequence-option-list">'+SEQUENCE_TIERS.map(t=>{
      const locked=t.unlockLevel>profile.level,selected=profile.selectedTier===t.id;
      return '<div class="sequence-option"><div><strong>'+escapeHtml(t.name)+'</strong><p>'+(kind==='path'?(t.length+2)+'–'+(t.length+6)+' steps · '+t.grid+' × '+t.grid+' grid · pace accelerates':t.length+' steps · '+t.moveCount+' movements')+'</p><span class="inline-note">'+(locked?'Unlocks at Rank '+t.unlockLevel:'Unlocked')+'</span></div>'+
      '<button class="action '+(selected?'primary':'secondary')+'" type="button" data-sequence-tier="'+t.id+'" '+(locked||selected?'disabled':'')+'>'+(selected?'Selected':locked?'Locked':'Select')+'</button></div>';
    }).join('')+'</div>';
  }
  function renderProgress(){
    const el=$('[data-sequence-view="progress"] [data-sequence-progress]');if(!el)return;
    const items=[['Player Rank',profile.level],['XP',profile.xp+' / '+xpNeededForLevel(profile.level)],['Bank',profile.bank],['Rounds played',profile.roundsPlayed],['Rounds completed',profile.roundsWon],['Clean streak',profile.cleanStreak],['Clean Streak Bonus','+'+cleanBonusPct(profile.cleanStreak)+'%'],['Reverse challenge clears',profile.reverseClears],['Best streak',profile.bestStreak],['Current streak',profile.streak],['Longest sequence',profile.bestLength],['Correct inputs',profile.totalCorrect],['Incorrect inputs',profile.totalMistakes]];
    el.innerHTML='<h3>Progress</h3><div class="sequence-stats">'+items.map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong></div>').join('')+'</div>';
  }
  function render(){
    const p=document.getElementById(panelId);
    if(!p)return;
    const status=$('[data-sequence-profile]');
    if(status)status.textContent=xpLabel()+' · Bank '+profile.bank+' · Streak '+profile.streak+' · Clean Bonus +'+cleanBonusPct(profile.cleanStreak)+'%';
    const bar=$('[data-sequence-xp-fill]');
    if(bar){
      const fraction=Math.min(1,profile.xp/xpNeededForLevel(profile.level));
      bar.style.width=(fraction*100).toFixed(1)+'%';
      bar.parentElement.setAttribute('aria-valuenow',String(profile.xp));
      bar.parentElement.setAttribute('aria-valuemax',String(xpNeededForLevel(profile.level)));
    }
    renderGame();renderSpecificActions();renderRound();renderSkills();renderTiers();renderProgress();showTab(tab);
    globalThis.BaselineGamesMusic?.refreshControls?.();
    globalThis.BaselineFullscreenTabs?.sync?.(app);
    shell.refreshOverview();
  }
  function handleClick(event){
    const element=event.target instanceof Element?event.target:null;
    if(!element||!element.closest('#'+panelId))return;
    const button=element.closest('button');if(!button)return;
    if(button.matches('[data-sequence-start]')){start();return;}
    if(button.matches('[data-sequence-replay]')){replay();return;}
    if(button.matches('[data-sequence-reverse]')){toggleReverseChallenge();return;}
    if(button.matches('[data-sequence-choice]')){select(kind==='path'?Number(button.dataset.sequenceChoice):button.dataset.sequenceChoice);return;}
    if(button.matches('[data-sequence-tab]')){showTab(button.dataset.sequenceTab);return;}
    if(button.matches('[data-sequence-tier]')){changeTier(button.dataset.sequenceTier);return;}
    if(button.matches('[data-sequence-skill]')){buySkill(button.dataset.sequenceSkill);return;}
    if(button.matches('[data-sequence-fullscreen]')){toggleFullscreen();}
  }
  function panelHtml(){
    return '<section class="card game-panel sequence-game-panel" id="'+panelId+'" hidden aria-hidden="true" aria-labelledby="'+id+'Title">'+
      '<div class="game-shell" data-sequence-kind="'+kind+'"><div class="game-header"><div><h2 tabindex="-1" id="'+id+'Title">'+escapeHtml(name)+'</h2><p class="note">'+escapeHtml(note)+'</p></div>'+
      '<div class="link-actions game-shell-actions" data-nonrealm-game-toolbar="'+id+'">'+
      '<button class="action secondary game-shell-action" type="button" data-bl-info-button data-bl-info-title="How to Play" data-bl-info-text="'+escapeHtml(kind==='path'?'Watch a route jump between different grid locations, then tap the same locations in order. Completing rounds accelerates the display and adds more locations.':'Observe the movement cues in order, then tap the same movements in sequence. Mental recall only; no physical strikes are required.')+'"><span class="game-shell-action__icon" aria-hidden="true">?</span><span class="game-shell-action__label">How to Play</span></button>'+

      '<button class="action secondary game-shell-action" type="button" data-close-game-extension="'+id+'"><span class="game-shell-action__icon" aria-hidden="true">←</span><span class="game-shell-action__label">Games</span></button></div></div>'+
      '<p class="sequence-profile" data-sequence-profile aria-live="polite"></p><div class="sequence-xp-track" role="progressbar" aria-label="Experience points towards the next rank" aria-valuemin="0" aria-valuemax="80" aria-valuenow="0"><div data-sequence-xp-fill></div></div>'+
      '<div class="game-toggle-row" role="tablist" aria-label="'+escapeHtml(name)+' views">'+
      ['game','round','skills','tiers','progress'].map(view=>'<button class="action ghost game-toggle-btn'+(view==='game'?' is-active':'')+'" type="button" data-sequence-tab="'+view+'" role="tab" aria-selected="'+(view==='game')+'">'+view.charAt(0).toUpperCase()+view.slice(1)+'</button>').join('')+'</div>'+
      '<div class="game-panel-stack"><section class="card game-card game-play-root" id="'+id.replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase())+'GameCard" data-game-play-root="'+id+'" data-sequence-view="game">'+
      '<div data-sequence-board></div>'+
      '<div class="game-specific-actions sequence-specific-actions" aria-label="'+escapeHtml(name)+' game-specific controls"><button type="button" class="action secondary" data-sequence-reverse disabled aria-pressed="false">'+(kind==='path'?'Reverse Trail':'Counter Sequence')+' · Unlock Rank 4</button></div>'+
      '<div class="sequence-game-actions game-window-actions game-common-actions recreation-unified-controls">'+
      '<button class="action ghost start-new-game-toggle game-control-icon game-shell-action game-shell-action--icon" data-sequence-start type="button" title="New Game · Alt+N" aria-label="New Game"><span aria-hidden="true">＋</span><span class="sr-only">New Game</span></button>'+
      '<button class="action ghost auto-next-toggle game-control-icon" data-auto-next-toggle="'+app+'" aria-pressed="false" type="button" aria-label="Auto New Game off" title="Auto New Game · Alt+A"><span aria-hidden="true">A</span><span class="sr-only">Auto New Game</span></button>'+
      '<button class="action ghost game-fullscreen-toggle game-shell-action game-shell-action--icon" data-sequence-fullscreen type="button" title="Full screen · Alt+F" aria-label="Full screen"><svg class="game-shell-action__svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"></path></svg><span class="sr-only">Full screen</span></button></div></section>'+
      '<section class="card game-card recreation-round-panel" id="'+panelId.replace(/Panel$/,'')+'RoundCard" data-sequence-view="round" hidden><div data-sequence-round></div></section>'+
      '<section class="card game-card" id="'+panelId.replace(/Panel$/,'')+'SkillsCard" data-sequence-view="skills" hidden><div data-sequence-skills></div></section>'+
      '<section class="card game-card" id="'+panelId.replace(/Panel$/,'')+'TiersCard" data-sequence-view="tiers" hidden><div data-sequence-tiers></div></section>'+
      '<section class="card game-card" id="'+panelId.replace(/Panel$/,'')+'ProgressCard" data-sequence-view="progress" hidden><div data-sequence-progress></div></section></div></div></section>';
  }
  const shell=createGameExtensionShell({
    id,panelId,name,order:config.order,art:config.art,note,benefit,
    styleUrl:'/systems/baseline-recreation/css/sequence-games.css?v=RECREATION_AUDIT_20261216_1',
    progressText,panelHtml,
    onOpen:()=>{globalThis.BaselineGamesMusic?.selectGame?.(id);render();},
    onClose:()=>{try{globalThis.BaselineGamesAutoNext?.clear?.(app);}catch(_){}exitPseudoFullscreen();cancelPreview();if(round&&round.phase==='preview'){round=null;message='Start a new round when ready.';}globalThis.BaselineGamesMusic?.selectGame?.('');}
  });
  function init(){
    profile=loadStoredProfile(app,defaultProfile,normalise);
    storageAuth=Boolean(globalThis.BaselineGameStorage?.isAuthenticated?.());
    shell.init();render();
    try{globalThis.BaselineGamesAutoNext?.sync?.();}catch(_){}
    document.addEventListener('click',handleClick);
    let fullscreenPreviewPaused=false;
    function syncFullscreenPreview(){
      syncFullscreen();
      if(round?.phase!=='preview'||tab!=='game')return;
      const target=fullscreenTarget();
      if(globalThis.BaselineRecreationFullscreen?.isActive(target)&&target.getAttribute('data-fullscreen-window-view')!=='game'){
        if(!fullscreenPreviewPaused){fullscreenPreviewPaused=true;cancelPreview();round.lit=null;message='Demonstration paused. Return to Game to watch it again.';render();}
      }else if(fullscreenPreviewPaused){
        fullscreenPreviewPaused=false;if(!document.hidden)preview();
      }
    }
    document.addEventListener('fullscreenchange',syncFullscreenPreview);
    document.addEventListener('baseline:fullscreen-window-view',event=>{if(event.detail?.id===app)syncFullscreenPreview();});
    document.addEventListener('keydown',event=>{
      const choice=event.target.closest?.('[data-sequence-choice]');
      if(kind!=='path'||!choice?.closest('#'+panelId)||round?.phase!=='input'||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
      const size=tierById(round.startedTier).grid,idx=Number(choice.dataset.sequenceChoice);
      const row=Math.floor(idx/size),col=idx%size;
      const next=event.key==='ArrowUp'?Math.max(0,row-1)*size+col:event.key==='ArrowDown'?Math.min(size-1,row+1)*size+col:event.key==='ArrowLeft'?row*size+Math.max(0,col-1):row*size+Math.min(size-1,col+1);
      event.preventDefault();$('[data-sequence-choice="'+next+'"]')?.focus({preventScroll:true});
    });
    document.addEventListener('keydown',event=>{
      const panel=document.getElementById(panelId);
      if(event.defaultPrevented || !panel || panel.hidden || !panel.classList.contains('is-active')
        || document.documentElement.getAttribute('data-game-extension-open')!==id
        || event.ctrlKey||event.metaKey||!event.altKey||event.shiftKey||event.isComposing)return;
      const key=event.key.toLowerCase();
      if(key==='n'){event.preventDefault();start();}
      if(key==='f'){event.preventDefault();if(!event.repeat)toggleFullscreen();}
    });
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&fullscreenTarget()?.classList.contains('recreation-mobile-pseudo-fullscreen'))exitPseudoFullscreen();
    });
    document.addEventListener('visibilitychange',()=>{
      if(tab!=='game'||round?.phase!=='preview'||!document.getElementById(panelId)?.classList.contains('is-active'))return;
      if(document.hidden){cancelPreview();round.lit=null;message='Demonstration paused. It will restart when you return.';render();}
      else if(!fullscreenPreviewPaused)preview();
    });
    document.addEventListener('baseline:game-storage',event=>{
      if(event.detail?.sequenceGame)return;
      const authenticated=Boolean(globalThis.BaselineGameStorage?.isAuthenticated?.());
      if(authenticated===storageAuth)return;
      storageAuth=authenticated;cancelPreview();round=null;
      profile=loadStoredProfile(app,defaultProfile,normalise);render();
    });
    try{globalThis.BaselineGamesAutoNext?.register?.(app,start,()=>round?.phase==='finished');}catch(_){}
    globalThis['Baseline'+(kind==='path'?'PathRecall':'CombatSequence')]=Object.freeze({open:shell.open,close:shell.close,getProfile:()=>clone(profile)});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
}
