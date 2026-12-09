'use strict';
const assert=require('node:assert/strict');
const S=require('../lara/dagbok-store.js');
const AUTH='matteos-study-auth-v1', OWNER='matteos.study.workspace-owner.v1', WHO='matteos.study.identity.v1';
const MATH='matteos.v5', LEARN='matteos.larande.v1', LEGACY='matte-os-dagbok-v1';
const A='e4e6d9d3-9551-41c9-bff6-b8172aa0b190', B='4367b4b8-8dc6-4bad-b064-980cedf4addf';
let n=0;
function test(name,fn){fn();n++;console.log('PASS',name);}
function mock(){
 const rows=new Map(),getLog=[],setLog=[];
 const ls={
  getItem(k){getLog.push(k);return rows.get(k)??null;},
  setItem(k,v){setLog.push(k); rows.set(k,String(v));},
  removeItem(k){rows.delete(k);},
  key(i){return [...rows.keys()][i]??null;},
  get length(){return rows.size;}
 };
 const root={localStorage:ls};
 function put(k,v){rows.set(k,typeof v==='string'?v:JSON.stringify(v));}
 function local(grade, source=MATH){for(const k of [AUTH,OWNER,WHO,MATH,LEARN])rows.delete(k);put(source,{v:source===MATH?5:1,active:grade});}
 function owner(id,grade='grade8',role='learner'){put(AUTH,{user:{id},access_token:'synthetic-do-not-use'});put(OWNER,id);put(WHO,{role,grade,user_id:id});}
 return {rows,root,ls,put,local,owner,getLog,setLog};
}
test('Empty context requests deliberate profile selection, URL grade never grants access',()=>{
 const x=mock();x.root.location={search:'?grade=grade8'};
 assert.deepEqual(S.scope(x.root),{ok:false,reason:'choose'});
});
test('Without Maths state, deliberate learning profile is accepted',()=>{
 const x=mock();x.local('grade8',LEARN);
 assert.equal(S.scope(x.root).kind,'local');
});
test('Root grade takes precedence just like Svenska startup; grade9 never opens drafts',()=>{
 const x=mock();x.local('grade9');x.put(LEARN,{v:1,active:'grade8'});
 assert.deepEqual(S.scope(x.root),{ok:false,reason:'grade'});
 x.local('grade8');x.put(LEARN,{v:1,active:'grade9'});
 assert.equal(S.scope(x.root).kind,'local');
});
test('Local draft, UTF-8 Swedish text, practice/feedback and lesson survive reload',()=>{
 const x=mock();x.local('grade8');const k=S.scope(x.root).key;
 assert.equal(S.read(x.root,k),null);
 const data=S.blank();data.stage=3;data.lesson=40;data.part=4;data.parts[2]='Åsa säger: <script>hej</script> & så gick jag. 🗒️';
 data.pract={seen:['question-1','question-2','question-2'],current:'question-2',last:{id:'question-2',correct:null,show:true,picks:[1,0,2],open:'En möjlighet.'},focus:'satsradning',answered:1,correct:0};
 data.checks={'ordgrans':true,'datum':false};
 assert(S.write(x.root,k,data));
 const fresh={localStorage:x.ls}, copy=S.read(fresh,k);
 assert.equal(copy.parts[2],data.parts[2]);assert.equal(copy.stage,3);assert.equal(copy.lesson,40);assert.equal(copy.part,4);
 assert.deepEqual(copy.pract,{...data.pract,seen:['question-1','question-2']});
 assert.deepEqual(copy.checks,data.checks);assert(copy.updatedAt>0);
});
test('Grade change rejects reads and writes with a stale key before touching it',()=>{
 const x=mock();x.local('grade8');const k=S.scope(x.root).key;
 assert(S.write(x.root,k,{parts:['första']}));const snapshot=x.rows.get(k);
 x.local('grade9');x.getLog.length=0;x.setLog.length=0;
 assert.equal(S.read(x.root,k),null);assert.equal(S.write(x.root,k,{parts:['överskriv']}),false);
 assert(!x.getLog.includes(k));assert.equal(x.setLog.length,0);assert.equal(x.rows.get(k),snapshot);
});
test('Learners A and B have disjoint local namespaces; A→B rejects A key',()=>{
 const x=mock();x.local('grade8');const anon=S.scope(x.root).key;
 S.write(x.root,anon,{parts:['lokalt']});x.owner(A);const a=S.scope(x.root);
 assert.equal(a.kind,'learner');assert.notEqual(anon,a.key);
 assert.equal(S.read(x.root,anon),null);assert(S.write(x.root,a.key,{parts:['A privat']}));
 x.owner(B);const b=S.scope(x.root);assert.notEqual(a.key,b.key);assert.equal(S.read(x.root,b.key),null);assert.equal(S.read(x.root,a.key),null);
 assert.equal(S.write(x.root,a.key,{parts:['utifrån B']}),false);assert(S.write(x.root,b.key,{parts:['B privat']}));
 x.owner(A);assert.equal(S.read(x.root,a.key).parts[0],'A privat');assert.equal(S.read(x.root,b.key),null);
 x.local('grade8');assert.equal(S.read(x.root,anon).parts[0],'lokalt');
});
test('Logged-in grade9 and mentor have no diary scope regardless of local grade8',()=>{
 const x=mock();x.local('grade8');x.owner(A,'grade9');
 assert.deepEqual(S.scope(x.root),{ok:false,reason:'grade'});
 x.owner(A,'grade8','mentor');assert.deepEqual(S.scope(x.root),{ok:false,reason:'account'});
});
test('Missing auth/cache, stale owner and mismatches fail closed',()=>{
 const x=mock();
 for(const k of [AUTH,OWNER,WHO]){x.local('grade8');x.owner(A);x.rows.delete(k);assert.deepEqual(S.scope(x.root),{ok:false,reason:'account'});}
 x.local('grade8');x.owner(A);x.put(AUTH,{user:{id:B}});assert.deepEqual(S.scope(x.root),{ok:false,reason:'account'});
 x.owner(A);x.put(WHO,{user_id:B,grade:'grade8',role:'learner'});assert.deepEqual(S.scope(x.root),{ok:false,reason:'account'});
 x.owner(A);x.put(AUTH,'{invalid');assert.deepEqual(S.scope(x.root),{ok:false,reason:'account'});
});
test('If a live study bridge exists it must agree and not report a transition',()=>{
 const x=mock();x.local('grade8');x.owner(A);
 let status='connected',current={user_id:A,grade:'grade8',role:'learner'};
 x.root.MO_STUDY={profile:()=>current,info:()=>({status})};
 assert.equal(S.scope(x.root).kind,'learner');
 current={...current,user_id:B};assert.equal(S.scope(x.root).reason,'account');
 current={...current,user_id:A};status='workspace-changed';assert.equal(S.scope(x.root).reason,'account');
});
test('An identity switch while reading a draft never discloses the old text',()=>{
 const x=mock();x.owner(A);const a=S.scope(x.root).key;S.write(x.root,a,{parts:['A hemligt']});
 const original=x.ls.getItem;
 x.ls.getItem=k=>{const val=original(k);if(k===a)x.owner(B);return val;};
 assert.equal(S.read(x.root,a),null);
});
test('Legacy presence is detected via key-only enumeration, never parsed or removed',()=>{
 const x=mock();x.local('grade8');x.put(LEGACY,'LEGACY_PRIVATE');x.getLog.length=0;
 assert(S.legacyExists(x.root));assert(!x.getLog.includes(LEGACY));assert.equal(x.rows.get(LEGACY),'LEGACY_PRIVATE');
 x.local('grade9');assert(!S.legacyExists(x.root));assert.equal(x.rows.get(LEGACY),'LEGACY_PRIVATE');
});
test('All input bounded and only safe types / known fields survive',()=>{
 const x=mock();x.local('grade8');const key=S.scope(x.root).key;
 const p={stage:999,lesson:99999,part:999,date:'a'.repeat(200),parts:['x'.repeat(40000),23],ignored:'NO',checks:JSON.parse('{"on":true,"__proto__":true,"constructor":true,"a":"NO","id with spaces":false}'),pract:{seen:['ok','unsafe space','ok'],current:{id:'DO_NOT_PERSIST'},last:{id:'safe',correct:true,show:true,picks:[0,1,-1,42,'1'],open:'ö'.repeat(5000),extra:'NO'},answered:-2,correct:100}};
 assert(S.write(x.root,key,p));const draft=S.read(x.root,key);
 assert.equal(draft.part,4);assert.equal(draft.date.length,100);assert.equal(draft.parts[0].length,12000);assert.equal(draft.parts[1],'');
 assert.deepEqual(draft.checks,{on:true});assert.deepEqual(draft.pract.seen,['ok']);assert.equal(draft.pract.current,null);
 assert.deepEqual(draft.pract.last.picks,[0,1]);assert.equal(draft.pract.last.open.length,2500);
 assert.equal(draft.pract.correct,0);assert.equal(draft.ignored,undefined);assert.equal(draft.pract.last.extra,undefined);
});
test('Storage denial, quota, corrupted JSON and foreign keys fail safely',()=>{
 const x=mock();x.local('grade8');const key=S.scope(x.root).key;
 x.put(key,'{broken');assert.equal(S.read(x.root,key),null);
 assert.equal(S.read(x.root,'matteos.larande.v1'),null);
 assert.equal(S.write(x.root,'matteos.larande.v1',{parts:['mal']}),false);
 const old=x.rows.get(key);x.ls.setItem=()=>{throw Error('QUOTA_EXCEEDED');};assert.equal(S.write(x.root,key,S.blank()),false);assert.equal(x.rows.get(key),old);
 const denied={get localStorage(){throw Error('SecurityError');}};
 assert.deepEqual(S.scope(denied),{ok:false,reason:'storage'});assert.equal(S.read(denied,key),null);
});
console.log('DIARY STORE PASS · '+n);
