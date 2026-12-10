/* Dagboksstudion: lets the learner finish offline, without uploading drafts. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(typeof window!=='undefined')root.DiaryLocal=api;
})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const oldPrefix='matteos.dagbok.v2.', studioPrefix='matteos.dagbok.studio.v1.';
 const limit=30000, maxBytes=220000;
 const text=(x,max=limit)=>typeof x==='string'?x.slice(0,max).replace(/[\uD800-\uDBFF]$/,''):'';
 const num=(x,top)=>Number.isInteger(x)&&x>=0&&x<=top?x:0;
 const readings=['home','learn','write','review'];
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 function blank(){
  return {mode:'home',lesson:0,part:0,answers:Array(6).fill(null),parts:['','',''],date:'',
   checks:[false,false,false,false],imported:false,notes:[]};
 }
 function sanitize(value){
  const s=blank();
  if(!plain(value))return s;
  return {mode:readings.includes(value.mode)?value.mode:'home',lesson:num(value.lesson,6),part:num(value.part,2),
   answers:s.answers.map((_,i)=>[0,1].includes(value.answers?.[i])?value.answers[i]:null),
   parts:s.parts.map((_,i)=>text(value.parts?.[i])),date:text(value.date,100),
   checks:s.checks.map((_,i)=>value.checks?.[i]===true),imported:value.imported===true,
   notes:(Array.isArray(value.notes)?value.notes:[]).filter(x=>Array.isArray(x)&&x.length===2).slice(0,4).map(([k,v])=>[text(k,40),text(v,5000)])};
 }
 function scope(root,store){
  const found=store.scope(root);
  if(!found.ok)return found;
  if(!found.key.startsWith(oldPrefix))return {ok:false,reason:'account'};
  return {...found,legacyKey:found.key,key:studioPrefix+found.key.slice(oldPrefix.length)};
 }
 function migrate(old){
  if(!plain(old))return blank();
  const draft=(i,j)=>old.parts.slice(i,j).filter(p=>typeof p==='string'&&p.trim()).join('\n\n');
  const parts=[draft(0,2),draft(2,4),draft(4,5)];
  const notes=[['Person',old.character!=='Erik Ponti'?old.character:''],['Händelse',old.event],['Sida i boken',old.page],['Tanke',old.idea]].filter(x=>x[1]);
  const imported=parts.some(x=>x.trim())||!!old.date||notes.length>0;
  return sanitize({mode:imported?'write':'home',parts,date:old.date,notes,imported});
 }
 function load(root,store,s){
  if(scope(root,store).key!==s?.key)return {ok:false,reason:'account'};
  try{
   const token=root.localStorage.getItem(s.key);
   if(token===null){
    const archived=store.read(root,s.legacyKey);
    if(scope(root,store).key!==s.key)return {ok:false,reason:'account'};
    return {ok:true,token:null,state:archived?migrate(archived):blank()};
   }
   if(token.length>maxBytes)return {ok:false,reason:'draft'};
   const data=JSON.parse(token);
   if(scope(root,store).key!==s.key)return {ok:false,reason:'account'};
   if(!plain(data)||data.v!==1||!Array.isArray(data.parts)||data.parts.length!==3)return {ok:false,reason:'draft'};
   return {ok:true,token,state:sanitize(data)};
  }catch{return {ok:false,reason:'draft'};}
 }
 function save(root,store,s,state,expected){
  if(scope(root,store).key!==s?.key)return {ok:false,reason:'account'};
  try{
   const current=root.localStorage.getItem(s.key);
   if(current!==expected)return {ok:false,reason:'conflict'};
   const token=JSON.stringify({v:1,...sanitize(state)});
   if(token.length>maxBytes)return {ok:false,reason:'storage'};
   if(scope(root,store).key!==s.key)return {ok:false,reason:'account'};
   if(token!==current)root.localStorage.setItem(s.key,token);
   return scope(root,store).key===s.key?{ok:true,token}:{ok:false,reason:'account'};
  }catch{return {ok:false,reason:'storage'};}
 }
 return Object.freeze({blank,sanitize,scope,load,save,limit});
});
