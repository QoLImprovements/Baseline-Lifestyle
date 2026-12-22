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
const matchmakerSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-matchmaker.js"),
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

test("Singles Day routes directly through the singles-only builder", () => {
  const start = matchmakerSource.indexOf("function buildCurrentCourtSet");
  const end = matchmakerSource.indexOf("function updateRotationMemoryFromCourt", start);
  const slice = matchmakerSource.slice(start, end);
  assert.match(slice, /else if\(normalizedFormat === 'singles'\)\{\s*result = buildSinglesDayCourtSet/);
});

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

test("three attendees on Singles Day imply one singles court and one sit-out", () => {
  const players = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const state = { plan: { generationIndex: 0, lastSitOutPlayerIds: ["a"] } };
  const matchmaker = loadSessionModule("badminton-session-matchmaker.js", "BASELINE_BADMINTON_MATCHMAKER").create({
    getState: () => state,
    getSessionPlayCount: id => ({ a: 0, b: 2, c: 1 })[id],
    getSitOutCount: () => 0,
    makeCourt: (kind, group) => ({ kind, side1: { players: [group[0]] }, side2: { players: [group[1]] } }),
  });
  const { courts, sitOutPlayers } = matchmaker.buildSinglesDayCourtSet(players, 4);
  assert.equal(courts.length, 1);
  assert.equal(courts[0].kind, "singles");
  assert.equal(sitOutPlayers.length, 1);
  assert.equal(sitOutPlayers[0].id, "b", "protect last sit-out and bench the player with more games");
  assert.deepEqual(
    [courts[0].side1.players[0].id, courts[0].side2.players[0].id].sort(),
    ["a", "c"],
  );
});
