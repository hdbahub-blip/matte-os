/* Matte OS · Private local diary draft.
 * Read-only use of the existing account/workspace marker tuple. This module
 * deliberately never starts the study cloud client, even when signed in. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof window!=='undefined')root.MODiaryStore=api;
})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const AUTH='matteos-study-auth-v1',
   OWNER='matteos.study.workspace-owner.v1',
   IDENTITY='matteos.study.identity.v1',
   MATH='matteos.v5',
   LEARNING='matteos.larande.v1',
   LEGACY='matte-os-dagbok-v1',
   PREFIX='matteos.dagbok.v2.',
   UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,
   ID=/^[a-z0-9][a-z0-9_-]{0,79}$/i;
 const isRecord=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const id=x=>typeof x==='string'&&ID.test(x)&&!['constructor','prototype'].includes(x)?x:'';
 const parse=s=>{try{return typeof s==='string'?JSON.parse(s):null;}catch(_){return null;}};
 const txt=(x,n)=>typeof x==='string'?x.slice(0,n).replace(/[\uD800-\uDBFF]$/,''):'';
 const num=(x,low,high)=>Number.isSafeInteger(x)?Math.max(low,Math.min(high,x)):low;
 const fail=reason=>({ok:false,reason});

 // Mirror the host's precedence: at Svenska startup a deliberate selection in
 // Maths is copied into its view; the signed learner's assigned grade outranks
 // both. A hash, a display name or a remembered cache entry alone proves none.
 function scope(root){
  try{
   const ls=root?.localStorage;
   if(!ls||typeof ls.getItem!=='function')return fail('storage');
   const authValue=ls.getItem(AUTH), owner=ls.getItem(OWNER), cachedValue=ls.getItem(IDENTITY);
   const bridge=root.MO_STUDY;
   if(bridge){
    try{
     if(bridge.needsAccountCheck?.()||bridge.canWriteLocal?.()===false||
        ['workspace-blocked','workspace-changed','grade-mismatch','checking','needs-profile'].includes(bridge.info?.()?.status))return fail('account');
    }catch(_){return fail('account');}
   }
   if(authValue!==null||owner!==null||cachedValue!==null){
    const auth=parse(authValue), cache=parse(cachedValue);
    if(!UUID.test(owner||'')||auth?.user?.id!==owner||
        cache?.role!=='learner'||cache?.user_id!==owner||
        !['grade8','grade9'].includes(cache.grade))return fail('account');
    if(bridge){
     const verified=bridge.profile?.()||bridge.offlineProfile?.();
     if(!verified||verified.role!=='learner'||verified.user_id!==owner||verified.grade!==cache.grade)return fail('account');
    }
    if(cache.grade!=='grade8')return fail('grade');
    return {ok:true,key:PREFIX+'learner.grade8.'+owner.toLowerCase(),kind:'learner'};
   }
   // The live bridge must not report a signed account in a seemingly local view.
   if(bridge?.profile?.()||bridge?.offlineProfile?.())return fail('account');
   const math=parse(ls.getItem(MATH)), learn=parse(ls.getItem(LEARNING));
   const sourceGrade=(s,v)=>s?.v===v&&['grade8','grade9'].includes(s.active)?s.active:null;
   const grade=sourceGrade(math,5)||sourceGrade(learn,1);
   if(grade==='grade9')return fail('grade');
   if(grade!=='grade8')return fail('choose');
   return {ok:true,key:PREFIX+'local.grade8',kind:'local'};
  }catch(_){return fail('storage');}
 }

 function blank(){
  return {stage:0,lesson:0,topic:'',character:'Erik Ponti',event:'',idea:'',page:'',date:'',
   parts:['','','','',''],part:0,
   pract:{seen:[],current:null,last:null,focus:null,answered:0,correct:0},checks:{},updatedAt:0};
 }
 // The last exercise is a small local feedback snapshot, not an event log.
 function examFeedback(x){
  if(!isRecord(x)||!id(x.id))return null;
  return {id:id(x.id),correct:typeof x.correct==='boolean'?x.correct:null,show:x.show===true,
   picks:(Array.isArray(x.picks)?x.picks:[]).slice(0,20).filter(v=>Number.isSafeInteger(v)&&v>=0&&v<20),
   open:txt(x.open,2500)};
 }
 function sanitize(input){
  const init=blank(), x=isRecord(input)?input:{};
  const prac=isRecord(x.pract)?x.pract:{};
  const checks=isRecord(x.checks)?x.checks:{};
  const answered=num(prac.answered,0,5000);
  return {
   stage:num(x.stage,0,3),lesson:num(x.lesson,0,79),topic:id(x.topic),character:typeof x.character==='string'?txt(x.character,120):init.character,
   event:txt(x.event,5000),idea:txt(x.idea,5000),page:txt(x.page,100),date:txt(x.date,100),
   parts:init.parts.map((_,i)=>txt(Array.isArray(x.parts)?x.parts[i]:null,12000)),part:num(x.part,0,4),
   pract:{seen:[...new Set((Array.isArray(prac.seen)?prac.seen:[]).slice(0,2000).map(id).filter(Boolean))].slice(0,500),
          current:id(prac.current)||null,last:examFeedback(prac.last),focus:id(prac.focus)||null,answered,correct:num(prac.correct,0,answered)},
   checks:Object.fromEntries(Object.entries(checks).filter(([k,v])=>id(k)&&typeof v==='boolean').slice(0,100)),
   updatedAt:num(x.updatedAt,0,4102444800000)
  };
 }
 function matches(root,key){
  const s=scope(root);
  return s.ok&&s.key===key;
 }
 function read(root,key){
  if(!matches(root,key))return null;
  try{
   const raw=root.localStorage.getItem(key);
   if(raw===null||typeof raw!=='string'||raw.length>200000)return null;
   const x=parse(raw);
   return isRecord(x)&&x.v===2&&matches(root,key)?sanitize(x):null;
  }catch(_){return null;}
 }
 function write(root,key,data){
  if(!matches(root,key)||!isRecord(data))return false;
  try{
   const payload={v:2,...sanitize(data),updatedAt:Date.now()};
   if(!matches(root,key))return false;
   root.localStorage.setItem(key,JSON.stringify(payload));
   return matches(root,key);
  }catch(_){return false;}
 }
 function legacyExists(root){
  if(!scope(root).ok)return false;
  try{
   const ls=root.localStorage;
   for(let i=0;i<ls.length;i++)if(ls.key(i)===LEGACY)return true;
  }catch(_){}
  return false;
 }
 return Object.freeze({scope,read,write,legacyExists,blank});
});
