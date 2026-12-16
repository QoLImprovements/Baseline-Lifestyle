/* The Stroop Effect — concept-specific comparison behaviour.
   Shared Concept routing stays in concepts/shared/js/concepts.js. */
(function(){
  'use strict';

  const MODES=Object.freeze({
    incongruent:Object.freeze({
      src:'/systems/baseline-recreation/concepts/stroop-effect/art/stroop-effect.webp?v=STROOP_ART_20261022_1',
      alt:'Surreal city-like environment filled with colour words displayed in conflicting colours, representing Stroop interference.',
      caption:'Incongruent: the word meaning and displayed colour conflict. Naming the colour requires resisting the strongly practised tendency to read the word.',
      promptTitle:'Experience the interference',
      prompt:'Name the colour you actually see rather than reading the word. Notice whether the written word reaches awareness first or competes with your colour response.'
    }),
    congruent:Object.freeze({
      src:'/systems/baseline-recreation/concepts/stroop-effect/art/stroop-effect-congruent.webp?v=STROOP_CONGRUENT_ART_20261022_1',
      alt:'Matching Stroop comparison artwork in which each colour word is displayed in the colour it names.',
      caption:'Congruent: the word meaning and displayed colour agree. The two information sources support the same response instead of competing.',
      promptTitle:'Compare the easier condition',
      prompt:'Name the colour you see again. Because the written word now agrees with the colour, the competing response is greatly reduced. Switch back to Incongruent to compare the difference directly.'
    })
  });

  function setMode(mode){
    const selected=MODES[mode] ? mode : 'incongruent';
    const state=MODES[selected];
    const root=document.getElementById('conceptStroopEffect');
    if(!root) return;

    const image=root.querySelector('[data-stroop-comparison-art]');
    const caption=root.querySelector('[data-stroop-comparison-caption]');
    const promptTitle=root.querySelector('[data-stroop-prompt-title]');
    const prompt=root.querySelector('[data-stroop-prompt]');
    if(image){
      image.src=state.src;
      image.alt=state.alt;
    }
    if(caption) caption.textContent=state.caption;
    if(promptTitle) promptTitle.textContent=state.promptTitle;
    if(prompt) prompt.textContent=state.prompt;

    root.querySelectorAll('[data-stroop-mode]').forEach(function(button){
      const active=button.getAttribute('data-stroop-mode')===selected;
      button.setAttribute('aria-pressed',active?'true':'false');
      button.classList.toggle('is-active',active);
    });
    root.setAttribute('data-stroop-comparison-mode',selected);
  }

  const COLOURS=[['RED','#f87171'],['BLUE','#60a5fa'],['GREEN','#4ade80'],['YELLOW','#facc15']];
  let trials=[],index=0,observations=[],shownAt=0;
  function demoRoot(){return document.querySelector('[data-stroop-demo]');}
  function shuffle(items){for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
  function nextTrial(){
    const root=demoRoot();if(!root)return;
    if(index>=trials.length){
      const results=['congruent','incongruent'].map(mode=>{
        const set=observations.filter(o=>o.mode===mode),correct=set.filter(o=>o.correct);
        const mean=correct.length?Math.round(correct.reduce((sum,o)=>sum+o.ms,0)/correct.length):null;
        return '<li><strong>'+mode[0].toUpperCase()+mode.slice(1)+'</strong>: '+(mean===null?'No correct responses':(mean/1000).toFixed(2)+' s mean correct response')+'; '+(set.length-correct.length)+' mismatched responses.</li>';
      });
      root.querySelector('[data-stroop-demo-body]').innerHTML='<p>Your observations</p><ul>'+results.join('')+'</ul><p>Timing varies with familiarity, input and display. This short activity is for personal observation, not a diagnostic assessment.</p><button type="button" class="action secondary" data-stroop-demo-start>Try again</button>';
      root.querySelector('[data-stroop-demo-start]')?.focus();return;
    }
    const trial=trials[index],label=COLOURS[trial.word][0],colour=COLOURS[trial.ink][1];
    root.querySelector('[data-stroop-demo-body]').innerHTML='<p>Trial '+(index+1)+' of '+trials.length+' · Select the ink colour, not the word.</p><div class="stroop-demo-word" style="color:'+colour+'" aria-label="'+label+'">'+label+'</div><div class="stroop-demo-options">'+COLOURS.map(([name],i)=>'<button type="button" class="action secondary" data-stroop-answer="'+i+'">'+name+'</button>').join('')+'</div><button type="button" class="action ghost" data-stroop-demo-cancel>End comparison</button>';
    shownAt=performance.now();
    root.querySelector('[data-stroop-answer]')?.focus({preventScroll:true});
  }
  function startDemo(){
    trials=shuffle(Array.from({length:16},(_,i)=>{
      const ink=i%4, congruent=i<8;
      return {ink,word:congruent?ink:(ink+1+Math.floor(Math.random()*3))%4,mode:congruent?'congruent':'incongruent'};
    }));
    index=0;observations=[];nextTrial();
  }
  function cancelDemo(){
    trials=[];observations=[];index=0;
    const body=demoRoot()?.querySelector('[data-stroop-demo-body]');
    if(body)body.innerHTML='<p>Compare the two conditions in a brief, optional colour-naming activity. Nothing is saved.</p><button class="action secondary" type="button" data-stroop-demo-start>Start comparison</button>';
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&index<trials.length)cancelDemo();});
  document.addEventListener('click',function(event){
    if(event.target.closest('.tab[data-target], [data-concepts-back]')&&index<trials.length)cancelDemo();
    if(event.target.closest('[data-stroop-demo-start]')){startDemo();return;}
    if(event.target.closest('[data-stroop-demo-cancel]')){cancelDemo();return;}
    const answer=event.target.closest('[data-stroop-answer]');
    if(answer&&index<trials.length){
      const trial=trials[index];observations.push({mode:trial.mode,correct:Number(answer.dataset.stroopAnswer)===trial.ink,ms:performance.now()-shownAt});index++;nextTrial();return;
    }
    const button=event.target&&event.target.closest ? event.target.closest('[data-stroop-mode]') : null;
    if(!button) return;
    event.preventDefault();
    setMode(button.getAttribute('data-stroop-mode'));
  });

  window.BaselineStroopEffect=Object.freeze({
    modes:MODES,
    setMode:setMode,
    getMode:function(){
      const root=document.getElementById('conceptStroopEffect');
      return root ? (root.getAttribute('data-stroop-comparison-mode')||'incongruent') : 'incongruent';
    }
  });

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',function(){ setMode('incongruent'); },{once:true});
  }else{
    setMode('incongruent');
  }
})();
