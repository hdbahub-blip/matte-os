/* The published site: exactly the files learners need, copied from the committed tree.
 * Run: node tests/public-site.js <empty output folder>
 *
 * This is a list of what may go out, not of what must stay in. A new folder or file type
 * is left out until it is added here, and a page that needs it then fails the check below.
 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const FILES = ['index.html', 'uppdatera.html', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png', 'lara/vendor/supabase-LICENSE.txt'];
const FOLDERS = ['affischer', 'css', 'foralder', 'js', 'lara', 'prov', 'smart', 'studera', 'study', 'tabell', 'tillsammans'];
const TYPES = ['.html', '.css', '.js', '.svg', '.png', '.webmanifest'];
const INTERNAL = /(^|\/)(tests?|docs|supabase|dev|node_modules|\.[^/]*)(\/|$)/;

const isPublic = file => FILES.includes(file) ||
  (FOLDERS.includes(file.split('/')[0]) && file.includes('/') && TYPES.includes(path.extname(file)) && !INTERNAL.test(file));

/** Every local file a page, stylesheet, manifest or offline list points at. */
function references(file, text) {
  const found = [], add = (re, base = path.dirname(file)) => { for (const m of text.matchAll(re)) found.push([m[1], base]); };
  if (file.endsWith('.html')) add(/\b(?:src|href)\s*=\s*["']([^"']+)["']/g);
  if (file.endsWith('.css')) add(/(?:url\(\s*|@import\s+)["']?([^"')\s]+)/g);
  if (file.endsWith('.webmanifest')) add(/"(?:src|start_url)"\s*:\s*"([^"]+)"/g);
  if (path.basename(file) === 'sw.js') for (const list of text.matchAll(/const (?:CORE|FILES)\s*=\s*\[([\s\S]*?)\];/g))
    for (const m of list[1].matchAll(/'([^']*)'|"([^"]*)"/g)) found.push([m[1] ?? m[2], path.dirname(file)]);
  return found.filter(([url]) => !/^([a-z][a-z0-9+.-]*:|\/\/|#|\$|\?|$)/i.test(url)).map(([url, base]) => {
    const clean = url.split(/[?#]/)[0], target = path.normalize(path.join(base, clean));
    return clean.endsWith('/') || /^\.*$/.test(clean) ? path.join(target, 'index.html') : target;
  });
}

function build(out, root = ROOT) {
  assert(out && !(fs.existsSync(out) && fs.readdirSync(out).length), 'Give an empty output folder.');
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const files = tracked.filter(isPublic).sort(), hash = crypto.createHash('sha256');
  for (const file of FILES) assert(files.includes(file), 'Public file is missing: ' + file);
  for (const file of files) {
    assert(fs.lstatSync(path.join(root, file)).isFile(), 'Only plain files may be published: ' + file);
    const body = fs.readFileSync(path.join(root, file));
    fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
    fs.writeFileSync(path.join(out, file), body);
    hash.update(file + '\0').update(body).update('\0');
  }
  const missing = [];
  for (const file of files.filter(f => /\.(html|css|js|webmanifest)$/.test(f)))
    for (const target of references(file, fs.readFileSync(path.join(out, file), 'utf8')))
      if (!fs.existsSync(path.join(out, target)) || !fs.statSync(path.join(out, target)).isFile()) missing.push(file + ' -> ' + target);
  assert.deepEqual([...new Set(missing)], [], 'The published pages point at files that are not published');
  return { files, sha: hash.digest('hex') };
}
/** A quality job that "package" does not wait for could fail while the site still goes out. */
function gate(workflow) {
  const jobs = workflow.split(/^jobs:\n/m)[1], names = [...jobs.matchAll(/^  ([a-z0-9-]+):$/gm)].map(m => m[1]);
  const needs = (jobs.match(/^  package:\n[\s\S]*?^    needs: \[([^\]]*)\]/m) || ['', ''])[1].split(',').map(n => n.trim());
  assert.deepEqual(names.filter(n => !['package', 'publish', 'live-acceptance'].includes(n) && !needs.includes(n)), [], 'Quality jobs that can fail without stopping the release');
  assert.match(jobs, /^  publish:\n[\s\S]*?^    needs: package$/m, 'Publishing must wait for the package');
}
module.exports = { build, isPublic, references, gate };

if (require.main === module) {
  gate(fs.readFileSync(path.join(ROOT, '.github/workflows/matte-qa.yml'), 'utf8'));
  const { files, sha } = build(process.argv[2]);
  console.log('PUBLIC SITE PASS ' + files.length + ' files ' + sha);
}
