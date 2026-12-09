'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const f=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const C=require('../lara/dagbok-content.js');
const D=require('../lara/dagbok-docx.js');
assert(C.lessons.length>=8);
assert(C.topics.length>=10);
assert(C.exercises.length>=60);
const skills=new Set(C.lessons.map(l=>l.id)), ids=new Set(), prompts=new Set();
for(const q of C.exercises){
 assert(!ids.has(q.id));ids.add(q.id);
 const p=q.prompt.toLocaleLowerCase('sv-SE').replace(/\s+/g,' ').trim();
 assert(!prompts.has(p),p);prompts.add(p);
 assert(skills.has(q.lesson),q.id);assert(q.model&&q.why,q.id);
 if(q.kind==='choice')assert(q.options.length>=2&&q.options[q.answer]!==undefined,q.id);
 else if(q.kind==='order'){
  assert.deepEqual([...q.order].sort(),q.options.map((_,i)=>i),q.id);
 } else assert(q.kind==='open'&&q.criteria.length>0,q.id);
}
assert.equal(C.rubric.length,4);assert.equal(C.rubric.at(-1).levels.A,null);
const h=f('lara/dagbok.html'),app=f('lara/dagbok.js'),entry=f('lara/app.js'),sw=f('lara/sw.js');
assert(h.includes("connect-src 'none'")&&h.includes("script-src 'self'"));
assert(!/\bfetch\(|\.capture\(|sendBeacon\(|MO_STUDY\.markDirty\(/.test(app));
assert(entry.includes("active()==='grade8'")&&entry.includes("p==='/studio/sv'?diaryEntry()"));
assert(sw.includes("'dagbok.html':'./dagbok.html'"));
for(const a of ['dagbok-store.js','dagbok-content.js','dagbok-docx.js','dagbok.js','dagbok.css'])assert(sw.includes(a+'?v=2.0.0-verkstad')&&h.includes(a+'?v=2.0.0-verkstad'),a);
const word=Buffer.from(D.build({title:'Dagboksinlägg',date:'En dag',paragraphs:['Så känns det. <test>']}));assert.equal(word.readUInt32LE(0),0x04034b50);
assert(word.includes(Buffer.from('Times New Roman'))&&word.includes(Buffer.from('&lt;test&gt;')));
require('./dagbok-store-qa.js');
console.log('Dagboksverkstad QA:',C.lessons.length,'lärdelar,',C.topics.length,'ämnen,',C.exercises.length,'unika uppgifter med facit och lokalt exportflöde.');
