export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[character]));
}

export function clone(value) {
  try { return value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : null; }
  catch (_) { return null; }
}

export function ensureStylesheet(href, marker) {
  if (document.querySelector(`link[data-game-extension-style="${marker}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.dataset.gameExtensionStyle = marker;
  document.head.appendChild(link);
}

export function gameStorage() {
  const storage = globalThis.BaselineGameStorage;
  return storage && typeof storage.getProfile === 'function' ? storage : null;
}

export function loadStoredProfile(app, defaults, normalise) {
  const storage = gameStorage();
  const raw = storage?.getProfile?.(app);
  return normalise(raw || clone(defaults) || {});
}

export function saveStoredProfile(app, profile) {
  const storage = gameStorage();
  if (!storage) return false;
  storage.setTemporaryProfile?.(app, profile);
  storage.saveProfile?.(app, profile);
  return true;
}

function showGamesSection() {
  document.querySelectorAll('.section').forEach(section => {
    const active = section.id === 'games';
    section.classList.toggle('active', active);
    if (section.id === 'games') section.hidden = !active;
  });
  document.querySelectorAll('.tab[data-target]').forEach(tab => {
    tab.setAttribute('aria-selected', String(tab.getAttribute('data-target') === 'games'));
  });
}

export function createGameExtensionShell(config) {
  let fullscreenObserver = null;

  function mobileGameViewport(){
    return Boolean(window.matchMedia?.('(max-width:820px), (hover:none) and (pointer:coarse)').matches);
  }
  function decorateMobileBack(button){
    if(!button || button.dataset.mobileBackReady) return;
    button.dataset.mobileBackReady='true';
    button.setAttribute('aria-label','Return to games overview');
    button.setAttribute('title','Return to games overview');
    button.setAttribute('data-tooltip','Return to games overview');
    let hold=0,hide=0;
    button.addEventListener('pointerdown',function(event){
      if(event.pointerType!=='touch'&&event.pointerType!=='pen') return;
      window.clearTimeout(hold);window.clearTimeout(hide);
      hold=window.setTimeout(function(){button.dataset.tooltipVisible='true';button.dataset.longPress='true';},520);
    });
    ['pointerup','pointercancel','pointerleave'].forEach(function(type){
      button.addEventListener(type,function(){
        window.clearTimeout(hold);
        window.clearTimeout(hide);
        hide=window.setTimeout(function(){button.removeAttribute('data-tooltip-visible');},1600);
      });
    });
    button.addEventListener('contextmenu',function(event){if(mobileGameViewport()) event.preventDefault();});
  }
  function syncMobileFullscreenBack(){
    if(!mobileGameViewport()) return;
    const panel=document.getElementById(config.panelId);
    const fullscreen=document.fullscreenElement;
    if(!fullscreen||!panel?.contains(fullscreen)) return;
    let back=fullscreen.querySelector(':scope > .mobile-game-exit--extension');
    if(!back){
      back=document.createElement('button');
      back.type='button';
      back.className='mobile-game-exit mobile-game-exit--extension';
      back.setAttribute('data-close-game-extension',config.id);
      back.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12H5m7-7-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      fullscreen.prepend(back);
    }
    decorateMobileBack(back);
  }


  function ensurePanel() {
    let panel = document.getElementById(config.panelId);
    if (panel) return panel;
    const grid = document.querySelector('#games > .grid');
    if (!grid) return null;
    const template = document.createElement('template');
    template.innerHTML = config.panelHtml().trim();
    panel = template.content.firstElementChild;
    if (!panel) return null;
    grid.appendChild(panel);
    return panel;
  }

  function open({ historyMode = 'push' } = {}) {
    const panel = ensurePanel();
    if (!panel) return null;
    decorateMobileBack(panel.querySelector('[data-close-game-extension]'));
    showGamesSection();
    document.querySelectorAll('#games .game-panel').forEach(other => {
      const active = other === panel;
      other.classList.toggle('is-active', active);
      other.hidden = !active;
      other.setAttribute('aria-hidden', String(!active));
    });
    const games = document.getElementById('games');
    games?.classList.add('has-active-game');
    document.getElementById('gamesOverviewCard')?.setAttribute('aria-hidden', 'true');
    if (historyMode !== 'none') {
      try {
        const nextUrl = `/baseline-recreation/games/${config.id}`;
        const currentUrl = location.pathname + location.search + location.hash;
        if (currentUrl !== nextUrl) {
          const method = historyMode === 'replace' ? 'replaceState' : 'pushState';
          history[method]({ recreationGame:config.id }, '', nextUrl);
        }
      } catch (_) {}
    }
    document.documentElement.setAttribute('data-game-extension-open', config.id);
    try{
      document.dispatchEvent(new CustomEvent('baseline:game-extension-open',{
        detail:{ id:config.id, panelId:config.panelId }
      }));
    }catch(_error){}
    config.onOpen?.();
    panel.querySelector('h2, h3, [tabindex="-1"]')?.focus?.({ preventScroll:true });
    return panel;
  }

  function close({ restoreOverview = true, historyMode = 'push' } = {}) {
    const panel = document.getElementById(config.panelId);
    globalThis.BaselineRecreationFullscreen?.exitWithin(panel);
    panel?.classList.remove('is-active');
    if (panel) {
      panel.hidden = true;
      panel.setAttribute('aria-hidden', 'true');
    }
    if (document.documentElement.getAttribute('data-game-extension-open') === config.id) {
      document.documentElement.removeAttribute('data-game-extension-open');
    }
    config.onClose?.();
    if (restoreOverview) {
      document.getElementById('games')?.classList.remove('has-active-game');
      document.getElementById('gamesOverviewCard')?.removeAttribute('aria-hidden');
      if (historyMode !== 'none') {
        try {
          const nextUrl = '/baseline-recreation/games';
          const currentUrl = location.pathname + location.search + location.hash;
          if (currentUrl !== nextUrl) {
            const method = historyMode === 'replace' ? 'replaceState' : 'pushState';
            history[method]({ baselineGames:true }, '', nextUrl);
          }
        } catch (_) {}
      }
      document.querySelector(`[data-open-game-extension="${config.id}"]`)?.focus?.({ preventScroll:true });
    }
  }

  function refreshOverview() {
    globalThis.BASELINE_RECREATION_CORE_DEPENDENCIES?.updateGameRank?.(config.id,config.getLevel());
  }

  function handleClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const opener = target.closest(`[data-open-game-extension="${config.id}"]`);
    if (opener) {
      event.preventDefault();
      event.stopImmediatePropagation();
      open();
      return;
    }
    if (target.closest(`[data-close-game-extension="${config.id}"]`)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      const backButton=target.closest(`[data-close-game-extension="${config.id}"]`);
      if(backButton?.dataset.longPress==='true'){
        backButton.removeAttribute('data-long-press');
        return;
      }
      const panel=document.getElementById(config.panelId);
      if(document.fullscreenElement && panel?.contains(document.fullscreenElement)){
        Promise.resolve(document.exitFullscreen()).then(function(){close();},function(){close();});
      }else close();
      return;
    }
    const panel = document.getElementById(config.panelId);
    if (!panel?.classList.contains('is-active')) return;
    const otherGameExtension = target.closest('[data-open-game-extension]');
    const coreGame = target.closest('[data-select-game], [data-open-darts-focused], [data-open-badminton-focused]');
    const tab = target.closest('.tab[data-target]');
    if ((otherGameExtension && otherGameExtension.getAttribute('data-open-game-extension') !== config.id) || coreGame || tab) {
      close({ restoreOverview:!!tab && tab.getAttribute('data-target')==='games', historyMode:'none' });
    }
  }

  function routeMatches() {
    const path = String(location.pathname || '').toLowerCase().replace(/\/+$/, '');
    if (path.endsWith('/baseline-recreation/games/' + config.id)) return true;
    const hash = String(location.hash || '');
    return new URLSearchParams(hash.replace(/^#/, '')).get('game') === config.id;
  }

  function initialRouteOpen() {
    if (routeMatches()) open({ historyMode:'none' });
  }

  function syncFromBrowserHistory() {
    if (routeMatches()) {
      open({ historyMode:'none' });
      return;
    }
    const panel = document.getElementById(config.panelId);
    if (panel?.classList.contains('is-active')) close({ restoreOverview:location.pathname.replace(/\/+$/, '')==='/baseline-recreation/games', historyMode:'none' });
  }

  function init() {
    ensureStylesheet(config.styleUrl, config.id);
    ensurePanel();
    document.addEventListener('fullscreenchange',syncMobileFullscreenBack);
    const extensionPanel=document.getElementById(config.panelId);
    if(extensionPanel && !fullscreenObserver){
      fullscreenObserver=new MutationObserver(syncMobileFullscreenBack);
      fullscreenObserver.observe(extensionPanel,{childList:true,subtree:true});
    }
    document.addEventListener('click', handleClick, true);
    window.addEventListener('popstate', syncFromBrowserHistory);
    requestAnimationFrame(initialRouteOpen);
    if (globalThis.BASELINE_RECREATION_CORE_READY === true) {
      requestAnimationFrame(initialRouteOpen);
    } else {
      window.addEventListener('baseline:recreation:core-ready', initialRouteOpen, { once:true });
    }
  }

  return Object.freeze({ init, open, close, ensurePanel, refreshOverview });
}

export function xpNeededForLevel(level) {
  const value = Math.max(1, Math.floor(Number(level) || 1));
  // There is one XP curve for every Core Game, regardless of its runtime type.
  const authority = globalThis.BASELINE_GAMES_PROGRESSION?.xpNeededForLevel;
  if (typeof authority === 'function') return authority(value);
  return 60 + ((value - 1) * 35) + ((value - 1) * (value - 1) * 4);
}

export function playerRankRow(profile) {
  const needed = xpNeededForLevel(profile.level);
  const pct = Math.min(100, profile.xp / needed * 100);
  return `      <div class="xp-row">
        <div>
          <div class="trackcoin-level-title">Player Rank ${profile.level}</div>
          <div class="xp-bar"><div class="xp-fill" style="width:${pct}%"></div></div>
          <div class="trackcoin-xp-meta-row"><span class="inline-note">${profile.xp} / ${needed} XP</span></div>
        </div>
      </div>`;
}

export function awardXp(profile, amount) {
  let gain = Math.max(0, Math.floor(Number(amount) || 0));
  profile.level = Math.max(1, Math.floor(Number(profile.level) || 1));
  profile.xp = Math.max(0, Math.floor(Number(profile.xp) || 0)) + gain;
  while (profile.xp >= xpNeededForLevel(profile.level)) {
    profile.xp -= xpNeededForLevel(profile.level);
    profile.level += 1;
  }
  return profile;
}
