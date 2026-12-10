'use strict';
const assert=require('node:assert/strict');
const kv=new Map();
globalThis.localStorage={getItem:k=>kv.get(k)||null,setItem:(k,v)=>kv.set(k,String(v))};
let grade='grade8';
globalThis.MOL_ACTIVE=()=>grade;
globalThis.MOL_RENDER=()=>{};
globalThis.MO_STUDY={canWriteLocal:()=>true};
require('../lara/texts-immersive-20261116.js');
require('../lara/texts-sv.js');
require('../lara/texts-en.js');
const O=require('../lara/ordlek.js'),V=O._test,LAB=require('../lara/word-lab-content.js');
const W=require('../lara/sprak.js'),R=W._test;
let n=0;
function ok(x,msg){assert.ok(x,msg);n++;}
const syntax=x=>String(x).toLowerCase().replace(/\s+/gu,' ').trim();
const langs=['sv','en'];
for(const lang of langs){
 const words=V.WORDS.filter(w=>w.lang===lang);
 ok(words.length===({sv:192,en:323})[lang],lang+' vocabulary ID count preserved');
 ok(words.filter(w=>w.contexts.length>=2).length>=65,lang+' has materially new alternate contexts');
 let gapCount=0;const globalGaps=new Set();
 for(const w of words){
  const wkey=w.lang+':'+w.word;
  for(const sentence of w.contexts){
   const gap=LAB.makeGap(w,sentence);
   ok(LAB.contains(sentence,w.word)&&gap.match(/_____/g)?.length===1,wkey+' valid phrase replacement');
   ok(!LAB.contains(gap,w.word),wkey+' target must not be visible in the gap sentence');
   ok(!globalGaps.has(syntax(gap)),wkey+' no repeated visible gap within its language');
   globalGaps.add(syntax(gap));gapCount++;
  }
  for(const kind of ['sentence','meaning']){
   const value=w[kind==='sentence'?'word':'meaning'];
   const reps=[0,1,2].map(r=>V.options(w,kind,r));
   ok(new Set(reps.map(x=>x.correct)).size===3,wkey+' '+kind+' rotates through all letters');
   for(let r=0;r<3;r++){
    const c=reps[r];
    ok(c.items.length===3&&new Set(c.items.map(LAB.answerKey)).size===3,wkey+' distinct options');
    ok(c.items[c.correct]===value,wkey+' correct answer is stable');
    ok(JSON.stringify(V.options(w,kind,r))===JSON.stringify(c),wkey+' deterministic seeded round');
    ok(c.sources[c.correct]===w,wkey+' answer/explanation provenance preserved');
   }
  }
 }
 const config=V.config[lang],full={category:'all',topic:'all',level:0,count:10};
 Object.assign(config,full);V.set(V.startData());let recent=[];
 for(let i=0;i<35;i++){
  const deck=V.tasks(lang,'sentence'),ids=deck.map(x=>x.key);
  ok(ids.length===10&&ids.every(k=>!recent.includes(k)),lang+' no immediate reuse with ample vocabulary at round '+i);
  ok(new Set(ids).size===10&&deck.every(x=>x.w.lang===lang),lang+' new round is unique and keeps language');
  ok(new Set(deck.map(x=>syntax(LAB.makeGap(x.w,x.sentence)))).size===10,lang+' no prompt doubles');
  V.begin(lang,'sentence');recent=ids;
 }
 ok(V.get().profiles.grade9.rounds[lang]===0,'round and exposure do not transfer grades');
 const cat=LAB.categories[0];Object.assign(config,full,{category:cat.id,topic:cat.topics[0][0],level:2,count:30});
 V.set(V.startData());
 const smallA=V.tasks(lang,'sentence');V.begin(lang,'sentence');const smallB=V.tasks(lang,'sentence');
 ok(smallA.length>0&&smallA.length<=30&&smallB.length===smallA.length,lang+' small bank never pads with invalid words');
 ok(smallB.every(x=>x.w.category===cat.id&&x.w.topic===cat.topics[0][0]&&x.w.level===2),lang+' small bank keeps filters');
 if(smallA.length>1)ok(smallA[0].key!==smallB[0].key,lang+' small bank starts with a different word');
 for(const a of smallA) {
  const b=smallB.find(x=>x.key===a.key);
  if(b)ok(a.opt.correct!==b.opt.correct&&(a.w.contexts.length===1||a.sentence!==b.sentence),lang+' small repeated term changes context when available and answer slot always');
 }
 Object.assign(config,full);
 console.log(lang,gapCount+' distinct vocabulary contexts');
}
let total=0;
for(const t of R.BANK){
 const key=t.lang+':'+t.id,cs=R.CLOZE_TASKS.get(key),initial=R.empty();
 R.setStore(initial);
 ok(JSON.stringify(R.freshReadDeck(t,grade))===JSON.stringify(t.tasks),key+' first reading retains original tasks');
 ok(cs.length>=2,key+' has at least two fresh clozes');
 const answers=new Set(t.tasks.filter(k=>k.type==='cloze').flatMap(k=>k.accept).map(R.norm));
 const prompts=new Set();
 for(const k of cs){
  total++;
  ok(k.sentence.match(/___/gu)?.length===1&&k.options.length===3,key+' valid typed optional-choice challenge');
  ok(new Set(k.options.map(R.norm)).size===3&&k.options[0]===k.accept[0],key+' distinct options and known answer');
  ok(R.evaluate(t,k,k.accept[0]).ok&&k.options.slice(1).every(o=>!R.evaluate(t,k,o).ok),key+' all wrong choices are rejected');
  ok(t.paragraphs[k.sourceParagraph].includes(k.sentence.replace('___',k.accept[0])),key+' full answer restores exact source sentence');
  ok(!answers.has(R.norm(k.accept[0]))&&!prompts.has(syntax(k.sentence)),key+' fresh visual prompt and target');
  if(t.lang==='en')ok(!/[åäö]/ui.test(k.hint),key+' clear English context hint');
  answers.add(R.norm(k.accept[0]));prompts.add(syntax(k.sentence));
 }
 const now=Date.now()-3;
 const done=R.empty(); done.profiles[grade].texts[key]={done:now,started:now-50,pair:0};
 for(const k of t.tasks)done.profiles[grade].tasks[key+':'+k.id]={at:now,ok:true,help:false,n:1,mode:'solo'};
 R.setStore(done);let d=R.freshReadDeck(t,grade);
 ok(d.length===10&&d.filter(x=>x.type==='cloze').length===2,key+' two typed gap challenges in revisit');
 ok(d.every(x=>x.id.startsWith('extra-')),key+' first revisit avoids authored seen questions');
 d.forEach(x=>done.profiles[grade].tasks[key+':'+x.id]={at:now+1,ok:true,help:false,n:1,mode:'solo'});
 R.setStore(done);const revisit=R.freshReadDeck(t,grade);
 ok(revisit.length===10&&!revisit.filter(x=>x.type==='cloze').some(x=>d.find(y=>y.id===x.id)),key+' subsequent typed gap is distinct after submission');
 ok(R.getStore().profiles[grade].tasks[key+':'+d.find(x=>x.type==='cloze').id]?.ok,key+' newly graded IDs survive storage sanitization');
 ok(JSON.stringify(R.tasksFor(t,'guest'))===JSON.stringify(t.tasks)&&JSON.stringify(R.tasksFor(t,'pair'))===JSON.stringify(t.tasks),key+' same authored challenges retained for group and guests');
 ok(!R.getStore().profiles.grade9.texts[key],key+' separate profiles');
}
console.log('LANGUAGE ROTATION '+n+'/'+n+' PASS · '+total+' extra cloze tasks in '+R.BANK.length+' source passages');
