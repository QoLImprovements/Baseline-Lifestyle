/* Shared recipe overview: cooking and preparation methods for the published recipes. */
(function(){
  'use strict';
  const ICONS={
  "hob": [
    "Hob",
    "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"8\" cy=\"8\" r=\"2.5\"/><circle cx=\"16\" cy=\"8\" r=\"2.5\"/><circle cx=\"8\" cy=\"16\" r=\"2.5\"/><circle cx=\"16\" cy=\"16\" r=\"2.5\"/>"
  ],
  "oven": [
    "Oven",
    "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 8h18M7 5.5h.1m4 0h.1m4 0h.1\"/><rect x=\"6\" y=\"11\" width=\"12\" height=\"7\" rx=\"1\"/><path d=\"M8 13h8\"/>"
  ],
  "dehydrator": [
    "Dehydrator",
    "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M5 8h14M5 12h14M5 16h14M8 5.5h8M7 10l2 0m3 4h2m3 4h2\"/>"
  ],
  "pressure": [
    "Pressure cooker",
    "<path d=\"M5 10h14v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM3 10h18M5 8h14l-3-3H8zM12 5V2m-2 0h4M2 14h3m14 0h3\"/>"
  ],
  "slow": [
    "Slow cooker",
    "<path d=\"M4 8h16l-1 11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM3 8h18M6 6c2-3 10-3 12 0M10 3h4\"/><circle cx=\"12\" cy=\"16\" r=\"2\"/><path d=\"M12 15v1l1 1M2 11h2m16 0h2\"/>"
  ],
  "soup": [
    "Soup maker",
    "<path d=\"M7 4h10l1 3-1 13H7L6 7zM6 7h12M8 4V2h8v2m2 5h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M10 17h4m-3-5h2\"/>"
  ],
  "bath": [
    "Double Boil",
    "<path d=\"M4 10v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9M2 10h4m12 0h4M5 4h14M6 4v5a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V4M7 17l2 1 3-1 3 1 2-1\"/>"
  ],
  "whip": [
    "Whip & chill",
    "<path d=\"M4 20l8-8m-2-2 4-5c2-3 6 1 3 3l-5 4m0 0 4-7m-4 7 7-4M4 20l2 2M3 4v6m-3-3h6\"/>"
  ],
  "warm": [
    "Warm if solid",
    "<path d=\"M4 13h16v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 13h20M8 9c-2-2 2-4 0-6m8 6c-2-2 2-4 0-6\"/>"
  ]
};
  const RECIPES={
  "food": {
    "r1": {
      "methods": [
        "oven",
        "or",
        "dehydrator"
      ]
    },
    "r2": {
      "methods": [
        "hob"
      ]
    },
    "r3": {
      "methods": [
        "hob",
        "or",
        "pressure"
      ]
    },
    "r4": {
      "methods": [
        "hob"
      ]
    },
    "r5": {
      "methods": [
        "hob"
      ]
    },
    "r6": {
      "methods": [
        "hob",
        "or",
        "pressure"
      ]
    },
    "r7": {
      "methods": []
    },
    "r8": {
      "methods": [
        "hob",
        "or",
        "soup"
      ]
    },
    "r9": {
      "methods": [
        "hob",
        "or",
        "soup"
      ]
    },
    "r10": {
      "methods": [
        "hob",
        "or",
        "soup"
      ]
    },
    "r11": {
      "methods": [
        "hob",
        "or",
        "soup"
      ]
    },
    "r12": {
      "methods": [
        "hob",
        "or",
        "slow"
      ]
    },
    "r13": {
      "methods": [
        "oven"
      ]
    },
    "r14": {
      "methods": [
        "oven"
      ]
    },
    "r15": {
      "methods": [
        "oven"
      ]
    }
  },
  "skin": {
    "r1": {
      "methods": [
        "whip"
      ]
    },
    "r2": {
      "methods": []
    },
    "r3": {
      "methods": [
        "bath"
      ]
    },
    "r6": {
      "methods": []
    },
    "r7": {
      "methods": []
    },
    "r8": {
      "methods": []
    },
    "r9": {
      "methods": []
    },
    "r10": {
      "methods": []
    },
    "r12": {
      "methods": [
        "bath"
      ]
    },
    "r13": {
      "methods": []
    },
    "r14": {
      "methods": []
    },
    "r15": {
      "methods": [
        "warm"
      ]
    }
  }
};
  const NS='http://www.w3.org/2000/svg';
  function makeIcon(key){
    const svg=document.createElementNS(NS,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('fill','none');
    svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.7');
    svg.setAttribute('stroke-linecap','round');
    svg.setAttribute('stroke-linejoin','round');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    svg.innerHTML=ICONS[key][1];
    return svg;
  }
  function details(item,app){
    const [key,customLabel,note]=Array.isArray(item)?item:[item];
    const label=customLabel || ICONS[key][0];
    return {key,label,note,description:note?label+' — '+note:label};
  }
  function methodIcon(item,app){
    const {key,label}=details(item,app);
    const description=label;
    const el=document.createElement('span');
    el.className='recipe-overview-icon recipe-overview-tooltip';
    el.tabIndex=0;
    el.setAttribute('role','img');
    el.setAttribute('aria-label',description);
    el.dataset.tooltip=description;
    el.appendChild(makeIcon(key));
    return el;
  }
  function enhance(){
    const landing=document.getElementById('recipes-landing');
    const app=document.body.dataset.app;
    const registry=RECIPES[app];
    if(!landing || !registry) return;
    const lists=Array.from(landing.children).filter(el=>el.tagName==='UL');
    if(!lists.length) return;
    landing.classList.add('recipe-overview-columns');
    lists.forEach(list=>{
      list.classList.add('recipe-overview-list');
      list.setAttribute('role','list');
      Array.from(list.children).forEach(row=>{
        if(row.tagName!=='LI'||row.dataset.overviewMethodsReady==='1')return;
        const link=row.querySelector(':scope > a.recipe-open');
        if(!link)return;
        const entry=registry[link.dataset.recipeId];
        if(!entry)return;
        row.classList.add('recipe-overview-row');
        // Keep original anchor and destination intact; separate authored descriptions visually.
        const parts=link.textContent.trim().split(' — ');
        if(parts.length>1){
          link.textContent=parts.shift();
          const description=document.createElement('span');
          description.className='recipe-overview-sr';
          description.textContent=parts.join(' — ');
          link.appendChild(description);
        }
        const methods=document.createElement('span');
        methods.className='recipe-overview-methods';
        if(entry.methods.length) methods.setAttribute('aria-label','Method options');
        else methods.setAttribute('aria-hidden','true');
        entry.methods.forEach(item=>{
          if(item==='or'||item==='+'){
            const separator=document.createElement('span');
            separator.className='recipe-overview-separator';
            separator.textContent=item==='or'?'/':'+';
            separator.setAttribute('aria-label',item==='or'?'or':'and');
            separator.title=item==='or'?'Or':'And';
            methods.appendChild(separator);
          }else{
            const el=methodIcon(item,app);
            if(el)methods.appendChild(el);
          }
        });
        row.appendChild(methods);
        row.dataset.overviewMethodsReady='1';
      });
    });
  }
  // The router changes the URL without reloading the catalogue. Keep the
  // matching public page identity in the head, including on history traversal.
  function bindRecipeMetadata(){
    const ld=document.head.querySelector('script[type="application/ld+json"]');
    if(!ld)return;
    const initial=JSON.parse(ld.textContent);
    const section=initial['@graph']?.[0] || initial.isPartOf;
    if(!section?.url)return;
    const prefix=section.url.replace(/\/system$/, '/recipes/');
    const directory=new URL(prefix).pathname;
    let current=initial.url || section.url;
    function sync(){
      const path=location.pathname.replace(/\/+$/, '');
      const slug=path.startsWith(directory) ? path.slice(directory.length) : '';
      const card=/^[a-z0-9-]+$/.test(slug) && document.querySelector('[data-recipe-slug="'+slug+'"]');
      const heading=card && card.querySelector('.recipe-title-row h3');
      const url=heading ? prefix+slug : section.url;
      if(url===current)return;
      current=url;
      let page=section;
      if(heading){
        const title=heading.textContent.trim();
        const dog=card.dataset.category==="Dog's" && !/dog/i.test(title);
        const name=title+(dog?' (for dogs)':'');
        page=initial.url===url ? initial : {
          '@type':'WebPage','@id':url+'#webpage',url,name,inLanguage:section.inLanguage,
          description:name+' — ingredients and preparation instructions from '+section.name+'.',
          isPartOf:section
        };
      }
      document.title=heading ? page.name+' | '+section.name : section.name;
      document.head.querySelector('link[rel="canonical"]').href=url;
      document.head.querySelector('meta[property="og:url"]').content=url;
      document.head.querySelector('meta[property="og:title"]').content=page.name;
      document.head.querySelector('meta[property="og:description"]').content=page.description;
      document.head.querySelector('meta[name="description"]').content=page.description;
      ld.textContent=JSON.stringify({'@context':'https://schema.org',...page});
    }
    window.addEventListener('baseline:navigation-state',sync);
    window.addEventListener('popstate',sync);
    sync();
  }

  function searchWords(value){
    return value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
      .replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }

  function recipeText(row){
    const link=row.querySelector('a.recipe-open');
    const card=link?.dataset.recipeId && document.getElementById(link.dataset.recipeId);
    const names=card ? Array.from(card.querySelectorAll('.recipe-ingredient-name, ul[data-ingredients-list] .ing-link'),
      el=>el.textContent).join(' ') : '';
    return [link?.textContent, names, row.dataset.ingredients].join(' ');
  }

  // Keep authored groups (including dog recipes) separate during sorting.
  function recipeTools(root,input,filter){
    const tools=root.querySelector('.recipe-tools');
    if(!tools)return;
    const sort=tools.querySelector('select.recipe-sort');
    const select=tools.querySelector('select.recipe-filter');
    const title=row=>row.querySelector('.recipe-open').textContent.trim();
    const type=row=>row.querySelector('.recipe-kind')?.dataset.tooltip || '';
    const methods=row=>Array.from(row.querySelectorAll('.recipe-overview-methods [data-tooltip]'),el=>el.dataset.tooltip);
    const trial=row=>!!row.querySelector('[data-tooltip="To try"]');
    const rows=Array.from(root.querySelectorAll('.recipe-overview-row'));
    const compare=new Intl.Collator('en',{sensitivity:'base',numeric:true}).compare;
    function options(label,prefix,values){
      const group=document.createElement('optgroup');
      group.label=label;
      for(const value of [...new Set(values.filter(Boolean))].sort(compare)){
        group.append(new Option(value,prefix+value));
      }
      if(group.childElementCount)select.append(group);
    }
    const author=row=>row.dataset.author || '';
    const placeholder=select.querySelector('option[value=""]');
    if(placeholder) placeholder.hidden=placeholder.disabled=true;
    options('By Author','author:',rows.map(author));
    options(document.body.dataset.app==='skin'?'Recipe type':'Food type','type:',rows.map(type));
    options('Preparation','method:',rows.flatMap(methods));
    if(rows.some(trial))select.add(new Option('To try','trial'));
    window.BASELINE_refreshEnhancedSelect?.(select);
    function order(){
      const mode=sort.value;
      const key=row=>mode==='type'?type(row):mode==='method'?methods(row)[0]||'':title(row);
      for(const list of root.querySelectorAll('.recipe-overview-list')){
        const items=Array.from(list.children);
        items.sort((a,b)=>mode ? (compare(key(a),key(b))||compare(title(a),title(b)))*(mode==='za'?-1:1)
          : rows.indexOf(a)-rows.indexOf(b));
        if(items.some((item,i)=>list.children[i]!==item))list.append(...items);
      }
    }
    sort.addEventListener('change',order);
    select.addEventListener('change',filter);
    tools.querySelector('.recipe-clear').addEventListener('click',()=>{
      input.value='';
      select.value='';
      select.dispatchEvent(new Event('change',{bubbles:true}));
    });
    window.addEventListener('pageshow',order);
    return row=>{
      const value=select.value;
      return !value || value==='author:'+author(row) || (value==='trial' && trial(row)) || value==='type:'+type(row) ||
        methods(row).some(method=>value==='method:'+method);
    };
  }

  function bindSearch(root, recipes){
    if(!root)return;
    const input=root.querySelector('.catalogue-search input');
    if(!input)return;
    const status=root.querySelector('.catalogue-search [role="status"]');
    const matches=recipes && recipeTools(root,input,filter);
    function filter(){
      const words=searchWords(input.value).split(' ').filter(Boolean);
      let count=0;
      for(const row of root.querySelectorAll(recipes ? '.recipe-overview-row' : '.lib > .card')){
        const label=recipes ? recipeText(row) : row.dataset.search || row.querySelector('h3')?.textContent || '';
        const text=searchWords(label);
        row.hidden=(matches && !matches(row)) || !words.every(word=>text.includes(word));
        if(!row.hidden && row.style.display!=='none')count++;
      }
      if(recipes){
        for(const list of root.querySelectorAll('.recipe-overview-list')){
          list.hidden=!list.querySelector('.recipe-overview-row:not([hidden])');
          const heading=list.previousElementSibling;
          if(heading?.matches('h4'))heading.hidden=list.hidden;
        }
      }
      status.hidden=count>0 || (!recipes && !words.length);
    }
    input.addEventListener('input',filter);
    window.addEventListener('pageshow',filter);
    if(!recipes){
      root.querySelector('#ingredientFilter')?.addEventListener('change',()=>queueMicrotask(filter));
      root.querySelector('#clearIngredientFilter, #ingredientClearBtn')?.addEventListener('click',()=>{
        input.value='';
        filter();
      });
      // A direct recipe or ingredient link must not land on a hidden record.
      window.addEventListener('baseline:navigation-state',()=>{
        if(input.value){input.value='';filter();}
      });
    }
    filter();
    return filter;
  }

  function init(){
    const landing=document.getElementById('recipes-landing');
    bindSearch(document.getElementById('ingredients'),false);
    if(!landing)return;
    enhance();
    const filter=bindSearch(landing.parentElement,true);
    bindRecipeMetadata();
    // Skincare's catalogue and lazy recipe setup can rebuild the overview.
    const observer=new MutationObserver(()=>{enhance();filter?.();});
    observer.observe(landing,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
