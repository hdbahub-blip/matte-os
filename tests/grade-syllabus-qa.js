'use strict';
const assert=require('node:assert/strict');
const S8=require('../js/content8.js'),S9=require('../js/content9.js'),E=require('../js/engine.js'),P=require('../prov/js/exam-core.js');
const excluded=['f8-formulas','f8-conjugate','f8-factor'];
const retained=['f8-expressions','f8-equations','f8-x-both-sides','f8-parentheses-add','f8-parentheses-multiply','f8-equations-more','f8-equation-problems'];
const percent=['s9-percent-share','s9-percent-part','s9-percent-whole','s9-change-factor','s9-repeated-change','s9-percentage-points','s9-percent-problem'];
assert.deepEqual(E.chapterSkills('grade8','f8-alg').map(x=>x.id),retained);
assert.deepEqual(E.chapterSkills('grade9','s9-procent').map(x=>x.id),percent);
assert(S8.some(x=>x.id==='f8-primes'),'prime factorization in Tal is independent of algebraic factoring');
for(const sid of excluded){
  assert(!E.SKILLS[sid]);
  assert.equal(E.item(sid,'g'),null);
  assert.deepEqual(E.trainingSet('grade8',{skill:sid}),[]);
  assert.deepEqual(E.soloFresh('grade8',sid),[]);
}
for(const [grade,ch,pool,ids] of [['grade8','f8-alg',S8,retained],['grade9','s9-procent',S9,percent]]){
 for(let attempt=0;attempt<80;attempt++){
  for(const mode of ['diagnos','prov']){
   const run=P.selectRun(pool,ch,mode,attempt);
   assert.equal(run.length,mode==='diagnos'?7:9);
   assert.deepEqual([...new Set(run.map(x=>x.sid))].sort(),ids.slice().sort());
  }
  for(const q of [...E.trainingSet(grade,{chapter:ch}),...E.testSet(grade,ch)])assert(ids.includes(q.s));
 }
}
const history={profiles:{grade8:{attempts:excluded.map(s=>({s,x:'p0',ok:true})),practiceNext:{'f8-factor':4}}}};
const restored=E.sanitize(history).profiles.grade8;
assert.deepEqual(restored.attempts,history.profiles.grade8.attempts);
assert.equal(restored.practiceNext['f8-factor'],4);
for(const term of ['formler','konjugatregeln','faktorisera']){
  assert(E.search('grade8',term).every(x=>!excluded.includes(x.id)));
}
console.log('GRADE SYLLABUS PASS: 7 algebra and 7 percent topics, 320 diagnosis/exam draws, mixed training, preserved history.');
