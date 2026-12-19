import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read=name=>fs.readFileSync(new URL('../systems/baseline-recreation/js/'+name,import.meta.url),'utf8');
const core=read('baseline-recreation-core.js');
const sandbox={window:{}};
for(const name of ['games-core-config.js','detect-word-engine.js','make-number-engine.js']){
  vm.runInNewContext(read(name),sandbox,{filename:name});
}
const config=sandbox.window.BASELINE_GAMES_CORE_CONFIG;
const word=sandbox.window.BASELINE_DETECT_WORD_ENGINE.create({wordBank:config.WORD_BANK});
const number=sandbox.window.BASELINE_MAKE_NUMBER_ENGINE.create({tiers:config.MAKE24_TIERS});

// Verify game mechanics against their actual pure engine owners. Restrict
// source-level checks below to the remaining core UI/persistence integration.
function coreFunction(name){
  const start=core.indexOf('function '+name+'(');
  assert.notEqual(start,-1,name+' must exist');
  const next=core.indexOf('\n  function ',start+1);
  return core.slice(start,next===-1?core.length:next);
}
const states=(guess,answer)=>Array.from(word.evaluateWordGuess(guess,answer),entry=>entry.state);

test('Detect The Word handles duplicate letters without over-crediting repeats',()=>{
  assert.deepEqual(states('allee','apple'),['correct','present','absent','absent','correct']);
  assert.deepEqual(states('eerie','serve'),['absent','correct','correct','absent','correct']);
});

test('Make The Number compares operand multisets including duplicate values',()=>{
  assert.equal(number.sameNumberMultiset([2,2,3,7],[7,2,3,2]),true);
  assert.equal(number.sameNumberMultiset([2,2,3,7],[2,3,3,7]),false);
  assert.equal(number.sameNumberMultiset([1,3,4,6],[13,4,6]),false);
});

test('Make The Number accepts only whole shown numbers in expressions',()=>{
  const submit=coreFunction('submitMake24Expression');
  assert.match(submit,/\^\[\\d\\s\(\)\+\\-\*\/\]\+\$/);
  assert.doesNotMatch(submit,/\*\/\.\]\+\$/);
  assert.match(submit,/Only whole shown numbers, brackets, and \+ - × ÷ are allowed\./);
});

test('Detect The Word keypad knowledge promotes the strongest known state per letter',()=>{
  const guesses=['allee','amply'].map(guess=>({word:guess,evaluation:word.evaluateWordGuess(guess,'apple')}));
  const knowledge=word.letterKnowledge(guesses);
  assert.equal(knowledge.a,'correct');
  assert.equal(knowledge.l,'correct');
  assert.equal(knowledge.e,'correct');
  assert.equal(knowledge.m,'absent');
  assert.match(coreFunction('wordLetterKnowledge'),/DETECT_WORD_ENGINE\.letterKnowledge/);
});

test('Detect The Word explains the length and checks the UK dictionary on submission',()=>{
  assert.match(coreFunction('startWordRound'),/Submit a ' \+ tier\.letters \+ '-letter guess/);
  const submit=coreFunction('submitWordGuess');
  assert.match(submit,/DETECT_WORD_ENGINE\.isValidWord\(guess\)/);
  assert.match(submit,/dictionary could not load\. No turn has been lost/);
  assert.match(submit,/Not in the UK English dictionary/);
});

test('Detect The Word persists unresolved rounds and clears finished rounds',()=>{
  assert.match(coreFunction('savedWordRoundSnapshot'),/tierId:tier\.id/);
  assert.match(coreFunction('persistWordRound'),/profiles\.detectword\.activeRound = savedWordRoundSnapshot\(\)/);
  assert.match(coreFunction('restoreSavedWordRound'),/profiles\.detectword\.activeRound/);
  assert.match(coreFunction('restoreSavedCoreRounds'),/restoreSavedWordRound\(\)/);
  const submit=coreFunction('submitWordGuess');
  assert.equal((submit.match(/profiles\.detectword\.activeRound = null/g)||[]).length,2);
  assert.match(submit,/persistWordRound\(\)/);
});

test('Make The Number seeded shuffle is reproducible and bank fill avoids Math.random',()=>{
  assert.deepEqual(Array.from(number.seededShuffle([1,2,3,4,5,6],'starter:8')),Array.from(number.seededShuffle([1,2,3,4,5,6],'starter:8')));
  assert.notDeepEqual(Array.from(number.seededShuffle([1,2,3,4,5,6],'starter:8')),Array.from(number.seededShuffle([1,2,3,4,5,6],'starter:9')));
  const engine=read('make-number-engine.js');
  assert.doesNotMatch(engine,/Math\.random/);
  assert.match(engine,/makeNumberSeededRandom\('bank:'/);
});

test('Make The Number advances an explicit round seed for starts and rerolls',()=>{
  const start=coreFunction('startMake24Puzzle');
  const reroll=coreFunction('rerollMake24Puzzle');
  assert.match(start,/const seed = nextMake24Seed\(tier\)/);
  assert.match(start,/seed:seed/);
  assert.match(start,/persistMake24Round\(\)/);
  assert.match(reroll,/const seed = nextMake24Seed\(tier\)/);
  assert.match(reroll,/make24State\.seed = seed/);
  assert.match(reroll,/persistMake24Round\(\)/);
  assert.match(coreFunction('persistMake24Round'),/scheduleSave\('make24'\)/);
});
