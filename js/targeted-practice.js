/* Matte OS: safe, bounded original algebra variants for short targeted review.
 * Numeric answers are constructed with the problem, not AI-guessed. No backend privileges. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.MO_TARGETED_PRACTICE=api;})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const count=(n,max)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)));
function make(skillId,questionKey,seed){
 const n=count(seed,1000000000),k=1+(n%5),m=2+(Math.floor(n/5)%4),p=2+(Math.floor(n/19)%5),q=3+(Math.floor(n/7)%6);
 const source=String(questionKey||'');
 let t;
 if(skillId==='f8-expressions'){
  if(source==='p3')t={q:'En rektangel har sidorna x och x + '+k+'. Skriv ett förenklat uttryck för omkretsen.',type:'expr',a:'4x+'+(2*k),method:'En rektangel har fyra sidor: x + (x + '+k+') + x + (x + '+k+') = 4x + '+(2*k)+'.',kind:'perimeter'};
  else t={q:'Förenkla '+(m+p)+'x − '+m+'x + '+(q+k)+' − '+k+'.',type:'expr',a:p+'x+'+q,method:'Samla x-termerna och vanliga tal var för sig. '+(m+p)+'x − '+m+'x = '+p+'x; '+(q+k)+' − '+k+' = '+q+'.',kind:'minus'};
 }else if(skillId==='f8-equations'){
  if(source==='p2'){const solution=q,plus=k,mul=m; t={q:'Lös '+mul+'(x + '+plus+') = '+(mul*(solution+plus))+'.',type:'num',a:solution,method:'Dela båda sidor med '+mul+'. Då blir x + '+plus+' = '+(solution+plus)+'. Ta bort '+plus+' på båda sidor: x = '+solution+'.',kind:'parenthesis'}}
  else {const div=m,plus=k,solution=q*div; t={q:'Lös x/'+div+' + '+plus+' = '+(q+plus)+'.',type:'num',a:solution,method:'Ta först bort '+plus+' på båda sidor: x/'+div+' = '+q+'. Multiplicera båda sidor med '+div+': x = '+solution+'.',kind:'division'}}
 }else return null;
 return Object.freeze({...t,skillId,seed:n,id:'v'+n+'-'+t.kind});
}
return Object.freeze({make});
});