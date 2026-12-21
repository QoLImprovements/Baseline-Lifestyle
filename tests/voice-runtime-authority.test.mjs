import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.BASELINE_REPO_ROOT
  ? path.resolve(process.env.BASELINE_REPO_ROOT)
  : path.resolve(here, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("experimental recognition policy is not loaded by the current production voice path", () => {
  for (const file of [
    'systems/baseline-fitness/baseline-fitness.html',
    'sitewide/js/baseline-shared.js',
    'sitewide/js/baseline-voice.js',
    'systems/baseline-fitness/js/baseline-fitness-voice.js',
  ]) {
    assert.doesNotMatch(read(file), /prototypes\/voice-recognition|workout-policy\.mjs/);
  }
});

test("retired voice-access runtime stays absent from production", () => {
  const retired = path.join(root, "sitewide/js/baseline-voice-access.js");
  assert.equal(fs.existsSync(retired), false);

  const productionOwners = [
    "systems/baseline-fitness/baseline-fitness.html",
    "sitewide/js/baseline-shared.js",
    "sitewide/js/baseline-voice.js",
    "systems/baseline-fitness/js/baseline-fitness-app.js",
    "systems/baseline-fitness/js/baseline-fitness-voice.js",
  ];

  for (const relative of productionOwners) {
    const source = read(relative);
    assert.doesNotMatch(source, /baseline-voice-access|BASELINE_fitnessPersistentRecognition|__BASELINE_VOICE_ACCESS__/);
  }
});
