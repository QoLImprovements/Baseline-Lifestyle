import { spawnSync } from 'node:child_process';

const result = spawnSync('php', ['-m'], { encoding: 'utf8' });

export function requirePhp(t, extensions = []) {
  if (result.error?.code === 'ENOENT' && !process.env.CI) {
    t.skip('PHP CLI unavailable; run with PHP installed (required in CI)');
    return false;
  }
  if (result.error || result.status !== 0) {
    throw new Error('PHP CLI prerequisite failed: ' + (result.error || result.stderr || result.status));
  }
  const modules = result.stdout.split(/\r?\n/).map(name => name.trim().toLowerCase());
  for (const extension of extensions) {
    if (!modules.includes(extension.toLowerCase())) {
      throw new Error('PHP CLI requires the ' + extension + ' extension for this test');
    }
  }
  return true;
}
