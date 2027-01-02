(function(){
  'use strict';

  const overview = function(config){ return Object.freeze(config); };

  const games = Object.freeze([
    Object.freeze({
      id:'pairs', runtimeId:'pairs', route:'pairs', profileApp:'pairs', core:true, group:'core', name:'Pairs',
      overview:overview({ order:3, group:'Core Games', art:'/systems/baseline-recreation/games/overview-art/pairs.svg?v=RECREATION_ICON_CLEANUP_20261114_1', note:'Match hidden pairs from memory across increasingly challenging boards.', brainBenefit:'Visual memory, pattern recall, short-term memory, and calm concentration.' })
    }),
    Object.freeze({
      id:'detect-the-word', runtimeId:'detectword', route:'detect-the-word', profileApp:'detectword', core:true, group:'core', name:'Detect The Word',
      overview:overview({ order:1, group:'Core Games', art:'/systems/baseline-recreation/games/overview-art/detect-the-word.svg?v=RECREATION_ICON_CLEANUP_20261114_1', note:'Deduce hidden words from letter-position feedback across 3–7 letter tiers.', brainBenefit:'Language deduction, spelling, pattern narrowing, and verbal working memory.' })
    }),
    Object.freeze({
      id:'make-the-number', runtimeId:'make24', route:'make-the-number', profileApp:'make24', core:true, group:'core', name:'Make The Number', legacyIds:Object.freeze(['make24']),
      overview:overview({ order:2, group:'Core Games', art:'/systems/baseline-recreation/games/overview-art/make-the-number.svg?v=RECREATION_ICON_CLEANUP_20261114_1', note:'Combine the given numbers and operators to reach a target. Advance through tiers, with hints when needed.', brainBenefit:'Number flexibility, working memory, multi-step problem solving, and planning.' })
    }),
    Object.freeze({
      id:'track-the-coin', runtimeId:'trackcoin', route:'track-the-coin', profileApp:'trackcoin', core:true, group:'core', name:'Track the Coin',
      overview:overview({ order:5, group:'Core Games', art:'/systems/baseline-recreation/games/overview-art/track-the-coin.svg?v=RECREATION_ICON_CLEANUP_20261114_1', note:'Working-memory shuffle tracking with tiers, streak bonuses, and pace progression.', brainBenefit:'Visual tracking, sustained attention, working memory, and focus under movement.' })
    }),
    Object.freeze({
      id:'rule-shift', runtimeId:'ruleshift', route:'rule-shift', profileApp:'ruleshift', core:true, group:'core', name:'Rule Shift',
      overview:overview({ order:4, group:'Core Games', art:'/systems/baseline-recreation/games/overview-art/rule-shift.svg?v=RECREATION_ICON_CLEANUP_20261114_1', note:'Timed rule-switching challenge for flexible attention, impulse control, and deliberate choices.', brainBenefit:'Mental flexibility, impulse control, working memory, and attention switching.' })
    }),
    Object.freeze({
      id:'path-recall',runtimeId:'pathrecall',route:'path-recall',profileApp:'pathrecall',core:true,group:'core',runtimeOwner:'module',name:'Path Recall',
      overview:overview({order:6,group:'Core Games',art:'/systems/baseline-recreation/games/overview-art/path-recall.svg?v=RECREATION_ICON_CLEANUP_20261114_1',note:'Watch a route appear on a grid, then reproduce each step from memory.',brainBenefit:'Spatial working memory, route recall, sequencing and sustained attention.'})
    }),
    Object.freeze({
      id:'combat-sequence',runtimeId:'combatsequence',route:'combat-sequence',profileApp:'combatsequence',core:true,group:'core',runtimeOwner:'module',name:'Combat Sequence',
      overview:overview({order:7,group:'Core Games',art:'/systems/baseline-recreation/games/overview-art/combat-sequence.svg?v=RECREATION_ICON_CLEANUP_20261114_1',note:'Memorise and reproduce ordered MMA movement cues, with longer combinations at higher tiers.',brainBenefit:'Working memory, motor-sequence recall, movement vocabulary and focused attention.'})
    }),
    Object.freeze({
      id:'block-grid',runtimeId:'block-grid',route:'block-grid',profileApp:'blockgrid',core:true,group:'core',runtimeOwner:'module',name:'Block Grid',
      overview:overview({order:8,group:'Core Games',art:'/systems/baseline-recreation/games/block-grid/art/block-grid-overview.svg?v=RECREATION_ICON_CLEANUP_20261114_1',note:'Fit geometric pieces on an 8 × 8 board and clear full rows or columns.',brainBenefit:'Spatial planning, visual organisation, prospective reasoning and flexible space management.'})
    }),
    Object.freeze({
      id:'colour-sort',runtimeId:'colour-sort',route:'colour-sort',profileApp:'coloursort',core:true,group:'core',runtimeOwner:'module',name:'Colour Sort',
      overview:overview({order:9,group:'Core Games',art:'/systems/baseline-recreation/games/colour-sort/art/colour-sort-overview.svg?v=RECREATION_ICON_CLEANUP_20261114_1',note:'Move coloured layers between bottles until each bottle contains one colour.',brainBenefit:'Categorisation, planning, inhibition and step-by-step reasoning.'})
    }),
    Object.freeze({
      id:'baseline-realm', runtimeId:'ninja', route:'baseline-realm', profileApp:'ninja', core:true, group:'realm', name:'Baseline Realm', legacyIds:Object.freeze(['ninja']),
      overview:overview({ order:12, group:'Testing', featured:true, art:'/systems/baseline-recreation/games/overview-art/baseline-realm.svg?v=RECREATION_BURGUNDY_ROSE_COPPER_20261022_1', note:'Explore the realm, train, craft equipment and develop your Basecamp.', brainBenefit:'Long-term planning, reward tracking, routine engagement, and strategic progression.' })
    }),
    Object.freeze({
      id:'darts-focused', runtimeId:'darts-focused', route:'darts-focused', profileApp:'dartsfocused', core:false, group:'focused', name:'Darts Focused',
      overview:overview({ order:10, group:'Testing', featured:true, art:'/systems/baseline-recreation/games/darts-focused/art/realistic-dartboard.svg?v=RECREATION_BURGUNDY_ROSE_COPPER_20261022_1', note:'10 distinct games played entirely on the website, each with selectable tiers, experience and mastery linked to Baseline Realm.', brainBenefit:'Darts-specific calculation, selective attention, visual memory, pressure control, strategic flexibility and recovery after mistakes.' })
    }),
    Object.freeze({
      id:'badminton-focused', runtimeId:'badminton-focused', route:'badminton-focused', profileApp:'badmintonfocused', core:false, group:'focused', name:'Badminton Focused',
      overview:overview({ order:11, group:'Testing', featured:true, art:'/systems/baseline-recreation/games/badminton-focused/art/badminton-focused-overview.svg?v=RECREATION_BURGUNDY_ROSE_COPPER_20261022_1', note:'15 website-based perceptual, attention and decision-training games grounded in the mental demands of real badminton.', brainBenefit:'Shuttle tracking, anticipation, reaction control, tactical judgement, court awareness, recovery and performance under pressure.' })
    })
  ]);

  const persistenceOnlyApps = Object.freeze([
    'weightcoherence',
    'unheardsignal',
    'tearswithoutwitness',
    'movedalong',
    'moonbearswitness',
    'misunderstoodlove',
    'preservingpeace',
    'makingofsherekhan',
    'pantherjigsaw',
    'bearjigsaw',
    'foxjigsaw',
    'elephantsjigsaw',
    'zebrajigsaw',
    'kaieteurjigsaw',
    'purlingbrookjigsaw',
    'khaosokjigsaw',
    'itaimbezinhojigsaw',
    'manawaiopunajigsaw',
    'haewsuwatjigsaw',
    'itaimbezinhomistjigsaw',
    'colourredjigsaw',
    'colourorangejigsaw',
    'colouryellowjigsaw',
    'colourgreenjigsaw',
    'colourbluejigsaw',
    'colourpurplejigsaw',
    'colourpinkjigsaw',
    'crossnumber',
    'meridiangrove',
    'hubsettings'
  ]);

  const persistentApps = Object.freeze([
    ...games.map(function(game){ return game.profileApp; }).filter(Boolean),
    ...persistenceOnlyApps
  ].filter(function(app,index,list){ return list.indexOf(app)===index; }));

  const byCanonical = Object.create(null);
  const byRuntime = Object.create(null);
  const byRoute = Object.create(null);

  games.forEach(function(game){
    byCanonical[game.id] = game;
    byRuntime[game.runtimeId] = game;
    byRoute[game.route] = game;
    (game.legacyIds || []).forEach(function(alias){ byRuntime[alias] = game; });
  });

  function resolve(value){
    const key = String(value || '').trim();
    return byCanonical[key] || byRuntime[key] || byRoute[key] || null;
  }

  function canonicalId(value){
    const game = resolve(value);
    return game ? game.id : '';
  }

  function runtimeId(value){
    const game = resolve(value);
    return game ? game.runtimeId : '';
  }

  function route(value){
    const game = resolve(value);
    return game ? game.route : '';
  }

  function coreGames(){
    return games.filter(function(game){ return game.core; });
  }

  function overviewGames(){
    return games
      .filter(function(game){ return game.overview; })
      .slice()
      .sort(function(left,right){ return left.overview.order - right.overview.order; });
  }

  function storageApps(){
    return persistentApps.slice();
  }

  function isPersistentApp(value){
    return persistentApps.includes(String(value || '').trim());
  }

  const api = Object.freeze({
    version:1,
    games:games,
    resolve:resolve,
    canonicalId:canonicalId,
    runtimeId:runtimeId,
    route:route,
    coreGames:coreGames,
    overviewGames:overviewGames,
    persistentApps:storageApps,
    isPersistentApp:isPersistentApp
  });

  window.BASELINE_GAMES_REGISTRY = api;
  document.documentElement.setAttribute('data-baseline-games-registry','1');
})();
