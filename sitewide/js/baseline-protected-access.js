(function(){
  'use strict';

  if(window.__BASELINE_PROTECTED_ACCESS__) return;
  window.__BASELINE_PROTECTED_ACCESS__ = true;

  function buildInterface(){
    // Home and the shared banner template already render the key.
    const button = document.getElementById('blProtectedKey');
    if(!button) return null;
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
      '  <form class="bl-protected-access-form" id="blProtectedAccessForm" autocomplete="off">',
      '    <label for="blProtectedCode">Digital code</label>',
      '    <div class="bl-protected-code-row">',
      '      <input id="blProtectedCode" type="text" autocapitalize="off" spellcheck="false" data-1p-ignore data-lpignore="true" data-bwignore data-form-type="other" inputmode="numeric" pattern="[0-9]*" maxlength="12" autocomplete="off" aria-describedby="blProtectedAccessStatus" required>',
      '      <button id="blProtectedSubmit" type="submit">Continue</button>',
      '    </div>',
      '    <p class="bl-protected-access-status" id="blProtectedAccessStatus" role="status" aria-live="polite"></p>',
      '  </form>',
      '  <nav id="blRoomChoices" aria-label="Protected rooms" hidden></nav>',
      '</section>'
      ].join('');
      document.body.appendChild(overlay);
    }
    return {button,overlay};
  }

  function initialise(){
    const ui = buildInterface();
    if(!ui) return;
    const button = ui.button;
    const overlay = ui.overlay;
    const closeButton = document.getElementById('blProtectedAccessClose');
    const form = document.getElementById('blProtectedAccessForm');
    const codeInput = document.getElementById('blProtectedCode');
    const submitButton = document.getElementById('blProtectedSubmit');
    const status = document.getElementById('blProtectedAccessStatus');
    const choices = document.getElementById('blRoomChoices');
    const title = document.getElementById('blProtectedAccessTitle');
    const copy = document.getElementById('blProtectedAccessCopy');
    const prompt = title.textContent;
    let lastFocus = null;
    let request = 0;

    function showRooms(rooms){
      choices.replaceChildren();
      for (const room of rooms) {
        const link = document.createElement('a');
        link.href = room.href;
        link.textContent = room.label;
        choices.append(link);
      }
      codeInput.value = '';
      status.textContent = '';
      form.hidden = copy.hidden = true;
      title.textContent = 'Choose a room';
      choices.hidden = false;
      choices.firstElementChild.focus();
    }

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
      title.textContent = prompt;
      choices.hidden = true;
      form.hidden = copy.hidden = false;
      overlay.hidden = false;
      button.setAttribute('aria-expanded','true');
      document.body.classList.add('bl-protected-dialog-open');
      status.textContent = message || '';
      codeInput.value = '';
      requestAnimationFrame(function(){ try{codeInput.focus({preventScroll:true});}catch(_error){try{codeInput.focus();}catch(__error){}} });
    }
    function closeDialog(){
      request++;
      choices.replaceChildren();
      codeInput.disabled = submitButton.disabled = false;
      overlay.hidden = true;
      button.setAttribute('aria-expanded','false');
      document.body.classList.remove('bl-protected-dialog-open');
      status.textContent = '';
      codeInput.value = '';
      try{(lastFocus || button).focus({preventScroll:true});}catch(_error){try{button.focus();}catch(__error){}}
    }
    async function submitCode(event){
      event.preventDefault();
      const ticket = ++request;
      const code = codeInput.value;
      if(!code){ status.textContent = 'Enter a digital code.'; codeInput.focus(); return; }
      submitButton.disabled = true;
      codeInput.disabled = true;
      status.textContent = 'Checking code...';
      try{
        const response = await fetch('/sitewide/api/protected_access.php',{
          method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'unlock',code:code})
        });
        const data = await response.json().catch(function(){return {};});
        if(ticket !== request) return;
        if(response.ok && data.ok && Array.isArray(data.rooms) && data.rooms.length){
          showRooms(data.rooms);
          return;
        }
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
        if(ticket !== request) return;
        status.textContent = 'The code could not be checked. Confirm the internet connection and try again.';
      }finally{
        if(ticket === request){
          submitButton.disabled = codeInput.disabled = false;
          if(!form.hidden && status.textContent !== 'Opening protected section...') codeInput.focus();
        }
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
        const focusable = Array.from(overlay.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(el=>!el.closest('[hidden]'));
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
