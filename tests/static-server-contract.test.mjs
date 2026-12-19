import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { repoRoot } from '../tools/shared-asset-versions.mjs';

async function startFixture(t) {
  const child = spawn(process.execPath, ['tests/support/production-static-server.cjs'], {
    cwd: repoRoot, env: { ...process.env, PORT:'0', HOST:'127.0.0.1' }, stdio:['ignore', 'pipe', 'pipe']
  });
  const exited = once(child, 'exit');
  t.after(async () => { child.kill('SIGTERM'); await exited; });
  const origin = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Test server startup timed out')), 5000);
    let output = '';
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/http:\/\/127\.0\.0\.1:\d+/);
      if (match) { clearTimeout(timeout); resolve(match[0]); }
    });
    child.once('error', err => { clearTimeout(timeout); reject(err); });
    child.once('exit', code => { clearTimeout(timeout); reject(new Error('Test server exited: ' + code)); });
  });
  return (pathname, options = {}) => fetch(origin + pathname, {
    redirect:'manual', signal:AbortSignal.timeout(5000), ...options
  });
}

test('static route fixture agrees with canonical home, Fitness routes and cache policy', async t => {
  const get = await startFixture(t);
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.match(await home.text(), /id="homeScroll"/);
  for (const legacy of ['/index.html', '/home', '/home/1', '/home/2']) {
    const response = await get(legacy);
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), '/');
  }
  for (const route of ['/baseline-fitness/my-plan/completed', '/baseline-fitness/my-plan/future', '/baseline-fitness/my-body/trends']) {
    const response = await get(route);
    assert.equal(response.status, 200, route);
    assert.match(await response.text(), /data-app="fitness"/);
  }
  assert.match(home.headers.get('cache-control'), /no-store/);
  const script = await get('/sitewide/js/baseline-shared.js?v=cache-test');
  assert.equal(script.headers.get('cache-control'), 'public, max-age=3600, must-revalidate');
  await script.arrayBuffer();
  const recreation = await get('/baseline-recreation/games/pairs');
  assert.equal(recreation.headers.get('clear-site-data'), '"cache"');
  const cookie = recreation.headers.get('set-cookie').split(';')[0];
  assert.match(cookie, /^baseline_recreation_epoch=/);
  await recreation.arrayBuffer();
  const repeat = await get('/baseline-recreation/games/pairs', { headers:{cookie} });
  assert.equal(repeat.headers.get('clear-site-data'), null);
  await repeat.arrayBuffer();
});

test('fixture denies repository and maintenance routes and never returns raw PHP', async t => {
  const get = await startFixture(t);
  for (const route of ['/.git/config', '/.env.example', '/sitewide/migration/verify_account_index.php',
    '/tests/session-contract.php', '/tools/single-authority-audit.mjs', '/Saved%20Data/accounts.json',
    '/private-auth/baseline.sqlite', '/Runtime/session', '/Migration%20Evidence/results.json']) {
    const response = await get(route);
    assert.equal(response.status, 403, route);
    await response.text();
  }
  const api = await get('/sitewide/api/me.php');
  assert.equal(api.status, 501);
  assert.equal((await api.json()).error, 'php_not_available_in_static_fixture');
  for(const method of ['GET','POST']){
    const food=await get('/systems/baseline-food-approach/api/food_data.php',{method});
    assert.equal(food.status,401);
    assert.deepEqual(await food.json(),{ok:false,error:'not_logged_in'});
  }
  const protectedPage = await get('/baseline-psychology/system');
  assert.equal(protectedPage.status, 302);
  assert.equal(protectedPage.headers.get('location'), '/?protected=locked');
  const access = fs.readFileSync(new URL('../.htaccess', import.meta.url), 'utf8');
  assert.match(access, /sitewide\/\(\?:docs\|migration\).*\[F,L,NC\]/);
  assert.match(access, /sqlite3\?/);
});
