/**
 * One content-derived cache key for the managed static assets.
 * The HTML stays static and deployable without Node. Run --write after editing
 * a managed asset; CI uses --check and never edits files.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = fileURLToPath(new URL('..', import.meta.url));
export const managedAssets = Object.freeze([
  '/sitewide/css/baseline-sitewide.css',
  '/sitewide/css/baseline-themes.css',
  '/sitewide/css/baseline-recipes.css',
  '/sitewide/css/baseline-gradient-alignment.css',
  '/sitewide/js/baseline-shared.js',
  '/sitewide/js/baseline-ingredient-profiles.js',
  '/sitewide/js/baseline-recipe-overview.js',
  '/systems/baseline-food-approach/css/baseline-food-approach.css',
  '/systems/baseline-food-approach/css/baseline-diet-log.css',
  '/systems/baseline-food-approach/js/baseline-diet-log.js',
  '/systems/baseline-food-approach/js/food-data-service.js',
  '/systems/baseline-massage/css/baseline-massage.css',
  '/systems/baseline-massage/js/baseline-massage-persistence.js',
  '/systems/baseline-badminton-session/css/baseline-badminton-session.css',
  '/systems/baseline-natural-skincare/css/baseline-natural-skincare.css',
  '/systems/baseline-fitness/css/baseline-fitness.css',
  '/systems/baseline-fitness/css/fitness-routine-workspace.css',
  '/systems/baseline-fitness/js/baseline-fitness-app.js',
  '/systems/baseline-fitness/js/fitness-routine-workspace-v2.js',
  '/systems/baseline-recreation/js/baseline-recreation-core.js',
  '/systems/baseline-recreation/js/baseline-recreation.js',
  '/systems/baseline-recreation/puzzles/shared/js/puzzles-library.js'
]);

export function versionedAssetUrl(asset, root = repoRoot) {
  if (!managedAssets.includes(asset)) throw new Error('Unmanaged shared asset: ' + asset);
  const bytes = fs.readFileSync(path.join(root, asset.slice(1)));
  return asset + '?v=sha256-' + createHash('sha256').update(bytes).digest('hex').slice(0, 16);
}

const skipDirectories = new Set(['food-library', 'node_modules', 'vendor', 'rules', 'docs', 'tests', 'migration']);
const sourceExtensions = new Set(['.html', '.php', '.css', '.js', '.mjs']);
function* sources(root, relative) {
  const absolute = path.join(root, relative);
  if (!fs.existsSync(absolute)) return;
  const stat = fs.lstatSync(absolute);
  if (stat.isSymbolicLink()) return;
  if (stat.isFile()) {
    if (sourceExtensions.has(path.extname(relative))) yield relative;
    return;
  }
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    if (entry.isSymbolicLink() || (entry.isDirectory() && skipDirectories.has(entry.name))) continue;
    yield* sources(root, path.join(relative, entry.name));
  }
}

// Project the same controls used by the runtime into every public banner.
// Keep the existing per-page navigation, key and Home's audio exclusion.
function renderBanner(source, runtime) {
  if(!source.includes('class="bl-homebar-right"')) return source;
  const icon = name => runtime.match(new RegExp("const BASELINE_"+name+"_ICON_SVG = '([^']+)';"))[1];
  const mobile = runtime.match(/toggle\.innerHTML = '([^'\n]+Site controls<\/span>)';/)[1];
  const button = (id,label,aria=label) =>
    `<button id="bl-${id}-toggle" class="bl-mini-btn" type="button" aria-label="${aria}" aria-expanded="false"><span class="bl-btn-icon" aria-hidden="true">${icon(id.toUpperCase())}</span><span class="bl-btn-label">${label}</span></button>`;
  const menu = `<div class="bl-mobile-actions"><button type="button" id="bl-mobile-actions-toggle" class="bl-mini-btn bl-mobile-actions-toggle" aria-label="Open site controls" aria-haspopup="menu" aria-expanded="false" aria-controls="bl-mobile-actions-menu">${mobile}</button><div id="bl-mobile-actions-menu" class="bl-mobile-actions-menu" role="menu" hidden></div></div>`;
  const controls = (source.includes('id="bl-beats-toggle"') ? button('beats','Binaural') : '') +
    (source.match(/<button id="bl-voice-toggle"[^>]*>[\s\S]*?<\/button>/)?.[0] || '') +
    button('contact','Contact','Contact Baseline Lifestyle') + button('auth','Account') + menu;
  const spacer = source.includes('class="bl-top-header"') ? '' : '<div class="bl-homebar-spacer" aria-hidden="true"></div>';
  const pattern=/(?:<div class="bl-homebar-spacer"[^>]*><\/div>\s*)?(<div class="bl-homebar-right"[^>]*>)\s*(?:<button\b[^>]*>[\s\S]*?<\/button>\s*)+(?:<div class="bl-mobile-actions">[\s\S]*?<\/div><\/div>)?<\/div>/;
  if(!pattern.test(source)) throw new Error('Unrecognised banner controls');
  // Use the active menu link as the label, including on narrow screens.
  const current = source.match(/<a\b[^>]*aria-current="page"[^>]*>([^<]+)<\/a>/)?.[1];
  if(current && !source.includes('data-protected-current-section')){
    source=source.replace(/(<button\b[^>]*id="bl-pages-toggle"[^>]*>)[\s\S]*?<\/button>/,
      (_,tag)=>tag+'<span class="bl-pages-label">'+current+'</span><span class="bl-pages-caret" aria-hidden="true">▾</span></button>');
  }
  return source.replace(pattern,(_,opening)=>spacer+opening+controls+'</div>');
}

export function syncSharedAssets(root = repoRoot, { write = false } = {}) {
  const expected = new Map(managedAssets.map(asset => [asset, versionedAssetUrl(asset, root)]));
  const runtime = fs.readFileSync(path.join(root,"sitewide/js/baseline-shared.js"),"utf8");
  const alternatives = managedAssets.map(asset => asset.replaceAll('.', '\\.')).join('|');
  // Match complete quoted static URLs only. Other query contracts and API URLs
  // are untouched. Managed asset references must not carry extra parameters.
  const reference = new RegExp('(["\'])(' + alternatives + ')([^"\']*)\\1', 'g');
  const changes = [];
  const pending = new Map();
  const counts = new Map(managedAssets.map(asset => [asset, 0]));
  for (const entry of ['index.html', 'index', 'sitewide', 'systems']) {
    for (const file of sources(root, entry)) {
      const absolute = path.join(root, file);
      const source = fs.readFileSync(absolute, 'utf8');
      const markup = /\.(html|php)$/.test(file) ? renderBanner(source,runtime) : source;
      const updated = markup.replace(reference, (match, quote, asset, suffix) => {
        if (suffix && !/^\?v=[a-zA-Z0-9_-]+$/.test(suffix)) {
          throw new Error(file + ': invalid shared asset query: ' + asset + suffix);
        }
        if (managedAssets.includes('/' + file.split(path.sep).join('/'))) {
          throw new Error(file + ': managed assets must not embed another managed asset URL');
        }
        counts.set(asset, counts.get(asset) + 1);
        return quote + expected.get(asset) + quote;
      });
      if (updated === source) continue;
      changes.push(file);
      pending.set(absolute, updated);
    }
  }
  for (const [asset, count] of counts) {
    if (!count) throw new Error('No consumers found for ' + asset);
  }
  if (write) for (const [absolute, updated] of pending) fs.writeFileSync(absolute, updated);
  return { changes: changes.sort(), counts, expected };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2] || '--check';
  if (!['--check', '--write'].includes(mode)) throw new Error('Usage: node tools/shared-asset-versions.mjs [--check|--write]');
  const result = syncSharedAssets(repoRoot, { write: mode === '--write' });
  for (const [asset, count] of result.counts) console.log(count + ' consumer(s): ' + result.expected.get(asset));
  if (result.changes.length) {
    console.log((mode === '--write' ? 'Updated' : 'Stale shared asset URLs in') + ' ' + result.changes.length + ' source file(s):');
    for (const file of result.changes) console.log('  ' + file);
    if (mode === '--check') {
      console.error('Run npm run assets:sync and commit the generated URL changes with the asset edit.');
      process.exitCode = 1;
    }
  } else {
    console.log('Shared asset versions are current.');
  }
}
