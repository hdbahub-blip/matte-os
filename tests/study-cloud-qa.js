'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');
const MODEL=require('../foralder/model.js');
const script=fs.readFileSync('study/cloud.js','utf8');
// All subjects and the exam share one audited security/sync implementation.
// Three physical PWA copies exist because each offline scope is independent.
// Every byte must match the canonical security/sync implementation.
for(const copy of ['lara/study-cloud.js','prov/js/study-cloud.js','foralder/study-cloud.js'])
 assert.equal(fs.readFileSync(copy,'utf8'),script,copy+' must match canonical Study Cloud');
for(const [file,url] of [
 ['lara/index.html','study-cloud.js?v=1.4.0-account-sync'],
 ['lara/np-muntligt.html','study-cloud.js?v=1.4.0-account-sync'],
 ['lara/sw.js','study-cloud.js?v=1.4.0-account-sync'],
 ['prov/index.html','study-cloud.js?v=1.4.0-account-sync'],
 ['prov/sw.js','study-cloud.js?v=1.4.0-account-sync']
])assert(fs.readFileSync(file,'utf8').includes(url),file+' must reference the audited client');

const user='55550000-0000-4000-8000-000000000002';
let n=0;
function store(seed={}){
 const map=new Map(Object.entries(seed));
 return {map,get length(){return map.size},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>{map.set(k,String(v));},removeItem:k=>map.delete(k)};
}
function harness(local,opts={}){
 const sent={events:[],snapshots:[]};
 const p={user_id:user,role:opts.role||'learner',grade:opts.grade||'grade8'};
 let session={user:{id:user}};
 const remote=opts.remote||[];
 const listeners={},docListeners={};
 const api={
  auth:{
   async getSession(){return {data:{session}};},
   onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}};},
   async signOut(){session=null;return {error:null};}
  },
  from(table){
   const q={
    select(){return q},eq(){return q},order(){return q},
    async maybeSingle(){return {data:table==='study_profiles'?p:null,error:null}},
    async limit(){return {data:remote,error:null}},
    async upsert(payload,options){if(opts.uploadFails)return {error:{message:'Syntetiskt nätverksfel'}};if(opts.beforeUpload)await opts.beforeUpload(table,payload,options);sent[table==='study_events'?'events':'snapshots'].push(payload);return {error:null}}
   };
   return q;
  }
 };
 const ctx={
  console,TextEncoder,Uint8Array,Date,Math,JSON,Map,Set,URL,crypto:crypto.webcrypto,
  localStorage:local,navigator:{onLine:opts.online!==false},
  location:{pathname:opts.path||'/matte-os/',hash:opts.hash||'',origin:'https://example.test'},
  performance:{now:()=>opts.time?.()??0},addEventListener:(name,fn)=>{listeners[name]=fn},
  supabase:{createClient(){return api;}},MO_PARENT_MODEL:opts.noModel?null:MODEL,
  setTimeout(){return 1},clearTimeout(){},
  dispatchEvent(){},CustomEvent:function(){},
 };
 if(opts.document)ctx.document={visibilityState:"visible",hasFocus:()=>true,addEventListener:(name,fn)=>{docListeners[name]=fn}};
 ctx.globalThis=ctx;
 vm.runInNewContext(script,ctx,{filename:'study/cloud.js',timeout:1000});
 return {S:ctx.MO_STUDY,sent,local,ctx,listeners,docListeners};
}
const queuedEvents=local=>[...local.map].filter(([k])=>k.startsWith('matteos.study.outbox.v2.'+user+'.e.')).map(([,v])=>JSON.parse(v));
async function test(){
 let local=store({
 'matteos.study.workspace-owner.v1':user,
 'matteos.v5':JSON.stringify({v:5,active:'grade8',profiles:{
  grade8:{name:'Elev',attempts:[{s:'f8-fractions',x:'A',t:1762820000000,first:true,ok:true}],lessons:{},tests:[],tables:{facts:{},sessions:[]}},
  grade9:{name:'Privat syster',attempts:[{s:'s9-geometry',x:'B',t:1762820000000,ok:true}]}}}),
 'matteos.sprak.v3':JSON.stringify({v:3,profiles:{grade8:{tasks:{},texts:{}},grade9:{tasks:{},texts:{}}}})
 });
 const {S,sent}=harness(local);
 await S.init();assert.equal(S.profile().grade,'grade8');n++;
 S.syncAll(); // Only a previously verified owner can explicitly sync this workspace.
 assert.ok(S.info().waitingProgress>=1,'dirty progress must show as pending before upload');n++;
 assert.equal(S.capture({grade:'grade9',module:'reading',question_id:'blocked',answer:'Other pupil'}),false);n++;
 assert.equal(S.capture({grade:'grade8',module:'reading',question_id:'sv:buss:q1',
   answer:'Min text',question_text:'Vad hände?',passage_title:'Bussen 07.42',passage_text:'En liten text',solution_text:'Svar'}),true);n++;
 assert.equal(S.capture({grade:'grade8',module:'invalid',question_id:'id',answer:'x'}),false);n++;
 assert.equal(S.info().waitingAnswers,1);assert.equal(S.info().waiting,1+S.info().waitingProgress,'answer and progress both count as pending');n++;
 let events=queuedEvents(local);
 assert.equal(events.length,1);assert.equal(events[0].answer.value,'Min text');n++;
 await S.flush();
 assert.equal(sent.events.length,1);assert.equal(queuedEvents(local).length,0);n++;
 assert.equal(S.info().waiting,0);assert.equal(S.info().status,'synced');n++;
 assert.equal(sent.snapshots.some(x=>x.module==='math'),true);n++;
 const snap=sent.snapshots.find(x=>x.module==='math');
 assert.equal(snap.grade,'grade8');assert.equal(snap.payload.backup.attempts[0].x,'A');n++;
 assert.ok(!JSON.stringify(snap.payload).includes('Privat syster'));n++;
 assert.equal(snap.payload.attempts[0].x,'A');n++; // distinct question key is preserved, raw answers remain excluded
 const m=S.mergeProfile('memory',{}, {records:{'k1':{t0:{at:1762820000000,ok:true}}}});
 assert.equal(m.k1.t0.ok,true);assert.equal(m.records,undefined);n++;
 const orderA={t:1762820000000,x:'same',detail:{b:2,a:1}}, orderB={detail:{a:1,b:2},x:'same',t:1762820000000};
 const once=S.mergeProfile('math',{attempts:[orderA]},{attempts:[orderB]}).attempts;
 assert.equal(once.length,1,'same historical attempt after SQL JSONB reordering');n++;
 const batch=Array.from({length:3000},(_,i)=>({t:1000+i,x:'old-'+i}));
 const capped=S.mergeProfile('math',{attempts:batch},{attempts:[{t:1,x:'earliest'}]}).attempts;
 assert.equal(capped.length,3000);assert.equal(capped.at(-1).x,'old-2999');assert.equal(capped[0].x,'old-0');n++;
 const copy=JSON.parse(local.getItem('matteos.v5'));
 const cloudBackup={attempts:[{s:'f8-fractions',x:'C',t:1762821000000,first:false,ok:false}],
 lessons:{},tables:{facts:{},sessions:[]},name:'Elev'};
 const recovered=harness(local,{remote:[{grade:'grade8',module:'math',payload:{backup:cloudBackup}}]});
 await recovered.S.init();
 await recovered.S.flush();
 const out=await recovered.S.recover();
 assert.ok(out.parts.includes('math'));n++;
 const newer=JSON.parse(local.getItem('matteos.v5'));
 assert.deepEqual(newer.profiles.grade9,copy.profiles.grade9);n++;
 assert.equal(newer.profiles.grade8.attempts.some(x=>x.x==='C'),true);n++;
 assert.ok([...local.map.keys()].some(k=>k.startsWith('matteos.study.pre-restore.')));n++;
 const offline=harness(store(),{online:false});
 await offline.S.init();
 offline.S.capture({grade:'grade8',module:'learning',question_id:'written',answer:'Offline'});
 await offline.S.flush();
 assert.equal(offline.sent.events.length,0);n++;
 assert.equal(queuedEvents(offline.local).length,1);n++;
 assert.equal(offline.S.info().network,false);assert.equal(offline.S.info().waitingAnswers,1);n++;
 const failing=harness(store(),{uploadFails:true});await failing.S.init();
 failing.S.capture({grade:'grade8',module:'reading',question_id:'synthetic-failure',answer:'offline buffered'});
 assert.equal(await failing.S.flush(),false,'failed upload never reports success');n++;
 assert.equal(failing.S.info().status,'pending');assert.equal(failing.S.info().waitingAnswers,1);n++;
 assert.equal(queuedEvents(failing.local).length,1,'failed upload stays in outbox');n++;
 const missingModel=harness(store({
   'matteos.study.workspace-owner.v1':user,
   'matteos.v5':JSON.stringify({v:5,active:'grade8',profiles:{grade8:{attempts:[{s:'f8-equations',x:'p1',t:1762820000000,ok:true}],lessons:{}}}})
 }),{noModel:true});
 await missingModel.S.init();
 missingModel.S.syncAll();
 assert.ok(missingModel.S.info().waitingProgress>0,'progress without model is queued');n++;
 assert.equal(await missingModel.S.flush(),false,'cannot claim cloud sync with unavailable compact model');n++;
 assert.equal(missingModel.S.info().status,'pending');n++;
 assert.ok(missingModel.S.info().waitingProgress,'missing curriculum model must never clear pending source data');n++;
 // The same account can work in separate tabs while offline; another pupil cannot write this queue.
 const shared=store({'matteos.study.workspace-owner.v1':user});
 const first=harness(shared,{online:false}),second=harness(shared,{online:false});
 await first.S.init();await second.S.init();
 const item=(id)=>({grade:'grade8',module:'math',question_id:id,answer:'syntetiskt svar'});
 assert(first.S.capture(item('tab-first'))&&second.S.capture(item('tab-second')));
 assert.equal(first.S.info().waitingAnswers,2);
 first.ctx.navigator.onLine=true;
 assert(await first.S.flush());
 assert.equal(first.sent.events.flat().length,2);
 assert.equal(second.S.info().waitingAnswers,0);n++;
 // A dirty revision recorded after the snapshot request must survive its earlier acknowledgement.
 const pendingLocal=store({'matteos.study.workspace-owner.v1':user,'matteos.v5':JSON.stringify(copy)});
 let racing;
 const racingOpts={beforeUpload:async table=>{
  if(table==='study_snapshots'&&racingOpts.beforeUpload){
   racingOpts.beforeUpload=null;
   const raw=JSON.parse(pendingLocal.getItem('matteos.v5'));
   raw.profiles.grade8.attempts.push({s:'f8-fractions',x:'NEW',t:1762822000000,ok:true});
   pendingLocal.setItem('matteos.v5',JSON.stringify(raw));
   assert(racing.S.markDirty('math'));
  }
 }};
 racing=harness(pendingLocal,racingOpts);await racing.S.init();
 assert.equal(await racing.S.flush(),false);assert.equal(racing.S.info().waitingProgress,1);
 assert(await racing.S.flush());
 assert(racing.sent.snapshots.filter(x=>x.module==='math').at(-1).payload.backup.attempts.some(x=>x.x==='NEW'));n++;
 // Previously recorded events retain IDs/dates and the old queue is filtered by owner.
 const oldA={event_id:'50000000-0000-4000-8000-000000000001',learner_id:user,grade:'grade8',module:'math',question_id:'old',answered_at:'2026-12-01T10:00:00Z'};
 const other={...oldA,event_id:'50000000-0000-4000-8000-000000000003',learner_id:'50000000-0000-4000-8000-000000000004'};
 const historical=harness(store({'matteos.study.workspace-owner.v1':user,'matteos.study.outbox.v1':JSON.stringify({events:[oldA,other],dirty:[]})}));
 await historical.S.init();assert(await historical.S.flush());
 assert.equal(historical.sent.events[0][0].answered_at,oldA.answered_at);
 assert.deepEqual(JSON.parse(historical.local.getItem('matteos.study.outbox.v1')).events,[other]);n++;
 // Changing device retains trusted signed-in progress; only the correct grade merges.
 const auth={'matteos-study-auth-v1':JSON.stringify({user:{id:user}})};
 const fresh=harness(store(auth),{document:true,path:'/matte-os/study/',remote:[
  {device_id:'90000000-0000-4000-8000-000000000001',grade:'grade8',module:'math',payload:{backup:cloudBackup}},
  {device_id:'90000000-0000-4000-8000-000000000001',grade:'grade9',module:'math',payload:{backup:{attempts:[{s:'s9-geometry',x:'OTHER'}]}}}
 ]});
 await fresh.S.init();
 await fresh.S.refresh(); // synchronize the connector if account mount already started init
 const b=JSON.parse(fresh.local.getItem('matteos.v5'));
 assert.equal(b.profiles.grade8.attempts[0].x,'C');
 assert.equal(JSON.stringify(b).includes('OTHER'),false);
 assert.equal(fresh.sent.snapshots.length,0,'cross-device restore must not echo remote progress as new activity');n++;
 // With no SDK online, a positively owned cached session can still queue and resume.
 let t=10;
 const wake=harness(store({...auth,'matteos.study.workspace-owner.v1':user,'matteos.study.identity.v1':JSON.stringify({user_id:user,grade:'grade8',role:'learner'})}),{document:true,online:false,path:'/matte-os/lara/',time:()=>t});
 assert.equal(wake.S.profile(),null);
 assert(wake.S.beginActivity('grade8','math','timed'));t=2010;
 wake.listeners.pointerdown();t=3010;
 wake.ctx.document.visibilityState='hidden';wake.docListeners.visibilitychange();t=103010;
 assert(wake.S.capture(item('timed')));
 assert(wake.S.capture(item('untimed')));
 wake.ctx.navigator.onLine=true;await wake.listeners.online();assert(await wake.S.flush());
 const recorded=wake.sent.events.flat();
 assert.equal(recorded.find(x=>x.question_id==='timed').context.active_ms,3000);
 assert.equal(recorded.find(x=>x.question_id==='untimed').context.active_ms,undefined);n++;
 let x=1000;
 const exam=harness(store(),{time:()=>x});await exam.S.init();
 const code='run:1762820000000:algebra:diagnos';
 assert(exam.S.beginActivity('grade8','exam',code));x=4000;
 assert(exam.S.capture({grade:'grade8',module:'exam',question_id:'run-1',activity_key:code,activity_scope:'exam'}));
 assert(exam.S.capture({grade:'grade8',module:'exam',question_id:'run-2'}));
 const times=queuedEvents(exam.local).map(e=>[e.context.active_ms,e.context.activity_scope]);
 assert.deepEqual(times,[[3000,'exam'],[undefined,undefined]]);n++;
 console.log('STUDY CLOUD QA PASS '+n+'/'+n+' (role-bound capture, exact private response, offline queue, snapshot, isolate sibling, recovery and rollback checkpoint)');
}
test().catch(e=>{console.error(e);process.exit(1)});
