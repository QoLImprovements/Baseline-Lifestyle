import { spawnSync } from 'node:child_process';

const result = spawnSync('php', ['-v'], { encoding: 'utf8' });

export function requirePhp(t) {
  if (result.error?.code === 'ENOENT' && !process.env.CI) {
    t.skip('PHP CLI unavailable; run with PHP installed (required in CI)');
    return false;
  }
  if (result.error || result.status !== 0) {
    throw new Error('PHP CLI prerequisite failed: ' + (result.error || result.stderr || result.status));
  }
  return true;
}
