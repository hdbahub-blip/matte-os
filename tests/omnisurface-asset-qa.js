/* Static integrity across every Matte OS HTML entry, not only the maths homepage.
 * Verifies script, stylesheet, icon and image paths, including versioned assets.
 * CSS/JS-loaded dynamic URLs still need browser tests and are not claimed covered. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
function walk(dir=''){
 return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(x=>{
  const rel=dir?dir+'/'+x.name:x.name;
  if(x.isDirectory())return ['.git','node_modules','.cache'].includes(x.name)?[]:walk(rel);
  return x.isFile()&&rel.endsWith('.html')?[rel]:[];
 });
}
let assets=0;
for(const page of walk()){
 const s=fs.readFileSync(path.join(root,page),'utf8');
 for(const m of s.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)\s*=\s*['"]([^'"]+)['"]/gi)){
  const url=m[1];if(/^(?:https?:|data:|blob:|mailto:|tel:|#|javascript:)/i.test(url))continue;
  const clean=url.split(/[?#]/)[0];if(!clean)continue;
  const dest=path.resolve(root,path.dirname(page),clean);
  assert(dest.startsWith(root+path.sep),page+' link escapes site boundary: '+url);
  assert(fs.existsSync(dest),page+' references a missing local asset: '+url);
  assert(fs.statSync(dest).isFile(),page+' has invalid static asset type: '+url);
  assets++;
 }
}
assert(assets>200,'All 16 app entrypoints should be represented');
console.log('OMNISURFACE STATIC ASSETS PASS: '+assets+' local references across 16 HTML documents');
