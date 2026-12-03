/* Synthetic browser test: pending cloud receipts must be visible in actual subjects. */
'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
const stub=[
 'window.__MO_QUEUE={waiting:2,waitingAnswers:1,waitingProgress:1,network:false,status:"pending",online:true,connected:true,role:"learner",grade:"grade8"};',
 'window.__MO_PROFILE={role:"learner",grade:"grade8",user_id:"55550000-0000-4000-8000-000000000002"};',
 'window.MO_STUDY={profile:()=>window.__MO_PROFILE,offlineProfile:()=>null,needsAccountCheck:()=>false,canWriteLocal:()=>true,info:()=>window.__MO_QUEUE,markDirty:()=>true,capture:()=>true,onActiveGrade:()=>true,init:async()=>null,refresh:async()=>null};'
].join('\n');
(async()=>{
 const browser=await chromium.launch({headless:true});let checks=0;
 try{
  for(const [route,pattern,dest] of [
   ['',/2 ändringar väntar på molnsynk/,'study/'],
   ['lara/#/studio/en',/2 ändringar väntar på molnsynk/,'../study/']
  ]){
   const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
   await context.route('**/study/cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:stub}));
   await context.route('**/lara/study-cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:stub}));
   await context.route('**/prov/js/study-cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:stub}));
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(base+route);
   const p=page.locator('#mo-sync-alert');
   await p.waitFor({timeout:15000});
   assert.match(await p.innerText(),pattern);checks++;
   assert.match(await p.innerText(),/offline/i);checks++;
   assert.equal(await p.locator('a').getAttribute('href'),dest);checks++;
   assert.equal(await p.getAttribute('role'),'status');checks++;
   assert.equal(await p.getAttribute('aria-live'),'polite');checks++;
   await page.evaluate(()=>{window.__MO_QUEUE.waiting=0;window.__MO_QUEUE.status='synced';window.dispatchEvent(new CustomEvent('matte-study-status'));});
   await p.waitFor({state:'detached',timeout:15000});checks++;
   await page.evaluate(()=>{window.__MO_QUEUE.status='storage-full';window.dispatchEvent(new CustomEvent('matte-study-status'));});
   await p.waitFor({state:'visible',timeout:15000});
   assert.match(await p.innerText(),/Synken har stoppats/);checks++;
   await page.evaluate(()=>{window.__MO_PROFILE.role='mentor';window.dispatchEvent(new CustomEvent('matte-study-status'));});
   await p.waitFor({state:'detached',timeout:15000});checks++;
   assert.deepEqual(errors,[],'no runtime error '+route+': '+errors.join(';'));checks++;
   await context.close();
  }
  // A background upload ACK may update the tiny status indicator, but must NOT
  // redraw the whole learning/prov screen while the pupil is still typing.
  for(const route of ['', 'lara/#/studio/en', 'prov/']){
   const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
   await context.route('**/study/cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:stub}));
   await context.route('**/lara/study-cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:stub}));
   await context.route('**/prov/js/study-cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:stub}));
   const page=await context.newPage();await page.goto(base+route);
   const main=page.locator('#app main, #main, main').first();
   await main.waitFor({timeout:15000});
   await page.evaluate(()=>{
     const form=document.querySelector('#app main, #main, main');
     const draft=document.createElement('textarea');draft.id='qa-unsent-draft';
     draft.value='UNSENT_DRAFT_MUST_SURVIVE';form.appendChild(draft);
     window.__MO_QUEUE.waiting=0;window.__MO_QUEUE.status='synced';
     window.dispatchEvent(new CustomEvent('matte-study-status'));
   });
   assert.equal(await page.locator('#qa-unsent-draft').count(),1,'cloud receipt cannot clear a live unsent draft in '+route);checks++;
   assert.equal(await page.locator('#qa-unsent-draft').inputValue(),'UNSENT_DRAFT_MUST_SURVIVE');checks++;
   await context.close();
  }

  console.log('SYNC STATUS E2E '+checks+'/'+checks+' PASS: maths/English, queue, offline, storage-full, receipt and mentor isolation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
