import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { loadSessionModule } from "./support/badminton-session.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.BASELINE_REPO_ROOT
  ? path.resolve(process.env.BASELINE_REPO_ROOT)
  : path.resolve(here, "..");

const source = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/baseline-badminton-session.js"),
  "utf8",
);
const gamePlanSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-game-plan.js"),
  "utf8",
);
const resultsSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-results.js"),
  "utf8",
);

test("completed-set rollover cannot leave 2+ attendees with zero current courts", () => {
  assert.match(source, /function ensureGeneratedCurrentSet\(attendingPlayers, usedSet\)/);
  assert.match(source, /if\(attendingPlayers\.length >= 2 && !courts\.length\)/);
  assert.match(gamePlanSource, /state\(\)\.plan\.current = ensureGeneratedCurrentSet\(attendingPlayers, usedSet\)/);
});

test("old DOM scores cannot bleed into a newly generated set", () => {
  const start = resultsSource.indexOf("function syncCourtScoresFromInputs");
  const end = resultsSource.indexOf("function markCourtSaved", start);
  const slice = resultsSource.slice(start, end);
  assert.match(slice, /data-generation-token/);
  assert.match(slice, /inputToken === generationToken/);
});

test("three attendees on Singles Day use the actual generator and only the forced sit-out earns rotation credit", () => {
  const players = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const state = { plan: { generationIndex: 0, lastSitOutPlayerIds: ["a"], currentOptionalSitOutPlayerIds:["a"], sitOutCounts:{a:0,b:0,c:0} } };
  const identity = value => value;
  const matchmaker = loadSessionModule("badminton-session-matchmaker.js", "BASELINE_BADMINTON_MATCHMAKER").create({
    getState: () => state,
    getSessionPlayCount: id => ({ a: 0, b: 2, c: 1 })[id],
    getSitOutCount: id => state.plan.sitOutCounts[id],
    makeCourt: (kind, group) => ({ kind, side1: { players: [group[0]] }, side2: { players: [group[1]] } }),
    normaliseCourtLimit: value => value,
    isSpecialFourPlayerLadder: () => assert.fail("Singles Day must not enter a Doubles Day branch"),
    enumerateLayouts: () => assert.fail("Singles Day must not consider mixed layouts"),
    buildMatchupKey: court => [court.side1.players[0].id,court.side2.players[0].id].sort().join(":"),
    getSideRatingForCourt: () => 20,
    getOpponentMemoryKey: (a,b) => [a,b].sort().join(":"),
    syncCurrentSitOutUnion: () => { state.plan.currentSitOutPlayerIds=[...state.plan.currentCircumstantialSitOutPlayerIds,...state.plan.currentOptionalSitOutPlayerIds]; },
    resetUnsubmittedCourtScoreDraft:identity,
    evaluateCourtRestrictions:identity,
    attachVariableBasePlayers:identity,
    orderCourtsByLadder:identity,
  });
  const used = new Set();
  const courts = matchmaker.buildCurrentCourtSet(players,"singles",used,4);
  assert.equal(courts.length, 1);
  assert.equal(courts[0].kind, "singles");
  assert.deepEqual([courts[0].side1.players[0].id,courts[0].side2.players[0].id].sort(),["a","c"]);
  assert.deepEqual(Array.from(state.plan.currentCircumstantialSitOutPlayerIds),["b"],"protect last forced sit-out and bench the player with more games");
  assert.deepEqual(Array.from(state.plan.currentOptionalSitOutPlayerIds),[],"previous optional decision is not carried into the fresh court");
  assert.deepEqual(Array.from(state.plan.lastSitOutPlayerIds),["b"]);
  assert.deepEqual(state.plan.sitOutCounts,{a:0,b:1,c:0},"only forced sit-outs receive rotation credit");
  assert.deepEqual([...used],["a:c"]);
});
