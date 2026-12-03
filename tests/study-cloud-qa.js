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
 ['lara/index.html','study-cloud.js?v=1.2.6-question-replay'],
 ['lara/np-muntligt.html','study-cloud.js?v=1.2.6-question-replay'],
 ['lara/sw.js','study-cloud.js?v=1.2.6-question-replay'],
 ['prov/index.html','study-cloud.js?v=1.2.6-question-replay'],
 ['prov/sw.js','study-cloud.js?v=1.2.6-question-replay']
])assert(fs.readFileSync(file,'utf8').includes(url),file+' must reference the audited client');

const user='55550000-0000-4000-8000-000000000002';
let n=0;
function store(seed={}){
 const map=new Map(Object.entries(seed));
 return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>{map.set(k,String(v));},removeItem:k=>map.delete(k)};
}
function harness(local,opts={}){
 const sent={events:[],snapshots:[]};
 const p={user_id:user,role:opts.role||'learner',grade:opts.grade||'grade8'};
 let session={user:{id:user}};
 const remote=opts.remote||[];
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
    async upsert(payload){if(opts.uploadFails)return {error:{message:'Syntetiskt nätverksfel'}};sent[table==='study_events'?'events':'snapshots'].push(payload);return {error:null}}
   };
   return q;
  }
 };
 const ctx={
  console,TextEncoder,Uint8Array,Date,Math,JSON,Map,Set,URL,crypto:crypto.webcrypto,
  localStorage:local,navigator:{onLine:opts.online!==false},
  location:{pathname:'/matte-os/',origin:'https://example.test'},
  supabase:{createClient(){return api;}},MO_PARENT_MODEL:opts.noModel?null:MODEL,
  setTimeout(){return 1},clearTimeout(){},
  dispatchEvent(){},CustomEvent:function(){},
 };
 ctx.globalThis=ctx;
 vm.runInNewContext(script,ctx,{filename:'study/cloud.js',timeout:1000});
 return {S:ctx.MO_STUDY,sent,local,ctx};
}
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
 let events=JSON.parse(local.getItem('matteos.study.outbox.v1')).events;
 assert.equal(events.length,1);assert.equal(events[0].answer.value,'Min text');n++;
 await S.flush();
 assert.equal(sent.events.length,1);assert.equal(JSON.parse(local.getItem('matteos.study.outbox.v1')).events.length,0);n++;
 assert.equal(S.info().waiting,0);assert.equal(S.info().status,'synced');n++;
 assert.equal(sent.snapshots.some(x=>x.module==='math'),true);n++;
 const snap=sent.snapshots.find(x=>x.module==='math');
 assert.equal(snap.grade,'grade8');assert.equal(snap.payload.backup.attempts[0].x,'A');n++;
 assert.ok(!JSON.stringify(snap.payload).includes('Privat syster'));n++;
 assert.equal(snap.payload.attempts[0].x,'A');n++; // distinct question key is preserved, raw answers remain excluded
 const m=S.mergeProfile('memory',{}, {records:{'k1':{t0:{at:1762820000000,ok:true}}}});
 assert.equal(m.k1.t0.ok,true);assert.equal(m.records,undefined);n++;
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
 assert.equal(JSON.parse(offline.local.getItem('matteos.study.outbox.v1')).events.length,1);n++;
 assert.equal(offline.S.info().network,false);assert.equal(offline.S.info().waitingAnswers,1);n++;
 const failing=harness(store(),{uploadFails:true});await failing.S.init();
 failing.S.capture({grade:'grade8',module:'reading',question_id:'synthetic-failure',answer:'offline buffered'});
 assert.equal(await failing.S.flush(),false,'failed upload never reports success');n++;
 assert.equal(failing.S.info().status,'pending');assert.equal(failing.S.info().waitingAnswers,1);n++;
 assert.equal(JSON.parse(failing.local.getItem('matteos.study.outbox.v1')).events.length,1,'failed upload stays in outbox');n++;
 const missingModel=harness(store({
   'matteos.study.workspace-owner.v1':user,
   'matteos.v5':JSON.stringify({v:5,active:'grade8',profiles:{grade8:{attempts:[{s:'f8-equations',x:'p1',t:1762820000000,ok:true}],lessons:{}}}})
 }),{noModel:true});
 await missingModel.S.init();
 missingModel.S.syncAll();
 assert.ok(missingModel.S.info().waitingProgress>0,'progress without model is queued');n++;
 assert.equal(await missingModel.S.flush(),false,'cannot claim cloud sync with unavailable compact model');n++;
 assert.equal(missingModel.S.info().status,'pending');n++;
 assert.ok(JSON.parse(missingModel.local.getItem('matteos.study.outbox.v1')).dirty.includes('math'),'missing curriculum model must never clear pending source data');n++;
 console.log('STUDY CLOUD QA PASS '+n+'/'+n+' (role-bound capture, exact private response, offline queue, snapshot, isolate sibling, recovery and rollback checkpoint)');
}
test().catch(e=>{console.error(e);process.exit(1)});
