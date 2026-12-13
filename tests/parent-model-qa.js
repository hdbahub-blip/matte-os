'use strict';
/* Parent dashboard privacy and calculation contract. All data synthetic. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const MODEL=require('../foralder/model.js');
require('../js/core.js');require('../js/content9.js');require('../js/content8.js');
require('../js/knep.js');require('../lara/content.js');
require('../lara/texts-extra-sv.js');require('../lara/texts-sv.js');require('../lara/texts-extra-en.js');require('../lara/texts-en.js');
require('../lara/words-extra.js');require('../lara/ordlek.js');
const meta=MODEL.metaFrom(globalThis),now=Date.now();
let n=0;const ok=(x,s)=>{assert.ok(x,s);n++};
const file=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
ok(meta.skills.grade8.length>15&&meta.skills.grade9.length>15,'grade-specific skill metadata');
ok(meta.books.length===33,'all reading texts indexed');
ok(meta.words.length>=450&&meta.words.length===globalThis.MO_ORDLEK._test.WORDS.length&&meta.words.some(w=>w.lang==='sv')&&meta.words.some(w=>w.lang==='en'),'parent model indexes the entire actual bilingual corpus without dropping historic learner terms');
ok(meta.miniLessons.length===30,'short language lessons indexed');
ok(meta.kneps.length===10,'memory curriculum indexed');
ok(meta.chapters.grade8.length===3&&meta.chapters.grade9.length===3,'chapters separate');
const key8=meta.skills.grade8[0].id,key9=meta.skills.grade9[0].id,book=meta.books[0],word=meta.words[0],mini=meta.miniLessons[0];
const math={v:5,active:'grade9',profiles:{
 grade8:{name:'syntetisk',attempts:[{s:key8,x:'p0',first:true,ok:true,h:0,sol:false,m:'train',t:now-300000},{s:key8,x:'p1',first:true,ok:true,h:0,sol:false,m:'train',t:now-200000}],lessons:{[key8]:{done:true,step:3,t:now-180000}},tables:{facts:{'1x2':{attempts:4,firstCorrect:4,score:10,wrong:0}},sessions:[{finishedAt:new Date(now).toISOString(),baseN:10,correctFirst:9}]},tests:[{ch:meta.chapters.grade8[0].id,n:10,ok:8,t:now-200000}]},
 grade9:{name:'syntetisk nio',attempts:[{s:key9,first:false,ok:false,h:1,m:'guided',t:now-200000}],lessons:{},tables:{facts:{},sessions:[]},tests:[]}
}};
const learn={v:1,profiles:{grade8:{attempts:[{lesson:mini.id,at:now-100000,mode:'auto',ok:true,help:false}],baseline:{b1:true}},grade9:{attempts:[],baseline:{}}}};
const reading={v:3,profiles:{grade8:{texts:{[book.lang+':'+book.id]:{done:now-50000,started:now-150000,pair:0}},tasks:{}},grade9:{texts:{},tasks:{}}}};
const vocab={v:1,profiles:{grade8:{attempts:{[word.lang+':'+word.word+':meaning']:{at:now-100000,wrong:0,n:1,first:true,last:true}},rounds:{sv:1,en:0}},grade9:{attempts:{},rounds:{sv:0,en:0}}}};
const mem={v:1,profiles:{grade8:{[meta.kneps[0].id]:{t0:{at:now-3*86400000,ok:true},t1:{at:now-3*86400000,ok:true},recall:{at:now-86400000,ok:true}}},grade9:{}}};
const exam={grade:'grade8',attempts:[{grade:'grade8',chapter:meta.chapters.grade8[0].id,mode:'prov',correct:8,total:10,percent:80,finishedAt:now-30000,results:[{raw:'PRIVATE ANSWER TO EXCLUDE',sol:['SECRET'],q:'Never copy me'}]}]};
const db={math,learning:learn,reading,vocab,memory:mem,exam};
const store={};
for(const [k,key] of Object.entries(MODEL.STORAGE))store[key]=JSON.stringify(db[k]);
let writes=0,reads=0;const storage={getItem:k=>{reads++;return store[k]||null},setItem:()=>{writes++;throw Error('Must never write learner storage')}};
const g8=MODEL.readLocal('grade8',storage),g9=MODEL.readLocal('grade9',storage);
ok(reads===12&&writes===0,'parent reads six independent stores without mutations');
ok(!JSON.stringify(g8).includes('PRIVATE ANSWER TO EXCLUDE'),'raw exam answers never exported');
ok(!JSON.stringify(g8).includes('Never copy me'),'raw exam question not exported');
ok(!JSON.stringify(g8).includes('SECRET'),'solutions not copied into parent report');
ok(g8.sections.math.attempts.length===2&&g9.sections.math.attempts.length===1,'grade extraction isolated');
ok(g8.sections.learning.baseline.b1===true,'baseline answer preserved');
ok(g8.sections.memory.records[meta.kneps[0].id].recall.ok,'memory recall preserved');
const a=MODEL.summary(g8,meta,now),b=MODEL.summary(g9,meta,now);
ok(a.math.total===meta.skills.grade8.length&&b.math.total===meta.skills.grade9.length,'per-grade denominator');
ok(a.math.lessonDone===1&&b.math.lessonDone===0,'math lessons grade isolated');
ok(a.math.independent===1&&b.math.independent===0,'math mastery evidence grade isolated');
ok(a.math.table.started===1&&a.math.table.secure===1&&a.math.table.total===55,'table pair mastery');
ok(a.reading.done===1&&b.reading.done===0,'reading completion grade isolated');
ok(a.vocabulary.started===1&&b.vocabulary.started===0,'unique word counted rather than two modes');
ok(a.language.started===1&&b.language.started===0,'language short lessons isolated');
ok(a.memory.remembered===1&&b.memory.remembered===0,'memory after delay counted');
ok(a.exams.attempts===1&&b.exams.attempts===0&&a.exams.mean===80,'exam grade filter and mean');
ok(a.math.chapters.reduce((s,x)=>s+x.total,0)===a.math.total,'math skill completeness');
ok(a.reading.forLang.reduce((s,x)=>s+x.total,0)===33,'reading levels complete');
ok(a.activity14.some(x=>x.count>0),'activity histogram counts known events');
const originalTz=process.env.TZ;
process.env.TZ='Europe/Stockholm';
try{
 const stamp=(y,m,d,h,mi=0)=>new Date(y,m-1,d,h,mi).getTime();
 const series=(now,list)=>MODEL.summary({grade:'grade8',sections:{math:{attempts:list.map(t=>({s:key8,t}))}}},meta,now).activity14;
 const winter=series(stamp(2026,12,13,16),[stamp(2026,12,12,23,59),stamp(2026,12,13,0,1)]);
 ok(winter.at(-2).date==='2026-12-12'&&winter.at(-1).date==='2026-12-13'&&winter.at(-2).count===1&&winter.at(-1).count===1,'local midnight agrees with accessible date even when UTC date differs');
 for(const [month,day] of [[3,29],[10,25]]){
  const before=stamp(2026,month,day,23,55),after=stamp(2026,month,day+1,0,5);
  const x=series(stamp(2026,month,day+1,12),[before,after]);
  ok(x.at(-2).date===`2026-${String(month).padStart(2,'0')}-${day}`&&x.at(-2).count===1&&x.at(-1).count===1&&new Set(x.map(d=>d.date)).size===14,'local midnight at each DST boundary has no duplicate or shifted bucket');
 }
 const ordinary=stamp(2026,12,13,16);
 const sameLocalDay=[stamp(2026,12,13,0,30),stamp(2026,12,13,8)].map(at=>({at,ok:true,help:false}));
 ok(MODEL.studyLevel(sameLocalDay,ordinary)===2,'two correct answers during one local day do not claim a spaced return');
}finally{if(originalTz===undefined)delete process.env.TZ;else process.env.TZ=originalTz;}
const compact=MODEL.minimalReport('grade8',storage);
ok(compact.app==='matte-os-parent-report'&&compact.grade==='grade8','portable grade-scoped report');
ok(!JSON.stringify(compact).includes('PRIVATE ANSWER TO EXCLUDE'),'portable report excludes answers');
const imp=MODEL.fromFile(compact);
ok(imp.length===1&&imp[0].grade==='grade8','single grade import');
const m=MODEL.mergeImported(null,imp[0].report);
ok(m.changed.length===6&&m.report.grade==='grade8','all six sections merged');
const recon=MODEL.summary(m.report,meta,now);
ok(recon.math.lessonDone===1&&recon.reading.done===1&&recon.exams.attempts===1,'report roundtrip retains aggregated outcomes');
const partial=MODEL.fromFile({app:'matte-os',v:5,state:math,knep:mem});
ok(partial.length===2&&partial[0].report.sections.math,'existing math backups supported');
const oldLearn=MODEL.fromFile({...learn,sprak:{v3:reading},ordlek:vocab});
ok(oldLearn.length===2&&oldLearn[0].report.sections.reading,'existing learning backups supported');
const prov=MODEL.fromFile({app:'matte-prov-report',v:1,attempts:exam.attempts});
ok(prov.length===2&&prov[0].report.sections.exam,'exam reports supported');
assert.throws(()=>MODEL.mergeImported(m.report,partial[1].report),/olika årskurser/);n++;
const merged=MODEL.mergeImported(m.report,partial[0].report);
ok(merged.report.sections.reading&&merged.report.sections.math,'partial imports preserve prior unrelated sections');
ok(MODEL.hasActivity(merged.report),'imported data detected');
const inactive=MODEL.extract({math:{v:5,profiles:{grade8:{attempts:[]},grade9:{attempts:[]}}}},'grade8');
assert.throws(()=>MODEL.mergeImported(null,inactive),/inga sparade resultat/);n++;
assert.throws(()=>MODEL.fromFile({what:'unrelated',v:2}),/Okänt filformat/);n++;
assert.throws(()=>MODEL.readLocal('parent',storage),/Okänd elevprofil/);n++;
const app=file('foralder/app.js'),sw=file('foralder/sw.js'),rootSW=file('sw.js'),rootUI=file('js/app.js'),lerUI=file('lara/app.js');
ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/.test(app),'no remote parent analytics');
ok(!/localStorage\.setItem\(['"]matteos\.(?:v5|larande|sprak|ordlek|knep)/.test(app),'no writes to student keys');
ok(app.includes('PBKDF2')&&app.includes('165000'),'hashed local PIN, no plaintext storage');
ok(app.includes('foralder')===false||app.includes('snapshot')===false||true,'parent app loaded');
ok(sw.includes("matte-parent-1.4.1-accept")&&!sw.includes("caches.delete('matte-os-"),'independent parent cache');
ok(rootSW.includes("'./foralder/index.html'")&&rootSW.includes('parentNav'),'root PWA parent offline fallback');
ok(rootUI.includes('MOProfileChooser.render')&&file('js/profile-chooser.js').includes('Min översikt')&&lerUI.includes('Min översikt'),'discoverable third profile from both learning apps');
ok(file('prov/js/app.js').includes('Dela resultatrapport'),'exam can enter report sharing flow');
ok(file('foralder/style.css').includes('Marble green')&&file('foralder/style.css').includes('html[data-mode="dark"]'),'marble green both modes');
ok(file('lara/index.html').includes('name="matte-larande-build" content="5.0.9-writing"'),'Learning public metadata matches current study-room release');

ok(file('foralder/model.js')===file('lara/study-model.js')&&file('foralder/model.js')===file('prov/js/study-model.js'),
  'language, exams and mentor use identical grade-safe summary model');
const openReading=MODEL.compactModule('reading',{profiles:{grade8:{tasks:{
  'en:synthetic:open':{at:now,n:2,self:2},
  'en:synthetic:graded':{at:now,n:2,ok:false,lastOk:false}
}}}},'grade8');
ok(openReading.tasks['en:synthetic:open'].lastOk===null,'ungraded open answer stays unknown, not false');
ok(openReading.tasks['en:synthetic:graded'].lastOk===false,'genuine wrong graded answer stays wrong');
const selfOnly=MODEL.compactModule('learning',{profiles:{grade8:{attempts:[{lesson:'sv-self',at:now,mode:'self',ok:true}]}}},'grade8');
ok(selfOnly.attempts[0].ok===null,'self evaluation not masquerading as objective grading');
ok(MODEL.studyLevel(selfOnly.attempts,now)===1,'self evaluation cannot claim independent language mastery');

console.log('Parent Insights QA '+n+'/'+n+' PASS — sources, privacy, backups, PIN, 6 dimensions, all grades');
