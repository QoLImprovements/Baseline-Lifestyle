/* Shared recipe overview: cooking/preparation methods and complete preparation equipment.
   The registry mirrors the published recipe instructions; alternatives are identified in the equipment checklist. */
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
        [
          "oven",
          "Oven or dehydrator"
        ],
        "blender",
        [
          "tray",
          "Lined baking or dehydrator tray"
        ],
        [
          "thermometer",
          "Food thermometer (bake)"
        ],
        "scale",
        "knife",
        "board",
        "bowl",
        "spoon"
      ],
      "beneficial": [
        [
          "measure",
          "Ruler or thickness guide"
        ]
      ]
    },
    "r2": {
      "methods": [
        "hob"
      ],
      "required": [
        "hob",
        [
          "pot",
          "Saucepan with lid"
        ],
        "spoon",
        "bowl",
        [
          "fork",
          "Fork or masher"
        ],
        "knife",
        "board",
        "scale",
        "measure"
      ],
      "beneficial": [
        "jug"
      ]
    },
    "r3": {
      "methods": [
        "hob",
        "or",
        "pressure"
      ],
      "required": [
        "hob",
        [
          "pressure",
          "Pressure cooker (pressure method)"
        ],
        [
          "pot",
          "Saucepan (hob method)"
        ],
        [
          "pan",
          "Large pan for sauce"
        ],
        "bowl",
        "sieve",
        "knife",
        "board",
        "grater",
        "scale",
        "jug",
        "measure",
        "spoon"
      ],
      "beneficial": []
    },
    "r4": {
      "methods": [
        "hob"
      ],
      "required": [
        "hob",
        [
          "pot",
          "Two saucepans with lid (or cook sequentially)"
        ],
        "knife",
        "board",
        "scale",
        "jug",
        "measure",
        "spoon",
        "bowl"
      ],
      "beneficial": [
        [
          "juicer",
          "Citrus juicer"
        ]
      ]
    },
    "r5": {
      "methods": [
        "hob"
      ],
      "required": [
        "hob",
        [
          "pan",
          "Wide pan"
        ],
        "knife",
        "board",
        "scale",
        "jug",
        "measure",
        [
          "bowl",
          "Small bowl"
        ],
        "whisk",
        "spoon"
      ],
      "beneficial": []
    },
    "r6": {
      "methods": [
        "hob",
        "or",
        "pressure"
      ],
      "required": [
        "hob",
        [
          "pressure",
          "Pressure cooker (pressure method)"
        ],
        [
          "pot",
          "Saucepan with lid (hob method)"
        ],
        [
          "pan",
          "Large pan for mushrooms"
        ],
        "bowl",
        "sieve",
        "knife",
        "board",
        "scale",
        "jug",
        "measure",
        "spoon"
      ],
      "beneficial": []
    },
    "r7": {
      "methods": [
        "nocook"
      ],
      "required": [
        "scale",
        "jug",
        [
          "bowl",
          "Mixing bowl and serving bowl"
        ],
        "spoon",
        [
          "jar",
          "Airtight container"
        ]
      ],
      "beneficial": [
        [
          "measure",
          "Measuring spoons"
        ]
      ]
    },
    "r8": {
      "methods": [
        "hob",
        "or",
        "soup"
      ],
      "required": [
        [
          "hob",
          "Hob or soup maker"
        ],
        [
          "pot",
          "Saucepan with lid (hob method)"
        ],
        [
          "blender",
          "Blender (hob method)"
        ],
        "knife",
        "board",
        [
          "bowl",
          "Bowl for soaking cashews"
        ],
        "sieve",
        "scale",
        "measure",
        "spoon"
      ],
      "beneficial": [
        [
          "peeler",
          "Vegetable peeler"
        ]
      ]
    },
    "r9": {
      "methods": [
        "hob",
        "or",
        "soup"
      ],
      "required": [
        [
          "hob",
          "Hob or soup maker"
        ],
        [
          "pot",
          "Saucepan with lid (hob method)"
        ],
        "blender",
        "knife",
        "board",
        [
          "bowl",
          "Bowl for soaking cashews"
        ],
        "sieve",
        "scale",
        "measure",
        "spoon"
      ],
      "beneficial": []
    },
    "r10": {
      "methods": [
        "hob",
        "or",
        "soup"
      ],
      "required": [
        [
          "hob",
          "Hob or soup maker"
        ],
        [
          "pot",
          "Saucepan with lid (hob method)"
        ],
        "blender",
        "knife",
        "board",
        [
          "bowl",
          "Bowl for soaking cashews"
        ],
        "sieve",
        "scale",
        "measure",
        "spoon"
      ],
      "beneficial": []
    },
    "r11": {
      "methods": [
        "hob",
        "or",
        "soup"
      ],
      "required": [
        "hob",
        [
          "soup",
          "Soup maker (soup maker method)"
        ],
        "pot",
        "blender",
        "sieve",
        "knife",
        "board",
        "scale",
        "measure",
        "spoon",
        [
          "fridge",
          "Refrigerator (if chilling)"
        ],
        [
          "jar",
          "Container (if chilling)"
        ]
      ],
      "beneficial": [
        [
          "precision",
          "Precision scale (optional turmeric)"
        ]
      ]
    },
    "r12": {
      "methods": [
        "hob",
        "or",
        "slow"
      ],
      "required": [
        [
          "hob",
          "Hob or slow cooker"
        ],
        [
          "pot",
          "Large saucepan with lid (hob method)"
        ],
        "knife",
        "board",
        "sieve",
        "scale",
        "measure",
        [
          "bowl",
          "Small bowl for slurry"
        ],
        "spoon"
      ],
      "beneficial": [
        "jug",
        "whisk"
      ]
    },
    "r13": {
      "methods": [
        "oven"
      ],
      "required": [
        "oven",
        [
          "tray",
          "Oven-safe dish with lid or foil"
        ],
        "knife",
        "board",
        "scale",
        "measure",
        [
          "bowl",
          "Mixing bowl and small bowl"
        ],
        "whisk",
        "spoon",
        "ovenmitt"
      ],
      "beneficial": [
        [
          "slicer",
          "Mandoline (for even slices)"
        ],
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
        "jug",
        [
          "measure",
          "Dropper or drop-counting dispenser"
        ],
        "bowl",
        "whisk",
        "fridge",
        "spoon",
        "jar"
      ],
      "beneficial": [
        "mixer"
      ]
    },
    "r2": {
      "methods": [
        "nocook"
      ],
      "required": [
        "jug",
        [
          "bottle",
          "Dry bottle with cap"
        ]
      ],
      "beneficial": [
        "funnel"
      ]
    },
    "r3": {
      "methods": [
        "bath"
      ],
      "required": [
        "hob",
        [
          "bath",
          "Water bath or double boiler"
        ],
        "precision",
        "spoon",
        [
          "jar",
          "Dry jars with lids"
        ]
      ],
      "beneficial": [
        [
          "funnel",
          "Wide-mouth funnel"
        ]
      ]
    },
    "r6": {
      "methods": [
        "nocook"
      ],
      "required": [
        "jug",
        [
          "bottle",
          "Dry bottle with cap"
        ],
        "funnel"
      ],
      "beneficial": [
        [
          "measure",
          "Small graduated measuring vessel"
        ]
      ]
    },
    "r7": {
      "methods": [
        "nocook"
      ],
      "required": [
        "precision",
        [
          "bottle",
          "Clean bottle or mixing vessel"
        ],
        "spoon"
      ],
      "beneficial": [
        "funnel"
      ]
    },
    "r8": {
      "methods": [
        "nocook"
      ],
      "required": [
        "jug",
        "measure",
        [
          "measure",
          "Small graduated syringe or pipette"
        ],
        "bowl",
        "spoon"
      ],
      "beneficial": [
        "whisk"
      ]
    },
    "r9": {
      "methods": [
        "nocook"
      ],
      "required": [
        "precision",
        [
          "bowl",
          "Dry mixing bowl"
        ],
        "spoon",
        [
          "jar",
          "Dry airtight container"
        ]
      ],
      "beneficial": [
        "whisk"
      ]
    },
    "r10": {
      "methods": [
        "nocook"
      ],
      "required": [
        [
          "precision",
          "0.01 g precision scale"
        ],
        [
          "bowl",
          "Two clean mixing vessels"
        ],
        "spoon",
        [
          "bowl",
          "Clean dry ramekin"
        ]
      ],
      "beneficial": [
        "whisk"
      ]
    },
    "r12": {
      "methods": [
        "bath"
      ],
      "required": [
        "hob",
        [
          "bath",
          "Water bath or double boiler"
        ],
        "precision",
        "spoon",
        [
          "jar",
          "Dry balm containers with lids"
        ]
      ],
      "beneficial": [
        "funnel"
      ]
    },
    "r13": {
      "methods": [
        "nocook"
      ],
      "required": [
        "scale",
        [
          "bowl",
          "Dry mixing bowl and application dish"
        ],
        "spoon",
        [
          "jar",
          "Dry airtight jar"
        ]
      ],
      "beneficial": [
        "whisk"
      ]
    },
    "r14": {
      "methods": [
        "nocook"
      ],
      "required": [
        "jug",
        [
          "bottle",
          "Dry bottle with cap"
        ]
      ],
      "beneficial": [
        "funnel"
      ]
    },
    "r15": {
      "methods": [
        "warm"
      ],
      "required": [
        "scale",
        [
          "bowl",
          "Dry mixing vessel"
        ],
        "spoon",
        [
          "jar",
          "Dry jar or bottle"
        ],
        [
          "bath",
          "Water bath (if coconut oil is solid)"
        ]
      ],
      "beneficial": [
        "funnel"
      ]
    }
  }
};
  const NS='http://www.w3.org/2000/svg';
  Object.assign(ICONS,{"knife":["Knife","<path d=\"M3 21l8-8 2 2-8 8zM11 13l-1-3L20 2c2 5 0 10-5 14z\"/>"],"board":["Chopping board","<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><circle cx=\"17\" cy=\"7\" r=\"1.5\"/><path d=\"M6 17l7-7\"/>"],"bowl":["Mixing bowl","<path d=\"M3 10h18a9 9 0 0 1-18 0zM7 20h10M3 10h18\"/>"],"spoon":["Spoon or spatula","<ellipse cx=\"16\" cy=\"7\" rx=\"4\" ry=\"6\" transform=\"rotate(45 16 7)\"/><path d=\"M13 11L3 21\"/>"],"fork":["Fork or masher","<path d=\"M5 3v6m3-6v6m3-6v6M5 7c0 5 6 5 6 0M8 10v11M16 3h5v9h-5zM18.5 12v9\"/>"],"jug":["Measuring jug","<path d=\"M3 4h14v16H5L3 4zM17 7h3a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-3M8 8h5m-5 4h3m-3 4h5\"/>"],"measure":["Measuring cups and spoons","<path d=\"M3 5h9v8a4 4 0 0 1-9 0zM12 7h5M16 15l5 5\"/><ellipse cx=\"15\" cy=\"14\" rx=\"3\" ry=\"2\"/>"],"sieve":["Sieve or colander","<path d=\"M3 8h16a8 8 0 0 1-16 0zM19 8h3M8 12h.1m4 0h.1m4 0h.1M10 15h.1m4 0h.1\"/>"],"pan":["Pan","<path d=\"M2 8h15v5a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5zM17 10h5\"/>"],"pot":["Saucepan","<path d=\"M3 8h16v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM2 8h18M6 6h10M9 3h4M19 12h3\"/>"],"whisk":["Hand whisk","<path d=\"M3 21l8-8m0 0c-2-4 1-10 8-10 4 6-1 13-8 10zm0 0 6-8m-6 8 8-4\"/>"],"jar":["Airtight container","<rect x=\"5\" y=\"6\" width=\"14\" height=\"15\" rx=\"2\"/><rect x=\"4\" y=\"3\" width=\"16\" height=\"3\" rx=\"1\"/>"],"bottle":["Bottle","<path d=\"M9 3h6v5l3 4v8a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-8l3-4zM8 3h8M6 13h12\"/>"],"tray":["Baking tray","<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><rect x=\"6\" y=\"8\" width=\"12\" height=\"8\" rx=\"1\"/>"],"grater":["Grater","<path d=\"M7 5h10l3 16H4zM9 5V2h6v3M9 9h.1m5 0h.1M8 13h.1m7 0h.1M9 17h.1m5 0h.1\"/>"],"juicer":["Citrus juicer","<path d=\"M3 14h18a9 9 0 0 1-18 0zM7 14l5-10 5 10M9 10h6\"/>"],"peeler":["Vegetable peeler","<path d=\"M7 3h10v5H7zM9 8l3 5 3-5M12 13v8\"/>"],"ovenmitt":["Oven gloves","<path d=\"M8 21V11L5 8c-2-3 1-5 3-2l2 2V5a3 3 0 0 1 6 0v7l2-2c3-1 4 2 2 4l-4 7z\"/>"],"slicer":["Mandoline","<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"1\"/><path d=\"M5 14L19 8M7 17h10\"/>"],"funnel":["Funnel","<path d=\"M3 4h18l-7 10v7h-4v-7z\"/>"]});
  ICONS.equipment=['Additional equipment','<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 11v3h4v-3"/>'];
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
  function openEquipment(recipeName,entry,app,trigger){
    const dialog=document.createElement('dialog');
    dialog.className='recipe-overview-dialog';
    dialog.setAttribute('aria-labelledby','recipe-overview-dialog-title');
    const panel=document.createElement('div');
    panel.className='recipe-overview-dialog-panel';
    const head=document.createElement('div');head.className='recipe-overview-dialog-head';
    const title=document.createElement('h3');title.id='recipe-overview-dialog-title';title.textContent=recipeName;
    const close=document.createElement('button');close.type='button';close.className='recipe-overview-close';
    close.setAttribute('aria-label','Close equipment details');close.textContent='×';
    close.addEventListener('click',()=>dialog.close());
    head.append(title,close);panel.appendChild(head);
    ['required','beneficial'].forEach(kind=>{
      const heading=document.createElement('h4');heading.className='recipe-overview-status is-'+kind;
      heading.textContent=kind==='required'?'Required equipment':'Beneficial equipment';
      panel.appendChild(heading);
      if(!entry[kind].length){
        const none=document.createElement('p');none.textContent='None';panel.appendChild(none);return;
      }
      const list=document.createElement('ul');list.className='recipe-overview-dialog-list';
      entry[kind].forEach(item=>{
        const {key,label,note}=details(item,app);
        const li=document.createElement('li');li.className='is-'+kind;
        const copy=document.createElement('div');copy.textContent=label;
        if(note){const small=document.createElement('small');small.textContent=note;copy.appendChild(small);}
        li.append(makeIcon(key),copy);list.appendChild(li);
      });
      panel.appendChild(list);
    });
    dialog.appendChild(panel);
    document.getElementById('recipes-landing').appendChild(dialog);
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
    dialog.addEventListener('close',()=>{dialog.remove();trigger.focus();},{once:true});
    dialog.showModal();
  }
  function equipmentIcon(recipeName,entry,app){
    const summary=['required','beneficial'].map(kind=>{
      const names=entry[kind].map(item=>details(item,app).description);
      return (kind==='required'?'Required: ':'Beneficial: ')+(names.length?names.join('; '):'None');
    }).join('\n');
    const button=document.createElement('button');
    button.type='button';
    button.className='recipe-overview-equipment-trigger recipe-overview-tooltip'+(entry.required.length?' is-required':entry.beneficial.length?' is-beneficial':'');
    button.dataset.tooltip=summary;
    button.setAttribute('aria-label','Equipment for '+recipeName+'. '+summary);
    button.setAttribute('aria-haspopup','dialog');
    button.appendChild(makeIcon('equipment'));
    button.addEventListener('click',()=>openEquipment(recipeName,entry,app,button));
    return button;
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
          description.className='recipe-overview-sr';
          description.textContent=parts.join(' — ');
          link.appendChild(description);
        }
        const methods=document.createElement('div');
        methods.className='recipe-overview-methods';
        methods.setAttribute('aria-label','Method options');
        const recipeName=parts.length>0&&link.firstChild?link.firstChild.textContent.trim():link.textContent.trim();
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
        const equip=document.createElement('div');
        equip.className='recipe-overview-equipment';
        equip.setAttribute('aria-label','Equipment');
        equip.appendChild(equipmentIcon(recipeName,entry,app));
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
