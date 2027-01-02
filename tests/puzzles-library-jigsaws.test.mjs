import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const read = relative => fs.readFileSync(relative, 'utf8');

const html = read('systems/baseline-recreation/baseline-recreation.html');
const registry = read('systems/baseline-recreation/puzzles/shared/js/puzzles-registry.js');
const library = read('systems/baseline-recreation/puzzles/shared/js/puzzles-library.js');
const player = read('systems/baseline-recreation/puzzles/the-weight-of-coherence/js/weight-of-coherence.js');
const core = read('systems/baseline-recreation/js/baseline-recreation-core.js');
const playerCss = read('systems/baseline-recreation/puzzles/the-weight-of-coherence/css/weight-of-coherence.css');
const libraryCss = read('systems/baseline-recreation/puzzles/shared/css/puzzles-library.css');

test('Puzzles opens as a type library with Jigsaws as a nested selection', () => {
  assert.match(html, /id="puzzlesOverviewCard"/);
  assert.match(html, /id="puzzlesList"/);
  assert.match(html, /id="jigsawsPanel" hidden/);
  assert.match(html, /id="jigsawsList"/);
  assert.match(html, /id="jigsawPlayerCard" hidden/);
  assert.match(html, /data-puzzles-back="overview"/);
  assert.match(html, /data-puzzles-back="jigsaws"/);
  assert.match(registry, /id:'jigsaws'/);
  assert.match(library, /data-puzzle-type/);
  assert.match(library, /data-jigsaw-id/);
  assert.match(library, /showView\('overview','push'\)/);
  assert.match(library, /showView\('jigsaws','push'\)/);
  assert.match(library, /showView\('player','push'\)/);
  assert.match(core, /BaselinePuzzlesLibrary\.showOverview\(\)/);
});

test('The Tragedy of Misunderstood Love has its own symbolic jigsaw and save profile', () => {
  const window = {};
  runInNewContext(registry, {window});
  const {findJigsaw, jigsaws} = window.BaselinePuzzlesRegistry;
  const puzzle = findJigsaw('the-tragedy-of-misunderstood-love');
  assert.equal(puzzle.group, 'Symbolic');
  assert.equal(puzzle.title, 'The Tragedy of Misunderstood Love');
  assert.equal(puzzle.app, 'misunderstoodlove');
  assert.equal(jigsaws.filter(item => item.app === puzzle.app).length, 1);
  assert.equal(puzzle.description.split('\n\n').length, 6);
  assert.match(puzzle.description, /forceful\./);
  assert.match(puzzle.description, /environment\?$/);
  const art = fs.readFileSync(puzzle.image.slice(1).split('?')[0]);
  assert.equal(crypto.createHash('sha256').update(art).digest('hex'), '0f4e0a9f6d23619bb3756a1a3d608350c8aa509670a1af3aa365b376769b90fd');
  assert.deepEqual([puzzle.width, puzzle.height], [1672, 941]);
  assert.ok(read('sitewide/api/saved_data.php').includes("'misunderstoodlove' => 'the-tragedy-of-misunderstood-love.json'"));
  for (const file of ['systems/baseline-recreation/js/games-registry.js', 'systems/baseline-recreation/js/baseline-recreation-guard.js', 'systems/baseline-recreation/api/games_data.php']) {
    assert.ok(read(file).includes("'misunderstoodlove'"), file);
  }
});

test('jigsaw categories and titles are alphabetically ordered', () => {
  assert.match(library, /groups\.sort\(function\(a,b\)/);
  assert.match(library, /a\.name\.localeCompare\(b\.name,'en',\{sensitivity:'base'\}\)/);
  assert.match(library, /group\.items\.sort\(function\(a,b\)/);
  assert.match(library, /a\.title\.localeCompare\(b\.title,'en',\{sensitivity:'base'\}\)/);
});

test('Jigsaws retain the Animals and Symbolic collections', () => {
  assert.match(registry, /group:'Symbolic'/);
  assert.match(registry, /group:'Animals'/);
  assert.doesNotMatch(registry, /Psychological & Symbolic/);

  assert.match(registry, /id:'weight-of-coherence'/);
  assert.match(registry, /title:'The Weight of Coherence'/);
  assert.match(registry, /id:'the-unheard-signal'/);
  assert.match(registry, /title:'Pleading Before the Silent Throne'/);

  assert.match(registry, /id:'tears-without-witness'/);
  assert.match(registry, /id:'moved-along'/);
  assert.match(registry, /id:'the-moon-bears-witness'/);
  assert.match(registry, /title:'The Moon Bears Witness'/);
  assert.match(registry, /app:'moonbearswitness'/);
  assert.match(registry, /You are more than the blame placed upon you/);
  assert.match(registry, /title:'Moved Along'/);

  assert.match(registry, /id:'black-panther'/);
  assert.match(registry, /title:'Black Panther'/);
  assert.match(registry, /black-panther\.webp\?v=[^"\x27\s&]+/);
  assert.match(registry, /id:'bear'/);
  assert.match(registry, /title:'Bear'/);
  assert.match(registry, /id:'fox'/);
  assert.match(registry, /id:'elephants'/);
  assert.match(registry, /id:'zebras'/);
  assert.match(registry, /title:'Zebras'/);
  assert.match(registry, /app:'zebrajigsaw'/);
  assert.match(registry, /zebras\.webp\?v=[^"\x27\s&]+/);
  assert.match(registry, /bear\.webp\?v=[^"\x27\s&]+/);

  assert.match(registry, /the-unheard-signal\.png\?v=[^"\x27\s&]+/);
  assert.doesNotMatch(registry, /meta:'9 jigsaws · completion XP'|meta:'Many generated layouts'/);

  const moonArt = fs.readFileSync('systems/baseline-recreation/puzzles/the-moon-bears-witness/art/the-moon-bears-witness.png');
  assert.equal(moonArt.length, 2362356);
  assert.equal(moonArt.subarray(1,4).toString('ascii'), 'PNG');
  assert.equal(crypto.createHash('sha256').update(moonArt).digest('hex'), '7a6f96c2055fc28faeb70ab40e468c8d95a6b8d0612d5883ebb5126daf427d06');

  const symbolicArt = fs.readFileSync('systems/baseline-recreation/puzzles/the-unheard-signal/art/the-unheard-signal.png');
  assert.equal(symbolicArt.length, 2600964);
  assert.equal(symbolicArt.subarray(1,4).toString('ascii'), 'PNG');
  assert.equal(crypto.createHash('sha256').update(symbolicArt).digest('hex'), '5a803c828d9c76af21c0cd73f47014417d9de72eaa85711e6c833814da52fabf');

  for (const path of [
    'systems/baseline-recreation/puzzles/black-panther/art/black-panther.webp',
    'systems/baseline-recreation/puzzles/bear/art/bear.webp',
    'systems/baseline-recreation/puzzles/zebras/art/zebras.webp'
  ]) {
    const art = fs.readFileSync(path);
    assert.ok(art.length > 50000);
    assert.equal(art.subarray(0,4).toString('ascii'), 'RIFF');
    assert.equal(art.subarray(8,12).toString('ascii'), 'WEBP');
  }
  const zebraArt = fs.readFileSync('systems/baseline-recreation/puzzles/zebras/art/zebras.webp');
  assert.equal(zebraArt.length, 520750);
  assert.equal(crypto.createHash('sha256').update(zebraArt).digest('hex'), '3cffb27c62ee26d2a4c5207052e14bf04ce63ee7ffd4e28a03e8078a76183d56');
});


test('Puzzles and Jigsaws use the Burgundy Rose Copper Recreation visual language', () => {
  assert.match(libraryCss, /--recreation-burgundy-rgb/);
  assert.match(libraryCss, /--recreation-rose-rgb/);
  assert.match(libraryCss, /--recreation-copper-light-rgb/);
  assert.match(libraryCss, /color:var\(--recreation-ink\)/);
  assert.doesNotMatch(libraryCss, /#080D22|#1E2759|#4656A6|rgba\(176,190,255/);
  assert.match(playerCss, /\.weight-coherence-copy h2\{[^}]*color:var\(--recreation-ink\)/);
  assert.match(playerCss, /\.weight-coherence-copy h2\{[^}]*background:none/);
  assert.doesNotMatch(playerCss, /#080D22|#1E2759|#4656A6|rgba\(126,145,255/);
});

test('jigsaw library cards do not repeat the universal piece-count choices', () => {
  assert.doesNotMatch(library, /50 · 100 · 500 · 1,000 pieces/);
  assert.match(library, /puzzle-library-row recreation-catalogue-row/);
  assert.match(library, /recreation-catalogue-rank/);
  assert.match(library, /Player Rank /);
  assert.match(library, /recreation-catalogue-open/);
  assert.equal(library.includes('completed</span>'),false);
});

test('jigsaw library does not persist a last-opened selection highlight', () => {
  assert.doesNotMatch(library, /is-selected/);
  assert.doesNotMatch(libraryCss, /\.puzzle-library-row-wrap\.is-selected/);
  assert.match(library, /if\(view!=='player'\) activeJigsaw='';/);
});

test('the poster uses the full story in preference to the shorter catalogue blurb', () => {
  assert.match(registry, /libraryDescription:'Holding an unfinished structure together under competing forces/);
  assert.match(registry, /description:'The unfinished structure is not complete/);
  assert.match(registry, /libraryDescription:'Words cross an unequal chamber but never arrive/);
  assert.match(registry, /description:'A man speaks upward across an unequal chamber/);
  assert.match(library, /item\.description\|\|item\.libraryDescription/);
  assert.doesNotMatch(registry, /\b(?:a lone figure|A figure tries)\b/);
});

test('one jigsaw player switches artwork, dimensions, copy and save authority', () => {
  assert.match(player, /function initialPuzzleFromRoute\(\)/);
  assert.match(player, /activePuzzle=puzzle/);
  assert.match(player, /BOARD_WIDTH=Math\.max\(1,Number\(activePuzzle\.width\)\|\|1122\)/);
  assert.match(player, /BOARD_HEIGHT=Math\.max\(1,Number\(activePuzzle\.height\)\|\|1402\)/);
  assert.match(player, /BOARD_WIDTH>BOARD_HEIGHT\?'landscape':'portrait'/);
  assert.match(player, /APP=String\(activePuzzle\.app\|\|'weightcoherence'\)/);
  assert.match(player, /baseline:jigsaw-select/);
  assert.match(player, /image\.src=activePuzzle\.image/);
  assert.match(player, /refs\.description\.textContent=activePuzzle\.description/);
  assert.match(player, /refs\.title\.textContent=activePuzzle\.title\|\|'Jigsaw'/);
  assert.match(playerCss, /aspect-ratio:var\(--weight-coherence-aspect,1122 \/ 1402\)/);
  assert.doesNotMatch(player, /localStorage|sessionStorage|indexedDB/);
});

test('reopening the active jigsaw cannot erase already placed pieces', () => {
  assert.match(player, /if\(refs\.board\.width!==BOARD_WIDTH\) refs\.board\.width=BOARD_WIDTH/);
  assert.match(player, /if\(refs\.board\.height!==BOARD_HEIGHT\) refs\.board\.height=BOARD_HEIGHT/);
  assert.match(player, /if\(placedCanvas\.width!==BOARD_WIDTH\) placedCanvas\.width=BOARD_WIDTH/);
  assert.match(player, /if\(placedCanvas\.height!==BOARD_HEIGHT\) placedCanvas\.height=BOARD_HEIGHT/);
  assert.match(player, /if\(imageReady && state\)\{\s*rebuildPlacedCanvas\(\);\s*drawBoard\(\);/);
  assert.match(player, /Guide shown at 50% opacity/);
});

test('Jigsaws type uses a neutral jigsaw icon rather than choosing one puzzle artwork', () => {
  assert.match(registry, /preview:'\/systems\/baseline-recreation\/puzzles\/shared\/art\/jigsaws\.svg\?v=[^"\x27\s&]+'/);
  assert.doesNotMatch(registry, /id:'jigsaws'[\s\S]{0,300}preview:'\/systems\/baseline-recreation\/puzzles\/the-weight-of-coherence\/art\//);
});

test('Jigsaw XP combines all boards once, including an unsaved completion and legacy saves', () => {
  const window = {};
  runInNewContext(registry, {window});
  const {sharedProgress, jigsaws} = window.BaselinePuzzlesRegistry;
  const saves = {
    misunderstoodlove: {progression:{totalXpEarned:30}},
    zebrajigsaw: {level:1,xp:30},
    crossnumber: {totalXpEarned:900}
  };
  const storage = {getProfile: app => saves[app]};
  const initial = sharedProgress(storage);
  assert.equal(initial.level, 2);
  assert.equal(initial.xp, 0);
  assert.equal(initial.needed, 99);
  const completed = {totalXpEarned:100};
  const pending = sharedProgress(storage, 'misunderstoodlove', completed);
  assert.equal(pending.totalXpEarned, 130);
  assert.equal(pending.xp, 70);
  saves.misunderstoodlove.progression = completed;
  for (const {app} of jigsaws) {
    assert.deepEqual(sharedProgress(storage, app, saves[app]?.progression || saves[app] || {}), pending);
  }
  saves.zebrajigsaw = {level:2, xp:9};
  assert.equal(sharedProgress(storage).level, 3);
  assert.equal(sharedProgress(storage).xp, 10);
  assert.equal(sharedProgress({getProfile: () => null}).level, 1);
});

test('The Price of Preserving Peace has its own board and contributes to shared Jigsaw XP', () => {
  const window = {};
  runInNewContext(registry, {window});
  const {findJigsaw, jigsaws, sharedProgress} = window.BaselinePuzzlesRegistry;
  const puzzle = findJigsaw('the-price-of-preserving-peace');
  assert.equal(puzzle.title, 'The Price of Preserving Peace');
  assert.equal(puzzle.group, 'Symbolic');
  assert.equal(puzzle.description.split('\n\n').length, 7);
  assert.equal(puzzle.app, 'preservingpeace');
  assert.equal(jigsaws.filter(item => item.app === puzzle.app).length, 1);
  const art = fs.readFileSync(puzzle.image.slice(1).split('?')[0]);
  assert.equal(crypto.createHash('sha256').update(art).digest('hex'), 'cee5a085d5d24993d02166c079ed6003cd01de34cbcbc2c369dd38eb47f46326');
  assert.deepEqual([puzzle.width, puzzle.height], [1672, 941]);
  assert.ok(read('sitewide/api/saved_data.php').includes("'preservingpeace' => 'the-price-of-preserving-peace.json'"));
  for (const file of ['systems/baseline-recreation/js/games-registry.js', 'systems/baseline-recreation/js/baseline-recreation-guard.js', 'systems/baseline-recreation/api/games_data.php']) {
    assert.ok(read(file).includes("'preservingpeace'"), file);
  }
  const saves = {preservingpeace:{progression:{totalXpEarned:30}}, misunderstoodlove:{progression:{totalXpEarned:30}}};
  const shared = sharedProgress({getProfile: app => saves[app]});
  assert.equal(shared.totalXpEarned, 60);
  assert.equal(shared.level, 2);
});

test('The Making of Shere Khan shares XP and the three jungle artworks use the revised cub descriptions', () => {
  const window = {};
  runInNewContext(registry, {window});
  const {findJigsaw, jigsaws, sharedProgress} = window.BaselinePuzzlesRegistry;
  const puzzle = findJigsaw('the-making-of-shere-khan');
  assert.equal(puzzle.title, 'The Making of Shere Khan');
  assert.equal(puzzle.group, 'Symbolic');
  assert.equal(puzzle.description.split('\n\n').at(-1).split('\n').length, 4);
  assert.equal(puzzle.app, 'makingofsherekhan');
  assert.equal(jigsaws.filter(item => item.app === puzzle.app).length, 1);
  const art = fs.readFileSync(puzzle.image.slice(1).split('?')[0]);
  assert.equal(crypto.createHash('sha256').update(art).digest('hex'), '8a48e052b9f9dd08ba4dcb9247968c1b8d674a06d1c511d1cecf8de77e4d423b');
  assert.deepEqual([puzzle.width, puzzle.height], [1672, 941]);
  assert.ok(read('sitewide/api/saved_data.php').includes("'makingofsherekhan' => 'the-making-of-shere-khan.json'"));
  for (const file of ['systems/baseline-recreation/js/games-registry.js', 'systems/baseline-recreation/js/baseline-recreation-guard.js', 'systems/baseline-recreation/api/games_data.php']) {
    assert.ok(read(file).includes("'makingofsherekhan'"), file);
  }
  const saves = {};
  for (const item of [puzzle, findJigsaw('the-tragedy-of-misunderstood-love'), findJigsaw('the-price-of-preserving-peace')]) {
    assert.match(item.description, /white wolf cub/);
    assert.doesNotMatch([item.alt, item.description, item.libraryDescription].join(' '), /Bhoot|innocen/i);
    saves[item.app] = {progression:{totalXpEarned:30}};
  }
  const shared = sharedProgress({getProfile: app => saves[app]});
  assert.equal(shared.totalXpEarned, 90);
  assert.equal(shared.level, 2);
});
test('Poster navigation is separate from selection and the story starts closed', () => {
  assert.match(html, /data-poster-step="-1"[\s\S]*id="jigsawPosterImage"[\s\S]*data-poster-step="1"/);
  assert.match(html, /data-jigsaw-id="">Select<\/button>/);
  assert.match(html, /<details class="weight-coherence-copy jigsaw-story" id="weightCoherenceStory">\s*<summary>Story<\/summary>/);
  assert.match(library, /poster\.src=item\.image/);
  assert.match(html, /id="jigsawPosterImage"[\s\S]*?data-jigsaw-id="">Select<\/button>\s*<p data-poster-description>/);
  assert.match(libraryCss, /#jigsawPosterImage\{[^}]*object-fit:contain/);
  assert.match(libraryCss, /@media\(max-width:760px\)[^{]*\{[^@]*rotate\(90deg\)/);
  const positions=[1,0];
  const step=runInNewContext('('+library.match(/function stepPoster\(step\)\{[^}]+\}/)[0]+')',
    {groups:[{}, {items:[1,2,3]}], collectionIndex:1, positions, showPoster(){}});
  step(-1);
  assert.deepEqual(positions,[1,2]);
  step(1);
  assert.deepEqual(positions,[1,0]);
});

test('Touch sorting targets follow the main pieces and dragging preserves the pickup offset', () => {
  assert.match(html, /data-jigsaw-tray-panel="main"[\s\S]*id="weightCoherenceMobileSortHost"[\s\S]*data-jigsaw-tray-tab="sort-0"/);
  const move=player.slice(player.indexOf('function onDragMove('),player.indexOf('refs.difficultyButtons.forEach',player.indexOf('function onDragMove(')));
  assert.match(move, /moveDragGhost\(dragState.ghost,dx,dy\)/);
  assert.doesNotMatch(move, /syncMobileTrayTabs/);
  assert.match(player, /setPointerCapture/);
  assert.match(player, /Tap View again/);
});

test('Landscapes has seven playable posters with separate save records and intact artwork', () => {
  const window = {};
  runInNewContext(registry, {window});
  const {jigsaws, findJigsaw} = window.BaselinePuzzlesRegistry;
  const scenes = jigsaws.filter(item => item.group === 'Landscapes');
  assert.deepEqual(Array.from(scenes, item => item.id).sort(), [
    'haew-suwat','itaimbezinho-canyon','itaimbezinho-canyon-in-mist',
    'kaieteur-falls','khao-sok','manawaiopuna-falls','purling-brook-falls'
  ]);
  const saved = read('sitewide/api/saved_data.php');
  for (const item of scenes) {
    assert.equal(findJigsaw(item.id), item);
    assert.equal(jigsaws.filter(other => other.app === item.app).length, 1);
    assert.ok(saved.includes("'" + item.app + "' => '" + item.id + ".json'"));
    assert.ok(item.alt && item.description && item.libraryDescription);
    const [path, version] = item.image.split('?v=');
    const image = fs.readFileSync('.' + path);
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert.equal(version, crypto.createHash('sha256').update(image).digest('hex').slice(0, 16));
  }
});


test('Colours has seven playable posters with separate save records and intact artwork', () => {
  const window = {};
  runInNewContext(registry, {window});
  const {jigsaws, findJigsaw} = window.BaselinePuzzlesRegistry;
  const scenes = jigsaws.filter(item => item.group === 'Colours');
  assert.deepEqual(Array.from(scenes, item => item.id).sort(), ["colour-blue","colour-green","colour-orange","colour-pink","colour-purple","colour-red","colour-yellow"]);
  const saved = read('sitewide/api/saved_data.php');
  for (const item of scenes) {
    assert.equal(findJigsaw(item.id), item);
    assert.equal(jigsaws.filter(other => other.app === item.app).length, 1);
    assert.ok(saved.includes("'" + item.app + "' => '" + item.id + ".json'"));
    assert.ok(item.alt && item.description && item.libraryDescription);
    const [path, version] = item.image.split('?v=');
    const image = fs.readFileSync('.' + path);
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert.equal(version, crypto.createHash('sha256').update(image).digest('hex').slice(0, 16));
  }
});
