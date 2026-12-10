/* Matte OS Study Cloud · 1.0. Authenticated learning telemetry, never anonymous uploads.
 * A learner only uploads records explicitly belonging to their signed-in grade.
 * Server RLS decides who can read data, never a query parameter or local parent PIN.
 * On-device data remains authoritative while offline; changes queue until confirmed.
 */
(function(root,factory){
 const api=factory(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.MO_STUDY=api;
})(typeof window==='undefined'?globalThis:window,function(root){
'use strict';
const CONFIG={url:'https://bjyahpcpthumpbktrxnc.supabase.co',key:'sb_publishable_8ABjgJyALEIqAIT7LjMHeg_AXlyzAzB'};
const VERSION='1.4.0',CACHE='matteos.study.identity.v1',OUTBOX='matteos.study.outbox.v1',DEVICE='matteos.study.device.v1';
const GRADES=['grade8','grade9'],PARTS={math:'matteos.v5',reading:'matteos.sprak.v3',learning:'matteos.larande.v1',vocab:'matteos.ordlek.v1',memory:'matteos.knep.v1',exam:'matte-prov-v1'};
const safe=x=>{try{return JSON.parse(x||'null')}catch{return null}};
const get=k=>{try{return root.localStorage?.getItem(k)||null}catch{return null}};
const set=(k,v)=>{try{root.localStorage?.setItem(k,v);return true}catch{return false}};
const MAX_EVENTS=1200,MAX_TEXT=3000;
const short=(s,n)=>String(s??'').slice(0,n);
const uuid=()=>root.crypto?.randomUUID?.()||'';
const dataURL=()=>new URL('study/',new URL(root.location?.pathname||'/',root.location?.origin||'https://example.test/')).href;
const device=(()=>{const old=get(DEVICE);if(/^[0-9a-f-]{36}$/.test(old||''))return old;const id=uuid();if(id)set(DEVICE,id);return id;})();
let db=null,session=null,member=null,status='offline',lastError='',flushing=false,timer=null,initialized=false,retryDelay=2500,reconnecting=false,hydrating=false,touched=false;
let cache=safe(get(CACHE));

// Ownership boundary: local browser progress has no authenticated owner until
// explicitly connected. Keep legacy content in a reversible quarantine.
const OWNER='matteos.study.workspace-owner.v1', WORK='matteos.study.workspace.v1.', LEGACY='matteos.study.legacy-unclaimed.v1.';
const WORK_KEYS=[...Object.values(PARTS),OUTBOX];
let workspaceBound=false;
function verifiedCachedOwner(){
 const auth=safe(get('matteos-study-auth-v1'));
 return !!cache&&cache.role==='learner'&&GRADES.includes(cache.grade)&&/^[0-9a-f-]{36}$/i.test(cache.user_id||'')&&get(OWNER)===cache.user_id&&auth?.user?.id===cache.user_id;
}
workspaceBound=verifiedCachedOwner();
function offlineProfile(){return !member&&['no-sdk','offline','error'].includes(status)&&verifiedCachedOwner()?cache:null;}
function needsAccountCheck(){return (get(OWNER)&&!get('matteos-study-auth-v1'))|| (!!get('matteos-study-auth-v1')&&!member&&!offlineProfile());}
function workspaceSnapshot(){return Object.fromEntries(WORK_KEYS.map(k=>[k,get(k)]));}
function restoreWorkspace(snapshot){
 for(const k of WORK_KEYS){
  const val=snapshot?.[k];
  if(val===null||val===undefined){try{root.localStorage?.removeItem(k)}catch{throw Error('Kunde inte frigöra lokala svar.');}}
  else if(!set(k,val))throw Error('Lagringen är full: kontobytet avbröts.');
 }
}
function activateWorkspace(p){
 if(p?.role!=='learner'){
  const hadOwner=!!get(OWNER);
  if(hadOwner&&!suspendWorkspace()){status='workspace-blocked';lastError='Kan inte skydda tidigare elevresultat på enheten.';dispatch();return {ok:false,changed:false};}
  workspaceBound=false;return {ok:true,changed:hadOwner};
 }
 const user=p.user_id,owner=get(OWNER);
 if(!/^[0-9a-f-]{36}$/i.test(user||''))return {ok:false,changed:false};
 if(owner===user){workspaceBound=true;return {ok:true,changed:false};}
 const before=workspaceSnapshot(),hasLegacy=Object.values(before).some(v=>v!==null);
 try{
  if(owner&&hasLegacy){
   if(!set(WORK+owner,JSON.stringify(before)))throw Error('Det gamla kontot kunde inte säkerhetskopieras.');
  }else if(!owner&&hasLegacy){
   if(!set(LEGACY+Date.now(),JSON.stringify(before)))throw Error('Tidigare lokala resultat kunde inte bevaras.');
  }
  restoreWorkspace(safe(get(WORK+user)));
  if(!set(OWNER,user))throw Error('Den nya elevens arbetsyta kunde inte aktiveras.');
  workspaceBound=true;return {ok:true,changed:true};
 }catch(e){
  try{restoreWorkspace(before);if(owner)set(OWNER,owner);else root.localStorage?.removeItem(OWNER)}catch{}
  workspaceBound=false;status='workspace-blocked';lastError=e.message;dispatch();
  return {ok:false,changed:false};
 }
}
function suspendWorkspace(){
 const owner=get(OWNER);if(!owner){workspaceBound=false;return true;}
 const knownOwner=member?.role==='learner'?member.user_id:cache?.role==='learner'?cache.user_id:null;
 if(knownOwner!==owner){workspaceBound=false;return false;}
 if(!set(WORK+owner,JSON.stringify(workspaceSnapshot())))return false;
 try{restoreWorkspace(null);root.localStorage?.removeItem(OWNER)}catch{return false;}
 stopActivity();workspaceBound=false;return true;
}
function ownWorkspace(){const p=member||cache;return !!p&&p.role==='learner'&&workspaceBound&&get(OWNER)===p.user_id;}
function hasLegacy(){try{for(let i=0;i<(root.localStorage?.length||0);i++){if(String(root.localStorage.key(i)||'').startsWith(LEGACY))return true;}}catch{}return false;}
function canWriteLocal(){const p=member||cache;const owner=get(OWNER);if(owner&&(!p||p.role!=='learner'))return false;return p?.role==='learner'?ownWorkspace():true;}

// Per-record journal: a different tab cannot overwrite another tab's queued
// answer or a marker created while a request is in flight. Old queues are drained
// in place, never relabelled as belonging to another authenticated pupil.
const JOURNAL='matteos.study.outbox.v2.',BACKFILL='matteos.study.backfill.v2.';
const backfillKey=p=>BACKFILL+p.user_id+'.'+p.grade;
const latestLocalMarkers=new Map(),backfillPlanned=new Set();
const ownId=()=>ownWorkspace()?(member||cache)?.user_id:null;
const sameOnline=p=>!!p&&member?.user_id===p.user_id&&member.grade===p.grade&&session?.user?.id===p.user_id&&ownId()===p.user_id;
const knownParts=x=>typeof x==='string'&&Object.hasOwn(PARTS,x);
const list=x=>Array.isArray(x)?x:[];
const readLegacy=()=>safe(get(OUTBOX))||{};
function scanQueue(p=member||cache){
 const events=new Map(),dirty=new Map();
 if(!p||ownId()!==p.user_id)return {events,dirty};
 const prefix=JOURNAL+p.user_id+'.';
 const addEvent=(x,key)=>{
  if(!x||x.learner_id!==p.user_id||x.grade!==p.grade||!knownParts(x.module)||!x.event_id)return;
  const row=events.get(x.event_id)||{value:x,keys:[],legacy:false};
  if(key)row.keys.push(key);else row.legacy=true;
  events.set(x.event_id,row);
 };
 const addDirty=(part,key)=>{
  if(!knownParts(part))return;
  const row=dirty.get(part)||{keys:[],legacy:false};
  if(key)row.keys.push(key);else row.legacy=true;
  dirty.set(part,row);
 };
 const old=readLegacy();
 list(old.events).forEach(x=>addEvent(x,null));list(old.dirty).forEach(x=>addDirty(x,null));
 try{
  for(let i=0;i<root.localStorage.length;i++){
   const k=root.localStorage.key(i);
   if(!k?.startsWith(prefix))continue;
   if(k.startsWith(prefix+'e.'))addEvent(safe(get(k)),k);
   else if(k.startsWith(prefix+'d.'))addDirty(k.slice((prefix+'d.').length).split('.')[0],k);
  }
 }catch{}
 return {events,dirty};
}
function remove(k){try{root.localStorage?.removeItem(k);return true;}catch{return false;}}
function rewriteLegacy(field,fn){
 const raw=readLegacy();
 if(!Array.isArray(raw[field]))return true;
 const previous=raw[field],next=fn(previous);
 if(next.length===previous.length)return true;
 return set(OUTBOX,JSON.stringify({...raw,[field]:next}));
}
function queueError(){
 status='storage-full';lastError='Lagringen är full. Kontrollera dina lokala svar innan du byter enhet.';dispatch();return false;
}
function dispatch(){try{root.dispatchEvent(new CustomEvent('matte-study-status',{detail:info()}))}catch{}}
function info(){
 const q=scanQueue(),p=member||cache;
 return {online:!!session,network:root.navigator?.onLine!==false,role:p?.role||null,grade:p?.grade||null,userId:p?.user_id||null,
 status,error:lastError,waiting:q.events.size+q.dirty.size,waitingAnswers:q.events.size,waitingProgress:q.dirty.size,syncing:flushing,connected:!!member};
}
function client(){return db;}
function profile(){return member;}
function validClient(){return root.supabase&&typeof root.supabase.createClient==='function'}
async function initialize(){
 if(initialized&&db)return db;
 if(!validClient()){status='no-sdk';lastError='Synkklienten är inte tillgänglig. Dina lokala uppgifter fungerar ändå.';dispatch();return null;}
 initialized=true;
 db=root.supabase.createClient(CONFIG.url,CONFIG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'matteos-study-auth-v1'}});
 db.auth.onAuthStateChange((_event,s)=>{session=s; if(!s){member=null;status='signed-out';}else status='checking';dispatch();Promise.resolve().then(()=>refresh().catch(()=>{}));});
 try{const r=await db.auth.getSession();session=r.data?.session||null;if(session)await refresh();else{status='signed-out';dispatch();}}
 catch(e){status='offline';lastError=e.message;dispatch();}
 return db;
}
async function refresh(){
 if(!db||!session?.user){member=null;dispatch();return null;}
 const requestedUser=session.user.id;
 const {data,error}=await db.from('study_profiles').select('user_id,role,grade,display_name').eq('user_id',requestedUser).maybeSingle();
 if(session?.user?.id!==requestedUser)return null;
 if(error){status='error';lastError=error.message;dispatch();return null;}
 member=data||null;
 if(member){
  const ws=activateWorkspace(member);
  if(!ws.ok){status='workspace-blocked';dispatch();return member;}
  cache=member;set(CACHE,JSON.stringify(member));status='connected';lastError='';
  const reload=!!root.document&&typeof root.location?.reload==='function'&&!accountPage();
  const seedKey='matteos.study.seed-on-entry.v1';
  if(ws.changed&&reload){
   if(member.role==='learner')try{root.sessionStorage?.setItem(seedKey,requestedUser);}catch{}
   root.location.reload();return member;
  }
  if(member.role==='learner')planBackfill();
  // Never replace live exercise state. Automatic restore is allowed at account
  // entry or on an untouched landing page. It merges with a local checkpoint.
  let seedNext=false;
  try{seedNext=root.sessionStorage?.getItem(seedKey)===requestedUser;if(seedNext)root.sessionStorage.removeItem(seedKey);}catch{}
  const seeded=await autoHydrate(ws.changed||seedNext);
  if(session?.user?.id!==requestedUser)return null;
  if(seeded&&reload&&!touched){root.location.reload();return member;}
  dispatch();
  scheduleFlush();
  bootSchoolDraft();
 }else{status='needs-profile';dispatch();}
 return member;
}
async function signUp(email,password){
 await initialize();if(!db)throw Error('Internetanslutning krävs för att skapa konto.');
 const options={emailRedirectTo:'https://hdbahub-blip.github.io/matte-os/study/'};
 const {data,error}=await db.auth.signUp({email:email.trim().toLowerCase(),password,options});
 if(error)throw error;
 if(data.session){session=data.session;await refresh();}
 return {confirmationNeeded:!data.session};
}
// On the signed-out home screen the auth SDK is not preloaded: request it on login.
// This affects neither stored answers nor profile identities.
let signInSDKPromise=null;
function loadSignInSDK(){
 if(validClient())return Promise.resolve(true);
 if(!root.document)return Promise.resolve(false);
 if(signInSDKPromise)return signInSDKPromise;
 signInSDKPromise=new Promise((resolve,reject)=>{
  const script=root.document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.min.js';
  script.async=true;script.crossOrigin='anonymous';
  script.onload=()=>resolve(!!validClient());
  script.onerror=()=>reject(Error('Kunde inte nå inloggningstjänsten. Kontrollera uppkopplingen eller öppna Konto och synk.'));
  root.document.head.appendChild(script);
 }).finally(()=>{signInSDKPromise=null});
 return signInSDKPromise;
}
async function signIn(email,password){
 if(!validClient())await loadSignInSDK();
 await initialize();if(!db)throw Error('Kunde inte starta inloggningstjänsten. Öppna Konto och synk.');
 const {data,error}=await db.auth.signInWithPassword({email:email.trim().toLowerCase(),password});if(error)throw error;
 session=data.session;await refresh();return member;
}
async function signOut(){
 if(!suspendWorkspace())throw Error('Kan inte bevara väntande svar. Utloggningen avbröts.');
 if(db)await db.auth.signOut({scope:'local'});
  else root.localStorage?.removeItem('matteos-study-auth-v1');
  session=null;member=null;cache=null;try{root.localStorage?.removeItem(CACHE)}catch{}
 status='signed-out';dispatch();
}
async function enroll(){throw Error('Roll och årskurs får endast tilldelas av Matte OS-administratören.');}
async function hashCode(code){
 const bytes=new TextEncoder().encode(code.toLowerCase());
 const h=await root.crypto.subtle.digest('SHA-256',bytes);
 return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function issueInvite(grade){
 if(member?.role!=='mentor'||!GRADES.includes(grade))throw Error('Endast din mentorprofil kan skapa inbjudan.');
 const bytes=root.crypto.getRandomValues(new Uint8Array(16));
 const code=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 const {error}=await db.from('study_invites').insert({code_hash:await hashCode(code),mentor_id:member.user_id,grade});
 if(error)throw error;return code;
}
async function redeem(code){
 if(member?.role!=='learner')throw Error('Logga in på elevprofilen först.');
 const {data,error}=await db.rpc('study_redeem_invite',{p_code:String(code).replace(/\s/g,'').toLowerCase()});
 if(error)throw error;if(!data)throw Error('Inbjudan är felaktig, redan använd eller utgången.');
 return true;
}
async function links(){
 if(!db||!member)return [];
 const {data,error}=await db.from('study_links').select('learner_id,mentor_id,grade,linked_at').order('linked_at',{ascending:false});
 if(error)throw error;return data||[];
}
async function unlink(learnerId){
 if(!member)throw Error('Logga in först.');
 const {data,error}=await db.rpc('study_unlink',{p_learner:learnerId});
 if(error)throw error;return !!data;
}
function canCapture(grade){
 const p=member||cache;
 // Cached role is only used for offline queueing: the server still enforces authenticated identity and grade.
 return ownWorkspace()&&p?.role==='learner'&&p.grade===grade&&/^[0-9a-f-]{36}$/i.test(p.user_id||'');
}
// Time is approximate visible work, not time since timestamp or time in the app.
const IDLE_CAP=45000,MAX_ACTIVE=7200000;
let tracking=null;
const clock=()=>typeof root.performance?.now==='function'?root.performance.now():Date.now();
const isVisible=()=>root.document?.visibilityState!=='hidden'&&root.document?.hasFocus?.()!==false;
function pulse(t=clock()){
 if(!tracking||!tracking.running)return;
 tracking.ms=Math.min(MAX_ACTIVE,tracking.ms+Math.max(0,Math.min(t,tracking.interaction+IDLE_CAP)-tracking.last));
 tracking.last=t;
}
function beginActivity(grade,module,key){
 if(!canCapture(grade)||!knownParts(module)||!key)return false;
 const k=short(key,200),owner=ownId();
 if(tracking&&tracking.grade===grade&&tracking.module===module&&tracking.key===k&&tracking.owner===owner)return true;
 const now=clock();tracking={owner,grade,module,key:k,ms:0,last:now,interaction:now,running:isVisible()};
 return true;
}
function stopActivity(){tracking=null;}
function interaction(){
 touched=true;
 if(tracking&&isVisible()){
  const now=clock();pulse(now);
  tracking.last=now;tracking.interaction=now;tracking.running=true;
 }
}
function pauseActivity(){pulse();if(tracking)tracking.running=false;}
function resumeActivity(){
 if(!tracking||!isVisible())return;
 // Merely returning to a tab is not an exercise interaction.
 const now=clock();tracking.last=now;tracking.running=true;
}
function takeTime(a,grade,qid){
 const exam=a.module==='exam'&&a.activity_scope==='exam'&&typeof a.activity_key==='string'&&/^run:\d+:[a-z0-9_-]+:(?:test|diagnosis|diag|diagnos|prov)$/i.test(a.activity_key);
 const key=exam?short(a.activity_key,200):qid;
 if(!tracking||tracking.owner!==ownId()||tracking.grade!==grade||tracking.module!==a.module||tracking.key!==key)return {};
 pulse();const ms=Math.round(tracking.ms);
 stopActivity();
 return ms>=1000?{active_ms:ms,...(exam?{activity_scope:'exam'}:{})}:{};
}
function capture(a){
 const grade=a?.grade||member?.grade||cache?.grade;
 if(!canCapture(grade))return false;
 const qid=short(a.question_id,200);
 if(!qid||!knownParts(a.module))return false;
 const id=uuid();if(!id)return false;
 if(scanQueue().events.size>=MAX_EVENTS){lastError='Synkkön är full. Anslut till internet för att skicka dina sparade svar.';status='queue-full';dispatch();return false;}
 const evt={
 event_id:id,learner_id:(member||cache).user_id,grade,module:a.module,question_id:qid,
 content_version:short(a.content_version||VERSION,60),question_text:short(a.question_text,3000),
 passage_title:short(a.passage_title,240),passage_text:short(a.passage_text,9000),
 answer:{value:a.answer===undefined?null:a.answer},solution_text:short(a.solution_text,3000),
 is_correct:typeof a.is_correct==='boolean'?a.is_correct:null,
 help_used:!!a.help_used,
 context:{type:short(a.type,40),mode:short(a.mode,40),level:Number(a.level)||0,criteria:a.criteria||null,
  ...takeTime(a,grade,qid),working:a.module==='math'&&Array.isArray(a.working)?a.working.filter(x=>typeof x==='string'&&x.trim()).slice(0,3).map(x=>short(x.replace(/[\r\n]/g,' '),140)):[]},
 answered_at:new Date().toISOString()
 };
 if(!set(JOURNAL+evt.learner_id+'.e.'+id,JSON.stringify(evt)))return queueError();
 dispatch();scheduleFlush();return true;
}
function markDirty(part,quiet=false){
 if(!knownParts(part))return false;
 const owner=ownId(),id=uuid();if(!owner||!id)return false;
 const slot=JOURNAL+owner+'.d.'+part;
 const k=slot+'.'+id;
 if(!set(k,'1'))return queueError();
 const prior=latestLocalMarkers.get(slot);
 if(prior)remove(prior); // This tab has already durably queued its replacement.
 latestLocalMarkers.set(slot,k);
 if(!quiet){dispatch();scheduleFlush();}
 return true;
}
function planBackfill(){
 const p=member,owner=ownId();if(!owner||!p||!GRADES.includes(p.grade))return;
 const key=backfillKey(p);if(get(key))return;
 // Only a workspace with a matching verified owner is eligible. Anonymous,
 // quarantined and other pupils' snapshots are never assigned to this account.
 let planned=true;
 for(const part of Object.keys(PARTS)){
  const raw=safe(get(PARTS[part]));
  const exists=part==='exam'?list(raw?.attempts).some(x=>x?.grade===p.grade):!!raw?.profiles?.[p.grade];
  if(exists&&!markDirty(part,true))planned=false;
 }
 if(planned){backfillPlanned.add(key);if(!scanQueue(p).dirty.size)set(key,'done');}
}
function compact(part){
 if(!member||member.role!=='learner'||!ownWorkspace())return null;
 const raw=safe(get(PARTS[part]));
 if(!raw)return null;
 const m=root.MO_PARENT_MODEL;
 if(!m?.compactModule)return null;
 const boundExam=part==='exam'?list(raw.attempts).filter(a=>a?.grade===member.grade):null;
 const value=m.compactModule(part,boundExam?{...raw,attempts:boundExam}:raw,member.grade);
 if(!value)return null;
 // A complete, grade-isolated copy is kept alongside the parent-safe rollups.
 // This preserves original exercise IDs, feedback, timestamps and retry details.
 if(raw.profiles&&raw.profiles[member.grade]){
  const full=JSON.parse(JSON.stringify(raw.profiles[member.grade]));
  value.backup=full;
 }
 if(part==='exam'){
  // A finished exam already has exact answers/results in localStorage. Preserve that history for recovery.
  value.backup={grade:member.grade,attempts:boundExam.slice(-50),
   attemptNo:Math.max(0,Number(raw.attemptNo)||0)};
 }
 return value;
}
function scheduleFlush(){
 if(timer)clearTimeout(timer);if(!db||!session||!member||member.role!=='learner')return;
 timer=setTimeout(()=>{timer=null;flush().catch(()=>{})},1000);
}
async function flush(){
 const owner=ownId();
 if(!owner||flushing||root.navigator?.onLine===false)return false;
 const locks=root.navigator?.locks;
 if(typeof locks?.request==='function'){
  try{return await locks.request('matteos.study.upload.'+owner,{mode:'exclusive',ifAvailable:true},lock=>{
   if(!lock){scheduleFlush();return false;}
   return ownId()===owner?flushNow():false;
  });}catch{return false;}
 }
 return flushNow();
}
async function flushNow(){
 const p=member;
 if(flushing||!db||!sameOnline(p)||root.navigator?.onLine===false)return false;
 flushing=true;
 try{
  for(let pass=0;pass<20&&sameOnline(p);pass++){
   const batch=[...scanQueue(p).events.values()].slice(0,20);
   if(!batch.length)break;
   const {error}=await db.from('study_events').upsert(batch.map(x=>x.value),{onConflict:'event_id',ignoreDuplicates:true});
   if(error)throw error;
   if(!sameOnline(p))return false;
   for(const x of batch)for(const k of x.keys)remove(k);
   const sent=new Set(batch.map(x=>x.value.event_id));
   rewriteLegacy('events',xs=>xs.filter(x=>x?.learner_id!==p.user_id||x?.grade!==p.grade||!sent.has(x.event_id)));
  }
  for(const [part,entry] of scanQueue(p).dirty){
   if(!sameOnline(p))return false;
   const source=get(PARTS[part]),val=compact(part);
   if(!val&&source)throw Error('Sparade framsteg i '+part+' kunde inte sammanställas. Lokala ändringar är kvar.');
   if(val){
    const payload={learner_id:p.user_id,grade:p.grade,module:part,device_id:device,payload:val,updated_at:new Date().toISOString()};
    const {error}=await db.from('study_snapshots').upsert(payload,{onConflict:'learner_id,module,device_id'});
    if(error)throw error;
   }
   if(!sameOnline(p))return false;
   for(const k of entry.keys)remove(k);
   // A previous app version could still be writing this queue from another tab.
   if(entry.legacy&&get(PARTS[part])===source)rewriteLegacy('dirty',xs=>xs.filter(x=>x!==part));
  }
  if(!sameOnline(p))return false;
  const left=scanQueue(p),allDelivered=!left.events.size&&!left.dirty.size;
  status=allDelivered?'synced':'pending';
  if(allDelivered){lastError='';const key=backfillKey(p);if(backfillPlanned.has(key))set(key,'done');}
  retryDelay=2500;dispatch();
  if(!allDelivered)scheduleFlush();
  return allDelivered;
 }catch(e){
  if(!sameOnline(p))return false;
  status='pending';lastError=e.message||'Kunde inte synkronisera.';dispatch();
  const delay=retryDelay;retryDelay=Math.min(retryDelay*2,60000);
  setTimeout(()=>{if(!flushing&&sameOnline(p))flush().catch(()=>{});},delay);
  return false;
 }finally{flushing=false;}
}
function syncAll(){
 if(member?.role!=='learner'||!ownWorkspace())return false;
 Object.keys(PARTS).forEach(part=>{if(get(PARTS[part]))markDirty(part,true);});
 dispatch();scheduleFlush();return true;
}
/* Explicit, reversible recovery. Never auto-replace local state while a learner studies.
   A local pre-restore checkpoint must succeed before a single existing store is changed. */
const mapObj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
// JSONB preserves objects, not key ordering. One stored record across devices counts once.
const canonicalJSON=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)
 ?Object.fromEntries(Object.keys(v).sort().map(key=>[key,v[key]])):v);
function storedTime(x){
 const n=typeof x==='number'?x:typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(x)?Date.parse(x):0;
 return Number.isFinite(n)&&n>0?n:0;
}
function mergedList(a,b,limit,stamp){
 const seen=new Set();
 const unique=[...list(a),...list(b)].filter(v=>{
  const key=canonicalJSON(v);if(seen.has(key))return false;seen.add(key);return true;
 });
 if(stamp)unique.sort((x,y)=>storedTime(x?.[stamp])-storedTime(y?.[stamp]));
 return unique.slice(-limit);
}
function mergeProfile(part,local,cloud){
 const a=mapObj(local),b=mapObj(cloud);
 if(part==='math'){
  return {...a,name:a.name||b.name||'',attempts:mergedList(a.attempts,b.attempts,3000,'t'),
  practiceNext:Object.fromEntries(Object.keys({...mapObj(b.practiceNext),...mapObj(a.practiceNext)}).map(k=>[k,Math.max(0,Number(a.practiceNext?.[k])||0,Number(b.practiceNext?.[k])||0)]).slice(0,100)),
  bankNext:Object.fromEntries(Object.keys({...mapObj(b.bankNext),...mapObj(a.bankNext)}).map(k=>[k,Math.max(0,Number(a.bankNext?.[k])||0,Number(b.bankNext?.[k])||0)]).slice(0,100)),
  practiceSeen:[...new Set([...(Array.isArray(b.practiceSeen)?b.practiceSeen:[]),...(Array.isArray(a.practiceSeen)?a.practiceSeen:[])].filter(x=>typeof x==='string'&&/^[a-z0-9]{14}$/.test(x)))].slice(0,30000),
  lessons:{...mapObj(b.lessons),...mapObj(a.lessons)},
  rests:{...mapObj(b.rests),...mapObj(a.rests)},
  tests:mergedList(a.tests,b.tests,50,'t'),
  tables:{...mapObj(a.tables),
    facts:{...mapObj(b.tables?.facts),...mapObj(a.tables?.facts)},
    sessions:mergedList(a.tables?.sessions,b.tables?.sessions,120,'finishedAt')}};
 }
 if(part==='learning')return {...a,attempts:mergedList(a.attempts,b.attempts,1500,'at'),
  baseline:{...mapObj(b.baseline),...mapObj(a.baseline)}};
 if(part==='reading'){
  const tasks={...mapObj(b.tasks)};for(const [key,x] of Object.entries(mapObj(a.tasks)))
   if(!tasks[key]||(x.at||0)>=(tasks[key].at||0))tasks[key]=x;
  const texts={...mapObj(b.texts)};for(const [key,x] of Object.entries(mapObj(a.texts))){
   const prev=mapObj(texts[key]),known=[x.started,prev.started].map(storedTime).filter(Boolean);
   texts[key]={started:known.length?Math.min(...known):0,
    done:Math.max(x.done||0,prev.done||0),pair:Math.max(x.pair||0,prev.pair||0)};
  }
  return {...a,tasks,texts};
 }
 if(part==='vocab'){
  const attempts={...mapObj(b.attempts)};for(const [key,x] of Object.entries(mapObj(a.attempts)))
   if(!attempts[key]||(x.at||0)>=(attempts[key].at||0))attempts[key]=x;
  return {...a,attempts,rounds:{sv:Math.max(a.rounds?.sv||0,b.rounds?.sv||0),en:Math.max(a.rounds?.en||0,b.rounds?.en||0)},drawn:Object.fromEntries(Object.keys({...mapObj(b.drawn),...mapObj(a.drawn)}).map(k=>[k,Math.max(0,Number(a.drawn?.[k])||0,Number(b.drawn?.[k])||0)]).slice(0,1300))};
 }
 if(part==='memory'){
  const fromCloud=mapObj(b.records);const fromLocal=mapObj(a.records);const clean={...a};
  const prevRecords=Object.keys(fromCloud).length?fromCloud:b;
  const curRecords=Object.keys(fromLocal).length?fromLocal:a;
  const merged={...prevRecords,...curRecords};for(const key of Object.keys({...prevRecords,...curRecords})){
   const prev=mapObj(prevRecords[key]),cur=mapObj(curRecords[key]);merged[key]={};
   for(const field of ['t0','t1','recall']){const old=prev[field],now=cur[field];
    merged[key][field]=(now?.at||0)>=(old?.at||0)?now||old:old||now;
   }
  }
  return merged;
 }
 return {...b,...a};
}
const accountPage=()=>/\/study(?:\/index\.html|\/)?$/i.test(root.location?.pathname||'');
function safeLanding(){
 const path=root.location?.pathname||'';
 const hash=root.location?.hash||'';
 return accountPage()||(
  /^(?:\/|\/index\.html|\/matte-os\/(?:index\.html)?)$/i.test(path)&&
  ['', '#', '#/', '#/home', '#/trana'].includes(hash)
 );
}
async function autoHydrate(newWorkspace=false){
 const p=member;
 const allowed=()=>sameOnline(p)&&root.navigator?.onLine!==false&&(accountPage()||(!touched&&(newWorkspace||safeLanding())));
 if(!root.document||hydrating||!allowed())return false;
 hydrating=true;
 try{
  // Flush local writes first. A disconnection leaves the data safely queued.
  const queued=scanQueue(p);
  if((queued.events.size||queued.dirty.size)&&!(await flush()))return false;
  if(!allowed())return false;
  const r=await recoverCore(p,{automatic:true,allowed});
  return r.parts.length>0;
 }catch{return false;}
 finally{hydrating=false;}
}
async function recover(){
 const p=member;
 if(!sameOnline(p))throw Error('Logga in som rätt elev.');
 if(scanQueue(p).events.size)throw Error('Synka väntande lokala svar innan återställning.');
 return recoverCore(p,{automatic:false,allowed:()=>sameOnline(p)});
}
async function recoverCore(p,{automatic,allowed}){
 if(!db||!allowed())return {parts:[],checkpoint:null};
 const owner=p.user_id,grade=p.grade;
 const {data,error}=await db.from('study_snapshots').select('module,grade,device_id,payload,updated_at').eq('learner_id',owner).order('updated_at',{ascending:true}).limit(250);
 if(error)throw error;
 if(!allowed())return {parts:[],checkpoint:null};
 if(automatic&&(scanQueue(p).events.size||scanQueue(p).dirty.size))return {parts:[],checkpoint:null};
 const rows=(data||[]).filter(x=>x.grade===grade&&(!automatic||(x.device_id&&x.device_id!==device&&x.payload?.backup)));
 if(!rows.length){
  if(automatic)return {parts:[],checkpoint:null};
  throw Error('Inga molnsäkerhetskopior finns att hämta.');
 }
 const before=Object.fromEntries(Object.entries(PARTS).map(([part,key])=>[part,get(key)]));
 const updates={};
 for(const part of Object.keys(PARTS)){
  const relevant=rows.filter(x=>x.module===part);
  if(!relevant.length)continue;
  let raw=mapObj(safe(before[part])),payload;
  if(part==='exam'){
   const a=list(raw.attempts);
   const remote=relevant.flatMap(x=>list(x.payload?.backup?.attempts)).filter(x=>x.grade===grade);
   if(!remote.length&&automatic)continue;
   const attempts=mergedList(a,remote,100,'finishedAt');
   payload={...raw,grade:raw.grade||grade,attempts,
    attemptNo:Math.max(Number(raw.attemptNo)||0,attempts.length,...relevant.map(r=>Number(r.payload?.backup?.attemptNo)||0))};
  }else{
   if(!raw.v)raw.v={math:5,learning:1,reading:3,vocab:1,memory:1}[part];
   if(!raw.profiles)raw.profiles={grade8:{},grade9:{}};
   let merged=mapObj(raw.profiles[grade]);
   for(const row of relevant)merged=mergeProfile(part,merged,row.payload.backup||row.payload);
   payload={...raw,profiles:{...raw.profiles,[grade]:merged}};
  }
  if(canonicalJSON(payload)!==canonicalJSON(safe(before[part])))updates[part]=payload;
 }
 const keys=Object.keys(updates);
 if(!keys.length)return {parts:[],checkpoint:null};
 if(!allowed()||Object.keys(PARTS).some(part=>get(PARTS[part])!==before[part]))return {parts:[],checkpoint:null};
 const checkpoint=automatic?'matteos.study.pre-auto-merge.v1.'+owner:'matteos.study.pre-restore.'+Date.now();
 if(!set(checkpoint,JSON.stringify(before)))throw Error('Kunde inte skapa en lokal säkerhetskopia. Inga data har ändrats.');
 const written=[];
 try{
  for(const [part,payload] of Object.entries(updates)){
   if(!allowed()||get(PARTS[part])!==before[part])throw Error('Appen används på enheten. Försök igen från Mina studier.');
   if(!set(PARTS[part],JSON.stringify(payload)))throw Error('Lagringen är full.');
   written.push(part);
  }
 }catch(e){
  for(const part of written){
   const old=before[part],key=PARTS[part];
   if(get(key)!==JSON.stringify(updates[part]))continue; // do not undo a later write by another tab
   if(old===null)remove(key);else set(key,old);
  }
  throw Error('Sammanslagningen avbröts. En lokal säkerhetskopia finns: '+e.message);
 }
 // An automatic merge is a local cache refresh, not a new study session.
 // Re-uploading it would cause two devices to endlessly update each other.
 if(!automatic)written.forEach(part=>markDirty(part,true));
 dispatch();
 if(!automatic)scheduleFlush();
 return {parts:written,checkpoint};
}
function onActiveGrade(grade){
 if((member||cache)?.role==='learner'&&(member||cache).grade!==grade){status='grade-mismatch';dispatch();}
}
async function reconnect(){
 if(reconnecting||root.navigator?.onLine===false||!get('matteos-study-auth-v1'))return;
 reconnecting=true;
 try{
  if(!validClient())await loadSignInSDK();
  if(!db)await initialize();
  else if(!session){const r=await db.auth.getSession();session=r.data?.session||null;if(session)await refresh();}
  else await refresh();
  scheduleFlush();
 }catch(e){if(!member){status='no-sdk';lastError='Molnsynk är offline. Dina väntande svar är kvar på enheten.';dispatch();}}
 finally{reconnecting=false;}
}
// Bring a pending account-bound school draft online even if another room opens first.
const diaryOrigin=root.document?.currentScript?.src;
let diaryBoot=null;
function bootSchoolDraft(){
 if(!diaryOrigin||diaryBoot||member?.role!=='learner'||member.grade!=='grade8'||
    !ownWorkspace()||root.navigator?.onLine===false)return;
 const owner=member.user_id.toLowerCase();
 if(!get('matteos.dagbok.studio.v1.learner.grade8.'+owner)&&!get('matteos.dagbok.v2.learner.grade8.'+owner))return;
 const base=diaryOrigin.replace(/(?:study|lara|foralder|prov\/js)\/(?:study-)?cloud\.js(?:\?.*)?$/,'lara/');
 if(base===diaryOrigin)return;
 const files=['dagbok-store.js?v=2.0.0-verkstad','dagbok-local.js?v=3.0.0-studio',
  'dagbok-sync.js?v=1.0.0-account-draft','dagbok-background.js?v=1.0.0-account-draft'];
 diaryBoot=files.reduce((done,file)=>done.then(()=>new Promise((resolve,reject)=>{
  const tag=root.document.createElement('script');tag.src=base+file;tag.onload=resolve;tag.onerror=reject;root.document.head.appendChild(tag);
 })),Promise.resolve()).catch(()=>{diaryBoot=null;});
}
function start(){
 // No CDN request or learner upload from a signed-out device.
 if(!get('matteos-study-auth-v1')){
  if(!get(OWNER)||suspendWorkspace()){cache=null;remove(CACHE);}
  else{status='workspace-blocked';dispatch();}
 }
 if(get('matteos-study-auth-v1'))reconnect().catch(()=>{});
 if(root.addEventListener){
  root.addEventListener('online',()=>reconnect());
  root.addEventListener('offline',()=>{pauseActivity();dispatch();});
  root.addEventListener('focus',()=>{resumeActivity();reconnect();});
  root.addEventListener('blur',pauseActivity);
  root.addEventListener('pointerdown',interaction,{capture:true,passive:true});
  root.addEventListener('keydown',interaction,{capture:true,passive:true});
  root.addEventListener('input',interaction,{capture:true,passive:true});
  root.document?.addEventListener?.('visibilitychange',()=>{
   if(root.document.visibilityState==='hidden')pauseActivity();else{resumeActivity();reconnect();}
  });
  root.addEventListener('matte-study-saved',e=>markDirty(e.detail?.part));
  root.addEventListener('storage',e=>{
   if(e.key===OWNER&&get(OWNER)!==(member||cache)?.user_id){workspaceBound=false;stopActivity();status='workspace-changed';dispatch();return;}
   if(e.key===OUTBOX||e.key?.startsWith(JOURNAL+ownId()+'.')){dispatch();scheduleFlush();}
  });
 }
}
if(typeof root.document!=='undefined')start();
return {CONFIG,PARTS,VERSION,init:initialize,client,info,profile,refresh,signUp,signIn,signOut,enroll,issueInvite,redeem,links,unlink,capture,markDirty,flush,syncAll,recover,onActiveGrade,hashCode,compact,canCapture,canWriteLocal,hasLegacy,offlineProfile,needsAccountCheck,mergeProfile,beginActivity,endActivity:stopActivity};
});
