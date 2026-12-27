import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {loadSessionModule} from "./support/badminton-session.mjs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.BASELINE_REPO_ROOT
  ? path.resolve(process.env.BASELINE_REPO_ROOT)
  : path.resolve(here, "..");
const source = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/baseline-badminton-session.js"),
  "utf8",
);
const htmlSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/baseline-badminton-session.html"),
  "utf8",
);
const ratingsSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-ratings.js"),
  "utf8",
);
const rendererSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-court-renderer.js"),
  "utf8",
);
const restrictionsSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-restrictions.js"),
  "utf8",
);
const hardshipsSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-hardships.js"),
  "utf8",
);
const hydrationSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-state-hydration.js"),
  "utf8",
);
const matchmakerSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-matchmaker.js"),
  "utf8",
);
const ruleAdminSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-rule-admin.js"),
  "utf8",
);
const reportingSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-reporting.js"),
  "utf8",
);
const courtCardsSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-court-cards.js"),
  "utf8",
);
const rosterSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-roster.js"),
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

test("Badminton Session controller remains syntactically valid JavaScript", () => {
  assert.doesNotThrow(() => new Function(source));
});

const plain = value => JSON.parse(JSON.stringify(value));
const playerIDs = players => Array.from(players, player => player.id);
function matchmakerFixture(plan = {}, counts = {}){
  const state = {plan:{generationIndex:2,lastSitOutPlayerIds:[],...plan}};
  const pair = players => playerIDs(players).sort().join(":");
  const opponent = (a,b) => [a,b].sort().join(":");
  const module = loadSessionModule("badminton-session-matchmaker.js","BASELINE_BADMINTON_MATCHMAKER").create({
    getState:()=>state,
    getSessionPlayCount:id=>counts[id]??0,
    getSitOutCount:id=>state.plan.sitOutCounts?.[id]??0,
    getPairIdFromPlayers:pair,
    getOpponentMemoryKey:opponent,
  });
  return {state,module};
}

test("rotation state distinguishes participation, partnerships, opponents and 2v1 solo assignments", () => {
  for (const field of [
    "sessionPlayCounts","sessionPairCounts","sessionOpponentCounts","sessionSolo2v1Counts",
  ]) {
    assert.match(source,new RegExp(field + ": \\{\\}"));
  }
  const {state,module}=matchmakerFixture();
  const players=["a","b","c","d"].map(id=>({id}));
  const [a,b,c,d]=players;
  module.updateRotationMemoryFromCourt({kind:"doubles",side1:{players:[a,b]},side2:{players:[c,d]}});
  module.updateRotationMemoryFromCourt({kind:"2v1",side1:{players:[c]},side2:{players:[b,a]}});
  assert.deepEqual(plain(state.plan.sessionPairCounts),{"a:b":2,"c:d":1});
  assert.deepEqual(plain(state.plan.sessionOpponentCounts),{"a:c":2,"a:d":1,"b:c":2,"b:d":1});
  assert.deepEqual(plain(state.plan.sessionSolo2v1Counts),{c:1});
});

test("circumstantial bench choice considers sit-out count, games played and previous forced bench", () => {
  const players=["a","b","c","d"].map(id=>({id}));
  const {state,module}=matchmakerFixture({sitOutCounts:{a:0,b:1,c:0,d:0}},{a:1,b:9,c:3,d:2});
  assert.deepEqual(playerIDs(module.chooseSitOutPlayers(players,0)),[]);
  assert.deepEqual(playerIDs(module.chooseSitOutPlayers(players,1)),["c"]);
  state.plan.lastSitOutPlayerIds=["c"];
  assert.deepEqual(playerIDs(module.chooseSitOutPlayers(players,1)),["d"]);
  assert.deepEqual(playerIDs(module.chooseSitOutPlayers(players,4)),["d","a","b","c"]);
});

test("generator exploration is deterministic and gives lower-participation players priority", () => {
  const players=["a","b","c","d","e","f"].map(id=>({id}));
  const {module}=matchmakerFixture({}, {a:3,b:0,c:0,d:0,e:0,f:0});
  const orders=new Set();
  for(let attempt=0;attempt<12;attempt++){
    const order=playerIDs(module.orderPlayersForGeneration(players,attempt));
    assert.deepEqual(order,playerIDs(module.orderPlayersForGeneration([...players].reverse(),attempt)));
    assert.deepEqual(order,playerIDs(module.orderPlayersForGeneration(players,attempt)));
    assert.deepEqual([...order].sort(),playerIDs(players));
    assert.equal(order.at(-1),"a","lowest participation comes first");
    orders.add(order.join(":"));
  }
  assert.ok(orders.size>1,"candidate attempts explore differing orders");
  assert.deepEqual(playerIDs(players),["a","b","c","d","e","f"],"source roster stays unchanged");
});

test("candidate quality penalises recent repeated partners, opponents and solo 2v1 roles", () => {
  const {state,module}=matchmakerFixture();
  const court={kind:"2v1",side1:{players:[{id:"a"},{id:"b"}]},side2:{players:[{id:"c"}]}};
  assert.equal(module.getCourtRotationPenalty(court),0);
  state.plan.sessionPairCounts={"a:b":1};
  const pairPenalty=module.getCourtRotationPenalty(court);
  assert.ok(pairPenalty>0);
  state.plan.sessionOpponentCounts={"b:c":1};
  const opponentPenalty=module.getCourtRotationPenalty(court)-pairPenalty;
  assert.ok(opponentPenalty>0);
  state.plan.sessionSolo2v1Counts={c:1};
  const soloPenalty=module.getCourtRotationPenalty(court)-pairPenalty-opponentPenalty;
  assert.ok(soloPenalty>0);
  assert.equal(module.getCourtRotationPenalty({...court,side1:court.side2,side2:court.side1}),pairPenalty+opponentPenalty+soloPenalty);
  assert.match(source, /score -= getCourtRotationPenalty\(court\)/);
});

test("main current-set generation actually uses the scored candidate path", () => {
  const start = matchmakerSource.indexOf("function buildCurrentCourtSet");
  const end = matchmakerSource.indexOf("function updateRotationMemoryFromCourt", start);
  const currentSetSource = matchmakerSource.slice(start, end);
  assert.match(currentSetSource, /generateNovelCourtSet\(attendingPlayers, normalizedFormat, usedSet, courtLimit\)/);
  assert.match(currentSetSource, /buildSpecialFourPlayerSequence/);
});

test("matchup scoring remains internal and is not exposed as a viewer-facing explanation", () => {
  assert.match(matchmakerSource, /court\.matchupReason = reasons\.join\(' '\)/);
  assert.doesNotMatch(courtCardsSource, /Why this matchup\?/);
  assert.doesNotMatch(courtCardsSource, /court-matchup-reason/);
});

test("Players & Pairs exposes Pair-ID statistics", () => {
  assert.match(rosterSource, /function normalizePairSummaryKeys\(\)/);
  assert.match(rosterSource, /Games together/);
  assert.match(rosterSource, /W-L/);
  assert.match(rosterSource, /Last played/);
  assert.match(rosterSource, /getPairLabelFromId/);
});

test("history exposes session summary metrics and stable match identities", () => {
  assert.match(source, /side1PlayerIds:/);
  assert.match(source, /side2PlayerIds:/);
  assert.match(source, /side1PairId:/);
  assert.match(source, /side2PairId:/);
  assert.match(reportingSource, /Pairs used/);
  assert.match(reportingSource, /Hardship changes/);
  assert.match(reportingSource, /Closest score/);
});

test("optional and circumstantial sit-outs remain separate in finished-set reporting", () => {
  assert.match(reportingSource, /Circumstantial sit-outs/);
  assert.match(reportingSource, /Optional sit-outs/);
});

test("hardship save flow delegates directly to one dominant mutation authority", () => {
  assert.match(hardshipsSource, /function getDominantHardshipLedger\(\)\{\s*return getActiveHardshipLedger\(\);\s*\}/);
  const start = source.indexOf("function applyHardshipSaveIntent");
  const end = source.indexOf("function restrictionMemoryHasActiveRule", start);
  const saveIntent = source.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.match(saveIntent, /increaseDominantHardshipForSide/);
  assert.match(saveIntent, /reduceDominantHardshipForSide/);
  assert.doesNotMatch(source, /function increaseHardshipRuleForSide\(/);
  assert.doesNotMatch(source, /function reduceHardshipRuleForSide\(/);
});


test("Badminton rating engine is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(ratingsSource));
  assert.match(source, /window\.BASELINE_BADMINTON_RATINGS/);
  assert.match(source, /ratingModule\.create/);
  assert.doesNotMatch(source, /function applyRatingChanges\(/);
  assert.match(ratingsSource, /function applyRatingChanges\(/);
});


test("Badminton court renderer is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(rendererSource));
  assert.match(source, /window\.BASELINE_BADMINTON_COURT_RENDERER/);
  assert.match(source, /courtRendererModule\.create/);
  assert.doesNotMatch(source, /function renderCourtDiagram\(/);
  assert.doesNotMatch(source, /function renderBoundaryMask\(/);
  assert.match(rendererSource, /function renderCourtDiagram\(/);
  assert.match(rendererSource, /function renderBoundaryMask\(/);
});


test("Badminton restriction model is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(restrictionsSource));
  assert.match(source, /window\.BASELINE_BADMINTON_RESTRICTIONS/);
  assert.match(source, /restrictionModule\.create/);
  assert.doesNotMatch(source, /function normaliseShotRestrictions\(/);
  assert.doesNotMatch(source, /function getPresetOrder\(/);
  assert.match(restrictionsSource, /function normaliseShotRestrictions\(/);
  assert.match(restrictionsSource, /function getPresetOrder\(/);
});


test("Badminton hardship ledger is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(hardshipsSource));
  assert.match(source, /window\.BASELINE_BADMINTON_HARDSHIPS/);
  assert.match(source, /hardshipModule\.create/);
  assert.doesNotMatch(source, /function getActiveHardshipLedger\(/);
  assert.doesNotMatch(source, /function setDominantHardshipRuleForSide\(/);
  assert.match(hardshipsSource, /function getActiveHardshipLedger\(/);
  assert.match(hardshipsSource, /function setDominantHardshipRuleForSide\(/);
});


// Enforce the split at the actual page boundary rather than a historical byte/line limit.
test("Badminton controller loads after exactly one instance of each owned module", () => {
  const modules = [
    "core", "server", "ratings", "restrictions", "hardships", "state-hydration",
    "rule-admin", "roster", "reporting", "court-cards", "game-plan", "results",
    "matchmaker", "court-renderer",
  ].map(name => "badminton-session-" + name + ".js");
  const scripts = Array.from(
    htmlSource.matchAll(/<script\b[^>]*\bsrc=["']\/systems\/baseline-badminton-session\/js\/([^?"']+)(?:\?[^"']*)?["']/g),
    match => match[1],
  );
  const controller = "baseline-badminton-session.js";
  assert.equal(scripts.filter(name => name === controller).length, 1);
  assert.match(source,/window\.BASELINE_BADMINTON_SERVER/);
  for (const name of modules) {
    assert.equal(scripts.filter(script => script === name).length, 1, name + " must load exactly once");
    assert.ok(scripts.indexOf(name) < scripts.indexOf(controller), name + " must load before the controller");
  }
});

test("Badminton state hydration is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(hydrationSource));
  assert.match(source, /window\.BASELINE_BADMINTON_STATE_HYDRATION/);
  assert.match(source, /stateHydrationModule\.create/);
  const start = source.indexOf("function hydrateLoadedState");
  const end = source.indexOf("function hydrateSessionFromServer", start);
  const wrapper = source.slice(start, end);
  assert.match(wrapper, /stateHydrator\.hydrate\(parsed\)/);
  const hydration = loadSessionModule("badminton-session-state-hydration.js","BASELINE_BADMINTON_STATE_HYDRATION").create({
    createInitialState:()=>({version:1,sessionStartedAt:"start",localUpdatedAt:1,plan:{courtCount:4}}),
    formatPersonName:name=>String(name??"").trim(),
    clampRating:rating=>Number(rating),
    normalizeKnownLoginName:name=>String(name).trim(),
    inferStoredPlayerMatchCount:()=>7,
    ensureRuleAdminShape:value=>value??{},
  });
  const legacy={old:{movement:1}};
  const active={current:{movement:2}};
  const loaded=hydration.hydrate({
    players:[{id:"p1",name:" Synthetic ",playerRating:20,linkedUserId:" acct ",login:" Example "}],
    hardshipRecords:active,
    plan:{activeHardships:legacy,currentSitOutPlayerIds:["legacy"],currentCircumstantialSitOutPlayerIds:["forced"],currentOptionalSitOutPlayerIds:["optional"],courtCount:42,generationIndex:3},
  });
  assert.deepEqual(plain(loaded.hardshipRecords),active,"top-level ledger wins over legacy plan");
  assert.deepEqual(plain(loaded.plan.currentCircumstantialSitOutPlayerIds),["forced"]);
  assert.deepEqual(plain(loaded.plan.currentOptionalSitOutPlayerIds),["optional"]);
  assert.equal(loaded.plan.courtCount,8);
  assert.equal(loaded.plan.generationIndex,3);
  assert.equal(loaded.players[0].id,"p1");
  assert.equal(loaded.players[0].loginUserId,"acct");
  assert.equal(loaded.players[0].matchCount,7);
  const migrated=hydration.hydrate({plan:{activeHardships:legacy,currentSitOutPlayerIds:["forced"]}});
  assert.deepEqual(plain(migrated.hardshipRecords),legacy);
  assert.deepEqual(plain(migrated.plan.currentCircumstantialSitOutPlayerIds),["forced"]);
  assert.deepEqual(plain(migrated.plan.currentOptionalSitOutPlayerIds),[]);
  const cleared=hydration.hydrate({hardshipRecords:{},plan:{activeHardships:legacy,currentSitOutPlayerIds:["old"],currentCircumstantialSitOutPlayerIds:[]}});
  assert.deepEqual(plain(cleared.hardshipRecords),{},"an explicit empty ledger must not resurrect old hardships");
  assert.deepEqual(plain(cleared.plan.currentCircumstantialSitOutPlayerIds),[],"explicit empty state beats legacy fallback");
  assert.deepEqual(plain(hydration.hydrate(null).hardshipRecords),{});

});


test("Badminton matchmaker is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(matchmakerSource));
  assert.match(source, /window\.BASELINE_BADMINTON_MATCHMAKER/);
  assert.match(source, /matchmakerModule\.create/);
  assert.doesNotMatch(source, /function buildCurrentCourtSet\(/);
  assert.doesNotMatch(source, /function chooseSitOutPlayers\(/);
  assert.match(matchmakerSource, /function buildCurrentCourtSet\(/);
  assert.match(matchmakerSource, /function chooseSitOutPlayers\(/);
});


test("Badminton rule-admin logic is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(ruleAdminSource));
  assert.match(source, /window\.BASELINE_BADMINTON_RULE_ADMIN/);
  assert.match(source, /ruleAdminModule\.create/);
  assert.doesNotMatch(source, /function renderRuleAdmin\(/);
  assert.doesNotMatch(source, /function bindRuleAdminActions\(/);
  assert.match(ruleAdminSource, /function renderRuleAdmin\(/);
  assert.match(ruleAdminSource, /function bindRuleAdminActions\(/);
  assert.match(ruleAdminSource, /function ensureRuleAdminShape\(/);
});


test("Badminton reporting views are a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(reportingSource));
  assert.match(source, /window\.BASELINE_BADMINTON_REPORTING/);
  assert.match(source, /reportingModule\.create/);
  assert.doesNotMatch(source, /function renderStandings\(/);
  assert.doesNotMatch(source, /function renderMatchHistory\(/);
  assert.doesNotMatch(source, /function renderFinishedGames\(/);
  assert.match(reportingSource, /function renderStandings\(/);
  assert.match(reportingSource, /function renderMatchHistory\(/);
  assert.match(reportingSource, /function renderFinishedGames\(/);
});


test("Badminton court-card presentation is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(courtCardsSource));
  assert.match(courtCardsSource, /<summary>Edit Variables<\/summary>/); // court adjustments control; separate from score submission
  assert.match(source, /window\.BASELINE_BADMINTON_COURT_CARDS/);
  assert.match(source, /courtCardsModule\.create/);
  assert.doesNotMatch(source, /function renderCourtCard\(/);
  assert.doesNotMatch(source, /function renderCourtVariableEditor\(/);
  assert.match(courtCardsSource, /function renderCourtCard\(/);
  assert.match(courtCardsSource, /function renderCourtVariableEditor\(/);
});


test("Badminton roster and pair management is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(rosterSource));
  assert.match(source, /window\.BASELINE_BADMINTON_ROSTER/);
  assert.match(source, /rosterModule\.create/);
  assert.doesNotMatch(source, /function renderPlayers\(/);
  assert.doesNotMatch(source, /function bindRosterActions\(/);
  assert.match(rosterSource, /function renderPlayers\(/);
  assert.match(rosterSource, /function bindRosterActions\(/);
  assert.match(rosterSource, /function normalizePairSummaryKeys\(/);
});

test("Badminton game-plan orchestration is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(gamePlanSource));
  assert.match(source, /window\.BASELINE_BADMINTON_GAME_PLAN/);
  assert.match(source, /gamePlanModule\.create/);
  assert.doesNotMatch(source, /function generateGamePlan\(/);
  assert.doesNotMatch(source, /function renderGamePlan\(/);
  assert.match(gamePlanSource, /function generateGamePlan\(/);
  assert.match(gamePlanSource, /function renderGamePlan\(/);
});

test("Badminton score and result workflow is a separate syntactically valid module", () => {
  assert.doesNotThrow(() => new Function(resultsSource));
  assert.match(source, /window\.BASELINE_BADMINTON_RESULTS/);
  assert.match(source, /resultsModule\.create/);
  assert.doesNotMatch(source, /function syncCourtScoresFromInputs\(/);
  assert.doesNotMatch(source, /function markCourtSaved\(/);
  assert.match(resultsSource, /function syncCourtScoresFromInputs\(/);
  assert.match(resultsSource, /function markCourtSaved\(/);
  assert.match(resultsSource, /function canSaveCourtNow\(/);
});


test("Badminton split preserves runtime callback contracts", () => {
  assert.match(source, /syncCourtScoresFromInputs:function\(index\)\{ return syncCourtScoresFromInputs\(index\); \}/);
  assert.match(source, /refreshCourtInputUi:function\(index\)\{ return refreshCourtInputUi\(index\); \}/);
  assert.match(source, /requestNoGameConfirmation:function\(index, input\)\{ return requestNoGameConfirmation\(index, input\); \}/);
  assert.match(source, /protectLocalCurrentState:function\(ms\)\{ return protectLocalCurrentState\(ms\); \}/);
  assert.match(source, /ensureCurrentCourtSaveKeys:function\(force\)\{ return ensureCurrentCourtSaveKeys\(force\); \}/);
  assert.match(source, /getPlayer:function\(id\)\{ return getPlayer\(id\); \}/);
  assert.match(source, /abortServerLoad:function\(\)\{/);
  assert.doesNotMatch(gamePlanSource, /\bserverLoadAbortController\b/);
  assert.match(gamePlanSource, /const getPlayer = options\.getPlayer;/);
  assert.match(gamePlanSource, /const abortServerLoad = options\.abortServerLoad;/);
});

test("Badminton moderator display name and login identity remain distinct", () => {
  assert.match(source, /const SITE_MODERATOR_CANONICAL_LOGIN = 'PeterBW';/);
  assert.match(rosterSource, /player\.name = 'Peter Bates-Wilkinson';/);
  assert.match(rosterSource, /player\.loginUsername = moderatorCanonicalLogin;/);
});


test("Badminton Save Results uses the browser window rather than the module-only global alias", () => {
  assert.match(resultsSource, /onclick="return window\.BASELINE_saveCourtResultButton \? window\.BASELINE_saveCourtResultButton\(event,this\) : false;"/);
  assert.doesNotMatch(resultsSource, /onclick="return global\.BASELINE_saveCourtResultButton/);
});

test("Badminton login options expose PeterBW as the username and collapse moderator aliases", () => {
  assert.match(rosterSource, /addCanonicalLoginOption\(moderatorCanonicalLogin, moderatorCanonicalLogin/);
  assert.match(rosterSource, /const canonical = normalizeKnownLoginName\(raw\)/);
  assert.match(rosterSource, /isModeratorLogin \? moderatorCanonicalLogin/);
  assert.doesNotMatch(rosterSource, /addLoginOption\(map, moderatorCanonicalLogin, 'Peter Bates-Wilkinson'/);
});

test("entering the top-level Game Plan tab returns to the primary Game Plan subtab", () => {
  assert.match(gamePlanSource, /function activateGamePlanSubtab\(target, historyMode\)/);
  assert.match(gamePlanSource, /\.tab\[data-target="gameplan"\]/);
  assert.match(gamePlanSource, /activateGamePlanSubtab\('plan'\)/);
});

test("Badminton repaired modules carry fresh cache revisions", () => {
  assert.match(htmlSource, /badminton-session-state-hydration\.js\?v=[^"\x27\s&]+/);
  assert.match(htmlSource, /badminton-session-roster\.js\?v=[^"\x27\s&]+/);
  assert.match(htmlSource, /badminton-session-results\.js\?v=[^"\x27\s&]+/);
  assert.match(htmlSource, /badminton-session-hardships\.js\?v=[^"\x27\s&]+/);
  assert.match(htmlSource, /badminton-session-game-plan\.js\?v=[^"\x27\s&]+/);
  assert.match(htmlSource, /baseline-badminton-session\.js\?v=[^"\x27\s&]+/);
});


test("score permission resolves generated court snapshots back to canonical Player ID records", () => {
  const start = source.indexOf("function currentUserCanScoreCourt");
  const end = source.indexOf("function refreshCurrentCourtCard", start);
  const permission = source.slice(start, end);
  assert.match(permission, /courtPlayer && courtPlayer\.id \? getPlayer\(courtPlayer\.id\) : null/);
  assert.match(permission, /currentUserMatchesPlayer\(canonicalPlayer \|\| courtPlayer\)/);
});


test("legacy pair-summary migration helper is owned by the roster module after the split", () => {
  assert.match(rosterSource, /function getPlayerByNameForRatingMigration\(name\)/);
  assert.match(rosterSource, /names\.map\(getPlayerByNameForRatingMigration\)/);
  assert.doesNotMatch(source, /getPlayerByNameForRatingMigration:function/);
});

test("Results owns score-generation matching locally instead of calling a missing controller helper", () => {
  assert.doesNotMatch(resultsSource, /const inputMatchesGeneration = options\.inputMatchesGeneration/);
  assert.doesNotMatch(source, /inputMatchesGeneration:function/);
  assert.match(resultsSource, /const inputMatchesGeneration = function\(input\)/);
});

test("Badminton render failure diagnostics never instruct users to clear browser session data", () => {
  assert.doesNotMatch(source, /clear stale local session data/i);
  assert.match(source, /render failed during/);
});


test("Badminton server auth is authoritative for moderator/admin score permission", () => {
  const start = source.indexOf("function serverAuthIsLoggedIn");
  const end = source.indexOf("function currentUserCanEditPlayerPrefs", start);
  const authBlock = source.slice(start, end);
  assert.match(authBlock, /lastServerAuth\.logged_in/);
  assert.match(authBlock, /lastServerAuth\.is_developer \|\| lastServerAuth\.is_badminton_admin/);
  const managerStart = authBlock.indexOf("function currentUserIsManager");
  const managerBlock = authBlock.slice(managerStart);
  assert.ok(
    managerBlock.indexOf("if(currentUserIsModerator()) return true;") <
      managerBlock.indexOf("auth\.authed !== true"),
    "server-authoritative moderator/admin check must run before generic sitewide auth gating"
  );
});

test("Badminton account matching includes authoritative user IDs", () => {
  assert.match(source, /tokens\.push\('uid:' \+ String\(serverUserId\)\)/);
  assert.match(rosterSource, /player\.loginUserId \|\| player\.linkedUserId \|\| player\.userId \|\| player\.uid/);
  assert.match(hydrationSource, /loginUserId: String\(player && \(player\.loginUserId \|\| player\.linkedUserId \|\| player\.userId \|\| player\.uid/);
});

test("Players & Pairs retains real account metadata behind canonical login labels", () => {
  assert.match(rosterSource, /data-login-user-id=/);
  assert.match(rosterSource, /data-login-email=/);
  assert.match(rosterSource, /const selectedUserId = selectedOption/);
  assert.match(rosterSource, /player\.loginUserId = nextLogin/);
  assert.match(rosterSource, /player\.loginEmail = nextLogin/);
  const buildStart = rosterSource.indexOf("function buildLoginOptions");
  const buildEnd = rosterSource.indexOf("function loadLoginOptions", buildStart);
  const buildBlock = rosterSource.slice(buildStart, buildEnd);
  assert.ok(
    buildBlock.indexOf("loginOptions.forEach") < buildBlock.indexOf("if(!map[canonicalModeratorKey])"),
    "real login records must be considered before the PeterBW fallback alias"
  );
});


test("court cards receive the Results hardship renderer after the module split", () => {
  const start = source.indexOf("const courtCardRenderer = courtCardsModule.create");
  const end = source.indexOf("const renderAttendanceSelector", start);
  const wiring = source.slice(start, end);
  assert.match(wiring, /renderHardshipControl:function\(court, phase, index\)\{ return renderHardshipControl\(court, phase, index\); \}/);
  assert.match(courtCardsSource, /const renderHardshipControl = options\.renderHardshipControl;/);
});


test("delayed score autofill blanking never erases player-entered court scores", () => {
  const start = resultsSource.indexOf("function hardBlankCurrentScoreInputs");
  const end = resultsSource.indexOf("function confirmNoGameForCourt", start);
  const blanking = resultsSource.slice(start, end);
  assert.match(blanking, /const score1AlreadyEntered = court\.score1 != null;/);
  assert.match(blanking, /const score2AlreadyEntered = court\.score2 != null;/);
  assert.match(blanking, /if\(score1AlreadyEntered \|\| score2AlreadyEntered\) return;/);
  assert.doesNotMatch(blanking, /court\.score1 = null;/);
  assert.doesNotMatch(blanking, /court\.score2 = null;/);
});


test("server verification cannot overwrite newer live Badminton court state", () => {
  const start = source.indexOf("function postServerState");
  const end = source.indexOf("function queueServerSave", start);
  const saveBlock = source.slice(start, end);
  assert.match(saveBlock, /const requestState=JSON\.parse\(JSON\.stringify\(state\)\)/);
  assert.match(saveBlock, /serverPayload\(requestState\)/);
  assert.match(saveBlock, /hardshipSnapshot\(requestState\.hardshipRecords\)/);
  assert.match(saveBlock, /if\(\(Number\(state&&state\.localUpdatedAt\|\|0\)\|\|0\)<=requestLocalUpdatedAt\) state=hydrateLoadedState\(verified\.state\)/);
});

test("score and hardship draft edits are marked as newer server-side state", () => {
  const start = gamePlanSource.indexOf("function bindPlanActions");
  const end = gamePlanSource.indexOf("function applyCourtSitOutSelection", start);
  const actions = gamePlanSource.slice(start, end);
  const scoreStart = actions.indexOf("const handleScoreEdit");
  const scoreEnd = actions.indexOf("refs().currentGamesGrid.addEventListener", scoreStart);
  const scoreBlock = actions.slice(scoreStart, scoreEnd);
  assert.match(scoreBlock, /markLocalChange\(\)/);
  assert.match(scoreBlock, /queueServerSave\(\)/);

  const hardshipStart = actions.indexOf("const commitHardshipChoice");
  const hardshipEnd = actions.indexOf("const handleScoreEdit", hardshipStart);
  const hardshipBlock = actions.slice(hardshipStart, hardshipEnd);
  assert.match(hardshipBlock, /markLocalChange\(\)/);
  assert.match(hardshipBlock, /queueServerSave\(\)/);
});

test("local Badminton revision marker is strictly monotonic", () => {
  const start = source.indexOf("function markLocalChange");
  const end = source.indexOf("function updateServerAuth", start);
  const block = source.slice(start, end);
  assert.match(block, /Math\.max\(Date\.now\(\),\(Number\(state && state\.localUpdatedAt \|\| 0\)\|\|0\)\+1\)/);
});
