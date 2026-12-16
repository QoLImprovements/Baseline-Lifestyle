/* Shared recipe overview: cooking/preparation methods and additional equipment.
   The registry mirrors the published recipe instructions. Method appliances
   are not repeated in the equipment column. */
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
  "steam": [
    "Steam",
    "<path d=\"M4 12h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 12h20M7 10c-2-2 2-3 0-6m5 6c-2-2 2-3 0-6m5 6c-2-2 2-3 0-6\"/>"
  ],
  "nocook": [
    "No cook",
    "<path d=\"M3 13h18a9 9 0 0 1-18 0zM7 21h10M12 10l6-8m-2 0h4M3 5l6 5\"/>"
  ],
  "bath": [
    "Water bath",
    "<path d=\"M3 13h18v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM2 13h20M5 4h14a7 7 0 0 1-14 0zM6 16l2 1 2-1 2 1 2-1 2 1 2-1\"/>"
  ],
  "whip": [
    "Whip & chill",
    "<path d=\"M4 20l8-8m-2-2 4-5c2-3 6 1 3 3l-5 4m0 0 4-7m-4 7 7-4M4 20l2 2M3 4v6m-3-3h6\"/>"
  ],
  "warm": [
    "Warm if solid",
    "<path d=\"M4 13h16v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 13h20M8 9c-2-2 2-4 0-6m8 6c-2-2 2-4 0-6\"/>"
  ],
  "blender": [
    "Blender",
    "<path d=\"M6 3h10l-1 12H7zM5 3h12m-9 0V1h6v2m2 3h3v5h-3M7 15l-3 6h14l-3-6M10 18h2m-4-9 4 3 2-3\"/>"
  ],
  "scale": [
    "Digital scale",
    "<rect x=\"3\" y=\"4\" width=\"18\" height=\"17\" rx=\"2\"/><path d=\"M6 8h12m-12 0 1-2h10l1 2\"/><rect x=\"7\" y=\"12\" width=\"10\" height=\"5\" rx=\"1\"/><path d=\"M10 14.5h4\"/>"
  ],
  "precision": [
    "Precision scale",
    "<rect x=\"3\" y=\"4\" width=\"18\" height=\"17\" rx=\"2\"/><path d=\"M6 8h12m-12 0 1-2h10l1 2\"/><rect x=\"6\" y=\"12\" width=\"12\" height=\"5\" rx=\"1\"/><path d=\"M9 14h1m2 2h.1m2-2h1\"/>"
  ],
  "thermometer": [
    "Food thermometer",
    "<path d=\"M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8m2-10h3m-3 3h2\"/>"
  ],
  "fridge": [
    "Refrigerator",
    "<rect x=\"5\" y=\"2\" width=\"14\" height=\"20\" rx=\"2\"/><path d=\"M5 10h14M8 5v2m0 6v4\"/>"
  ],
  "mixer": [
    "Electric whisk",
    "<path d=\"M4 4h11a4 4 0 0 1 4 4v4H4zM7 4V2h7v2m2 8v5m-4-5v5m-4-5v5m6 1c0 4 4 4 4 0m-12 0c0 4 4 4 4 0\"/>"
  ]
};
  const RECIPES={
  "food": {
    "r1": {
      "methods": [
        "oven",
        "or",
        "dehydrator"
      ],
      "required": [
        "blender",
        [
          "thermometer",
          "Food thermometer (bake)",
          "Required for the bake option"
        ]
      ],
      "beneficial": [
        "scale"
      ]
    },
    "r2": {
      "methods": [
        "hob"
      ],
      "required": [],
      "beneficial": [
        "scale"
      ]
    },
    "r3": {
      "methods": [
        "hob",
        "or",
        "pressure"
      ],
      "required": [],
      "beneficial": [
        "scale"
      ]
    },
    "r4": {
      "methods": [
        "hob"
      ],
      "required": [],
      "beneficial": [
        "scale"
      ]
    },
    "r5": {
      "methods": [
        "hob"
      ],
      "required": [],
      "beneficial": [
        "scale"
      ]
    },
    "r6": {
      "methods": [
        "pressure",
        "+",
        "hob"
      ],
      "required": [],
      "beneficial": [
        "scale"
      ]
    },
    "r7": {
      "methods": [
        "nocook"
      ],
      "required": [],
      "beneficial": [
        "scale"
      ]
    },
    "r8": {
      "methods": [
        "steam",
        "+",
        "hob",
        "or",
        "soup"
      ],
      "required": [
        [
          "blender",
          "Blender (hob)",
          "Required for the hob option"
        ]
      ],
      "beneficial": [
        "scale"
      ]
    },
    "r9": {
      "methods": [
        "hob",
        "or",
        "soup"
      ],
      "required": [
        "blender"
      ],
      "beneficial": [
        "scale"
      ]
    },
    "r10": {
      "methods": [
        "hob",
        "or",
        "soup"
      ],
      "required": [
        "blender"
      ],
      "beneficial": [
        "scale"
      ]
    },
    "r11": {
      "methods": [
        "hob",
        "or",
        "soup"
      ],
      "required": [
        "blender"
      ],
      "beneficial": [
        "scale",
        "fridge"
      ]
    },
    "r12": {
      "methods": [
        "hob",
        "or",
        "slow"
      ],
      "required": [],
      "beneficial": [
        "scale"
      ]
    },
    "r13": {
      "methods": [
        "oven"
      ],
      "required": [],
      "beneficial": [
        "scale",
        "mixer"
      ]
    }
  },
  "skin": {
    "r1": {
      "methods": [
        "whip"
      ],
      "required": [
        "scale",
        "fridge"
      ],
      "beneficial": [
        "mixer"
      ]
    },
    "r2": {
      "methods": [
        "nocook"
      ],
      "required": [],
      "beneficial": []
    },
    "r3": {
      "methods": [
        "bath"
      ],
      "required": [
        "precision"
      ],
      "beneficial": []
    },
    "r6": {
      "methods": [
        "nocook"
      ],
      "required": [],
      "beneficial": []
    },
    "r7": {
      "methods": [
        "nocook"
      ],
      "required": [
        "precision"
      ],
      "beneficial": []
    },
    "r8": {
      "methods": [
        "nocook"
      ],
      "required": [],
      "beneficial": []
    },
    "r9": {
      "methods": [
        "nocook"
      ],
      "required": [
        "precision"
      ],
      "beneficial": []
    },
    "r10": {
      "methods": [
        "nocook"
      ],
      "required": [
        [
          "precision",
          "0.01 g precision scale",
          "Required to measure the recipe’s 0.04 g salt accurately"
        ]
      ],
      "beneficial": []
    },
    "r12": {
      "methods": [
        "bath"
      ],
      "required": [
        "precision"
      ],
      "beneficial": []
    },
    "r13": {
      "methods": [
        "nocook"
      ],
      "required": [
        "scale"
      ],
      "beneficial": []
    },
    "r14": {
      "methods": [
        "nocook"
      ],
      "required": [],
      "beneficial": []
    },
    "r15": {
      "methods": [
        "warm"
      ],
      "required": [
        "scale"
      ],
      "beneficial": []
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
  function chip(item,kind,app){
    const [key,customLabel,note]=Array.isArray(item)?item:[item];
    const icon=ICONS[key];
    if(!icon) return null;
    const label=customLabel || (app==='skin'&&key==='nocook'?'No heat':icon[0]);
    const el=document.createElement('span');
    el.className='recipe-overview-icon'+(kind?' is-'+kind:'');
    const description=kind ? (kind==='required'?'Required: ':'Beneficial: ')+label : label;
    el.setAttribute('title',note?description+' — '+note:description);
    if(kind){
      const accessible=document.createElement('span');
      accessible.className='recipe-overview-sr';
      accessible.textContent=kind==='required'?'Required: ':'Beneficial: ';
      el.appendChild(accessible);
    }
    el.appendChild(makeIcon(key));
    const text=document.createElement('span');
    text.textContent=label;
    el.appendChild(text);
    return el;
  }
  function makeHeader(){
    const header=document.createElement('div');
    header.className='recipe-overview-header';
    const name=document.createElement('strong');name.textContent='Recipe Name';
    const methods=document.createElement('strong');methods.textContent='Method Options';
    const equip=document.createElement('div');
    const title=document.createElement('strong');title.textContent='Additional Equipment';equip.appendChild(title);
    const legend=document.createElement('div');legend.className='recipe-overview-legend';
    ['required','beneficial'].forEach(kind=>{
      const label=document.createElement('span');label.className='legend-'+kind;
      const mark=document.createElement('span');mark.className='recipe-overview-dot';mark.setAttribute('aria-hidden','true');
      label.append(mark,document.createTextNode(kind==='required'?'Required':'Beneficial'));
      legend.appendChild(label);
    });
    equip.appendChild(legend);header.append(name,methods,equip);
    return header;
  }
  function enhance(){
    const landing=document.getElementById('recipes-landing');
    const app=document.body.dataset.app;
    const registry=RECIPES[app];
    if(!landing || !registry) return;
    const lists=Array.from(landing.children).filter(el=>el.tagName==='UL');
    if(!lists.length) return;
    const first=Array.from(landing.children).find(el=>el.tagName==='UL'||el.tagName==='H4');
    if(first&&!landing.querySelector(':scope > .recipe-overview-header')) landing.insertBefore(makeHeader(),first);
    landing.classList.add('recipe-overview-columns');
    lists.forEach(list=>{
      list.classList.add('recipe-overview-list');
      list.setAttribute('role','list');
      Array.from(list.children).forEach(row=>{
        if(row.tagName!=='LI'||row.dataset.overviewEquipmentReady==='1')return;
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
          description.className='recipe-overview-description';
          description.textContent=parts.join(' — ');
          link.appendChild(description);
        }
        const methods=document.createElement('div');
        methods.className='recipe-overview-methods';
        methods.setAttribute('aria-label','Method options');
        if(app==='food'&&link.dataset.recipeId==='r3') methods.title='Hob for sauce in both methods; pressure cooker is an alternative for cooking the chickpeas.';
        if(app==='food'&&link.dataset.recipeId==='r8') methods.title='Steam vegetables first, then use a hob or soup maker.';
        entry.methods.forEach(item=>{
          if(item==='or'||item==='+'){
            const separator=document.createElement('span');
            separator.className='recipe-overview-separator';
            separator.textContent=item;
            methods.appendChild(separator);
          }else{
            const el=chip(item,null,app);
            if(el)methods.appendChild(el);
          }
        });
        const equip=document.createElement('div');
        equip.className='recipe-overview-equipment';
        equip.setAttribute('aria-label','Additional equipment');
        ['required','beneficial'].forEach(kind=>entry[kind].forEach(item=>{
          const el=chip(item,kind,app);
          if(el)equip.appendChild(el);
        }));
        if(!equip.children.length){
          const none=document.createElement('span');
          none.className='recipe-overview-none';
          none.setAttribute('aria-label','No additional electronic equipment');
          none.textContent='—';
          equip.appendChild(none);
        }
        row.append(methods,equip);
        row.dataset.overviewEquipmentReady='1';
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
