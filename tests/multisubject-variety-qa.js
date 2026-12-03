'use strict';
/* Cross-curriculum replay QA: Mathematics, Swedish, English, reading and vocabulary.
   All data are synthetic; no cloud keys, real learner records or auth required. */
const assert=require('node:assert/strict');
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;};
const kv=new Map();
globalThis.localStorage={getItem:k=>kv.get(k)||null,setItem:(k,v)=>{kv.set(k,String(v));return true;}};
globalThis.MOL_ACTIVE=()=> 'grade8';
globalThis.MO_STUDY={canWriteLocal:()=>true,profile:()=>({user_id:'11111111-1111-4111-8111-111111111111'})};
globalThis.MOL_RENDER=()=>{};
const Studio=require('../lara/language-studio.js'),Data=require('../lara/language-studio-content.js');
for(const lang of ['sv','en']){
 const u=Data.units.find(x=>x.lang===lang),route='#/studio/'+lang+'/quiz/'+u.id;
 const q0=Studio.render(route,'grade8'),v0=Studio.quizQuestions(u,'grade8'),d0=Studio._debug().roundStamp;
 ok(q0.includes('data-ls-screen="quiz"')&&d0===0,lang+' first lesson uses authored grade-level quiz');
 Studio.render('#/studio/'+lang+'/unit/'+u.id,'grade8');
 const q1=Studio.render(route,'grade8'),v1=Studio.quizQuestions(u,'grade8'),d1=Studio._debug().roundStamp;
 ok(d1===1&&q1.includes('data-ls-screen="quiz"'),lang+' return increments session cursor');
 ok(!v1.some(q=>v0.some(p=>p.prompt===q.prompt)),lang+' returning to the same module asks new questions');
 for(const q of v1)ok(q.options.length===4&&new Set(q.options).size===4&&q.answer>=0&&q.answer<4,lang+' authored options stay valid');
 Studio.render('#/studio/'+lang+'/unit/'+u.id,'grade8');Studio.render(route,'grade8');
 ok(Studio._debug().roundStamp===2,lang+' third visit continues progression');
 Studio.render(route,'grade9');ok(Studio._debug().roundStamp===0,lang+' independent grade profile');
 const game='#/studio-game/'+lang+'/quiz/solo';
 Studio.render(game,'grade8');const first=Studio.gameDeck(lang,'grade8','quiz').map(x=>x.unit.id);
 Studio.render('#/studio-game/'+lang+'/quiz','grade8');
 Studio.render(game,'grade8');const second=Studio.gameDeck(lang,'grade8','quiz').map(x=>x.unit.id);
 ok(first.length===5&&second.length===5&&!first.some(k=>second.includes(k)),lang+' five new quick-game topics on replay');
 const match='#/studio-game/'+lang+'/match/solo';
 Studio.render(match,'grade8');const m1=Studio.matchDeck(lang,'grade8').map(x=>x.id);
 Studio.render('#/studio-game/'+lang+'/match','grade8');Studio.render(match,'grade8');
 const m2=Studio.matchDeck(lang,'grade8').map(x=>x.id);
 ok(!m1.some(x=>m2.includes(x)),lang+' word matching rotates its actual authored pairs');
 const order='#/studio-game/'+lang+'/order/solo';
 Studio.render(order,'grade8');const a1=Studio.orderDeck(lang,'grade8').map(x=>x.title);
 Studio.render('#/studio-game/'+lang+'/order','grade8');Studio.render(order,'grade8');
 const a2=Studio.orderDeck(lang,'grade8').map(x=>x.title);
 ok(a1.length===3&&a2.length===3&&!a1.some(x=>a2.includes(x)),lang+' three fresh ordered-sequence questions on replay');
}
ok(Data.sequence.sv.length>=12&&Data.sequence.en.length>=12,'16 meaningful new language sequencing questions');
const R=require('../lara/reading-variety.js');
const SV=require('../lara/texts-sv.js'),EN=require('../lara/texts-en.js'),W=require('../lara/sprak.js');
const X=W._test;
let extras=0;
for(const t of [...SV,...EN]){
 const e=R.questions(t),distinct=new Set(e.map(x=>x.id));extras+=e.length;
 ok(e.length>=12&&distinct.size===e.length,t.lang+':'+t.id+' has 12+ unique grounded challenges');
 for(const x of e)ok(x.type==='open'&&x.criteria.length===3&&x.model&&x.ask,'new reading evidence is self-checked, not graded by a fabricated answer');
}
ok(extras>=400,'at least 400 new reading challenges across the real texts, got '+extras);
const t=SV[0],g='grade8',prefix=t.lang+':'+t.id;
const partial=X.empty();
partial.profiles[g].texts[prefix]={started:Date.now()-10000,pair:0};
partial.profiles[g].tasks[prefix+':'+t.tasks[0].id]={at:Date.now()-8000,n:1,mode:'solo',help:false};
X.setStore(partial);
const resumed=X.freshReadDeck(t,g);
ok(resumed.length===10&&!resumed.some(x=>x.id===t.tasks[0].id),'an interrupted reading session resumes with unseen questions');
const state=X.empty();
state.profiles[g].texts[prefix]={started:Date.now()-10000,done:Date.now()-9000,pair:0};
for(const k of t.tasks)state.profiles[g].tasks[prefix+':'+k.id]={at:Date.now()-9000,n:1,mode:'solo',help:false};
X.setStore(state);
const deck1=X.freshReadDeck(t,g);
ok(deck1.length===10&&deck1.every(x=>x.id.startsWith('extra-')),'revisit selects genuinely new questions, not same original ten');
const state2=X.getStore();
for(const k of deck1)state2.profiles[g].tasks[prefix+':'+k.id]={at:Date.now(),n:1,mode:'solo',help:false,self:2};
X.setStore(state2);
const deck2=X.freshReadDeck(t,g);
ok(deck2.length===10&&!deck2.some(x=>deck1.some(y=>y.id===x.id)),'second revisit avoids previous ten as well');
ok(X.tasksFor(t,'guest').length===t.tasks.length,'two-device guest challenge stays identical and assessment-neutral');
const O=require('../lara/ordlek.js'),V=O._test;
ok(V.WORDS.length>=500,'bilingual vocabulary corpus retained');
for(const lang of ['sv','en']){
 const first=V.tasks(lang,'sentence',false).map(x=>x.w.word);
 V.begin(lang,'sentence',false);
 const second=V.tasks(lang,'sentence',false).map(x=>x.w.word);
 ok(first.length===10&&second.length===10&&!first.some(x=>second.includes(x)),lang+' new vocabulary round excludes the last ten words');
}
ok(V.get().profiles.grade9.rounds.sv===0,'other grade never inherits vocabulary exposure');
console.log('MULTISUBJECT VARIETY QA '+checks+'/'+checks+' PASS · '+extras+' extra reading prompts');
