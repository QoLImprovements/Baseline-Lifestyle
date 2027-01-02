(function(){
  'use strict';

  const TYPES=Object.freeze([
    Object.freeze({
      id:'jigsaws',
      name:'Jigsaws',
      note:'Image-based piece puzzles with selectable difficulty, saved state and experience earned for completed jigsaws.',
      preview:'/systems/baseline-recreation/puzzles/shared/art/jigsaws.svg?v=RECREATION_PUZZLE_ART_20261022_2'
    }),
    Object.freeze({
      id:'crossnumber',
      name:'Cross Number',
      note:'Procedurally generated interlocking arithmetic layouts with tiers, XP, skills, Bank rewards and Baseline Realm progression.',
      preview:'/systems/baseline-recreation/puzzles/shared/art/crossnumber.svg?v=RECREATION_ICON_CLEANUP_20261114_1'
    })
  ]);

  const JIGSAWS=Object.freeze([
    Object.freeze({
      id:'weight-of-coherence',
      group:'Symbolic',
      title:'The Weight of Coherence',
      app:'weightcoherence',
      image:'/systems/baseline-recreation/puzzles/the-weight-of-coherence/art/the-weight-of-coherence.png?v=WEIGHT_OF_COHERENCE_FULL_20261016_2',
      width:1122,
      height:1402,
      alt:'The Weight of Coherence — a symbolic person holding an unfinished structure amid green, red and blue light.',
      libraryDescription:'Holding an unfinished structure together under competing forces, the image centres balance, direction and the burden of maintaining coherence.',
      description:'The unfinished structure is not complete, yet it must still be carried forward. Its strength depends on different parts remaining in relationship rather than pulling apart. The weight lies in sustaining that integrity while continuing to build.'
    }),
    Object.freeze({
      id:'the-unheard-signal',
      group:'Symbolic',
      title:'Pleading Before the Silent Throne',
      app:'unheardsignal',
      image:'/systems/baseline-recreation/puzzles/the-unheard-signal/art/the-unheard-signal.png?v=THE_UNHEARD_SIGNAL_FULL_20261017_1',
      width:1448,
      height:1086,
      alt:'Pleading Before the Silent Throne — a man speaks from below while his words strike an invisible barrier before an elevated authority.',
      libraryDescription:'Words cross an unequal chamber but never arrive. Authority is present, yet genuine receptivity remains out of reach.',
      description:'A man speaks upward across an unequal chamber while his explanation breaks against a barrier he cannot cross. The work centres blocked reception, hierarchy and the pressure created when communication is allowed in form but denied in effect.'
    }),
    Object.freeze({
      id:'tears-without-witness',
      group:'Symbolic',
      title:'Tears Without Witness',
      app:'tearswithoutwitness',
      image:'/systems/baseline-recreation/puzzles/tears-without-witness/art/tears-without-witness.webp?v=TEARS_WITHOUT_WITNESS_CORRECT_ART_20261018_2',
      width:1536,
      height:1024,
      alt:'A weathered stone figure crouches defensively as water pours from its face and body while the stone behind it fractures under violent external force.',
      libraryDescription:'A fractured figure curls inward beneath overwhelming external pressure while water continues to pour from it, symbolising pain that is visible yet remains unrecognised.',
      description:'The figure folds inward and shields itself while the stone around and behind it is broken apart by forces pressing in from outside. Water continues to stream from the face and body, making the grief unmistakably present even as the figure hardens and braces against further impact. The work centres pain that has been expressed but not meaningfully recognised: suffering remains visible, yet without acknowledgement, understanding or protection.'
    }),
    Object.freeze({
      id:'moved-along',
      group:'Symbolic',
      title:'Moved Along',
      app:'movedalong',
      image:'/systems/baseline-recreation/puzzles/moved-along/art/moved-along.webp?v=MOVED_ALONG_CORRECTED_HAND_20261019_1',
      width:1117,
      height:1408,
      alt:'Two police officers move a homeless man on from a shallow rain-sheltered doorway, one gathering his belongings while sinister clown-like reflections appear in a nearby police van.',
      libraryDescription:'Help is offered inside a process whose immediate outcome is displacement: belongings are gathered, direction is given, and a man is moved from the little shelter he has.',
      description:'Two officers may be acting within a role intended to offer help, yet the practical message is unmistakable: the man’s bedding and belongings are being gathered while he is directed away from the shallow doorway sheltering him from the rain. The distorted reflections in the police van separate personal intention from systemic effect. They symbolise how institutions can inherit procedures, repeat them as normal and communicate something harsher than the people carrying them out may recognise. The work centres the tension between assistance and displacement when following a system takes priority over listening to the person in front of it.'
    }),
    Object.freeze({
      id:'the-moon-bears-witness',
      group:'Symbolic',
      title:'The Moon Bears Witness',
      app:'moonbearswitness',
      image:'/systems/baseline-recreation/puzzles/the-moon-bears-witness/art/the-moon-bears-witness.png?v=THE_MOON_BEARS_WITNESS_20261109_1',
      width:1122,
      height:1402,
      alt:'A luminous full moon casts gentle rays into a dark, overgrown garden, revealing a solitary white flower sheltered among ancient tree roots and a ruined stone arch.',
      libraryDescription:'The luminous moon sees into the depths of darkness, recognising hidden vulnerability through perception, understanding and compassion. Its gentle radiance embodies nurturing, protection and comfort, bringing warmth to what others may overlook.',
      description:'The luminous moon sees into the depths of darkness, recognising hidden vulnerability through perception, understanding and compassion. Its gentle radiance embodies nurturing, protection and comfort, bringing warmth to what others may overlook. There is an awareness beyond the overpowering judgements of society, beyond those who did not listen and those who questioned with a hidden agenda. It understands that every situation and every story has roots. Through that awareness comes a deeper compassion and a quieter truth: Ultimately, it\'s not your fault. You are more than the blame placed upon you.'
    }),
    Object.freeze({
      id:'the-tragedy-of-misunderstood-love',
      group:'Symbolic',
      title:'The Tragedy of Misunderstood Love',
      app:'misunderstoodlove',
      image:'/systems/baseline-recreation/puzzles/the-tragedy-of-misunderstood-love/art/the-tragedy-of-misunderstood-love.webp?v=0f4e0a9f6d23619b',
      width:1672,
      height:941,
      alt:'Bagheera rests a paw on a stepping stone. A white wolf cub raises his paw as Baloo stands between them and two wolves close around the cub.',
      libraryDescription:'Bagheera shows a white wolf cub how to cross the stream. As Baloo and the wolves intervene, the cub pauses with one paw raised.',
      description:'Bagheera recognises the white wolf cub’s vulnerability, yet believes deeply in his capacity to grow. His approach is direct, uncompromising and, at times, forceful. He understands that the jungle will make no allowances for the cub’s differences and seeks to prepare him for its demands.\n\nHe challenges the cub, directing his efforts towards what he can manage whilst progressively developing his capabilities.\n\nBaloo and the wolf pack intervene. In their desire to protect him from discomfort and adversity, they place a barrier between him and Bagheera. Their affection is genuine, yet their expectations of him are limited.\n\nCaught between these conflicting expressions of love, the cub hesitates, his paw suspended mid-step.\n\nWhat the others perceive as harshness is, for Bagheera, an expression of profound affection, responsibility and belief in the cub’s potential. His tenderness gives purpose to his fierceness.\n\nIn protecting the unaware from the demands of their development, do we inadvertently leave them more vulnerable to the dangers of their environment?'
    }),
    Object.freeze({
      id:'the-price-of-preserving-peace',
      group:'Symbolic',
      title:'The Price of Preserving Peace',
      app:'preservingpeace',
      image:'/systems/baseline-recreation/puzzles/the-price-of-preserving-peace/art/the-price-of-preserving-peace.webp?v=cee5a085d5d24993',
      width:1672,
      height:941,
      alt:'A white wolf cub leaps after a blue butterfly in the sunlight. In the shadows, Baloo holds Bagheera back as two wolves confront him. A tiger watches through the leaves.',
      libraryDescription:'A white wolf cub chases butterflies in a sunlit clearing. At the forest edge, Baloo and the wolves turn on Bagheera. What has caught his attention?',
      description:'The white wolf cub plays amongst the butterflies, captivated by the beauty of his surroundings and the pleasure of the present moment. Blissfully unaware of the danger lurking amongst the foliage, he experiences the world as peaceful and inviting.\n\nBagheera sees what the others have overlooked. His awareness of the danger compels him to act. His demeanour changes, his muscles tense and his teeth become exposed. His affection for the cub finds expression through fierceness.\n\nDisturbed by the intensity of his behaviour, Baloo and the wolves intervene. Their attention becomes increasingly occupied by Bagheera’s reaction, whilst the circumstances provoking it remain unexamined.\n\nIn their pursuit of emotional comfort, they attempt to restrain the very individual confronting the threat to their tranquillity.\n\nThe tiger remains concealed. The danger remains present. Only the response to it is being suppressed.\n\nThere is a profound irony in how readily we can condemn those who disturb our sense of peace, whilst benefiting from their willingness to confront the realities we would prefer to ignore.\n\nThe unaware can afford to remain blissfully unaware precisely because others cannot.'
    }),
    Object.freeze({
      id:'the-making-of-shere-khan',
      group:'Symbolic',
      title:'The Making of Shere Khan',
      app:'makingofsherekhan',
      image:'/systems/baseline-recreation/puzzles/the-making-of-shere-khan/art/the-making-of-shere-khan.webp?v=8a48e052b9f9dd08',
      width:1672,
      height:941,
      alt:'Baloo pins Bagheera’s striped right foreleg. A white wolf cub follows a butterfly onto a rope bridge while a hunter watches from the trees.',
      libraryDescription:'As the wolves walk away, tiger stripes appear beneath Baloo’s paw. What do we overlook when we judge someone by who they have become?',
      description:'Bagheera lies restrained beneath the weight of Baloo, his foreleg buckling under the force applied to it. The wolves continue along their familiar path, whilst the white wolf cub follows a butterfly across the bridge, unaware of the hunter concealed amongst the foliage.\n\nEven in his distress, Bagheera remains attentive to the danger facing someone he loves. His own suffering has yet to extinguish his instinct to protect.\n\nBeneath Baloo’s paw, the first markings of a tiger begin to emerge. The injury to Bagheera’s foreleg mirrors that of Shere Khan, symbolising the relationship between physical injury, psychological suffering and the development of character.\n\nBagheera and Shere Khan share qualities of strength, determination, dominance and ferocity. What separates them extends beyond their outward behaviour into the experiences that have shaped them, the relationships they have formed and the treatment they have received.\n\nHow readily we judge an individual by the characteristics they have developed, whilst neglecting to examine the circumstances under which those characteristics emerged. How readily we recognise the consequences of someone’s suffering, whilst overlooking our own contribution to it.\n\nYou knew him as Bagheera.\nYou wounded him as Bagheera.\nYou abandoned him as Bagheera.\nYet you speak of Shere Khan as though he appeared from nowhere.'
    }),
    Object.freeze({
      id:'black-panther',
      group:'Animals',
      title:'Black Panther',
      app:'pantherjigsaw',
      image:'/systems/baseline-recreation/puzzles/black-panther/art/black-panther.webp?v=BLACK_PANTHER_JIGSAW_20261018_1',
      width:900,
      height:1125,
      alt:'A black panther standing alert on a rocky outcrop above a misty mountain wilderness at dusk.',
      libraryDescription:'A black panther pauses on exposed rock at dusk, using height, stillness and cover to survey a broad territory before moving through the landscape.',
      description:'From an elevated rocky outcrop, the black panther holds still as daylight fades, scanning the terrain before it moves on. Large solitary cats rely on concealment, acute hearing and careful observation as they travel, hunt and patrol extensive ranges; the dark coat adds camouflage in shadowed forest and low light. The scene captures patience, awareness and controlled movement within a demanding habitat.'
    }),
    Object.freeze({
      id:'bear',
      group:'Animals',
      title:'Bear',
      app:'bearjigsaw',
      image:'/systems/baseline-recreation/puzzles/bear/art/bear.webp?v=BEAR_JIGSAW_20261018_1',
      width:900,
      height:1125,
      alt:'A large brown bear walking through a shallow autumn forest river in warm sunrise light.',
      libraryDescription:'A brown bear crosses a shallow autumn river, using the waterway as part of a wider route for travel, drinking and opportunistic foraging.',
      description:'The brown bear moves steadily through a shallow forest river as autumn changes the surrounding habitat. Rivers and streams can act as travel corridors and feeding grounds, concentrating water, scent and seasonal food; the bear continually assesses where energy can be gained as conditions shift toward winter. Its movement through the water reflects the practical, adaptable way bears use the landscape.'
    }),
    Object.freeze({
      id:'fox',
      group:'Animals',
      title:'Fox',
      app:'foxjigsaw',
      image:'/systems/baseline-recreation/puzzles/fox/art/fox.webp?v=FOX_JIGSAW_20261018_1',
      width:1122,
      height:1402,
      alt:'A red fox foraging through a damp meadow at the edge of woodland in soft morning light.',
      libraryDescription:'A red fox works the damp boundary between meadow and woodland, listening, scenting and searching through cover for small prey.',
      description:'At the edge of woodland and open meadow, the fox moves slowly through dew-wet grass, using its hearing and sense of smell to locate small prey hidden among the vegetation. Its low posture and deliberate search reflect the quiet, opportunistic way red foxes forage along field margins, where cover, open ground and abundant food meet.'
    }),
    Object.freeze({
      id:'elephants',
      group:'Animals',
      title:'Elephants',
      app:'elephantsjigsaw',
      image:'/systems/baseline-recreation/puzzles/elephants/art/elephants.webp?v=ELEPHANTS_JIGSAW_20261018_1',
      width:1536,
      height:1024,
      alt:'An African elephant herd gathered around a shallow watering hole, with adults and calves drinking, wading and interacting.',
      libraryDescription:'Adults and calves gather at a shallow watering hole to drink, cool themselves and remain in close social contact while the herd moves through the savanna.',
      description:'At the watering hole, adults and calves spread across the bank and shallows, drinking, wading and maintaining contact as a family group. Elephant herds are built around enduring social relationships: calves remain close to experienced females, while adults coordinate movement, protection and access to resources. Water is therefore more than a drink; it is also a place for cooling, play, learning and social interaction.'
    }),
    Object.freeze({
      id:'zebras',
      group:'Animals',
      title:'Zebras',
      app:'zebrajigsaw',
      image:'/systems/baseline-recreation/puzzles/zebras/art/zebras.webp?v=ZEBRAS_JIGSAW_20261120_1',
      width:1672,
      height:941,
      alt:'A zebra and its foal move across a grassy track as other zebras graze and watch from nearby ground in daylight.',
      libraryDescription:'An adult zebra and its foal cross open grassland while other zebras graze nearby, highlighting the herd\'s social bonds, vigilance and shared protection.',
      description:'A zebra and its foal move together along a sunlit track as other members of their herd spread across the surrounding grassland. Zebras rely on social relationships and collective vigilance: adults help detect danger, and foals benefit from staying near experienced herd members. The scene captures ordinary movement and alertness within a shared habitat.'
    }),
    Object.freeze({
      id:'kaieteur-falls',
      group:'Landscapes',
      title:'Kaieteur Falls — Guyana',
      app:'kaieteurjigsaw',
      image:'/systems/baseline-recreation/puzzles/kaieteur-falls/art/kaieteur-falls.webp?v=3478f9d629e44f7f',
      width:1536,
      height:1024,
      alt:'An amber river winds through rainforest and plunges over a broad cliff into white spray.',
      libraryDescription:'The Potaro River winds across the forest before dropping over the edge of the plateau.',
      description:'Seen from above, the bends of the Potaro look almost still. At the lip of Kaieteur Falls in Guyana, the dark water turns gold and then white. Spray drifts back into the shadows of the rock beneath the falls.'
    }),
    Object.freeze({
      id:'purling-brook-falls',
      group:'Landscapes',
      title:'Purling Brook Falls — Australia',
      app:'purlingbrookjigsaw',
      image:'/systems/baseline-recreation/puzzles/purling-brook-falls/art/purling-brook-falls.webp?v=8d6a94b495914369',
      width:1536,
      height:1024,
      alt:'A narrow white waterfall drops from a wooded cliff beside a sunlit tree fern.',
      libraryDescription:'A slender stream drops from the rim of a rainforest gorge in Queensland.',
      description:'At Purling Brook Falls in Springbrook National Park, the stream clears a projecting shelf of rock. The narrow fall gives a sense of the height of the cliff. Beyond it, each ridge of forest fades a little further into blue.'
    }),
    Object.freeze({
      id:'khao-sok',
      group:'Landscapes',
      title:'Khao Sok — Thailand',
      app:'khaosokjigsaw',
      image:'/systems/baseline-recreation/puzzles/khao-sok/art/khao-sok.webp?v=d4f39b71cadbd6b8',
      width:1536,
      height:1024,
      alt:'Steep limestone peaks covered in trees rise above rippling green water.',
      libraryDescription:'Sunlight catches the exposed limestone above Cheow Lan Lake in southern Thailand.',
      description:'On Cheow Lan Lake in Khao Sok National Park, trees take root on narrow ledges high above the water. Pale streaks of limestone run down to the shore, where their reflections break into small patches of gold and green.'
    }),
    Object.freeze({
      id:'itaimbezinho-canyon',
      group:'Landscapes',
      title:'Itaimbezinho Canyon — Brazil',
      app:'itaimbezinhojigsaw',
      image:'/systems/baseline-recreation/puzzles/itaimbezinho-canyon/art/itaimbezinho-canyon.webp?v=6f96d01ac4b97c45',
      width:1536,
      height:1024,
      alt:'Sunlit cliffs and a shaded wall frame a silver river far below grassy rims dotted with araucarias.',
      libraryDescription:'A river traces the bottom of Itaimbezinho Canyon between two steep walls of rock.',
      description:'At the edge of the plateau in southern Brazil, open grassland ends abruptly. Araucaria trees rise above the rim while dense forest covers the lower slopes. From this height, only short stretches of the river catch the light.'
    }),
    Object.freeze({
      id:'manawaiopuna-falls',
      group:'Landscapes',
      title:'Manawaiopuna Falls — Hawaii',
      app:'manawaiopunajigsaw',
      image:'/systems/baseline-recreation/puzzles/manawaiopuna-falls/art/manawaiopuna-falls.webp?v=682299578c974d73',
      width:1536,
      height:1024,
      alt:'White cascades divide around dark rock above a stream lined with mossy boulders and ferns.',
      libraryDescription:'Water tumbles down a volcanic cliff into a shaded stream on Kauaʻi.',
      description:'At Manawaiopuna Falls on Kauaʻi, water fans out as it meets the uneven rock face. Below the spray, the stream winds between mossy boulders. Sunlight reaches the clearing through a break in the forest.'
    }),
    Object.freeze({
      id:'haew-suwat',
      group:'Landscapes',
      title:'Haew Suwat — Thailand',
      app:'haewsuwatjigsaw',
      image:'/systems/baseline-recreation/puzzles/haew-suwat/art/haew-suwat.webp?v=e62d9c8300daf2be',
      width:1536,
      height:1024,
      alt:'An arching tree frames a broad white waterfall and a green pool edged with dark stones.',
      libraryDescription:'A spreading branch frames the waterfall and pool in Khao Yai National Park.',
      description:'In the forest of Khao Yai, water spills over a broad rock shelf at Haew Suwat. The overhang casts a deep shadow beside the cascade. Across the pool, the white foam disperses into ripples among reflections of the canopy.'
    }),
    Object.freeze({
      id:'itaimbezinho-canyon-in-mist',
      group:'Landscapes',
      title:'Itaimbezinho Canyon in Mist — Brazil',
      app:'itaimbezinhomistjigsaw',
      image:'/systems/baseline-recreation/puzzles/itaimbezinho-canyon-in-mist/art/itaimbezinho-canyon-in-mist.webp?v=a726efc7734afa48',
      width:1536,
      height:1024,
      alt:'Bands of pale mist cross forested cliffs above a winding river in warm morning light.',
      libraryDescription:'Low cloud drifts between the cliffs of Itaimbezinho Canyon in southern Brazil.',
      description:'Mist crosses the gorge in uneven bands, hiding parts of the cliffs and revealing the river below. The araucarias stand clear along the skyline. On the near rim, the first light picks out the tips of the grasses.'
    }),
    Object.freeze({
      id:'colour-red',
      group:'Colours',
      title:'Red — Fierce Love',
      app:'colourredjigsaw',
      image:'/systems/baseline-recreation/puzzles/colour-red/art/colour-red.webp?v=c3f7354c5de186ad',
      width:1536,
      height:1024,
      alt:'A crimson dragon shelters a sleeping hatchling beneath one wing amongst roses and thorns.',
      libraryDescription:'A crimson dragon shelters a sleeping hatchling beneath one wing amongst roses and thorns.',
      description:'Love · Passion · Anger · Desire · Courage · Aggression · Determination · Relentlessness · Protection · Energy · Instinct · Power\n\nLove and anger are often considered very different emotional experiences. Yet consider how readily anger can emerge when someone we love is threatened.\n\nThe dragon rests amongst roses and thorns, its enormous wing sheltering a sleeping hatchling. Its expression is watchful, its body prepared, its attention unwavering. The very characteristics that might make this creature formidable to another are those that allow its offspring to sleep peacefully.\n\nThere is tenderness in its strength, purpose in its aggression and love in its relentlessness.\n\nEven the roses reflect this relationship. Their delicate petals coexist with thorns, demonstrating how beauty, vulnerability and protection can exist within the same living thing.\n\nThe psychology of red\n\nRed is a colour of emotional and physical intensity. It is associated with some of our most instinctive human experiences, from the warmth of affection and the excitement of attraction to the urgency of danger and the expression of anger.\n\nIt is the colour of blood, fire, flushed cheeks and ripening fruit. Throughout our lives, we encounter red in circumstances that encourage us to pay attention, approach, hesitate or act.\n\nRed can represent the determination to continue when circumstances become difficult, the courage to challenge injustice, the passion that sustains a relationship and the anger that emerges when a personal boundary has been crossed.\n\nThe intensity associated with red can be experienced as exhilarating, comforting, intimidating or exhausting. Much depends upon the individual, their experiences and the circumstances in which they encounter it.\n\nWearing red\n\nWearing red can communicate confidence, sensuality, authority, individuality and a willingness to be noticed.\n\nSomeone wearing a striking scarlet dress may feel expressive and empowered, whilst another person wearing the same dress may feel exposed and uncomfortable with the attention it attracts.\n\nA red tie might communicate ambition and assertiveness. A burgundy suit may convey maturity, sophistication and understated confidence. A pair of red shoes might offer someone a playful opportunity to express a part of their personality that ordinarily remains more reserved.\n\nInterestingly, a person may choose to wear red because they already feel confident, or because confidence is something they wish to experience.\n\nLiving with red\n\nWithin our surroundings, red can create a sense of warmth, intimacy, excitement and stimulation.\n\nDeep crimson and burgundy can lend richness and intimacy to a bedroom, dining room or living space. Brighter shades may introduce energy into a creative environment, whilst extensive areas of saturated red may feel overwhelming to someone seeking stillness.\n\nA single red armchair in a neutral room can command attention. A red blanket may evoke warmth and familiarity. The texture, lighting, surrounding colours and proportion of red all contribute to the experience.\n\nRed in everyday life\n\nA red sports car may communicate excitement, performance and individuality. A red rose may express romantic affection. A red warning light encourages immediate attention, whilst a red ribbon may represent solidarity, remembrance or celebration.\n\nIn some cultures, red is closely associated with prosperity, happiness, marriage and good fortune. Elsewhere, it may carry stronger associations with sacrifice, danger, political identity or rebellion.\n\nThe colour remains the same. The meaning we give it changes.\n\nA moment of reflection\n\nConsider your own relationship with red.\n\nAre you drawn to its warmth, its intensity, its confidence or its capacity to command attention? Would you happily wear it, surround yourself with it, or prefer to appreciate it from a distance?\n\nConsider, too, the relationship between your own tenderness and ferocity.\n\nWhat do you love so deeply that you would become fierce in its protection?'
    }),
    Object.freeze({
      id:'colour-orange',
      group:'Colours',
      title:'Orange — Into the Unknown',
      app:'colourorangejigsaw',
      image:'/systems/baseline-recreation/puzzles/colour-orange/art/colour-orange.webp?v=51fc3470a2bb3ebd',
      width:1536,
      height:1024,
      alt:'Two paddlers follow a bend beneath copper maples as a kingfisher dives.',
      libraryDescription:'Two paddlers follow a bend beneath copper maples as a kingfisher dives.',
      description:'Two paddlers follow a bend beneath copper maples as a kingfisher dives.'
    }),
    Object.freeze({
      id:'colour-yellow',
      group:'Colours',
      title:'Yellow — The Leap',
      app:'colouryellowjigsaw',
      image:'/systems/baseline-recreation/puzzles/colour-yellow/art/colour-yellow.webp?v=aac733c0bc8f24e3',
      width:1536,
      height:1024,
      alt:'Canaries take flight over a sunflower field in a swirl of yellow petals.',
      libraryDescription:'Canaries take flight over a sunflower field in a swirl of yellow petals.',
      description:'Canaries take flight over a sunflower field in a swirl of yellow petals.'
    }),
    Object.freeze({
      id:'colour-green',
      group:'Colours',
      title:'Green — In Nature’s Hands',
      app:'colourgreenjigsaw',
      image:'/systems/baseline-recreation/puzzles/colour-green/art/colour-green.webp?v=bd0bf2ad4b257ada',
      width:1536,
      height:1024,
      alt:'Saplings grow in a mossy stone palm above a green pool beside a waterfall.',
      libraryDescription:'Saplings grow in a mossy stone palm above a green pool beside a waterfall.',
      description:'Saplings grow in a mossy stone palm above a green pool beside a waterfall.'
    }),
    Object.freeze({
      id:'colour-blue',
      group:'Colours',
      title:'Blue — Beyond Words',
      app:'colourbluejigsaw',
      image:'/systems/baseline-recreation/puzzles/colour-blue/art/colour-blue.webp?v=934923c8b3d83bb0',
      width:1536,
      height:1024,
      alt:'A diver floats face to face with a humpback whale beneath shafts of blue light.',
      libraryDescription:'A diver floats face to face with a humpback whale beneath shafts of blue light.',
      description:'A diver floats face to face with a humpback whale beneath shafts of blue light.'
    }),
    Object.freeze({
      id:'colour-purple',
      group:'Colours',
      title:'Purple — The Infinite Mind',
      app:'colourpurplejigsaw',
      image:'/systems/baseline-recreation/puzzles/colour-purple/art/colour-purple.webp?v=d2fe88e0da54ca8b',
      width:1536,
      height:1024,
      alt:'An astronomer peers through a brass telescope beneath wisteria and a violet moon.',
      libraryDescription:'An astronomer peers through a brass telescope beneath wisteria and a violet moon.',
      description:'An astronomer peers through a brass telescope beneath wisteria and a violet moon.'
    }),
    Object.freeze({
      id:'colour-pink',
      group:'Colours',
      title:'Pink — The Strength of Tenderness',
      app:'colourpinkjigsaw',
      image:'/systems/baseline-recreation/puzzles/colour-pink/art/colour-pink.webp?v=e527fd64964a151e',
      width:1536,
      height:1024,
      alt:'One flamingo touches beaks with a chick while another stands watch over a pink lagoon.',
      libraryDescription:'One flamingo touches beaks with a chick while another stands watch over a pink lagoon.',
      description:'One flamingo touches beaks with a chick while another stands watch over a pink lagoon.'
    })
  ]);

  // Each save owns only the XP earned on that board. Derive the rank once
  // from lifetime contributions so switching artwork cannot duplicate XP.
  function earnedXp(profile){
    const p=profile?.progression||profile||{};
    const total=Math.round(Number(p.totalXpEarned));
    if(Number.isSafeInteger(total)&&total>0) return total;
    // Older profiles can contain just a level and the remainder for that level.
    const n=Math.max(0,Math.round(Number(p.level)||1)-1);
    const previous=60*n+35*n*(n-1)/2+4*n*(n-1)*(2*n-1)/6;
    const value=previous+Math.max(0,Math.round(Number(p.xp)||0));
    return Number.isSafeInteger(value)?value:0;
  }

  function rankFromXp(totalXpEarned){
    if(!Number.isSafeInteger(totalXpEarned)||totalXpEarned<0) totalXpEarned=0;
    let xp=totalXpEarned, level=1, needed=60;
    while(xp>=needed){
      xp-=needed;
      level++;
      needed=60+35*(level-1)+4*(level-1)**2;
    }
    return {level,xp,needed,totalXpEarned};
  }

  function sharedProgress(storage=window.BaselineGameStorage,activeApp,current){
    let total=0;
    for(const item of JIGSAWS){
      if(item.app===activeApp&&current) total+=earnedXp(current);
      else total+=earnedXp(storage?.getProfile?.(item.app));
    }
    return rankFromXp(total);
  }

  function findJigsaw(id){
    const key=String(id||'').trim().toLowerCase();
    return JIGSAWS.find(function(item){ return item.id===key; }) || null;
  }

  window.BaselinePuzzlesRegistry=Object.freeze({
    earnedXp,rankFromXp,sharedProgress,
    types:TYPES,
    jigsaws:JIGSAWS,
    findJigsaw:findJigsaw
  });
})();
