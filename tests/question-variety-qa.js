'use strict';
/* Original question math validation, no student data or production writes. */
const assert=require('node:assert/strict');
const M=require('../js/math.js'),G=require('../js/question-variants.js');
const S8=require('../js/content8.js'),S9=require('../js/content9.js');
const grades={grade8:S8,grade9:S9};
let count=0;const ok=(v,m)=>{assert.ok(v,m);count++};
const solution=x=>x.type==='sci'?{m:String(x.a[0]),e:String(x.a[1])}:
 x.type==='roots'?x.a.map(String).join(' och '):
 x.type==='choice'||x.type==='expr'?String(x.a):
 x.radical?(x.radical[0]===1?'':String(x.radical[0]))+'√'+x.radical[1]:
 x.mustFraction?x.mustFraction.join('/'):String(x.a);
ok(G.ids.length===63&&new Set(G.ids).size===63,'63 distinct supported skills');
for(const [grade,skills] of Object.entries(grades)){
 for(const s of skills){
  ok(G.supports(s.id),grade+' '+s.id+' supports questions');
  const unique=new Set(),firstHundred=new Set();
  for(let i=0;i<145;i++){
   const x=G.make(s.id,i);
   ok(x&&x.skillId===s.id&&x.key==='v'+i&&x.q?.length>10,s.id+' '+i+' valid variant');
   ok(x.lv&&Array.isArray(x.sol)&&x.sol.length>=2,s.id+' '+i+' level and pedagogy');
   unique.add(x.q);
   if(i<100)firstHundred.add(x.q);
   const answer=solution(x);
   const result=M.check(x,answer);
   ok(result.ok,s.id+' v'+i+' expected '+JSON.stringify(answer)+' => '+JSON.stringify(result));
   if(x.type==='num'){
    ok(typeof x.a==='number'&&Number.isFinite(x.a),s.id+' finite answer');
    const actual=Function('"use strict";return ('+x.calc+')')();
    const tol=x.dec!=null?0.51*10**(-x.dec):Math.max(1e-8,Math.abs(actual)*1e-8);
    ok(Math.abs(actual-x.a)<=tol,s.id+' evaluated independent expression at '+i+' '+actual+' != '+x.a);
    ok(!M.check(x,String(x.a+Math.max(1000,Math.abs(x.a)*0.25))).ok,s.id+' rejects materially wrong numeric answer');
   }
   if(x.type==='sci')ok(x.a[0]>=1&&x.a[0]<10,s.id+' canonical scientific format');
  }
  ok(firstHundred.size===100,s.id+' exactly 100 unique question texts in the first 100 variants; got '+firstHundred.size);
  ok(unique.size>=100,s.id+' >=100 genuinely distinct question wordings among first 145; got '+unique.size);
  ok(!G.make(s.id,-1).q.includes('undefined'),s.id+' safe invalid index');
 }
}
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>{store.set(k,String(v));return true;}};
const E=require('../js/engine.js');
for(const grade of ['grade8','grade9']){
 E.state().active=grade;
 const chapter=grades[grade][0].ch;
 const one=E.trainingSet(grade,{chapter,n:5}),two=E.trainingSet(grade,{chapter,n:5});
 ok(one.length===5&&two.length===5,grade+' two complete rounds');
 const ks=new Set(one.map(x=>x.s+':'+x.key));
 ok(one.every(x=>G.supports(x.s)&&x.key.startsWith('v')),grade+' first batch generated');
 ok(two.every(x=>!ks.has(x.s+':'+x.key)),grade+' no exact repeated question when chapter restarted');
 const sid=grades[grade][0].id;
 const solo1=E.soloFresh(grade,sid),solo2=E.soloFresh(grade,sid);
 ok(solo1.length===3&&solo1.every(x=>x.key.startsWith('v')),grade+' fresh lesson exercises');
 ok(solo2.every(x=>!solo1.some(o=>o.key===x.key)),grade+' revisiting same lesson draws unseen variants');
 const n=E.prof(grade).practiceNext[sid];E._reset();ok(E.prof(grade).practiceNext[sid]===n,grade+' unseen cursor survives reload');
}
ok(!G.make('unknown',1),'unknown skill never creates an item');
console.log('QUESTION VARIETY QA '+count+'/'+count+' PASS · 63 topics × 145 mathematical variants');
