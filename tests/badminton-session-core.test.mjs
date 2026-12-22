import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadSessionModule } from "./support/badminton-session.mjs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.BASELINE_REPO_ROOT
  ? path.resolve(process.env.BASELINE_REPO_ROOT)
  : path.resolve(here, "..");

const runtimeSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/baseline-badminton-session.js"),
  "utf8",
);
const hardshipSource = fs.readFileSync(
  path.join(root, "systems/baseline-badminton-session/js/badminton-session-hardships.js"),
  "utf8",
);

function loadCore() {
  return loadSessionModule("badminton-session-core.js", "BASELINE_BADMINTON_SESSION_CORE");
}

test("stable side identity is Player-ID and Pair-ID based, not player order based", () => {
  const core = loadCore();
  assert.equal(core.getStableSideKey(["player-b"]), "side::player-b");
  assert.equal(
    core.getStableSideKey(["player-b", "player-a"]),
    "side::player-a::player-b",
  );
  assert.equal(
    core.getStableSideKey(["player-a", "player-b"]),
    "side::player-a::player-b",
  );
});

test("hardship context distinguishes opponent and restricted side but ignores pair member ordering", () => {
  const core = loadCore();
  const singlesA = core.getHardshipContextKey("singles", ["p1"], ["p2"]);
  assert.notEqual(singlesA, core.getHardshipContextKey("singles", ["p1"], ["p3"]));
  assert.notEqual(singlesA, core.getHardshipContextKey("singles", ["p2"], ["p1"]));
  assert.notEqual(singlesA, core.getHardshipContextKey("2v1", ["p1"], ["p2", "p3"]));

  const doublesA = core.getHardshipContextKey(
    "doubles",
    ["p2", "p1"],
    ["p4", "p3"],
  );
  const doublesB = core.getHardshipContextKey(
    "doubles",
    ["p1", "p2"],
    ["p3", "p4"],
  );
  assert.equal(doublesA, doublesB);
});

test("Badminton runtime is server-authoritative and has no browser persistence API", () => {
  assert.doesNotMatch(runtimeSource, /localStorage|sessionStorage/);
  assert.doesNotMatch(runtimeSource, /persistSessionLocalOnly|CONFLICT_BACKUP_KEY|mergeNewestLocalHardshipsIntoServerState/);
  assert.match(runtimeSource, /function hydrateSessionFromServer\(\)/);
  assert.match(runtimeSource, /state=hydrateLoadedState\(data\.state/);
  assert.match(runtimeSource, /expectedRevision/);
});

test("failed Badminton saves block further writes until authoritative reload", () => {
  const start = runtimeSource.indexOf("function postServerState");
  const end = runtimeSource.indexOf("function saveSessionData", start);
  const save = runtimeSource.slice(start, end);
  assert.match(save, /serverSaveBlocked=true/);
  assert.match(save, /Saving has stopped; reload the authoritative Badminton state/);
  assert.doesNotMatch(save, /scheduleServerSaveRetry|localStorage|sessionStorage/);
});

test("Badminton modules delegate stable Player and Pair identity to extracted core", () => {
  assert.match(runtimeSource, /window\.BASELINE_BADMINTON_SESSION_CORE/);
  assert.match(hardshipSource, /sessionCore\.getStableSideKey\(ids\)/);
  assert.match(hardshipSource, /sessionCore\.getHardshipContextKey\(/);
  assert.doesNotMatch(runtimeSource, /sessionCore\.mergeNewestHardshipRecords/);
  assert.doesNotMatch(hardshipSource, /sessionCore\.mergeNewestHardshipRecords/);
});


test("Save Results waits for server confirmation before advancing the court", () => {
  const start = runtimeSource.indexOf("async function saveCourtResult");
  const end = runtimeSource.indexOf("window.__baselineSaveCourtResult", start);
  const saveCourt = runtimeSource.slice(start, end);
  assert.ok(start >= 0);
  assert.match(saveCourt, /await saveSessionData\(\{ immediate:true, verify:true \}\)/);
  assert.match(saveCourt, /if\(!serverSaved\)/);
  assert.match(saveCourt, /Reloading the authoritative Badminton state/);
  assert.match(saveCourt, /saved on the server/);
  assert.doesNotMatch(saveCourt, /saveSessionData\(\{ immediate:true, verify:true \}\);\s*refreshCurrentCourtCard/);
});


test("server writer has no removed state-timestamp helper reference", () => {
  const start = runtimeSource.indexOf("function postServerState");
  const end = runtimeSource.indexOf("function queueServerSave", start);
  const writer = runtimeSource.slice(start, end);
  assert.ok(start >= 0);
  assert.doesNotMatch(writer, /getStateUpdatedAt\(/);
  assert.match(writer, /latestStateUpdatedAt/);
  assert.match(writer, /requestLocalUpdatedAt/);
});

test("Badminton HTML does not render escaped newline artifacts around Game Plan controls or scripts", () => {
  const html = fs.readFileSync(
    path.join(root, "systems/baseline-badminton-session/baseline-badminton-session.html"),
    "utf8",
  );
  assert.doesNotMatch(html, /<\/div>\\n\s*<div id="persistenceStatus"/);
  assert.doesNotMatch(html, /<\/script>\\n<script src="\/systems\/baseline-badminton-session\/js\/baseline-badminton-session\.js/);
});


test("hardship identity uses Player IDs only, never names, email or login", () => {
  const core = loadCore();
  assert.equal(core.stablePlayerId({ id:"p-123", name:"Different Name", email:"x@example.com" }), "id:p-123");
  assert.equal(core.stablePlayerId({ name:"Name Only" }), "");
  assert.deepEqual(
    Array.from(core.stablePlayerIds([{id:"b"},{id:"a"}])),
    ["id:a","id:b"],
  );
  assert.match(runtimeSource, /return sessionCore\.stablePlayerId\(player\)/);
});

test("confirmed score saves verify hardships by fresh server GET before success", () => {
  const start = runtimeSource.indexOf("function postServerState");
  const end = runtimeSource.indexOf("function queueServerSave", start);
  const writer = runtimeSource.slice(start, end);
  assert.match(writer, /serverClient\.save\(/);
  assert.match(writer, /if\(!options\.verify\) return true/);
  assert.match(writer, /serverClient\.load\(API_STATE_URL\)/);
  assert.match(writer, /sessionCore\.hardshipSnapshot\(requestState\.hardshipRecords\)/);
  assert.match(writer, /sessionCore\.hardshipSnapshot\(verified\.state\.hardshipRecords\)/);
  assert.match(writer, /hardship data did not survive the server round-trip/);
  const saveCourtStart = runtimeSource.indexOf("async function saveCourtResult");
  const saveCourtEnd = runtimeSource.indexOf("window.__baselineSaveCourtResult", saveCourtStart);
  const saveCourt = runtimeSource.slice(saveCourtStart, saveCourtEnd);
  assert.match(saveCourt, /saveSessionData\(\{ immediate:true, verify:true \}\)/);
});


test("Badminton server transport is split out and loaded before the controller", () => {
  const html = fs.readFileSync(
    path.join(root, "systems/baseline-badminton-session/baseline-badminton-session.html"),
    "utf8",
  );
  const serverAt = html.indexOf("/systems/baseline-badminton-session/js/badminton-session-server.js");
  const appAt = html.indexOf("/systems/baseline-badminton-session/js/baseline-badminton-session.js");
  assert.ok(serverAt >= 0 && appAt > serverAt);
  assert.match(runtimeSource, /window\.BASELINE_BADMINTON_SERVER/);
});
