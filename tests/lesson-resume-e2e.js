'use strict';
// Targeted regression: actual lesson controls, isolated local and cached-account contexts.
const assert=require('node:assert/strict');
const playwright=require('playwright');
const webkit=process.env.MATTE_ENGINE==='webkit';
const launch=webkit?(process.env.MATTE_WEBKIT?{executablePath:process.env.MATTE_WEBKIT}:{})
 :process.env.MATTE_CHROMIUM?{executablePath:process.env.MATTE_CHROMIUM,args:['--disable-dev-shm-usage']}:{};
const base=(process.argv[2]||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
const A='11111111-1111-4111-8111-111111111111', B='22222222-2222-4222-8222-222222222222';
const localKey='matteos.lesson-resume.v1.local.grade8.f8-equations';
const at=page=>page.evaluate(()=>{
 const u=window.__MO_UI, x=u.ex, e=window.MOEngine, p=e.prof('grade8');
 return {key:x?.key, q:x?e.item(x.sid,x.key).q:null, idx:u.lesson?.soloIdx, hints:x?.hints,
  next:p.bankNext['f8-equations']||0, focus:document.activeElement?.tagName,
  count:p.attempts.filter(a=>a.s==='f8-equations').length};
});
async function answer(p){
 const item=await p.evaluate(()=>{const x=window.__MO_UI.ex;return window.MOEngine.item(x.sid,x.key)});
 assert.ok(item);
 if(item.type==='choice'){
  const opt=p.locator('[data-a=pick][data-v='+JSON.stringify(String(item.a))+']');
  await opt.click();
 }else if(item.type==='sci'){
  await p.locator('#ansm').fill(String(item.a[0]));await p.locator('#anse').fill(String(item.a[1]));
 }else{
  const a=item.radical?(item.radical[0]===1?'':String(item.radical[0]))+'√'+item.radical[1]
    :item.mustFraction?item.mustFraction.join('/') : Array.isArray(item.a)?item.a.join(' och '):String(item.a);
  await p.locator('#ans').fill(a);
 }
 await p.locator('form[data-form=answer] button[type=submit]').click();
 await p.getByText('Rätt',{exact:true}).waitFor();
}
async function config(browser,prefs={}){
 const ctx=await browser.newContext({viewport:{width:320,height:780},reducedMotion:'reduce',...prefs});
 if(prefs.serviceWorkers==='block') await ctx.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/,r=>r.abort('failed'));
 return ctx;
}
async function enter(p){
 await p.goto(base+'#/l/f8-equations/0');
 await p.getByRole('button',{name:'Prova med stöd'}).click();
 await p.locator('form[data-form=answer]').waitFor();
}
(async()=>{
 const b=await (webkit?playwright.webkit:playwright.chromium).launch({headless:true,...launch});
 let n=0;const same=(a,b,m)=>{assert.deepEqual(a,b,m);n++};
 try{
  const c=await config(b,{serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  p.setDefaultTimeout(8000);
  await p.goto(base);await p.locator('.pc-onboarding .pc-grade8').click();
  await p.goto(base+'#/l/f8-equations/4');await p.locator('.paper-answer').waitFor();
  await p.goto(base+'#/l/f8-equations/4');await p.locator('.paper-answer').waitFor();
  same(new URL(p.url()).hash,'#/l/f8-equations/0','Both fresh and intro-only result links return to the example');
  same(await p.evaluate(()=>window.MOEngine.lessonState('grade8','f8-equations').done),false,'No answer means no completed lesson');
  same(await p.evaluate(()=>window.MOEngine.prof('grade8').bankNext['f8-equations']),undefined,'No new questions drawn by invalid result link');
  await p.goto(base+'#/');await p.locator('.ux-math').click();
  await p.locator('[data-h="#/k/f8-alg"]').first().click();
  await p.locator('[data-h="#/l/f8-equations/0"]').first().click();
  await p.getByRole('button',{name:'Prova med stöd'}).click();
  await p.locator('form[data-form=answer]').waitFor();
  const g=await at(p);
  same(g.focus,'H1','Focus lands on the guided step heading');
  same(g.q.includes('4x'),true,'Authored guided equations entry');
  await p.reload();await p.locator('form[data-form=answer]').waitFor();
  same(await at(p),g,'Guided reload preserves question and attempt history');
  await answer(p);await p.reload();
  await p.getByRole('button',{name:'Gör själv'}).waitFor();
  same((await at(p)).count,1,'Guided answer is not submitted twice');
  same(await p.locator('form[data-form=answer]').count(),0,'Recorded check cannot be submitted again after reload');
  await p.getByRole('button',{name:'Gör själv'}).click();
  await p.locator('form[data-form=answer]').waitFor();
  same((await at(p)).focus,'H1','Focus lands on independent heading');
  await answer(p);
  await p.reload();await p.getByRole('button',{name:'Nästa uppgift'}).click();
  await p.getByRole('heading',{name:/Uppgift 2 av 3/}).waitFor();
  const q2=await at(p);
  same(q2.focus,'H1','Moving to the next independent question announces the new heading');
  same(q2.count,2,'Only two real submitted attempts');
  await p.reload();await p.getByRole('heading',{name:/Uppgift 2 av 3/}).waitFor();
  same(await at(p),q2,'Independent reload preserves SET, cursor and reserved bank cursor');
  await p.goto(base+'#/l/f8-equations/4');await p.getByRole('heading',{name:/Uppgift 2 av 3/}).waitFor();
  same((await at(p)).key,q2.key,'Opening the result URL cannot erase an unfinished checkpoint');
  await p.goto(base+'#/');await p.locator('.ux-landing').waitFor();
  await p.locator('.card.hero [data-h="#/l/f8-equations/3"]').click();
  same((await at(p)).key,q2.key,'Home continue opens the same question');
  await p.locator('[data-a=hint]').click();
  await p.locator('#ans').fill('8675309');
  await p.locator('form[data-form=answer] button[type=submit]').click();
  await p.getByText('Prova ett steg till',{exact:true}).waitFor();
  const checkpoint=await p.evaluate(k=>localStorage.getItem(k),localKey);
  same(checkpoint.includes('8675309'),false,'An entered answer does not become a new copy in the checkpoint');
  await p.reload();await p.getByRole('heading',{name:/Uppgift 2 av 3/}).waitFor();
  same((await at(p)).hints,1,'Reload does not erase use of a hint');
  await answer(p);await p.getByRole('button',{name:'Nästa uppgift'}).click();
  await p.getByRole('heading',{name:/Uppgift 3 av 3/}).waitFor();
  await answer(p);await p.getByRole('button',{name:'Klar',exact:true}).click();
  await p.getByText('Moment klart',{exact:true}).waitFor();
  same(await p.evaluate(k=>localStorage.getItem(k),localKey),null,'Complete pass clears only the resume checkpoint');
  same((await at(p)).count,4,'Four answers are recorded exactly once');
  same((await p.locator('#main').innerText()).includes('2 av 3 rätt helt själv.'),true,'Hints preserve honest independent summary');
  await enter(p);
  same((await at(p)).key===g.key,false,'A completed lesson still draws fresh questions next time');
  await p.evaluate(k=>{const x=JSON.parse(localStorage.getItem(k));x.guided='b9999';x.guidedState={key:'b9999',hints:3,wrong:2};localStorage.setItem(k,JSON.stringify(x));},localKey);
  await p.reload();await p.locator('form[data-form=answer]').waitFor();
  const valid=await at(p);
  same(/^b(0|[1-9]\d{0,3})$/.test(valid.key)&&Number(valid.key.slice(1))<4096,true,'Unknown bank ID cannot be restored');
  same(valid.hints,0,'Metadata for invalid ID is discarded');
  same(valid.count,4,'Discarding an invalid checkpoint does not create an attempt');
  await p.goto(base+'#/');await p.locator('.ux-landing').waitFor();
  await p.getByRole('button',{name:'Välj lokal övningsprofil'}).click();
  await p.locator('.pc-sheet .pc-grade9').click();
  await p.goto(base+'#/l/s9-percent-share/0');
  await p.getByRole('button',{name:'Prova med stöd'}).click();
  await p.locator('form[data-form=answer]').waitFor();
  same(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('matteos.lesson-resume.v1.local.grade9.s9-percent-share')).length),1,'Åk 9 has a separate local checkpoint');
  same(await p.evaluate(()=>window.__MO_UI.lesson.sid),'s9-percent-share','Åk 9 sees its own percentage lesson');
  same(errs,[],'No uncaught browser errors');
  await c.close();
  // Real Study Cloud offline identity logic with a synthetic existing user and
  // no Supabase network. A different session cannot reopen the first learner.
  const owner=await config(b,{serviceWorkers:'block'}),q=await owner.newPage();
  q.setDefaultTimeout(8000);
  await owner.addInitScript(({A})=>{
   if(sessionStorage.getItem('lesson-seeded'))return;sessionStorage.setItem('lesson-seeded','1');
   localStorage.setItem('matteos-study-auth-v1',JSON.stringify({user:{id:A},access_token:'synthetic'}));
   localStorage.setItem('matteos.study.identity.v1',JSON.stringify({user_id:A,grade:'grade8',role:'learner'}));
   localStorage.setItem('matteos.study.workspace-owner.v1',A);
  },{A});
  await enter(q);
  const aKey='matteos.lesson-resume.v1.learner.'+A+'.grade8.f8-equations';
  same(await q.evaluate(k=>!!localStorage.getItem(k),aKey),true,'Verified cached pupil uses only its owned checkpoint');
  same(await q.evaluate(k=>localStorage.getItem(k),localKey),null,'No cached pupil checkpoint is stored as a guest');
  const held=await at(q);
  await q.reload();await q.locator('form[data-form=answer]').waitFor();same(await at(q),held,'Cached pupil keeps question across reload');
  await q.evaluate(B=>{localStorage.setItem('matteos-study-auth-v1',JSON.stringify({user:{id:B},access_token:'synthetic'}));},B);
  await q.reload();await q.getByRole('heading',{name:/Öppnar din studieprofil/}).waitFor();
  same(await q.locator('form[data-form=answer]').count(),0,'Mismatched cached identity cannot open lesson or see previous pupil');
  await owner.close();
  console.log('LESSON RESUME '+n+'/'+n+' PASS ('+(webkit?'WebKit':'Chromium')+')');
 } finally {await b.close()}
})().catch(err=>{console.error(err);process.exit(1)});
