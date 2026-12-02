/* Matte OS Learning Insights v0.1. Pure, read-only analysis of existing pupil data.
 * Independent first answers and later retries must never be treated as equal evidence. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.MO_LEARN_INSIGHTS=api;})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const arr=v=>Array.isArray(v)?v:[];
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const time=v=>{const n=typeof v==='string'?Date.parse(v):Number(v);return Number.isFinite(n)&&n>1600000000000?n:0};
const short=(v,n=180)=>String(v??'').slice(0,n);
const FOCUS={
 'f8-expressions:p0':['Minustecken framför x','Samla x-termer och vanliga tal var för sig. Kontrollera minustecknet.'],
 'f8-expressions:p3':['Omkrets med bokstäver','Rita alla fyra sidor först. Skriv uttrycket innan du förenklar.'],
 'f8-equations:p1':['Ekvationer med division','Gör först samma subtraktion i båda leden. Ta sedan bort divisionen.'],
 'f8-equations:p2':['Ekvationer med parentes','Kontrollera hela parentesen. Du kan dela båda leden eller multiplicera in.']
};
function forStudent(attempts,skills,now=Date.now()){
 const recent=arr(attempts).filter(a=>a&&typeof a.s==='string'&&time(a.t)&&now-time(a.t)<=14*86400000);
 if(!recent.length)return {state:'empty',title:'Välj ett kort pass',body:'Efter några uppgifter kan du få ett mer personligt repetitionstips.',skillId:null};
 const bySkill=new Map();
 for(const a of recent){const name=a.s;const x=bySkill.get(name)||new Map();const key=String(a.x||a.t);const old=x.get(key);
  const needsReview=!!old?.needsReview||a.first===false||Number(a.w)>0||a.ok===false;
  if(!old||time(a.t)>=time(old.t))x.set(key,{...a,needsReview});
  else old.needsReview=needsReview;
  bySkill.set(name,x)}
 const ranked=[...bySkill.entries()].map(([id,map])=>{
  const values=[...map.values()],needs=values.filter(a=>a.needsReview);
  return {id,count:values.length,needs:needs.length,score:needs.length*2+Math.min(3,needs.reduce((n,a)=>n+Math.min(3,Number(a.w)||0),0)),last:Math.max(...values.map(a=>time(a.t)))}
 }).filter(x=>x.needs>0).sort((a,b)=>b.score-a.score||b.last-a.last);
 if(!ranked.length)return {state:'positive',title:'Redo för ett nytt problem',body:'Fortsätt med en ny uppgift och förklara varför metoden fungerar.',skillId:null};
 const top=ranked[0],name=short(obj(skills)[top.id]?.title||'det här momentet',90);
 return {state:'practice',title:'Ett smart nästa steg',body:'Du fick rätt till slut, men några frågor i '+name+' behövde mer än ett försök. Testa en ny liknande uppgift i lugnt tempo.',skillId:top.id,uniqueQuestions:top.count,reviewQuestions:top.needs};
}
function forMentor(events,now=Date.now()){
 const valid=arr(events).filter(e=>e&&e.module==='math'&&typeof e.question_id==='string'&&typeof e.is_correct==='boolean'&&time(e.answered_at)&&now-time(e.answered_at)<=14*86400000).sort((a,b)=>time(a.answered_at)-time(b.answered_at));
 const groups=new Map();for(const e of valid){const g=groups.get(e.question_id)||[];g.push(e);groups.set(e.question_id,g)}
 const scored=[...groups.entries()].map(([qid,v])=>{const first=v[0],last=v[v.length-1],wrong=v.filter(x=>!x.is_correct).length,flag=FOCUS[qid];return {questionId:qid,question:short(first.question_text,180),focus:flag?flag[0]:'En tidigare svår uppgift',tip:flag?flag[1]:'Be eleven visa mellanled på en ny, liknande uppgift.',firstCorrect:first.is_correct,lastCorrect:last.is_correct,wrong,tries:v.length,working:arr(last.context?.working).map(x=>short(x,140)).slice(0,3)}});
 const priority=scored.filter(x=>!x.firstCorrect).sort((a,b)=>b.wrong-a.wrong||Number(a.lastCorrect)-Number(b.lastCorrect));
 const firstCorrect=scored.filter(x=>x.firstCorrect).length,lastCorrect=scored.filter(x=>x.lastCorrect).length;
 return {state:groups.size?'ready':'empty',records:valid.length,uniqueQuestions:groups.size,firstCorrect,lastCorrect,priorities:priority.slice(0,3),title:priority.length?'Det här bör repeteras':'Ingen tydlig lucka i dessa svar',body:priority.length?'Följ upp med nya tal och be eleven visa metoden. Många inskickningar på samma fråga räknas inte som nya kunskapsprov.':'Det behövs nya uppgifter och repetition en annan dag innan ett moment kan bedömas som befäst.'};
}
return Object.freeze({forStudent,forMentor});
});