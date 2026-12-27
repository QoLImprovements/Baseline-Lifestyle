import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { managedAssets, repoRoot, syncSharedAssets, versionedAssetUrl } from '../tools/shared-asset-versions.mjs';

test('every managed shared asset is current across all runtime consumers', () => {
  const result = syncSharedAssets(repoRoot);
  assert.deepEqual(result.changes, [], 'run npm run assets:sync after managed asset edits');
  assert.equal(result.counts.size, managedAssets.length);
  for (const asset of managedAssets) assert.ok(result.counts.get(asset) > 0, asset);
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
  const originals = new Map(managedAssets.map(item => [item, versionedAssetUrl(item, root)]));
  const original = originals.get(asset);
  const files = ['index.html', path.join('systems', 'demo', 'index.html')].sort();

  const pending = syncSharedAssets(root);
  assert.deepEqual(pending.changes, files);
  for (const item of managedAssets) assert.equal(pending.counts.get(item), 2, item);
  for (const file of files) assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /\?v=old/);
  assert.deepEqual(syncSharedAssets(root, { write:true }).changes, files);
  assert.deepEqual(syncSharedAssets(root, { write:true }).changes, []);
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    for (const [item, url] of originals) {
      assert.equal(text.split(url).length - 1, 1, file + ' contains exactly one current reference to ' + item);
    }
    assert.ok(text.includes('/sitewide/js/not-managed.js?v=keep'));
    assert.ok(text.includes('/api/me.php'));
  }

  fs.appendFileSync(path.join(root, asset.slice(1)), 'changed');
  assert.notEqual(versionedAssetUrl(asset, root), original);
  assert.deepEqual(syncSharedAssets(root).changes, files);
  syncSharedAssets(root, { write:true });
  assert.deepEqual(syncSharedAssets(root).changes, []);
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), 'utf8');
    assert.equal(text.includes(original), false, file + ': stale key must be removed');
    assert.ok(text.includes(versionedAssetUrl(asset, root)), file + ': changed key must be present');
    for (const [item, url] of originals) if (item !== asset) assert.ok(text.includes(url), item);
  }
});

test('invalid asset references and missing consumers fail before writing any source', t => {
  const scenarios = [
    {
      name: 'extra query parameter',
      error: /invalid shared asset query/,
      makeInvalid(root, asset) {
        fs.appendFileSync(path.join(root, 'systems', 'demo', 'index.html'),
          '\n<link href="' + asset + '?v=old&other=1">');
      }
    },
    {
      name: 'asset without a consumer',
      error: /No consumers found for/,
      makeInvalid(root, asset, files) {
        for (const file of files) {
          const source = fs.readFileSync(file, 'utf8');
          fs.writeFileSync(file, source.replace('<link href="' + asset + '?v=old">', ''));
        }
      }
    },
    {
      name: 'managed asset embeds a managed reference',
      error: /managed assets must not embed another managed asset URL/,
      makeInvalid(root, asset) {
        const owner = path.join(root, managedAssets[1].slice(1));
        fs.appendFileSync(owner, '\n"' + asset + '?v=old"');
        return owner;
      }
    }
  ];
  for (const scenario of scenarios) {
    const root = fixture(t);
    const asset = managedAssets[0];
    const files = [path.join(root, 'index.html'), path.join(root, 'systems', 'demo', 'index.html')];
    const extra = scenario.makeInvalid(root, asset, files);
    if (extra) files.push(extra);
    const before = new Map(files.map(file => [file, fs.readFileSync(file, 'utf8')]));
    assert.throws(() => syncSharedAssets(root, { write:true }), scenario.error, scenario.name);
    for (const [file, source] of before) {
      assert.equal(fs.readFileSync(file, 'utf8'), source, scenario.name + ': ' + file);
    }
  }
});
