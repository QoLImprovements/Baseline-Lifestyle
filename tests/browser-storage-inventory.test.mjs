import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { collectBrowserStorageInventory } from "../tools/browser-storage-inventory.mjs";

const here=path.dirname(fileURLToPath(import.meta.url));
const root=process.env.BASELINE_REPO_ROOT ? path.resolve(process.env.BASELINE_REPO_ROOT) : path.resolve(here,"..");

test("production runtime contains no unreviewed browser-owned persistence",()=>{
  const first=collectBrowserStorageInventory(root);
  const second=collectBrowserStorageInventory(root);
  console.log(`BASELINE_BROWSER_STORAGE_INVENTORY=${JSON.stringify(first)}`);
  assert.deepEqual(second,first);
  assert.deepEqual(first.productionPaths,["index.html","index","sitewide","systems"]);
  assert.ok(first.scannedFiles>10,"expected production source files");
  assert.equal(first.unreviewedOccurrenceCount,0,"unreviewed browser persistence must not become a production save authority");
  assert.deepEqual(first.unreviewedGroups,[]);
  assert.equal(first.reviewedDeviceOccurrenceCount,0);
  assert.deepEqual(first.reviewedGroups,[]);
});

test("browser storage inventory identifies new production persistence and excludes test fixtures",()=>{
  const fixture=fs.mkdtempSync(path.join(os.tmpdir(),"baseline-storage-audit-"));
  try{
    const source=[
      "const KEY='account-profile';",
      "localStorage.setItem(KEY,'{}');",
      "localStorage.getItem(KEY);",
      "localStorage.removeItem(KEY);",
      "sessionStorage.setItem('session-profile','{}');",
      "BASELINE_store.write('legacy-profile',{});",
      "readStorage('old-state');"
    ].join("\n");
    for(const file of ["systems/new-system/new.js","systems/new-system/tests/not-production.js","docs/not-production.js"]){
      const target=path.join(fixture,file);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.writeFileSync(target,source);
    }
    const inventory=collectBrowserStorageInventory(fixture);
    assert.equal(inventory.scannedFiles,1);
    assert.equal(inventory.occurrenceCount,6);
    assert.equal(inventory.unreviewedOccurrenceCount,6);
    assert.equal(inventory.reviewedDeviceOccurrenceCount,0);
    assert.deepEqual(inventory.reviewedGroups,[]);
    const groups=new Map(inventory.unreviewedGroups.map(group=>[group.pattern,group]));
    assert.deepEqual([...groups.keys()].sort(),["account-profile","legacy-profile","old-state","session-profile"]);
    assert.deepEqual(groups.get("account-profile").accesses,["delete","read","write"]);
    assert.deepEqual(groups.get("account-profile").owners,["localStorage"]);
    assert.deepEqual(groups.get("session-profile").accesses,["session"]);
    assert.deepEqual(groups.get("legacy-profile").owners,["BASELINE_store"]);
    assert.deepEqual(groups.get("old-state").owners,["storage-wrapper"]);
    assert.ok(inventory.unreviewedGroups.every(group=>group.occurrences.every(item=>item.file==="systems/new-system/new.js")));
  }finally{
    fs.rmSync(fixture,{recursive:true,force:true});
  }
});
