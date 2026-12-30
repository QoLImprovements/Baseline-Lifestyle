import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { managedAssets, repoRoot, syncSharedAssets, versionedAssetUrl } from '../tools/shared-asset-versions.mjs';

test('every managed shared asset is current across all runtime consumers', () => {
  const result = syncSharedAssets(repoRoot);
  assert.deepEqual(result.changes, [], 'run npm run assets:sync after managed asset edits');
  for (const asset of managedAssets) assert.ok(result.counts.get(asset) > 0, asset);
  assert.equal(result.counts.size, managedAssets.length);
});

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'baseline-cache-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const asset of managedAssets) {
    const file = path.join(root, asset.slice(1));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, 'content for ' + asset);
  }
  const html = managedAssets.map(asset => '<link href="' + asset + '?v=old">').join('\n') +
    '\n<script src="/sitewide/js/not-managed.js?v=keep"></script>\n<a href="/api/me.php">Account</a>';
  fs.writeFileSync(path.join(root, 'index.html'), html);
  fs.mkdirSync(path.join(root, 'systems', 'demo'), { recursive: true });
  fs.writeFileSync(path.join(root, 'systems', 'demo', 'index.html'), html);
  return root;
}

test('cache sync is deterministic, preserves unrelated links, and detects changed content', t => {
  const root = fixture(t);
  const asset = managedAssets[0];
  const original = versionedAssetUrl(asset, root);
  const files = ['index.html', path.join('systems', 'demo', 'index.html')].sort();

  assert.deepEqual(syncSharedAssets(root).changes, files);
  assert.match(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), /\?v=old/);
  assert.deepEqual(syncSharedAssets(root, { write:true }).changes, files);
  assert.deepEqual(syncSharedAssets(root, { write:true }).changes, []);
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    assert.ok(text.includes(original));
    assert.ok(text.includes('/sitewide/js/not-managed.js?v=keep'));
    assert.ok(text.includes('/api/me.php'));
  }

  fs.appendFileSync(path.join(root, asset.slice(1)), 'changed');
  assert.notEqual(versionedAssetUrl(asset, root), original);
  assert.deepEqual(syncSharedAssets(root).changes, files);
  syncSharedAssets(root, { write:true });
  assert.deepEqual(syncSharedAssets(root).changes, []);
});

test('invalid queries fail before writing any source', t => {
  const root = fixture(t);
  const index = path.join(root, 'index.html');
  const original = fs.readFileSync(index, 'utf8');
  fs.appendFileSync(path.join(root, 'systems', 'demo', 'index.html'),
    '\n<link href="' + managedAssets[0] + '?v=old&other=1">');
  assert.throws(() => syncSharedAssets(root, { write:true }), /invalid shared asset query/);
  assert.equal(fs.readFileSync(index, 'utf8'), original);
});
