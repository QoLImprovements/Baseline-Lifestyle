import assert from 'node:assert/strict';
import test from 'node:test';
import { completeRun, createDefaultCalorieEscapeState } from '../systems/baseline-recreation/games/baseline-realm/calorie-escape/js/calorie-escape-engine.js';

test('Calorie Escape spends the earned burn and carries the remainder across a level', () => {
  const state = createDefaultCalorieEscapeState();
  const before = state.caloricExperienceRemaining;
  const run = {
    levelId: 'city-1', score: 5200, distance: 4200, pressure: 36,
    hits: 1, broken: 8, avoided: 22, collected: 4, bestCombo: 17,
    materials: { grain: 3 }, duration: 48
  };
  const {state:next,result} = completeRun(state, run);
  assert.ok(result.caloricBurn > 0 && result.caloricBurn < before);
  assert.equal(result.levelsGained, 0);
  assert.equal(next.caloricExperienceRemaining, before - result.caloricBurn);
  assert.ok(next.unlockedLevels.includes('city-2'));

  const nearLevel = { ...state, caloricExperienceRemaining:result.caloricBurn - 1 };
  const advanced = completeRun(nearLevel, run);
  assert.equal(advanced.result.levelsGained, 1);
  assert.equal(advanced.state.progressionLevel, state.progressionLevel + 1);
  assert.equal(advanced.state.caloricExperienceRemaining, advanced.state.caloricExperienceTarget - 1);
});
