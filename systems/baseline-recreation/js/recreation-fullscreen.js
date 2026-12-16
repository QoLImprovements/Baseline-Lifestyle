/* Shared fullscreen ownership, including browsers that deny the native API. */
(function(){
  'use strict';
  const fallbackClass='recreation-mobile-pseudo-fullscreen';
  const bodyClass='recreation-mobile-pseudo-fullscreen-active';
  let fallback=null, generation=0;
  const active=()=>document.fullscreenElement||fallback;
  const isActive=target=>Boolean(target&&active()===target);
  const notify=()=>document.dispatchEvent(new Event('fullscreenchange'));
  function exitFallback(){
    if(!fallback)return false;
    fallback.classList.remove(fallbackClass);
    fallback.removeAttribute('data-fullscreen-window-view');
    fallback=null;
    document.body.classList.remove(bodyClass);
    notify();
    return true;
  }
  function enterFallback(target){
    if(!target?.isConnected||target.closest('[hidden]')||document.fullscreenElement)return false;
    if(fallback===target)return true;
    exitFallback();
    fallback=target;
    target.classList.add(fallbackClass);
    document.body.classList.add(bodyClass);
    target.setAttribute('data-fullscreen-window-view','game');
    notify();
    return true;
  }
  function exitActive(){
    generation++;
    if(exitFallback())return;
    const current=document.fullscreenElement;
    if(current?.closest('.game-panel, #crossnumberPanel, #weightCoherenceWorkspace')||current?.matches('.game-play-root')){
      document.exitFullscreen?.().catch(()=>{});
    }
  }
  function exitWithin(root){
    generation++;
    if(root&&active()&&root.contains(active()))exitActive();
  }
  function toggle(target){
    if(!target?.isConnected||target.closest('[hidden]'))return;
    if(isActive(target)){exitActive();return;}
    if(active())return; // Never appropriate another game's fullscreen.
    const token=++generation;
    const fallbackIfCurrent=()=>{if(token===generation)enterFallback(target);};
    if(!document.fullscreenEnabled||!target.requestFullscreen||window.matchMedia?.('(hover:none) and (pointer:coarse)').matches){
      fallbackIfCurrent();return;
    }
    try{Promise.resolve(target.requestFullscreen()).catch(fallbackIfCurrent);}
    catch(_){fallbackIfCurrent();}
  }
  document.addEventListener('click',event=>{if(event.target.closest('[data-recreation-fullscreen-exit]')){event.preventDefault();exitActive();}},true);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&fallback&&!document.querySelector('#gamesMusicSettingsPanel:not([hidden]), #gamesHelpInfoModal:not([hidden])')){event.preventDefault();event.stopImmediatePropagation();exitActive();}
  },true);
  // Route changes can hide a panel with no opportunity to use its own Exit button.
  new MutationObserver(()=>{
    if(fallback&&(!fallback.isConnected||fallback.closest('[hidden]')||fallback.closest('.section:not(.active)')))exitActive();
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','class'],childList:true});
  window.BaselineRecreationFullscreen=Object.freeze({active,isActive,toggle,enterFallback,exitActive,exitWithin});
})();
