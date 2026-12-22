/* Matte OS omnibus entrypoint and route-coverage guard.
 * Ensures every public HTML surface is explicitly in browser route coverage.
 * This is a static coverage contract, NOT proof all interactive subflows work. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function walk(dir=''){
 return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>{
  const rel=dir?dir+'/'+e.name:e.name;
  if(e.isDirectory())return ['.git','node_modules','.cache'].includes(e.name)?[]:walk(rel);
  return e.isFile()&&rel.endsWith('.html')?[rel]:[];
 });
}
const surfaces=[
 ['index.html',''],['study/index.html','study/'],['foralder/index.html','foralder/'],
 ['lara/index.html','lara/'],['lara/dagbok.html','lara/dagbok.html'],['lara/speaking-lab.html','lara/speaking-lab.html'],
 ['lara/debatt.html','lara/debatt.html?lang=sv'],['lara/debatt-arena.html','lara/debatt-arena.html'],['lara/np-muntligt.html','lara/np-muntligt.html'],
 ['prov/index.html','prov/'],['smart/index.html','smart/'],
 ['studera/index.html','studera/'],['tabell/index.html','tabell/'],
 ['tillsammans/index.html','tillsammans/'],['tillsammans/live.html','tillsammans/live.html'],
 ['affischer/index.html','affischer/'],['uppdatera.html','uppdatera.html']
];
const tested=new Set([...read('tests/platform-ux-e2e.js').matchAll(/\['[^']+','([^']*)'\]/g)].map(x=>x[1]));
assert.deepEqual(walk().sort(),surfaces.map(x=>x[0]).sort(),'New/removed HTML needs an explicit, reviewed E2E route');
let checked=0;
for(const [file,route] of surfaces){
 const s=read(file);
 assert(tested.has(route),file+' missing browser entrypoint smoke '+route);
 assert(/<html\b[^>]*lang=(?:"(?:sv|en)"|'(?:sv|en)')/.test(s),file+' missing declared Swedish/English document language');
 assert(/<title>[^<]+<\/title>/i.test(s),file+' needs a meaningful document title');
 assert(/name=["']viewport["']/.test(s),file+' lacks mobile viewport');
 assert(s.includes('unified-student-ui.css'),file+' lacks shared accessible controls');
 assert(s.includes('</html>'),file+' incomplete HTML shell');
 checked++;
}
for(const route of [
 'lara/#/studio/sv','lara/#/studio/en','lara/#/spel',
 'lara/#/studio-game/en/quiz/solo','lara/#/studio-game/en/match/solo',
 'lara/#/studio-game/en/order/solo','lara/#/studio-game/en/talk/solo',
 'lara/debatt.html?lang=en','lara/speaking-lab.html#guide'
])assert(tested.has(route),'Language detail route uncovered: '+route);
const relevant=[
 'js/app.js','lara/app.js','lara/language-studio.js','lara/speaking-play.js',
 'lara/debatt-app.js','prov/js/app.js','smart/smart.js',
 'study/setup.js','foralder/mentor-hub.js','tillsammans/app.js','tillsammans/live-ui.js'
];
for(const file of relevant)assert(fs.existsSync(path.join(root,file)),file+' core workflow missing');
// Separate graded, self-rated and free-form work; never imply an oral/essay grade.
assert(read('lara/app.js').includes('egen bedömning')&&read('lara/language-studio.js').includes('Correct!'),
 'language learning must disclose qualitative vs automatically scored responses');
assert(read('study/learner-feedback.js').includes('const needs=[]'),
 'individual practice suggestions must fairly consider other subjects');
assert(read('js/learning-insights.js').includes('MODULES=Object.freeze'),
 'mentor insight must not be restricted to mathematics');
// Account and mentor bottom dock must land on canonical studio/game paths.
const dock=read('js/ux-nav.js');
for(const route of ['../#/trana','../lara/#/studio/sv','../lara/#/studio/en','../lara/#/spel'])
 assert(dock.includes('href="'+route+'"'),'account/mentor cross-app dock targets '+route);

console.log('OMNISURFACE COVERAGE QA PASS: '+checked+' entrypoints, '+tested.size+' browser journeys; all known learning areas represented');

require('./dagbok-qa.js');
