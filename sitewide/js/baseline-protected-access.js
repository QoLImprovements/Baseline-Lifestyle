(function(){
  'use strict';

  if(window.__BASELINE_PROTECTED_ACCESS__) return;
  window.__BASELINE_PROTECTED_ACCESS__ = true;

  function isShowAllOption(option){
    if(!option) return false;
    return String(option.value || '').trim().toLowerCase() === 'all' || /^show all$/i.test(String(option.textContent || '').trim());
  }
  function pinShowAllInSelect(select){
    if(!select || !select.options || !select.options.length) return;
    const options = Array.from(select.options);
    const showAll = options.find(isShowAllOption);
    if(showAll && select.options[0] !== showAll) select.insertBefore(showAll, select.options[0]);
    const wrapper = select.closest('.bl-select');
    const menu = wrapper && wrapper.querySelector('.bl-select-menu');
    if(menu){
      const renderedShowAll = Array.from(menu.querySelectorAll('[role="option"]')).find(function(option){
        return String(option.dataset.value || option.getAttribute('data-value') || '').trim().toLowerCase() === 'all' ||
          /^show all$/i.test(String(option.textContent || '').trim());
      });
      if(renderedShowAll && menu.firstElementChild !== renderedShowAll) menu.insertBefore(renderedShowAll, menu.firstElementChild);
    }
  }
  function pinMassageShowAll(){
    if(!document.body || document.body.dataset.app !== 'massage') return;
    document.querySelectorAll('select').forEach(pinShowAllInSelect);
  }

  function observeApprovedUiFixes(){
    if(document.body?.dataset.app !== 'massage' || window.__BASELINE_APPROVED_UI_OBSERVER__) return;
    window.__BASELINE_APPROVED_UI_OBSERVER__ = true;
    let frame = 0;
    const observer = new MutationObserver(function(){
      if(frame) return;
      frame = requestAnimationFrame(function(){ frame = 0; pinMassageShowAll(); });
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }

  function buildInterface(){
    const pagesDropdown = document.querySelector('.bl-homebar-inner .bl-pages-dd');
    const homebarInner = document.querySelector('.bl-homebar-inner');
    const topHeader = document.querySelector('.bl-top-header');
    const host = homebarInner || topHeader;
    if(!host) return null;

    let button = document.getElementById('blProtectedKey');
    if(!button){
      button = document.createElement('button');
      button.id = 'blProtectedKey';
      button.className = 'bl-protected-key';
      button.type = 'button';
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-controls','blProtectedAccessOverlay');
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-label','Open protected sections');
      button.title = 'Protected sections';
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="8" cy="12" r="4.2"></circle><path d="M12.2 12H22M18 12v3M15 12v2"></path></svg>';
      if(pagesDropdown && pagesDropdown.parentNode === host) pagesDropdown.insertAdjacentElement('afterend',button);
      else{
        const rightControls = host.querySelector('.bl-homebar-right');
        if(rightControls) host.insertBefore(button,rightControls);
        else host.insertBefore(button,host.firstChild);
      }
    }

    let overlay = document.getElementById('blProtectedAccessOverlay');
    if(!overlay){
      overlay = document.createElement('div');
      overlay.id = 'blProtectedAccessOverlay';
      overlay.className = 'bl-protected-access-overlay';
      overlay.hidden = true;
      overlay.innerHTML = [
      '<section class="bl-protected-access-dialog" role="dialog" aria-modal="true" aria-labelledby="blProtectedAccessTitle" aria-describedby="blProtectedAccessCopy">',
      '  <div class="bl-protected-access-head">',
      '    <div><p class="bl-protected-access-kicker">Protected sections</p><h2 id="blProtectedAccessTitle">Enter Digital Code</h2></div>',
      '    <button class="bl-protected-access-close" id="blProtectedAccessClose" type="button" aria-label="Close digital-code entry">&times;</button>',
      '  </div>',
      '  <p class="bl-protected-access-copy" id="blProtectedAccessCopy">Enter the digital code to open the protected section.</p>',
      '  <form class="bl-protected-access-form" id="blProtectedAccessForm">',
      '    <label for="blProtectedCode">Digital code</label>',
      '    <div class="bl-protected-code-row">',
      '      <input id="blProtectedCode" name="code" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="12" autocomplete="off" aria-describedby="blProtectedAccessStatus" required>',
      '      <button id="blProtectedSubmit" type="submit">Continue</button>',
      '    </div>',
      '    <p class="bl-protected-access-status" id="blProtectedAccessStatus" role="status" aria-live="polite"></p>',
      '  </form>',
      '</section>'
      ].join('');
      document.body.appendChild(overlay);
    }
    return {button,overlay};
  }

  function initialise(){
    pinMassageShowAll();
    observeApprovedUiFixes();
    const ui = buildInterface();
    if(!ui) return;
    const button = ui.button;
    const overlay = ui.overlay;
    const closeButton = document.getElementById('blProtectedAccessClose');
    const form = document.getElementById('blProtectedAccessForm');
    const codeInput = document.getElementById('blProtectedCode');
    const submitButton = document.getElementById('blProtectedSubmit');
    const status = document.getElementById('blProtectedAccessStatus');
    let lastFocus = null;

    function cleanLockedQuery(){
      try{
        const url = new URL(location.href);
        if(!url.searchParams.has('protected')) return;
        url.searchParams.delete('protected');
        history.replaceState(history.state,'',url.pathname + (url.search || '') + (url.hash || ''));
      }catch(_error){}
    }
    function openDialog(message){
      lastFocus = document.activeElement;
      overlay.hidden = false;
      button.setAttribute('aria-expanded','true');
      document.body.classList.add('bl-protected-dialog-open');
      status.textContent = message || '';
      codeInput.value = '';
      requestAnimationFrame(function(){ try{codeInput.focus({preventScroll:true});}catch(_error){try{codeInput.focus();}catch(__error){}} });
    }
    function closeDialog(){
      overlay.hidden = true;
      button.setAttribute('aria-expanded','false');
      document.body.classList.remove('bl-protected-dialog-open');
      status.textContent = '';
      codeInput.value = '';
      try{(lastFocus || button).focus({preventScroll:true});}catch(_error){try{button.focus();}catch(__error){}}
    }
    async function submitCode(event){
      event.preventDefault();
      const code = String(codeInput.value || '').replace(/\D/g,'');
      codeInput.value = code;
      if(!code){ status.textContent = 'Enter a digital code.'; codeInput.focus(); return; }
      submitButton.disabled = true;
      codeInput.disabled = true;
      status.textContent = 'Checking code...';
      try{
        const response = await fetch('/sitewide/api/protected_access.php',{
          method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'unlock',code:code})
        });
        const data = await response.json().catch(function(){return {};});
        if(!response.ok || !data.ok || !data.redirect){
          status.textContent = data.error === 'incorrect_code' ? 'That digital code is not recognised.' :
            data.error === 'rate_limited' ? 'Too many attempts. Please wait before trying again.' :
            'The protected section could not be opened. Please try again.';
          codeInput.value = '';
          return;
        }
        status.textContent = 'Opening protected section...';
        location.assign(data.redirect);
      }catch(_error){
        status.textContent = 'The code could not be checked. Confirm the internet connection and try again.';
      }finally{
        submitButton.disabled = false;
        codeInput.disabled = false;
        if(status.textContent !== 'Opening protected section...') try{codeInput.focus();}catch(_error){}
      }
    }

    button.addEventListener('click',function(){openDialog('');});
    closeButton.addEventListener('click',closeDialog);
    form.addEventListener('submit',submitCode);
    codeInput.addEventListener('input',function(){
      const digits = codeInput.value.replace(/\D/g,'');
      if(codeInput.value !== digits) codeInput.value = digits;
      if(status.textContent && status.textContent !== 'Checking code...') status.textContent = '';
    });
    overlay.addEventListener('pointerdown',function(event){if(event.target === overlay) closeDialog();});
    document.addEventListener('keydown',function(event){
      if(event.key === 'Escape' && !overlay.hidden){event.preventDefault();closeDialog();}
      if(event.key === 'Tab' && !overlay.hidden){
        const focusable = Array.from(overlay.querySelectorAll('button:not([disabled]),input:not([disabled])'));
        if(!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if(event.shiftKey && document.activeElement === first){event.preventDefault();last.focus();}
        else if(!event.shiftKey && document.activeElement === last){event.preventDefault();first.focus();}
      }
    });
    try{
      const params = new URLSearchParams(location.search || '');
      if(params.get('protected') === 'locked'){
        openDialog('Enter the digital code to continue.');
        cleanLockedQuery();
      }
    }catch(_error){}
  }

  if(document.body) initialise();
  else document.addEventListener('DOMContentLoaded',initialise,{once:true});
})();
