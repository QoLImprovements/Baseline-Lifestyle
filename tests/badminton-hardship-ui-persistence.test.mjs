import assert from "node:assert/strict";
import test from "node:test";
import { css, renderer, courtCards, section } from "./support/badminton-session.mjs";

test("serious persistence failures use a dedicated status surface instead of the plan alert", () => {
  const status = section("setPersistenceStatus", "announceServerSaveConflict");
  assert.match(status, /__BASELINE_BADMINTON_SERVER_STATUS__/);
  assert.match(status, /refs\.persistenceStatus/);
  assert.doesNotMatch(status, /planAlert|data-plan-alert|\.plan-alert/);
});

test("court cards no longer render Why this matchup", () => {
  assert.doesNotMatch(courtCards, /Why this matchup\?/);
  assert.doesNotMatch(courtCards, /court-matchup-reason/);
});

test("court information is a persistent compact i control on the artwork", () => {
  assert.match(renderer, /function renderHardshipHelp\(court\)/);
  assert.match(renderer, /aria-label="Game information"/);
  assert.match(renderer, />i<\/summary>/);
  assert.match(renderer, /No saved hardship is active for this matchup/);
  assert.doesNotMatch(renderer, /if\(!text\) return ''/);
  assert.match(courtCards, /renderCourtDiagram\(court\) \+ renderBoundaryMask\(court\) \+ renderCourtShotRestrictionOverlay\(court\) \+ renderHardshipHelp\(court\)/);
  assert.match(css, /\.court-hardship-help\{position:absolute;top:8px;right:8px/);
  assert.match(css, /\.court-hardship-help>summary/);
});

test("court artwork is not pushed down by a forced flexible grid row", () => {
  const courtCardRule = css.match(/\.court-card\{[^}]+\}/)?.[0] || "";
  assert.match(courtCardRule, /grid-auto-rows:auto/);
  assert.doesNotMatch(courtCardRule, /1fr/);
});
