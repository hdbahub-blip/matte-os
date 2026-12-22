/* Offline release contract, shared by every cache-version check.
 *
 * The tests used to repeat the exact release strings of one day. That failed on
 * every correct version bump and never noticed the real fault: precached content
 * that changes while the cache version stays the same. The exam worker answers from
 * its cache first, so returning learners keep old files; the other two are network
 * first and show old files offline. tests/release-lock.json records version + content per worker:
 *   content changed, version not changed  -> fail (bump VERSION/CACHE in the worker)
 *   version changed, lock not refreshed   -> fail (run this file with --update)
 *   precached file missing                -> fail
 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..'), LOCK = path.join(__dirname, 'release-lock.json');
const WORKERS = { root: ['sw.js', ''], learning: ['lara/sw.js', 'lara'], exam: ['prov/sw.js', 'prov'] };

function inspect(name, root = ROOT) {
  const [file, base] = WORKERS[name], source = fs.readFileSync(path.join(root, file), 'utf8');
  const version = (source.match(/const (?:VERSION|CACHE)\s*=\s*'([^']+)'/) || [])[1];
  const list = (source.match(/const (?:CORE|FILES)\s*=\s*\[([\s\S]*?)\];/) || [])[1];
  assert(version && list, file + ': version or precache list not found');
  const urls = [...list.matchAll(/'([^']*)'|"([^"]*)"/g)].map(m => m[1] ?? m[2]);
  assert(urls.length > 5, file + ': precache list looks empty');
  const hash = crypto.createHash('sha256');
  for (const url of urls) {
    let target = path.join(root, base, url.split(/[?#]/)[0]);
    if (url.split(/[?#]/)[0].endsWith('/')) target = path.join(target, 'index.html');
    assert(fs.existsSync(target), file + ' precaches a missing file: ' + url);
    hash.update(url + '\0').update(fs.readFileSync(target)).update('\0');
  }
  return { version, files: urls.length, content: hash.digest('hex') };
}
function verify(name) {
  const now = inspect(name), locked = JSON.parse(fs.readFileSync(LOCK, 'utf8'))[name], file = WORKERS[name][0];
  assert(locked, 'release-lock.json has no entry for ' + name);
  if (now.content !== locked.content) assert.notEqual(now.version, locked.version,
    file + ': precached content changed but the cache version did not. Returning learners can get old files.');
  assert.deepEqual(now, locked, file + ': released version and lock differ. Run: node tests/release-version.js --update');
  return now.version;
}
/** Cache name as the browser sees it. */
const cacheName = name => (name === 'root' ? 'matte-os-' : '') + verify(name);
module.exports = { inspect, verify, cacheName, WORKERS };

if (require.main === module) {
  if (process.argv.includes('--update')) {
    const old = fs.existsSync(LOCK) ? JSON.parse(fs.readFileSync(LOCK, 'utf8')) : {}, next = {};
    for (const name of Object.keys(WORKERS)) {
      next[name] = inspect(name);
      if (old[name] && old[name].content !== next[name].content) assert.notEqual(next[name].version, old[name].version,
        WORKERS[name][0] + ': bump the cache version before refreshing the lock.');
    }
    fs.writeFileSync(LOCK, JSON.stringify(next, null, 2) + '\n');
  }
  for (const name of Object.keys(WORKERS)) console.log('RELEASE LOCK PASS ' + name + ' ' + verify(name));
}
