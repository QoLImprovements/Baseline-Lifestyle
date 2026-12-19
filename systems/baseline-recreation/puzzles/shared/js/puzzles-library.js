(function(){
  'use strict';

  const registry=window.BaselinePuzzlesRegistry;
  if(!registry) return;

  const refs={
    overview:document.getElementById('puzzlesOverviewCard'),
    types:document.getElementById('puzzlesList'),
    jigsaws:document.getElementById('jigsawsPanel'),
    jigsawsList:document.getElementById('jigsawsList'),
    crossnumber:document.getElementById('crossnumberPanel'),
    player:document.getElementById('jigsawPlayerCard')
  };
  if(!refs.overview||!refs.types||!refs.jigsaws||!refs.jigsawsList||!refs.crossnumber||!refs.player) return;

  let activeView='overview';
  let activeJigsaw='';
  let renderedTypeRanks='';
  let renderedJigsawRanks='';

  function ownsPuzzleRoute(){
    try{
      const path=String(window.location.pathname||'').replace(/\/+$/,'');
      return path==='/baseline-recreation/puzzles' || path.indexOf('/baseline-recreation/puzzles/')===0;
    }catch(_error){ return false; }
  }

  function routeState(){
    try{
      const path=String(window.location.pathname||'').replace(/\/+$/,'');
      const marker='/baseline-recreation/puzzles';
      if(path===marker) return {view:'overview',jigsaw:''};
      if(path.indexOf(marker+'/')===0){
        const rest=path.slice((marker+'/').length).split('/').filter(Boolean);
        if(rest[0]==='crossnumber') return {view:'crossnumber',jigsaw:''};
        if(rest[0]==='jigsaws'){
          const id=decodeURIComponent(rest[1]||'');
          if(id&&registry.findJigsaw(id)) return {view:'player',jigsaw:id};
          return {view:'jigsaws',jigsaw:''};
        }
      }
      const params=new URLSearchParams(window.location.search||'');
      const view=String(params.get('puzzle')||'').toLowerCase();
      const jigsaw=String(params.get('jigsaw')||'');
      if(jigsaw&&registry.findJigsaw(jigsaw)) return {view:'player',jigsaw:jigsaw};
      if(view==='jigsaws') return {view:'jigsaws',jigsaw:''};
      if(view==='crossnumber') return {view:'crossnumber',jigsaw:''};
    }catch(_error){}
    return {view:'overview',jigsaw:''};
  }

  function writeRoute(view,jigsaw,mode){
    try{
      const url=new URL(window.location.href);
      url.searchParams.delete('puzzle');
      url.searchParams.delete('jigsaw');
      if(view!=='player') url.searchParams.delete('jigsaw-panel');
      let pathname='/baseline-recreation/puzzles';
      if(view==='jigsaws') pathname+='/jigsaws';
      if(view==='crossnumber') pathname+='/crossnumber';
      if(view==='player'&&jigsaw){
        if(mode==='push') url.searchParams.delete('jigsaw-panel');
        pathname+='/jigsaws/'+encodeURIComponent(jigsaw);
      }
      const next=pathname+(url.searchParams.toString()?'?'+url.searchParams.toString():'')+url.hash;
      const state={baselinePuzzles:true,view:view,jigsaw:jigsaw||''};
      // No duplicate history entries when a user reselects the current view.
      if(mode==='push' && next===window.location.pathname+window.location.search+window.location.hash) return;
      if(mode==='replace') window.history.replaceState(state,'',next);
      else window.history.pushState(state,'',next);
    }catch(_error){}
  }
  function escapeHtml(value){
    return String(value??'').replace(/[&<>"']/g,function(ch){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
    });
  }

  function jigsawProgress(item){
    try{
      const stored=window.BaselineGameStorage?.getProfile?.(item.app);
      const source=stored&&stored.progression&&typeof stored.progression==='object'?stored.progression:(stored||{});
      const level=Math.max(1,Math.round(Number(source.level)||1));
      const xp=Math.max(0,Math.round(Number(source.xp)||0));
      const completions=Math.max(0,Math.round(Number(source.completions)||0));
      const needed=60+((level-1)*35)+((level-1)*(level-1)*4);
      return {level:level,xp:xp,needed:needed,completions:completions};
    }catch(_error){
      return {level:1,xp:0,needed:60,completions:0};
    }
  }

  function puzzleTypeRank(id){
    if(id==='jigsaws'){
      // Jigsaws have separate profiles: show the highest earned jigsaw rank, never an invented shared total.
      return Math.max(1,...registry.jigsaws.map(function(item){return jigsawProgress(item).level;}));
    }
    const stored=window.BaselineGameStorage?.getProfile?.(id) || {};
    const source=stored.progression&&typeof stored.progression==='object'?stored.progression:stored;
    return Math.max(1,Math.round(Number(source.level)||1));
  }

  function renderTypes(){
    const ranks=new Map(registry.types.map(type=>[type.id,puzzleTypeRank(type.id)]));
    const signature=JSON.stringify([...ranks]);
    if(signature===renderedTypeRanks) return;
    renderedTypeRanks=signature;
    // On progression/account events update only rank text. Preserve focus,
    // pointer targets and decoded artwork instead of rebuilding the catalogue.
    if(refs.types.querySelector('[data-puzzle-type-rank]')){
      refs.types.querySelectorAll('[data-puzzle-type-rank]').forEach(node=>{
        const text='Player Rank '+ranks.get(node.dataset.puzzleTypeRank);
        if(node.textContent!==text) node.textContent=text;
      });
      return;
    }
    refs.types.innerHTML=registry.types.map(function(type){
      return '<div class="puzzle-library-row-wrap">' +
        '<div class="puzzle-library-row recreation-catalogue-row">' +
          '<img class="puzzle-library-art recreation-catalogue-art" src="' + escapeHtml(type.preview) + '" alt="" aria-hidden="true" decoding="async" loading="lazy"/>' +
          '<div class="puzzle-library-copy recreation-catalogue-copy"><h3>' + escapeHtml(type.name) + '</h3><p>' + escapeHtml(type.note) + '</p></div>' +
          '<div class="puzzle-library-meta recreation-catalogue-rank"><strong data-puzzle-type-rank="' + escapeHtml(type.id) + '">Player Rank ' + ranks.get(type.id) + '</strong></div>' +
          '<button class="action ghost recreation-catalogue-open" data-puzzle-type="' + escapeHtml(type.id) + '" aria-label="Open '+escapeHtml(type.name)+'" type="button">Open</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function renderJigsaws(){
    const ranks=new Map(registry.jigsaws.map(item=>[item.id,jigsawProgress(item).level]));
    const signature=JSON.stringify([...ranks]);
    if(signature===renderedJigsawRanks) return;
    renderedJigsawRanks=signature;
    if(refs.jigsawsList.querySelector('[data-puzzle-jigsaw-rank]')){
      refs.jigsawsList.querySelectorAll('[data-puzzle-jigsaw-rank]').forEach(node=>{
        const text='Player Rank '+ranks.get(node.dataset.puzzleJigsawRank);
        if(node.textContent!==text) node.textContent=text;
      });
      return;
    }
    const groups=[];
    registry.jigsaws.forEach(function(item){
      let group=groups.find(function(entry){return entry.name===item.group;});
      if(!group){group={name:item.group,items:[]};groups.push(group);}
      group.items.push(item);
    });
    // Sort both category headings and individual jigsaws alphabetically.
    // Sorting only the rendered catalogue preserves every jigsaw's stable id and save profile.
    groups.sort(function(a,b){
      return a.name.localeCompare(b.name,'en',{sensitivity:'base'});
    });
    groups.forEach(function(group){
      group.items.sort(function(a,b){
        return a.title.localeCompare(b.title,'en',{sensitivity:'base'});
      });
    });
    refs.jigsawsList.innerHTML=groups.map(function(group){
      return '<div class="puzzle-library-group">' + escapeHtml(group.name) + '</div>' +
        group.items.map(function(item){
          return '<div class="puzzle-library-row-wrap">' +
            '<div class="puzzle-library-row recreation-catalogue-row">' +
              '<img class="puzzle-library-art recreation-catalogue-art" src="' + escapeHtml(item.image) + '" alt="" decoding="async" loading="lazy"/>' +
              '<div class="puzzle-library-copy recreation-catalogue-copy"><h3>' + escapeHtml(item.title) + '</h3><p>' + escapeHtml(item.libraryDescription||item.description) + '</p></div>' +
              '<div class="puzzle-library-meta recreation-catalogue-rank"><strong data-puzzle-jigsaw-rank="' + escapeHtml(item.id) + '">Player Rank ' + ranks.get(item.id) + '</strong></div>' +
              '<button class="action ghost recreation-catalogue-open" data-jigsaw-id="' + escapeHtml(item.id) + '" aria-label="Open '+escapeHtml(item.title)+'" type="button">Open</button>' +
            '</div>' +
          '</div>';
        }).join('');
    }).join('');
  }

  function syncMusicForView(view){
    const music=window.BaselineGamesMusic;
    if(!music||typeof music.selectGame!=='function') return;
    if(view==='player') music.selectGame('jigsaw');
    else if(view==='crossnumber') music.selectGame('crossnumber');
    else music.selectGame('');
  }

  function showView(view,historyMode){
    activeView=view;
    if(view!=='player') activeJigsaw='';
    syncMusicForView(view);
    refs.overview.hidden=view!=='overview';
    refs.jigsaws.hidden=view!=='jigsaws';
    refs.crossnumber.hidden=view!=='crossnumber';
    refs.player.hidden=view!=='player';
    if(view==='crossnumber') document.dispatchEvent(new CustomEvent('baseline:crossnumber-open'));
    if(historyMode) writeRoute(view,activeJigsaw,historyMode);
  }

  function openJigsaw(id){
    const puzzle=registry.findJigsaw(id);
    if(!puzzle) return;
    activeJigsaw=puzzle.id;
    document.dispatchEvent(new CustomEvent('baseline:jigsaw-select',{detail:{puzzle:puzzle,openPanel:'game'}}));
    showView('player','push');
    try{ refs.player.scrollIntoView({behavior:window.innerWidth<=760?'auto':'smooth',block:'start'}); }catch(_error){}
  }

  document.addEventListener('click',function(event){
    const typeButton=event.target.closest('[data-puzzle-type]');
    if(typeButton){
      const type=typeButton.getAttribute('data-puzzle-type');
      if(type==='jigsaws') showView('jigsaws','push');
      if(type==='crossnumber') showView('crossnumber','push');
      return;
    }
    // The active player also carries data-jigsaw-id as identity metadata.
    // It is not a catalogue button: gameplay clicks must never reopen it.
    const jigsawButton=event.target.closest('button[data-jigsaw-id]');
    if(jigsawButton && refs.jigsawsList.contains(jigsawButton)){
      openJigsaw(jigsawButton.getAttribute('data-jigsaw-id'));
      return;
    }
    const back=event.target.closest('[data-puzzles-back]');
    if(back){
      showView(back.getAttribute('data-puzzles-back')==='overview'?'overview':'jigsaws','push');
    }
  });

  document.addEventListener('baseline:jigsaw-progress',function(){ renderTypes(); renderJigsaws(); });
  document.addEventListener('baseline:game-storage',function(){ renderTypes(); renderJigsaws(); });
  document.addEventListener('baseline:crossnumber-progress',function(){ renderTypes(); });

  renderTypes();
  renderJigsaws();
  const initial=routeState();
  activeJigsaw=initial.jigsaw||'';
  if(initial.view==='player'&&activeJigsaw){
    const puzzle=registry.findJigsaw(activeJigsaw);
    if(puzzle) document.dispatchEvent(new CustomEvent('baseline:jigsaw-select',{detail:{puzzle:puzzle}}));
  }
  showView(initial.view);
  // This module owns only /baseline-recreation/puzzles URLs. It must never
  // rewrite Games, Concepts or System during shared-shell startup/refresh.
  if(ownsPuzzleRoute()) writeRoute(initial.view,activeJigsaw,'replace');

  window.addEventListener('popstate',function(){
    const next=routeState();
    activeJigsaw=next.jigsaw||'';
    if(next.view==='player'&&activeJigsaw){
      const puzzle=registry.findJigsaw(activeJigsaw);
      if(puzzle) document.dispatchEvent(new CustomEvent('baseline:jigsaw-select',{detail:{puzzle:puzzle}}));
    }
    showView(next.view);
  });

  window.BaselinePuzzlesLibrary=Object.freeze({
    openJigsaw:openJigsaw,
    showOverview:function(){ showView('overview','push'); },
    showJigsaws:function(){ showView('jigsaws','push'); },
    showCrossnumber:function(){ showView('crossnumber','push'); },
    getView:function(){ return activeView; },
    getJigsaw:function(){ return activeJigsaw; }
  });
  // The initial URL is not paint-ready until the requested puzzle view is mounted.
  document.dispatchEvent(new CustomEvent('baseline:recreation:puzzles-ready',{
    detail:{view:activeView,jigsaw:activeJigsaw}
  }));
})();