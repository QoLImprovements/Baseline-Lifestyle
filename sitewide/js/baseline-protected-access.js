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
    const copy = document.getElementById('blProtectedAccessCopy');
    const prompt = copy.textContent;
    const choices = document.createElement('div');
    choices.className = 'bl-protected-code-row';
    choices.id = 'blProtectedChoices';
    choices.hidden = true;
    form.after(choices);
    let lastFocus = null;

    function chooseSection(cupboard){
      codeInput.value = '';
      status.textContent = '';
      form.hidden = true;
      copy.textContent = 'Choose a protected section.';
      for(const [section,title,path] of [['music','The Music Room','/baseline-music/system'],['recipe-box','The Recipe Cupboard',cupboard]]){
        const item = document.createElement('button');
        item.type = 'button';
        item.dataset.section = section;
        item.textContent = title;
        item.onclick = () => location.assign(path);
        choices.appendChild(item);
      }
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
      overlay.hidden = false;
      button.setAttribute('aria-expanded','true');
      document.body.classList.add('bl-protected-dialog-open');
      status.textContent = message || '';
      codeInput.value = '';
      requestAnimationFrame(function(){ try{codeInput.focus({preventScroll:true});}catch(_error){try{codeInput.focus();}catch(__error){}} });
    }
    function closeDialog(){
      overlay.hidden = true;
      choices.replaceChildren();
      choices.hidden = true;
      copy.textContent = prompt;
      form.hidden = false;
      button.setAttribute('aria-expanded','false');
      document.body.classList.remove('bl-protected-dialog-open');
      status.textContent = '';
      codeInput.value = '';
      try{(lastFocus || button).focus({preventScroll:true});}catch(_error){try{button.focus();}catch(__error){}}
    }
    async function submitCode(event){
      event.preventDefault();
      const code = codeInput.value;
      if(submitButton.disabled || form.hidden) return;
      if(!code){ status.textContent = 'Enter a digital code.'; codeInput.focus(); return; }
      submitButton.disabled = true;
      codeInput.disabled = true;
      status.textContent = 'Checking code...';
      try{
        const response = await fetch('/sitewide/api/protected_access.php',{
          method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'unlock',code:code})
        });
        const data = await response.json().catch(function(){return {};});
        if(overlay.hidden) return;
        if(!response.ok || !data.ok || !data.redirect){
          status.textContent = data.error === 'incorrect_code' ? 'That digital code is not recognised.' :
            data.error === 'rate_limited' ? 'Too many attempts. Please wait before trying again.' :
            'The protected section could not be opened. Please try again.';
          codeInput.value = '';
          return;
        }
        if(data.section === 'recipe_box'){
          chooseSection(data.redirect);
          return;
        }
        status.textContent = 'Opening protected section...';
        location.assign(data.redirect);
      }catch(_error){
        status.textContent = 'The code could not be checked. Confirm the internet connection and try again.';
      }finally{
        submitButton.disabled = false;
        codeInput.disabled = false;
        if(!overlay.hidden && !form.hidden && status.textContent !== 'Opening protected section...') try{codeInput.focus();}catch(_error){}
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
        const focusable = Array.from(overlay.querySelectorAll('button:not([disabled]),input:not([disabled])')).filter(el=>!el.closest('[hidden]'));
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
