import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = process.env.BASELINE_REPO_ROOT || fileURLToPath(new URL("../../", import.meta.url));
export const sessionPath = name => path.resolve(root, "systems/baseline-badminton-session", name);
export const readSession = name => readFileSync(sessionPath(name), "utf8");
export const js = readSession("js/baseline-badminton-session.js");
export const css = readSession("css/baseline-badminton-session.css");
export const renderer = readSession("js/badminton-session-court-renderer.js");
export const courtCards = readSession("js/badminton-session-court-cards.js");

export function sectionsOf(source, label) {
  return (startName, endName) => {
    const start = source.indexOf("function " + startName);
    assert.notEqual(start, -1, startName + " must exist in " + label);
    const end = endName ? source.indexOf("function " + endName, start + 1) : source.length;
    assert.notEqual(end, -1, endName + " must follow " + startName + " in " + label);
    return source.slice(start, end);
  };
}

export const section = sectionsOf(js, "session controller");

// Exercise the production module's public API in an isolated browser-like realm.
export function loadSessionModule(name, globalName) {
  const context = vm.createContext({});
  vm.runInContext(readSession("js/" + name), context, { filename: name });
  assert.ok(context[globalName], globalName + " must be registered");
  return context[globalName];
}
