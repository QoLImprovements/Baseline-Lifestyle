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
  let collectionIndex=0;
  const positions=[];
  const gallery=refs.jigsawsList;
  const collections=gallery.querySelector('[data-jigsaw-collections]');
  const poster=gallery.querySelector('#jigsawPosterImage');
  const select=gallery.querySelector('button[data-jigsaw-id]');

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

  function puzzleTypeRank(id){
    if(id==='jigsaws') return registry.sharedProgress().level;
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

  function buildCollections(){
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
    return groups;
  }

  const groups=buildCollections();
  collections.innerHTML=groups.map(function(group,index){
    positions.push(0);
    return '<button type="button" class="action ghost game-toggle-btn" data-collection="'+index+'">'+escapeHtml(group.name)+'</button>';
  }).join('');

  function renderJigsaws(){
    gallery.querySelector('[data-puzzle-jigsaw-rank]').textContent='Player Rank '+puzzleTypeRank('jigsaws');
  }

  function showPoster(){
    const group=groups[collectionIndex];
    const index=positions[collectionIndex];
    const item=group.items[index];
    collections.querySelectorAll('button').forEach(function(button,i){
      button.classList.toggle('is-active',i===collectionIndex);
      button.setAttribute('aria-pressed',String(i===collectionIndex));
    });
    gallery.querySelectorAll('[data-poster-step]').forEach(button=>{button.disabled=group.items.length<2;});
    poster.alt=item.alt||item.title;
    poster.parentElement.style.setProperty('--poster-ratio',String(item.width/item.height));
    poster.width=item.width;
    poster.height=item.height;
    poster.src=item.image;
    gallery.querySelector('[data-poster-position]').textContent=(index+1)+' of '+group.items.length;
    gallery.querySelector('[data-poster-title]').textContent=item.title;
    gallery.querySelector('[data-poster-description]').textContent=item.description||item.libraryDescription;
    select.setAttribute('data-jigsaw-id',item.id);
    select.setAttribute('aria-label','Select '+item.title);
  }

  function stepPoster(step){
    const count=groups[collectionIndex].items.length;
    positions[collectionIndex]=(positions[collectionIndex]+step+count)%count;
    showPoster();
  }

  gallery.addEventListener('click',function(event){
    const category=event.target.closest('[data-collection]');
    if(category){
      collectionIndex=Number(category.dataset.collection);
      showPoster();
    }
    const arrow=event.target.closest('[data-poster-step]');
    if(arrow) stepPoster(Number(arrow.dataset.posterStep));
  });

  gallery.addEventListener('keydown',function(event){
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return;
    const keys=window.matchMedia('(max-width:760px)').matches?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
    if(!keys.includes(event.key)) return;
    event.preventDefault();
    stepPoster(event.key===keys[0]?-1:1);
  });

  function syncMusicForView(view){
    const music=window.BaselineGamesMusic;
    if(!music||typeof music.selectGame!=='function') return;
    if(view==='player') music.selectGame('jigsaw');
    else if(view==='crossnumber') music.selectGame('crossnumber');
    else music.selectGame('');
  }

  function showView(view,historyMode){
    if(view==='jigsaws'){
      if(activeJigsaw){
        const puzzle=registry.findJigsaw(activeJigsaw);
        collectionIndex=groups.findIndex(group=>group.name===puzzle.group);
        positions[collectionIndex]=groups[collectionIndex].items.findIndex(item=>item.id===puzzle.id);
      }
      showPoster();
    }
    activeView=view;
    if(view!=='player') activeJigsaw='';
    syncMusicForView(view);
    refs.overview.hidden=view!=='overview';
    refs.jigsaws.hidden=view!=='jigsaws';
    refs.crossnumber.hidden=view!=='crossnumber';
    refs.player.hidden=view!=='player';
    if(view==='crossnumber') document.dispatchEvent(new CustomEvent('baseline:crossnumber-open'));
    if(historyMode) writeRoute(view,activeJigsaw,historyMode);
    if(view==='jigsaws'&&historyMode==='push') refs.jigsaws.scrollIntoView({block:'start'});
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
    if(next.view!=='jigsaws') activeJigsaw=next.jigsaw||'';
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
