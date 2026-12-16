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
  "nocook": [
    "No cook",
    "<path d=\"M3 13h18a9 9 0 0 1-18 0zM7 21h10M12 10l6-8m-2 0h4M3 5l6 5\"/>"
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
      "methods": [
        "nocook"
      ]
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
    }
  },
  "skin": {
    "r1": {
      "methods": [
        "whip"
      ]
    },
    "r2": {
      "methods": [
        "nocook"
      ]
    },
    "r3": {
      "methods": [
        "bath"
      ]
    },
    "r6": {
      "methods": [
        "nocook"
      ]
    },
    "r7": {
      "methods": [
        "nocook"
      ]
    },
    "r8": {
      "methods": [
        "nocook"
      ]
    },
    "r9": {
      "methods": [
        "nocook"
      ]
    },
    "r10": {
      "methods": [
        "nocook"
      ]
    },
    "r12": {
      "methods": [
        "bath"
      ]
    },
    "r13": {
      "methods": [
        "nocook"
      ]
    },
    "r14": {
      "methods": [
        "nocook"
      ]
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
    const label=customLabel || (app==='skin'&&key==='nocook'?'No heat':ICONS[key][0]);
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
        const methods=document.createElement('div');
        methods.className='recipe-overview-methods';
        methods.setAttribute('aria-label','Method options');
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
  function init(){
    const landing=document.getElementById('recipes-landing');
    if(!landing)return;
    enhance();
    // Skincare's catalogue and lazy recipe setup can rebuild the overview.
    const observer=new MutationObserver(()=>enhance());
    observer.observe(landing,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
