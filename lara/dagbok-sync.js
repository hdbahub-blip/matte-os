/* One authenticated school assignment, saved locally first.
 * Whitelist study fields only. Scratch notes and other diary pages never travel. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof window!=='undefined')root.DiarySync=api;
})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const names=['start','body','end'], table='study_diary_drafts';
 const clean=(x,n)=>typeof x==='string'?x.slice(0,n).replace(/\u0000/g,'').replace(/[\uD800-\uDBFF]$/,''):'';
 const step=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max?x:0;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function shape(data){
  return {date:clean(data?.date,100),
   parts:Object.fromEntries(names.map(k=>[k,clean(data?.parts?.[k],30000)])),
   checks:Array.from({length:4},(_,i)=>data?.checks?.[i]===true),
   progress:{lesson:step(data?.progress?.lesson,6),part:step(data?.progress?.part,2),
    answers:Array.from({length:6},(_,i)=>[0,1].includes(data?.progress?.answers?.[i])?data.progress.answers[i]:null)}};
 }
 function project(state){
  return shape({date:state.date,parts:Object.fromEntries(names.map((k,i)=>[k,state.parts[i]])),
   checks:state.checks,progress:{lesson:state.lesson,part:state.part,answers:state.answers}});
 }
 function combine(base,local,remote){
  const b=shape(base), l=shape(local), r=shape(remote);
  let overlap=false;
  const pick=(old,mine,theirs)=>{
   if(same(mine,old))return theirs;
   if(same(theirs,old)||same(mine,theirs))return mine;
   overlap=true;return mine;
  };
  const body={
   date:pick(b.date,l.date,r.date),
   parts:Object.fromEntries(names.map(k=>[k,pick(b.parts[k],l.parts[k],r.parts[k])])),
   checks:l.checks.map((v,i)=>pick(b.checks[i],v,r.checks[i])),
   progress:{lesson:Math.max(l.progress.lesson,r.progress.lesson),
    part:pick(b.progress.part,l.progress.part,r.progress.part),
    answers:l.progress.answers.map((v,i)=>pick(b.progress.answers[i],v,r.progress.answers[i]))}
  };
  // Checklist claims from a different version no longer apply to changed text.
  if(!same(body.parts,l.parts)&&!same(body.parts,r.parts))body.checks=shape().checks;
  return {body,overlap};
 }
 function connect(root,{get,apply,current,client,changed=()=>{}}){
  let pending=null,running=false,repeat=false,stopped=false,busy=false;
  const defaultClient=()=>{
   if(!root.supabase?.createClient)return null;
   return root.supabase.createClient('https://bjyahpcpthumpbktrxnc.supabase.co','sb_publishable_8ABjgJyALEIqAIT7LjMHeg_AXlyzAzB',
    {auth:{storageKey:'matteos-study-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  };
  let db;
  async function verified(id){
   db=db||(client||defaultClient)();
   if(!db)return null;
   const {data,error}=await db.auth.getSession();
   return !error&&data?.session?.user?.id===id?db:null;
  }
  const key=id=>'matteos.dagbok.sync.v1.'+id;
  function base(id){
   try{const x=JSON.parse(root.localStorage.getItem(key(id)));return Number.isSafeInteger(x?.rev)&&x.rev>0?x:null;}catch{return null;}
  }
  function checkpoint(id,rev,body){
   if(!current(id))return false;
   try{root.localStorage.setItem(key(id),JSON.stringify({rev,body}));return true;}catch{return false;}
  }
  async function cycle(){
   const snap=get();
   if(!snap||root.navigator?.onLine===false||root.document?.hidden)return;
   const {id}=snap;
   const s=await verified(id);
   if(!s||!current(id))return;
   const {data,error}=await s.from(table).select('body,revision').eq('learner_id',id).maybeSingle();
   if(error||!current(id))return;
   const latest=get();
   if(latest?.id!==id)return;
   const local=project(latest.state);
   const remote=shape(data?.body), old=base(id);
   if(!data&&old)return; // A missing formerly owned row is not an invitation to re-upload.
   if(data&&(!Number.isSafeInteger(data.revision)||data.revision<1||(old&&data.revision<old.rev)))return;
   const {body,overlap}=combine(old?.body,local,remote);
   if(!same(body,local)&&!apply(id,latest.token,body)){repeat=true;return;}
   if(same(body,remote)){
    if(data)checkpoint(id,data.revision,remote);
    return;
   }
   if(!current(id))return;
   const response=data?
    await s.from(table).update({body}).eq('learner_id',id).eq('revision',data.revision).select('body,revision').maybeSingle():
    await s.from(table).insert({learner_id:id,body}).select('body,revision').maybeSingle();
   if(!current(id))return;
   if(response.error){
    if(response.error.code==='23505')repeat=true;
    return;
   }
   if(!response.data){repeat=true;return;}
   if(checkpoint(id,response.data.revision,shape(response.data.body))&&overlap)changed(id);
  }
  async function run(){
   if(stopped)return;
   if(running){repeat=true;return;}
   running=true;
   // Serialize across tabs where supported. Server revision guard also applies
   // across devices and browsers without Web Locks.
   const once=async()=>{
    for(let i=0;i<3;i++){repeat=false;await cycle();if(!repeat||stopped)break;}
   };
   try{
    const id=get()?.id;
    if(id&&root.navigator?.locks?.request){
     await root.navigator.locks.request('matteos-diary-'+id,{ifAvailable:true},async lock=>{if(lock)await once();});
    }else if(id)await once();
   }catch{/* No logged content or tokens. The local draft is still writable. */}
   finally{running=false;if(repeat)poke(1600);}
  }
  function poke(delay=700){if(stopped)return;clearTimeout(pending);pending=setTimeout(run,delay);}
  async function history(id){
   if(busy||!current(id)||root.navigator?.onLine===false)return null;
   busy=true;
   try{
    const s=await verified(id);
    if(!s||!current(id))return null;
    const r=await s.from('study_diary_history').select('body,updated_at,revision').eq('learner_id',id)
     .order('revision',{ascending:false}).limit(12);
    if(r.error||!current(id))return null;
    return (r.data||[]).map(x=>({...x,body:shape(x.body)}));
   }catch{return null;}finally{busy=false;}
  }
  function stop(){stopped=true;clearTimeout(pending);}
  return {run,poke,history,stop};
 }
 return {project,shape,combine,connect};
});
