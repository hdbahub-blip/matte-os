'use strict';
/* New Swedish + English Word Quest audit: quality, 10–30 distinct words, storage compatibility. */
const release=require('./release-version.js');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const LAB=require('../lara/word-lab-content.js'),O=require('../lara/ordlek.js'),X=O._test;
let n=0;const ok=(pass,msg)=>{assert.ok(pass,msg);n++};
const all=X.WORDS,filter=lang=>all.filter(x=>x.lang===lang);
ok(LAB.categories.length===6,'six intentionally grouped subject categories');
ok(LAB.categories.every(c=>c.topics.length===2),'two subtopics per category');
ok(LAB.originalSvCount>=70,'substantial original contextual Swedish vocabulary');
ok(filter('sv').length>=120,'120+ unique Swedish terms');
ok(filter('en').length>=300,'300+ unique English terms');
// Authoring invariant: every curated Swedish example must contain the EXACT uninflected target.
const rawCurated=fs.readFileSync(path.join(__dirname,'../lara/word-lab-content.js'),'utf8').match(/const SV_ROWS=(\[[^\n]*\]);/);
const curated=JSON.parse(rawCurated[1]);
for(const row of curated){const pieces=row.split('|');ok(LAB.contains(pieces[3],pieces[1]),'authored cloze phrase is exact and playable: '+pieces[1]);}
const terms=new Set();
for(const w of all){
 const key=w.lang+':'+w.word.toLocaleLowerCase();
 ok(!terms.has(key),'no duplicate word '+key);terms.add(key);
 ok(w.meaning.length>=7&&w.sentence.length>=20,'specific explanation and example '+key);
 ok(LAB.contains(w.sentence,w.word),'word can be removed as an exact whole phrase '+key);
 ok(LAB.makeGap(w)?.includes('_____'),'exact sentence cloze generated '+key);
 ok([1,2,3].includes(w.level),'usable difficulty '+key);
 ok(LAB.categories.some(c=>c.id===w.category&&c.topics.some(t=>t[0]===w.topic)),'real category/subtopic '+key);
 if(w.lang==='en')ok(!/[åäöÅÄÖ]/.test(w.meaning+w.sentence),'English explanations are in English '+key);
 for(const kind of ['meaning','sentence']){
  const a=X.options(w,kind),b=X.options(w,kind);
  ok(a.items.length===3&&new Set(a.items).size===3,'three distinct choice options '+key+':'+kind);
  ok(a.correct>=0&&a.correct<3&&a.items[a.correct]===(kind==='sentence'?w.word:w.meaning),'real answer remains correct '+key+':'+kind);
  ok(JSON.stringify(a.items)===JSON.stringify(b.items),'deterministic distractors '+key+':'+kind);
 }
}
const pos=[0,0,0];for(const w of all)for(const kind of ['sentence','meaning'])pos[X.options(w,kind).correct]++;
ok(Math.max(...pos)/(all.length*2)<.42,'no answer letter consistently wins '+pos);
for(const lang of ['sv','en']){
 const a=filter(lang);
 for(const level of [1,2,3])ok(a.filter(w=>w.level===level).length>=30,lang+' level '+level+' offers 30 different words');
 for(const cat of LAB.categories){
   ok(a.filter(w=>w.category===cat.id).length>=9,lang+' category '+cat.id+' has real terms');
   for(const topic of cat.topics){
    const pool=a.filter(w=>w.category===cat.id&&w.topic===topic[0]);
    ok(pool.length>=10,lang+' '+cat.id+'/'+topic[0]+' supports a full 10-word round');
    X.config[lang].category=cat.id;X.config[lang].topic=topic[0];X.config[lang].level=0;X.config[lang].count=10;
    const round=X.tasks(lang,'sentence',false);
    ok(round.length===10&&new Set(round.map(x=>x.w.word)).size===10,lang+' '+cat.id+'/'+topic[0]+' has 10 distinct playable words');
   }
  }
 for(const size of [10,15,20,30]){
  X.config[lang].category='all';X.config[lang].topic='all';X.config[lang].level=0;X.config[lang].count=size;
  for(const kind of ['sentence','meaning','explain','mixed']){
   const tasks=X.tasks(lang,kind,false);
   ok(tasks.length===size,lang+' '+size+' '+kind+' questions');
   ok(new Set(tasks.map(x=>x.w.word)).size===size,'no word repeats in same round '+lang+'/'+size+'/'+kind);
   ok(tasks.every(x=>x.w.lang===lang),'no cross-language tasks');
  }
 }
}
const before=X.startData(),w=filter('sv')[0],item={w,kind:'sentence',key:'sv:'+w.word+':sentence'};
X.set(before);X.remember(item,false);
let record=X.get();
ok(record.profiles.grade9.attempts[item.key].wrong===1,'wrong answer retained under grade9');
ok(!record.profiles.grade8.attempts[item.key],'no cross-grade leakage');
X.remember(item,true);record=X.get();
ok(record.profiles.grade9.attempts[item.key].last===true,'later success resolves outstanding practice');
ok(record.profiles.grade9.attempts[item.key].wrong===1,'error history is preserved');
ok(!X.pending('sv','grade9').includes(item.key),'resolved word removed from repeat queue');
const explain={w,kind:'explain',key:'sv:'+w.word+':explain'};
X.remember(explain,false);ok(X.pending('sv','grade9').includes(explain.key),'self-reported difficulty can be revised later');
ok(X.sanitized(X.get()).profiles.grade9.attempts[explain.key].wrong===1,'new self-explanation results survive backup/restore');
ok(X.sanitized({v:1,profiles:{grade9:{attempts:{[item.key]:record.profiles.grade9.attempts[item.key]}}}}).profiles.grade9.attempts[item.key].last,'old v1 learner backups still readable');
ok(O.screen('sv').includes('Ordjakten'),'Swedish learner dashboard');
ok(O.screen('en').includes('Word Quest'),'English learner dashboard');
ok(O.screen('en').includes('data-ov-lang="en"'),'filter controls carry English screen context');
ok(O.screen('sv').includes('data-ov-lang="sv"'),'filter controls carry Swedish screen context');
for(const lemma of ['tydlig','representativ']){
 const entry=filter('sv').find(x=>x.word===lemma),key='sv:'+lemma+':sentence';
 ok(entry&&LAB.contains(entry.sentence,entry.word),'legacy inflected term retains valid natural cloze: '+lemma);
 const restored=X.sanitized({v:1,profiles:{grade9:{attempts:{[key]:{at:Date.now(),n:2,wrong:1,first:false,last:false}}}}});
 ok(restored.profiles.grade9.attempts[key]?.wrong===1,'legacy vocabulary attempts are not silently discarded: '+lemma);
}
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const index=read('lara/index.html'),sw=read('lara/sw.js'),root=read('sw.js'),app=read('lara/app.js'),hub=read('lara/language-studio.js');
ok(index.indexOf('speaking-wordbank.js')<index.indexOf('word-lab-content.js')&&index.indexOf('word-lab-content.js')<index.indexOf('ordlek.js'),'content dependencies load before game');
for(const asset of ['word-lab-content.js?v=2.1.0-contexts','ordlek.js?v=2.3.0-rotation','ordlab.css?v=2.0.0']){
 ok(index.includes(asset),'Word Quest asset loaded '+asset);
 ok(sw.includes(asset),'Word Quest asset cached offline '+asset);
 ok(root.includes('lara/'+asset),'root upgrade precaches Word Quest asset '+asset);
}
ok(sw.includes(release.verify('learning')),'isolated learning cache correctly bumped');
ok(root.includes(release.verify('root')),'root PWA cache correctly bumped');
ok(hub.includes("plainLink('#/ord/'+lang"),'both language studios expose the word lab directly');
ok(app.includes("MO_ORDLEK.screen(p.split('/')[2])"),'original route preserved');
ok(app.includes('ordlek:window.MO_ORDLEK?.exportData?.()'),'existing backup still includes vocabulary');
for(const p of ['foralder/index.html','studera/index.html']){
 const html=read(p),a=html.indexOf('speaking-wordbank.js?v=1.0.0'),b=html.indexOf('word-lab-content.js?v=2.1.0-contexts'),c=html.indexOf('ordlek.js?v=2.3.0-rotation');
 ok(a>=0&&a<b&&b<c,'parent and cooperative learning see the same full vocabulary without extra account steps: '+p);
}
ok(!/fetch\s*\(|XMLHttpRequest|sendBeacon|MediaRecorder|getUserMedia/.test(read('lara/ordlek.js')+read('lara/word-lab-content.js')),'no new network calls or recordings');
ok(!/getElementById\('ov-explain-answer'\).*setItem/s.test(read('lara/ordlek.js')),'free text is not persisted');
ok(read('lara/ordlab.css').includes(':focus-visible')&&read('lara/ordlab.css').includes('prefers-reduced-motion'),'accessible keyboard focus and reduced motion');
X.set(X.startData());
console.log('WORD QUEST CONTENT & PRIVACY '+n+'/'+n+' PASS · '+filter('sv').length+' SV · '+filter('en').length+' EN · positions '+pos.join('/'));
