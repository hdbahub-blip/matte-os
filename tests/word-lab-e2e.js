'use strict';
/* Synthetic learner acceptance of both languages. Does not use real accounts or data. */
const release=require('./release-version.js');
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
const name=process.argv[3]==='webkit'?'webkit':'chromium',engine=name==='webkit'?webkit:chromium;
(async()=>{
 let n=0;const ok=(v,m)=>{assert.ok(v,m);n++};
 const b=await engine.launch({headless:true,...(name==='chromium'&&process.env.MATTE_BROWSER_EXE?{executablePath:process.env.MATTE_BROWSER_EXE}:{})});
 try{
 for(const width of (name==='webkit'?[390]:[320,390,980])){
  const c=await b.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(16000);p.on('pageerror',e=>errors.push(String(e.message)));
  for(const lang of ['sv','en']){
   await p.goto(base+'lara/#/studio/'+lang,{waitUntil:'domcontentloaded'});
   await p.locator('.ls-word-spotlight a[href="#/ord/'+lang+'"]').click();
   await p.locator('.ov-root[data-ov-screen="home"]').waitFor();
   ok(await p.locator('html').getAttribute('lang')===lang,'correct HTML language '+lang+width);
   ok(await p.locator('.ov-mode.primary').count()===2,'two principal games '+lang+width);
   ok(await p.locator('.ov-settings[open]').count()===0,'optional selectors collapsed '+lang+width);
   ok(await p.locator('.ov-more[open]').count()===0,'secondary games collapsed '+lang+width);
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home fits screen '+lang+width);
   const length=await p.evaluate(l=>window.MO_ORDLEK._test.WORDS.filter(w=>w.lang===l).length,lang);
   ok(length>=100,'real vocabulary corpus '+lang+width);
   await p.locator('.ov-settings > summary').click();
   for(const size of [10,15,20,30]){
    await p.locator('[data-ord="count"][data-count="'+size+'"]').click();
    const tasks=await p.evaluate(l=>window.MO_ORDLEK._test.tasks(l,'sentence'),lang);
    ok(tasks.length===size&&new Set(tasks.map(x=>x.w.word)).size===size,'distinct '+size+' words '+lang+width);
   }
   await p.locator('[data-ord="count"][data-count="10"]').click();
   await p.locator('[data-ord="category"][data-category="society"]').click();
   ok(await p.locator('[data-ord="topic"][data-topic="fairness"]').count()===1,'subtopic choices appear '+lang+width);
   await p.locator('[data-ord="topic"][data-topic="fairness"]').click();
   await p.locator('[data-ord="level"][data-level="3"]').click();
   const filtered=await p.evaluate(l=>window.MO_ORDLEK._test.available(l),lang);
    ok(await p.evaluate(l=>window.MO_ORDLEK._test.config[l].category==='society'&&window.MO_ORDLEK._test.config[l].topic==='fairness'&&window.MO_ORDLEK._test.config[l].level===3,lang),'filters update displayed language '+lang+width);
   ok(filtered.length>0&&filtered.every(w=>w.category==='society'&&w.topic==='fairness'&&w.level===3),'curriculum category/level '+lang+width);
   await p.locator('[data-ord="category"][data-category="all"]').click();
   await p.locator('[data-ord="level"][data-level="0"]').click();
   await p.locator('.ov-mode.primary[data-kind="sentence"]').click();
   await p.locator('.ov-root[data-ov-screen="round"]').waitFor();
   ok((await p.locator('.ov-round-label').innerText()).includes('10'),'ten words in active round '+lang+width);
   ok(await p.locator('.ov-answer').count()===3,'three meaningful options '+lang+width);
   ok((await p.locator('.ov-sentence').innerText()).includes('_____'),'one sentence gap '+lang+width);
   ok(await p.locator('.ov-clue').count()===1,'contextual definition clue '+lang+width);
   const wrong=await p.evaluate(l=>{
    const term=document.querySelector('.ov-clue b')?.textContent;
    const sentence=document.querySelector('.ov-sentence')?.innerText;
    const pool=window.MO_ORDLEK._test.WORDS.filter(w=>w.lang===l&&w.meaning===term);
    const word=pool.find(w=>window.MO_WORD_LAB.makeGap(w)===sentence)||pool[0];
    const c=window.MO_ORDLEK._test.options(word,'sentence').correct;
    return c===0?1:0;
   },lang);
   await p.locator('.ov-answer[data-i="'+wrong+'"]').click();
   ok(!(await p.locator('.ov-sentence').innerText()).includes('_____'),'chosen word fills the blank '+lang+width);
    const darkActionText=await p.evaluate(()=>{const h=document.documentElement,old=h.dataset.mode;h.dataset.mode='dark';const value=getComputedStyle(document.querySelector('[data-ord="check"]')).color;h.dataset.mode=old;return value;});
    ok(darkActionText==='rgb(23, 35, 52)','dark primary action maintains dark-on-pastel label '+lang+width);
   await p.locator('[data-ord="check"]').click();
   ok(await p.locator('.ov-feedback').count()===1,'corrective feedback appears '+lang+width);
   const snapshot=await p.evaluate(()=>localStorage.getItem('matteos.ordlek.v1'));
   ok(snapshot&&snapshot.includes('"v":1'),'legacy learner save format '+lang+width);
   await p.locator('[data-ord="end"]').click();
   await p.locator('.ov-root[data-ov-screen="home"]').waitFor();
   ok(await p.locator('.ov-review').isEnabled(),'wrong words available to revisit '+lang+width);
   await p.locator('.ov-mode.primary[data-kind="explain"]').click();
   await p.locator('#ov-explain-answer').fill('PERSONAL_WRITING_SHOULD_NOT_BE_SAVED_786');
   await p.locator('[data-ord="reveal"]').click();
   ok(await p.locator('.ov-feedback').count()===1,'model word definition and example '+lang+width);
    ok((await p.locator('#ov-explain-answer').inputValue())==='PERSONAL_WRITING_SHOULD_NOT_BE_SAVED_786','own explanation stays visible for comparison '+lang+width);
   await p.locator('[data-ord="self"][data-ok="0"]').click();
   const storage=await p.evaluate(()=>JSON.stringify(localStorage));
   ok(!storage.includes('PERSONAL_WRITING_SHOULD_NOT_BE_SAVED_786'),'written response not persisted '+lang+width);
   ok(await p.locator('.ov-root[data-ov-screen="round"]').count()===1,'self-check moves onward '+lang+width);
   ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'active exercise fits viewport '+lang+width);
  }
  ok(errors.length===0,'no browser JS errors '+width+': '+errors.join(';'));
  await p.close();await c.close();
 }
 // Offline cache integrity. On WebKit, don't misrepresent cache presence as a physical Safari offline reload.
 const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'}),p=await c.newPage();
 await p.goto(base+'lara/#/ord/en',{waitUntil:'networkidle'});
 await p.evaluate(()=>navigator.serviceWorker.ready);
 const cache=await p.evaluate(async name=>{
  const keys=await caches.keys(),key=keys.find(k=>k===name);
  if(!key)return null;
  const items=(await (await caches.open(key)).keys()).map(x=>x.url);
  return {key,items};
 },release.cacheName('learning'));
 ok(cache&&cache.items.some(x=>x.includes('word-lab-content.js')),'contextual vocab offline precached');
 ok(cache.items.some(x=>x.includes('ordlab.css')),'new visual styles precached');
 ok(cache.items.some(x=>x.includes('ordlek.js?v=2.3.0-rotation')),'new engine precached');
 if(name==='chromium'){
  await c.setOffline(true);
  await p.reload({waitUntil:'domcontentloaded'});
  await p.locator('.ov-mode.primary').first().waitFor();
  ok((await p.locator('html').getAttribute('lang'))==='en','actual offline Chromium Word Quest');
  await c.setOffline(false);
 }
 await c.close();
 console.log('WORD QUEST '+name.toUpperCase()+' E2E '+n+'/'+n+' PASS');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)});
