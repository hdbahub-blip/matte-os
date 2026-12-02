/* Synthetic-only mentor multi-learner isolation and fail-closed grade aggregation. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../foralder/cloud-parent.js'),'utf8');
const env={MO_STUDY:{profile:()=>({role:'mentor',user_id:'mentor-A'}),client:()=>null},
 MO_PARENT_MODEL:{},addEventListener:()=>{},dispatchEvent:()=>{},CustomEvent:class{},
 document:{readyState:'loading',addEventListener:()=>{},visibilityState:'visible'},
 console,localStorage:{getItem:()=>null},setInterval:()=>0,clearInterval:()=>{}};
env.window=env;vm.runInNewContext(src,env,{filename:'cloud-parent.js',timeout:1500});
const api=env.MO_STUDY_PARENT,raw=api.info();
raw.links.push({learner_id:'A',mentor_id:'mentor-A',grade:'grade8'},{learner_id:'B',mentor_id:'mentor-A',grade:'grade8'},{learner_id:'C',mentor_id:'mentor-A',grade:'grade9'});
raw.rows.push(
 {learner_id:'A',grade:'grade8',module:'math',payload:{attempts:[{s:'one'}]},updated_at:'2026-12-01T10:00:00Z'},
 {learner_id:'B',grade:'grade8',module:'math',payload:{attempts:[{s:'two'}]},updated_at:'2026-12-01T11:00:00Z'},
 {learner_id:'C',grade:'grade9',module:'math',payload:{attempts:[{s:'three'}]},updated_at:'2026-12-01T12:00:00Z'});
assert.equal(api.reportForGrade('grade8'),null,'grade alone must not combine multiple pupil accounts');
assert.equal(api.reportForLearner('grade8','X'),null,'unknown pupil must not be readable');
const a=api.reportForLearner('grade8','A'),b=api.reportForLearner('grade8','B');
assert.equal(a.sections.math.attempts[0].s,'one');
assert.equal(b.sections.math.attempts[0].s,'two');
assert.equal(api.reportForLearner('grade8','C'),null,'a pupil on another grade is not accessible under grade8');
assert.equal(api.reportForGrade('grade9').sections.math.attempts[0].s,'three','one linked account preserves legacy report');
const hub=require('../foralder/mentor-hub.js');
globalThis.MO_STUDY={profile:()=>({role:'mentor',user_id:'mentor-A'}),info:()=>({connected:true})};
globalThis.MO_STUDY_PARENT={info:()=>({...raw,ready:true}),reportForLearner:(grade,id)=>api.reportForLearner(grade,id)};
globalThis.MO_PARENT_MODEL={summary:report=>({from:report.sections.math?.attempts?.[0]?.s||''}),metaFrom:()=>({})};
const d=hub.live();
assert.equal(d.all.length,3);
assert.equal(hub.byGrade('grade8',d).events.length,0);
assert.equal(hub.byGrade('grade8',d).summary.from,'one');
hub.state.learnerId='B';
assert.equal(hub.byGrade('grade8',d).summary.from,'two');
assert.equal(hub.byGrade('grade8',d).rows.length,1);
assert.equal(hub.byGrade('grade8',d).rows[0].learner_id,'B');
hub.state.learnerId='MALICIOUS';
assert.equal(hub.byGrade('grade8',d).learnerId,'A','unknown learner falls back to authorized first, never unauthorized');
console.log('MENTOR ISOLATION QA PASS: grade fail-closed and per-linked-learner selection');
