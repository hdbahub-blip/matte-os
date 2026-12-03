/* Matte OS: bounded, deterministic checker for optional linear equation steps.
   It never calls eval, never invents a diagnosis and returns UNKNOWN outside supported grammar. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.MO_STEP_COACH=api;})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const EPS=1e-8,eq=(a,b)=>Math.abs(a-b)<EPS*Math.max(1,Math.abs(a),Math.abs(b));
const clone=(x,k)=>({a:x.a*k,b:x.b*k});
function parseExpr(input){
 const str=String(input||'').replace(/[−–]/g,'-').replace(/,/g,'.').replace(/\s+/g,'');
 const tokens=str.match(/(?:\d+(?:\.\d+)?|x|[()+*/-])/g)||[];
 if(!str||tokens.join('')!==str||tokens.length>80)return null;
 let pos=0,broken=false;
 const peek=()=>tokens[pos],take=()=>tokens[pos++];
 function atom(){
  const t=peek();if(t==='+'||t==='-'){take();const a=atom();return a?clone(a,t==='-'?-1:1):null}
  if(t==='('){take();const v=sum();if(take()!==')')return null;return v}
  if(t==='x'){take();return {a:1,b:0}}
  if(t&&/^\d+(?:\.\d+)?$/.test(t)){take();return {a:0,b:Number(t)}}
  return null;
 }
 function product(){
  let l=atom();if(!l)return null;
  while(pos<tokens.length){
   const t=peek(),implicit=t==='x'||t==='('||/^\d/.test(t||'');
   if(t!=='*'&&t!=='/'&&!implicit)break;
   const op=t==='/'?'/':'*';if(!implicit)take();
   const r=atom();if(!r)return null;
   if(op==='/'){if(!eq(r.a,0)||eq(r.b,0))return null;l=clone(l,1/r.b)}
   else {if(!eq(l.a*r.a,0))return null;l={a:l.a*r.b+l.b*r.a,b:l.b*r.b}}
  }
  return l;
 }
 function sum(){
  let l=product();if(!l)return null;
  while(peek()==='+'||peek()==='-'){
   const k=take()==='+'?1:-1,r=product();if(!r)return null;
   l={a:l.a+k*r.a,b:l.b+k*r.b};
  }
  return l;
 }
 const result=sum();
 return result&&pos===tokens.length&&!broken&&Number.isFinite(result.a)&&Number.isFinite(result.b)?result:null;
}
function parseLine(text){
 const raw=String(text||'').replace(/\$/g,'').trim();
 const sides=raw.split('=');
 if(sides.length===1){const p=parseExpr(sides[0]);return p?{kind:'expression',...p}:null}
 if(sides.length!==2)return null;
 const l=parseExpr(sides[0]),r=parseExpr(sides[1]);return l&&r?{kind:'equation',a:l.a-r.a,b:l.b-r.b}:null;
}
function same(a,b){
 if(!a||!b||a.kind!==b.kind)return false;
 if(a.kind==='expression')return eq(a.a,b.a)&&eq(a.b,b.b);
 const az=eq(a.a,0),bz=eq(b.a,0);
 if(az||bz)return az&&bz&&(eq(a.b,0)===eq(b.b,0));
 return eq(-a.b/a.a,-b.b/b.a);
}
function inspect(question,working){
 const steps=(Array.isArray(working)?working:[]).map(x=>String(x||'').trim()).filter(Boolean).slice(0,3);
 if(!steps.length)return {status:'empty',message:''};
 const match=String(question||'').match(/^\s*(?:Lös|Förenkla)\s+(.+?)[.!?]?\s*$/i);
 const original=match?parseLine(match[1].replace(/[.!?]\s*$/,'')):null;
 if(!original)return {status:'unknown',message:'Jag kan inte kontrollera de här mellanleden säkert ännu. Visa dem gärna för din mentor.'};
 let prev=original;
 for(let i=0;i<steps.length;i++){
  const next=parseLine(steps[i]);
  if(!next||next.kind!==prev.kind)return {status:'unknown',message:'Jag kan inte tolka hela mellanled '+(i+1)+' automatiskt. Be gärna mentorn granska det.'};
  if(!same(prev,next))return {status:'deviation',step:i+1,message:'Mellanled '+(i+1)+' verkar ändra uttryckets eller ekvationens värde. Kontrollera tecken och räknesätt just där.'};
  prev=next;
 }
 return {status:'consistent',message:'Mellanleden ser matematiskt likvärdiga ut. Kontrollera också att slutsvaret stämmer.'};
}
return Object.freeze({inspect,parseLine,same});
});