import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=name=>fs.readFileSync(new URL('../systems/baseline-recreation/js/'+name,import.meta.url),'utf8');
const core=read('baseline-recreation-core.js');
// Pure game mechanics are tested in the dedicated engine suites.
// This file owns only remaining core UI and persistence integration.
function coreFunction(name){
  const start=core.indexOf('function '+name+'(');
  assert.notEqual(start,-1,name+' must exist');
  const next=core.indexOf('\n  function ',start+1);
  return core.slice(start,next===-1?core.length:next);
}

test('Make The Number accepts only whole shown numbers in expressions',()=>{
  const submit=coreFunction('submitMake24Expression');
  assert.match(submit,/\^\[\\d\\s\(\)\+\\-\*\/\]\+\$/);
  assert.doesNotMatch(submit,/\*\/\.\]\+\$/);
  assert.match(submit,/Only whole shown numbers, brackets, and \+ - × ÷ are allowed\./);
});

test('Detect The Word core delegates keypad knowledge to the canonical engine',()=>{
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
