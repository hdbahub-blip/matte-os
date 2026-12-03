/* Synthetic-only subject wayfinding contract across actual deep learning routes. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../js/wayfind.js'),'utf8');
const env={location:{pathname:'/matte-os/lara/',hash:'#/',search:''},
 document:{documentElement:{dataset:{}},readyState:'loading',addEventListener(){},querySelectorAll(){return[]}},
 localStorage:{getItem(){return null}},MutationObserver:class{observe(){}},
 addEventListener(){},CustomEvent:class{}};
env.window=env;vm.runInNewContext(src,env,{filename:'wayfind.js',timeout:1500});
const classify=(p,h='',q='')=>env.MOWayfind.subject({pathname:'/matte-os/'+p,hash:h,search:q});
const cases=[
 ['','', '', 'home'],['','/#/trana','','math'],
 ['lara/','#/studio/sv','','sv'],['lara/','#/studio/en','','en'],
 ['lara/','#/studio/en/area/writing','','en'],['lara/','#/studio/sv/area/lasa','','sv'],
 ['lara/','#/studio-game/en/quiz/solo','','en'],['lara/','#/studio-game/en/talk/solo','','en'],
 ['lara/','#/studio-game/sv/match/solo','','sv'],['lara/','#/ord/en','','en'],['lara/','#/ord/sv','','sv'],
 ['lara/','#/texter/en','','en'],['lara/','#/texter/sv','','sv'],
 ['lara/','#/korta/en','','en'],['lara/','#/korta/sv','','sv'],
 ['lara/','#/verkstad/en/reading','','en'],['lara/','#/verkstad/sv/reading','','sv'],
 ['lara/','#/spel','','play'],['lara/','#/ordlek','','play'],
 ['lara/','#/lektion/en-grammar','','en'],['lara/','#/lektion/sv-text','','sv'],
 ['lara/debatt.html','','?lang=en','en'],['lara/debatt.html','','?lang=sv','sv'],
 ['lara/np-muntligt.html','','','sv'],
 ['tillsammans/','','','play'],['smart/','','','smart'],
 ['study/','','','account'],['foralder/','','','account'],
 ['prov/','','','math'],['tabell/','','','math'],['affischer/','','','math']
];
let n=0;
for(const [p,h,q,want] of cases){
 const actual=classify(p,h.startsWith('/#')?h.slice(1):h,q);
 assert.equal(actual,want,p+h+q+': expected '+want+' got '+actual);n++;
}
console.log('WAYFIND ROUTE QA '+n+'/'+n+' PASS: deep language/game routes and account identity');
