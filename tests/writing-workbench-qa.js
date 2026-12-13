'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=require('../lara/language-studio-content.js');
const sv=require('../lara/writing-sv.js');
const en=require('../lara/writing-en.js');
const uniforms=require('../lara/writing-skoluniform.js');
const applications=require('../lara/writing-applications.js');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const scopes={sv,en};
let model=0,steps=0,topics=0;
for(const [lang,pool] of Object.entries(scopes)){
 for(const [id,d] of Object.entries(pool)){
  assert(id.startsWith(lang+'-'));
  for(const key of ['title','purpose','modelTitle','challenge'])assert(d[key]?.trim(),id+' '+key);
  assert(d.parts.length>=3,id);
  assert(d.checks.length>=3,id);
  for(const part of d.parts){for(const key of ['label','text','why','ask','starter'])assert(part[key]?.trim(),id+' '+key);steps++;}
  assert(d.topics.length>=2,id);
  for(const t of d.topics){assert(t.name?.trim());assert.equal(t.ideas.length,d.parts.length,id);assert(t.ideas.every(x=>x.trim()));topics++;}
  if(d.speech){assert(d.speech.model.length>=4);assert.equal(d.speech.model.length,d.speech.notes.length);assert(d.speech.tip.trim());}
  model++;
 }
}
for(const u of src.units){const d=scopes[u.lang][u.id]||applications.get(u);assert(d?.parts.length>=2,'No guided writing support for '+u.id);}
for(const f of ['writing-workbench.css','writing-sv.js','writing-skoluniform.js','writing-en.js','writing-workbench.js','writing-applications.js']){
 assert(read('lara/index.html').includes('./'+f+'?v='+(f==='writing-workbench.js'?'1.1.0':'1.0.0')),'HTML misses '+f);
 assert(read('lara/sw.js').includes('./'+f+'?v='+(f==='writing-workbench.js'?'1.1.0':'1.0.0')),'Offline cache misses '+f);
}
const deep=require('../lara/uniform-data.js');
assert.equal(deep.cases.length,16);
assert.deepEqual(new Set(deep.cases.map(c=>c[0])).size,16);
for(const c of deep.cases)assert(c.slice(0,6).every(t=>t.length)&& (c[6]==null||deep.sources[c[6]]));
assert(deep.sources.every(s=>new URL(s[3]).protocol==='https:'));
assert(deep.essay.length===7&&deep.speech.length===7);
for(const f of ['uniform-data.js','uniform.js','uniform.css']){
 for(const p of ['lara/index.html','lara/sw.js','sw.js'])assert(read(p).includes(f+'?v=1'));
}
const wb=require('../lara/writing-workbench.js');
const arg=wb.get('sv','sv-skriva-argument');
assert.match(arg.parts.map(x=>x.label).join(' '),/tes.*Argument 1.*Argument 2.*Motargument.*Bemötande.*Avslutning/is);
assert(arg.parts.map(x=>x.text).join(' ').split(/\s+/).length>=190);
assert(arg.speech.model.length>=4);
assert.equal(uniforms.length,2);
assert.notEqual(uniforms[0].modelTitle,uniforms[1].modelTitle);
for(const [i,d] of uniforms.entries()){
 assert.match(d.name,/skoluniform/i);
 assert.match(d.name,i===0?/för/i:/emot/i);
 assert.equal(d.parts.length,arg.parts.length);
 assert(d.parts.every(p=>['label','text','why','ask','starter'].every(k=>p[k]?.trim())));
 assert.equal(d.speech.model.length,d.speech.notes.length);
 assert(d.topics.every(x=>x.ideas.length===d.parts.length));
 steps+=d.parts.length;topics+=d.topics.length;
 const size=d.parts.map(p=>p.text).join(' ').split(/\s+/).length;
 assert(size>=150&&size<=250,'whole readable school text');
}
assert(distinct(uniforms.map(u=>u.parts.map(p=>p.text).join(' '))));
function distinct(values){return new Set(values).size===values.length;}
assert(wb.get('sv','__proto__')===null);
assert(!read('lara/writing-workbench.js').match(/localStorage|fetch\(|\.capture\(/));
console.log('PASS',model+uniforms.length,'complete models,',steps,'explained sections,',topics,'guided topics,',src.units.length,'existing writing routes mapped; scoped offline assets; no persistence or transmission.');
