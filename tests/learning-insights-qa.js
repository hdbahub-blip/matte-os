/* Matte OS: evidence/step feedback regression, synthetic data only. node tests/learning-insights-qa.js */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=path=>fs.readFileSync(require('node:path').join(__dirname,'..',path),'utf8');
const insights=require('../js/learning-insights.js');
const steps=require('../js/step-coach.js');
const targeted=require('../js/targeted-practice.js');
const math=require('../js/math.js');
const engine=require('../js/engine.js');
const parent=require('../foralder/model.js');
const now=Date.now(),date=t=>new Date(t).toISOString();
function evt(qid,ok,delta,working){return {module:'math',question_id:qid,question_text:'Lös 2(x+3)=16.',is_correct:ok,answered_at:date(now+delta),context:{working:working||[]}};}
const events=[evt('f8-equations:p2',false,-5000,['2x+3=16']),evt('f8-equations:p2',false,-4000),evt('f8-equations:p2',true,-1000,['2x+6=16','2x=10']),evt('f8-equations:p0',true,-1500)];
const r=insights.forMentor(events,now);
assert.equal(r.records,4);assert.equal(r.uniqueQuestions,2);
assert.equal(r.firstCorrect,1);assert.equal(r.lastCorrect,2);
assert.equal(r.priorities.length,1);assert.equal(r.priorities[0].wrong,2);
assert.deepEqual(r.priorities[0].working,['2x+6=16','2x=10']);
const local=[{s:'f8-equations',x:'p2',ok:true,first:false,w:2,m:'solo',t:now}];
const student=insights.forStudent(local,{'f8-equations':{title:'Ekvationer'}},now);
assert.equal(student.state,'practice');assert.equal(student.skillId,'f8-equations');
assert.equal(insights.forStudent([],{},now).state,'empty');
const fixtures=[
 ['Lös 2(x+3)=16.',['2x+6=16','2x=10','x=5'],'consistent'],
 ['Lös 2(x+3)=16.',['2x+3=16'],'deviation'],
 ['Lös x/3+4=10.',['x/3=6','x=18'],'consistent'],
 ['Lös x/3+4=10.',['x/3=8'],'deviation'],
 ['Lös 7-2x=1.',['-2x=-6','x=3'],'consistent'],
 ['Förenkla 6x-2x+5-3.',['4x+2'],'consistent'],
 ['Förenkla 6x-2x+5-3.',['8x+2'],'deviation'],
 ['Förenkla 2x+3x.',['5x²'],'unknown'],
 ['Lös 4x+7=31.',['4x=24','x=6'],'consistent']
];for(const [q,work,want] of fixtures)assert.equal(steps.inspect(q,work).status,want,q);
assert.equal(steps.inspect('Lös 2x=8.',[]).status,'empty');
// Mastery cannot be earned from the same question repeated or just one short session.
const p=engine.prof('grade8');
function a(x,offset,first=true,m='train'){return {s:'f8-equations',x,t:now+offset,ok:true,first,h:0,sol:false,m};}
p.attempts=[a('p0',-1000),a('p0',-900),a('p0',-800),a('p0',-700)];
assert.equal(engine.level('grade8','f8-equations'),2);
p.attempts=[a('p0',-5000),a('p1',-4000),a('p2',-3000),a('p3',-2000)];
assert.equal(engine.level('grade8','f8-equations'),3);
p.attempts=[a('p0',-26*3600000),a('p1',-25*3600000),a('p2',-24*3600000),a('p3',-1000),a('p4',-500)];
assert.equal(engine.level('grade8','f8-equations'),4);
// Parent compact records retain question keys, and level calculation agrees after spaced evidence.
const compact=parent.compactModule('math',{profiles:{grade8:{attempts:p.attempts,lessons:{},tests:[],tables:{}}}},'grade8');
assert.equal(compact.attempts.length,5);assert.equal(compact.attempts[0].x,'p0');

const localHistory=[
 {s:'f8-equations',x:'p1',ok:true,first:false,w:2,m:'solo',t:now-6000},
 {s:'f8-equations',x:'p1',ok:true,first:true,w:0,m:'train',t:now-1000}
];
const stillNeeds=insights.forStudent(localHistory,{'f8-equations':{title:'Ekvationer'}},now);
assert.equal(stillNeeds.state,'practice','A successful retry must not erase the first struggle');
let generated=0;
for(const [id,key] of [['f8-expressions','p0'],['f8-expressions','p3'],['f8-equations','p1'],['f8-equations','p2']]){
 for(let seed=0;seed<200;seed++){
  const item=targeted.make(id,key,seed);assert.ok(item&&item.id);
  assert.equal(math.check(item,String(item.a)).ok,true,'Generated answer must be accepted: '+item.q);
  assert.equal(math.check(item,item.type==='expr'?'100x+1000':String(item.a+1)).ok,false,'Wrong answer must fail: '+item.q);
  generated++;
 }
}
// Existing offline PWAs must cache the exact new script URLs loaded by their HTML.
const entry=read('index.html'),rootSW=read('sw.js'),mentorEntry=read('foralder/index.html'),mentorSW=read('foralder/sw.js');
for(const [file,assets] of [
 [entry,['js/learning-insights.js?v=0.1.0','js/step-coach.js?v=0.1.0','js/targeted-practice.js?v=0.1.0','js/app.js?v=7.0.9-feedback-candidate','css/learner-feedback-20261202.css?v=0.1.0']],
 [rootSW,['js/learning-insights.js?v=0.1.0','js/step-coach.js?v=0.1.0','js/targeted-practice.js?v=0.1.0','js/app.js?v=7.0.9-feedback-candidate','css/learner-feedback-20261202.css?v=0.1.0','foralder/mentor-hub.js?v=1.1.0-feedback-candidate']],
 [mentorEntry,['mentor-hub.js?v=1.1.0-feedback-candidate','js/learning-insights.js?v=0.1.0','css/learner-feedback-20261202.css?v=0.1.0']],
 [mentorSW,['mentor-hub.js?v=1.1.0-feedback-candidate','js/learning-insights.js?v=0.1.0','css/learner-feedback-20261202.css?v=0.1.0']]
])for(const asset of assets)assert(file.includes(asset),'offline release must reference '+asset);

console.log('Targeted practice QA:',generated,'generated tasks with correct/wrong answer checks');


// One question key is not unique across curricula. Never merge math with reading.
const crossArea=[
 {module:'math',question_id:'same',question_text:'Math question',is_correct:false,answered_at:date(now-100000)},
 {module:'math',question_id:'same',question_text:'Math question',is_correct:true,answered_at:date(now-90000)},
 {module:'reading',question_id:'same',question_text:'Reading question',is_correct:false,answered_at:date(now-70000)},
 {module:'vocab',question_id:'word',question_text:'Word question',is_correct:true,answered_at:date(now-60000)},
 {module:'learning',question_id:'open',question_text:'Self-checked',is_correct:null,answered_at:date(now-30000)},
 {module:'exam',question_id:'exam1',question_text:'Maths assessment',is_correct:false,answered_at:date(now-15000)}
];
const cross=insights.forMentor(crossArea,now);
assert.equal(cross.uniqueQuestions,4,'same ID across subjects is not the same question');
assert.equal(cross.records,5,'unassessed self-evaluation must not be included as right or wrong');
assert.equal(cross.modules.length,4,'all assessed curricular modules show separately');
assert.deepEqual(cross.modules.map(x=>x.id).sort(),['exam','math','reading','vocab']);
assert.equal(cross.firstCorrect,1);assert.equal(cross.lastCorrect,2);
assert.equal(cross.priorities[0].module,'exam','most recent unresolved assessed question comes first');
assert.equal(cross.priorities[1].module,'reading','reading issues must not be suppressed by maths');

const uiSource=read('js/app.js');
assert(uiSource.includes('l|run|prov|micro'),'PWA upgrade must defer reload during targeted micro practice');
assert(uiSource.includes('forStudent(E.prof(p).attempts,E.SKILLS)'),
  'home guidance must consume real learner attempts, not the static curriculum profile');

console.log('learning-insights QA: PASS',fixtures.length,'algebra cases, unique-answer/retry and mastery checks');
