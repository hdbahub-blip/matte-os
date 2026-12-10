'use strict';
const assert=require('node:assert/strict');
const S8=require('../js/content8.js'),S9=require('../js/content9.js'),E=require('../js/engine.js'),P=require('../prov/js/exam-core.js');
const V=require('../js/question-variants.js'), M=require('../js/math.js');
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
const authored=['f8-formulas','f8-conjugate','f8-factor'];
const excluded=['f8-formulas','f8-factor'];
const retained=['f8-expressions','f8-equations','f8-x-both-sides','f8-parentheses-add','f8-parentheses-multiply','f8-equations-more','f8-equation-problems','f8-conjugate'];
const percent=['s9-percent-share','s9-percent-part','s9-percent-whole','s9-change-factor','s9-repeated-change','s9-percentage-points','s9-percent-problem'];
assert.deepEqual(E.chapterSkills('grade8','f8-alg').map(x=>x.id),retained);
assert.deepEqual(E.chapterSkills('grade9','s9-procent').map(x=>x.id),percent);
assert(S8.some(x=>x.id==='f8-primes'),'prime factorization remains a different skill');
const old={profiles:{grade8:{attempts:authored.map(s=>({s,x:'p0',ok:true})),practiceNext:{'f8-factor':4}}}};
assert.deepEqual(E.sanitize(old).profiles.grade8.attempts,old.profiles.grade8.attempts);
assert.equal(E.sanitize(old).profiles.grade8.practiceNext['f8-factor'],4);

assert.deepEqual(S8.retiredIds,excluded);
for(const sid of excluded){
 assert(!E.SKILLS[sid]);
 assert.equal(E.item(sid,'g'),null);
 assert.deepEqual(E.trainingSet('grade8',{skill:sid}),[]);
 assert.deepEqual(E.soloFresh('grade8',sid),[]);
 assert.equal(E.assessmentQuestion('grade8',sid,'prov'),null);
 assert(E.search('grade8',sid==='f8-factor'?'faktorisera':'formler').every(s=>s.id!==sid));
}
assert(E.search('grade8','konjugatregeln').some(s=>s.id==='f8-conjugate'));
assert(E.item('f8-conjugate','g'));
assert.equal(S8.length+S9.length,61);

for(const [grade,ch,pool,ids,examN] of [['grade8','f8-alg',S8,retained,10],['grade9','s9-procent',S9,percent,9]]){
 const seen=new Set(),add=q=>{const s=V.fingerprint(q);assert(s&&!seen.has(s),'duplicate '+q.q);seen.add(s);};
 for(let attempt=0;attempt<24;attempt++){
   for(const mode of ['diagnos','prov']){
     const run=P.selectRun(pool,ch,mode,attempt,(s,extra)=>E.assessmentQuestion(grade,s.id,mode,extra));
     assert.equal(run.length,mode==='diagnos'?ids.length:examN);
     assert.deepEqual([...new Set(run.map(x=>x.sid))].sort(),ids.slice().sort());
     run.forEach(x=>add(x.item));
   }
   for(const item of E.trainingSet(grade,{chapter:ch}))add(E.item(item.s,item.key));
   for(const q of E.soloFresh(grade,ids[attempt%ids.length]))add(q);
   const guided=E.guidedFresh(grade,ids[attempt%ids.length]);assert(guided);add(guided);
   assert(E.save());E._reset();
 }
}
for(const id of authored){
 const examples=Array.from({length:1326},(_,i)=>V.bank(id,i));
 assert.equal(new Set(examples.map(V.fingerprint)).size,1326);
 for(const q of examples){
   assert(M.check(q,q.a).ok, q.q);
   if(q.type==='num')assert(Math.abs(Function('return '+q.calc)()-q.a)<1e-8,q.q);
 }
}
const fact=V.bank('f8-factor',0);assert(!M.check(fact,'1(6x+9)').ok);
const sid='s9-powers';const pool=new Set();
for(let i=0;i<30;i++)for(const r of E.trainingSet('grade9',{skill:sid,n:20})) {
 const key=V.fingerprint(E.item(r.s,r.key));assert(!pool.has(key));pool.add(key);
}
assert(pool.size>=120);
assert.equal(E.trainingSet('grade9',{skill:sid,n:5}).length,0,'bank exhausted, no recycling');
console.log('GRADE SYLLABUS PASS: 8/10 algebra, 7/9 percent, 96 full assessment runs and mixed modes share a no-repeat bank; 3978 checked authored variants (including archived material).');
