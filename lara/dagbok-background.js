/* A pending school draft also catches up if the learner returns to another room. */
(function(){
 'use strict';
 const S=window.MO_STUDY, L=window.DiaryLocal, Old=window.MODiaryStore;
 if(!S||!L||!Old||!window.DiarySync)return;
 function owned(){
  const p=S.profile(), scope=L.scope(window,Old);
  return p?.role==='learner'&&p.grade==='grade8'&&scope.ok&&scope.kind==='learner'
   ?{id:p.user_id,scope}:null;
 }
 const current=id=>owned()?.id===id;
 const sync=window.DiarySync.connect(window,{
  client:()=>S.client(),
  current,
  get(){
   const p=owned();if(!p)return null;
   const d=L.load(window,Old,p.scope);
   // No draft downloads from an unrelated page, or migration of anonymous text.
   if(!d.ok||d.token===null&&!d.state.imported)return null;
   return {id:p.id,token:d.token,state:d.state};
  },
  apply(id,token,body){
   const p=owned();if(p?.id!==id)return false;
   const d=L.load(window,Old,p.scope);
   if(!d.ok||d.token!==token)return false;
   return L.save(window,Old,p.scope,{...d.state,date:body.date,
    parts:['start','body','end'].map(k=>body.parts[k]),checks:body.checks,
    ...body.progress},token).ok;
  }
 });
 let last=null;
 function wake(){
  const p=owned(), info=S.info();
  if(!p||!info.connected||!info.network)return;
  try{
   const candidate=localStorage.getItem(p.scope.key)??localStorage.getItem(p.scope.legacyKey);
   if(candidate===null||last?.id===p.id&&last?.value===candidate)return;
   last={id:p.id,value:candidate};sync.poke();
  }catch{}
 }
 function resume(){last=null;wake();}
 window.addEventListener('matte-study-status',wake);
 window.addEventListener('online',resume);
 window.addEventListener('focus',resume);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
 window.addEventListener('storage',e=>{if(e.key?.startsWith('matteos.dagbok.studio.v1.learner.'))wake();});
 wake();
})();
