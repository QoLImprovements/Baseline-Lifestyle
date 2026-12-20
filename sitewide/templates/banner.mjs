// Static first paint. The browser enhances these controls in baseline-shared.js.
const begin = '<!-- BEGIN GENERATED SITE BANNER -->';
const end = '<!-- END GENERATED SITE BANNER -->';

// Read only literal href/label pairs from the runtime fallback. Never execute
// browser code during a build, and reject a partial or ambiguous menu.
function pageLinks(runtime) {
  const list = runtime.match(/const publicPageLinks = \[([\s\S]*?)\];/)?.[1];
  if (!list) throw new Error('Missing public page links');
  const links = list.trim().split(/,\s*\n/).map(row => {
    const pair = row.trim().match(/^\['(\/[a-z0-9/-]*)',\s*'([^'<>]+)'\]$/);
    if (!pair) throw new Error('Invalid public page link: ' + row);
    return {href:pair[1], label:pair[2].replaceAll('&','&amp;')};
  });
  if (links[0].href !== '/' || new Set(links.map(link => link.href)).size !== links.length) {
    throw new Error('Expected Home first and one entry per destination');
  }
  return links;
}

function dropdown(runtime, system) {
  const links = pageLinks(runtime);
  if (system === 'baseline-psychology') {
    const position = links.findIndex(link => link.href === '/baseline-fitness/system');
    links.splice(position, 0, {href:'/baseline-psychology/system', label:'Baseline Psychology'});
  }
  const current = links.find(link => link.href === '/' + system + '/system');
  const charity = system === 'charity-shop';
  if (!current && !charity) throw new Error('Missing menu destination for ' + system);
  const rows = links.map(link =>
    `        <a class="bl-pages-link" role="menuitem" href="${link.href}"${link === current ? ' aria-current="page"' : ''}>${link.label}</a>`
  );
  const label = charity
    ? '<span class="bl-protected-site-label">Charity Shop</span><span class="bl-protected-site-key" aria-hidden="true"></span><span class="bl-protected-site-caret" aria-hidden="true">&#9662;</span>'
    : `<span class="bl-pages-label">${current.label}</span><span class="bl-pages-caret" aria-hidden="true">▾</span>`;
  return `<div class="bl-pages-dd"${charity ? ' data-protected-current-section="charity-shop"' : ''}>
      <button class="bl-mini-btn bl-pages-btn" id="bl-pages-toggle" type="button" aria-haspopup="menu" aria-expanded="false"${charity ? ' aria-label="Charity Shop, locked site"' : ''}>${label}</button>
      <div class="bl-pages-menu" role="menu" hidden>
${rows.join('\n')}
      </div>
    </div>`;
}

function controls(runtime, system) {
  const icon = name => runtime.match(new RegExp("const BASELINE_"+name+"_ICON_SVG = '([^']+)';"))[1];
  const mobile = runtime.match(/toggle\.innerHTML = '([^'\n]+Site controls<\/span>)';/)[1];
  const button = (id,label,aria=label) =>
    `<button id="bl-${id}-toggle" class="bl-mini-btn" type="button" aria-label="${aria}" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true">${icon(id.toUpperCase())}</span><span class="bl-btn-label">${label}</span></button>`;
  const menu = `<div class="bl-mobile-actions"><button type="button" id="bl-mobile-actions-toggle" class="bl-mini-btn bl-mobile-actions-toggle" aria-label="Open site controls" aria-haspopup="menu" aria-expanded="false" aria-controls="bl-mobile-actions-menu">${mobile}</button><div id="bl-mobile-actions-menu" class="bl-mobile-actions-menu" role="menu" hidden></div></div>`;
  const voice = system === 'baseline-fitness' ? '<button id="bl-voice-toggle" class="bl-mini-btn" type="button" aria-label="Voice" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true"><svg class="bl-icon-svg" viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M12 15.5a4 4 0 0 0 4-4V6a4 4 0 1 0-8 0v5.5a4 4 0 0 0 4 4z"></path><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg></span><span class="bl-btn-label">Voice</span></button>' : '';
  return '<div class="bl-homebar-right" aria-label="Site controls">' +
    (system ? button('beats','Binaural') : '') + voice +
    button('contact','Contact','Contact Baseline Lifestyle') + button('auth','Account') + menu + '</div>';
}

function banner(runtime, system) {
  const home = !system;
  const key = `<button id="blProtectedKey" class="bl-protected-key" type="button" aria-haspopup="dialog" aria-controls="blProtectedAccessOverlay" aria-expanded="false" aria-label="Open protected sections" title="Protected sections"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="8" cy="12" r="4.2"></circle><path d="M12.2 12H22M18 12v3M15 12v2"></path></svg>${home ? '<span class="bl-protected-label">Protected sections</span>' : ''}</button>`;
  const actions = controls(runtime, system);
  if (home) return `<div class="bl-top-header" role="banner">
  <div class="bl-top-header-title">
    <h1 class="domain" id="domainText">Baseline Lifestyle</h1>
  </div>
  ${key}${actions}
</div>`;
  return `<div class="bl-homebar" role="navigation" aria-label="${system === 'charity-shop' ? 'Charity shop guidance navigation' : 'BaselineLifestyle'}">
  <div class="bl-homebar-inner">
    ${dropdown(runtime, system)}
    ${key}<div class="bl-homebar-spacer" aria-hidden="true"></div>${actions}
  </div>
</div>`;
}

export function renderBanner(source, runtime, file) {
  if (!source.includes(begin) && !source.includes(end) && !source.includes('class="bl-homebar-right"')) return source;
  const start = source.indexOf(begin);
  const finish = source.indexOf(end);
  const system = file === 'systems/charity-shop/charity-shop.php' ? 'charity-shop' : file.match(/^systems\/([^/]+)\/\1\.html$/)?.[1];
  if ((file !== 'index.html' && !system) || start < 0 || finish <= start ||
      source.lastIndexOf(begin) !== start || source.lastIndexOf(end) !== finish) {
    throw new Error('Missing or ambiguous generated banner boundaries in ' + file);
  }
  return source.slice(0, start + begin.length) + '\n' + banner(runtime, system) + '\n' + source.slice(finish);
}
