/* Synthetic-only global home next action across maths, Swedish and English. */
'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
const authStub=[
 'window.__MO_QUEUE={waiting:0,status:"synced",online:true,connected:true,role:"learner",grade:"grade8"};',
 'window.__MO_PROFILE={role:"learner",grade:"grade8",user_id:"55550000-0000-4000-8000-000000000002"};',
 'window.MO_STUDY={profile:()=>window.__MO_PROFILE,offlineProfile:()=>null,needsAccountCheck:()=>false,canWriteLocal:()=>true,info:()=>window.__MO_QUEUE,hasLegacy:()=>false};'
].join('\n');
(async()=>{
 const browser=await chromium.launch({headless:true});let checks=0;
 try{
  // Guest or local user: a paused lesson MUST actually appear as the main action.
  {
   const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await c.newPage();
   await p.goto(base);await p.locator('.pc-onboarding .pc-grade8').click();await p.locator('.ux-landing').waitFor();
   await p.evaluate(()=>{
    const x=window.MOEngine.prof('grade8');
    x.lessons['f8-fractions-add']={step:2,done:false,t:Date.now()};
    window.MOEngine.save();window.MO_RENDER();
   });
   assert.match(await p.locator('.mo-home-next > .card.hero').first().innerText(),/Fortsätt där du var/i);checks++;
   assert.equal(await p.locator('.mo-home-next .card.hero').count(),1,'one prominent next action');checks++;
   await c.close();
  }
  async function checkCross(grade8HasReading){
   const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
   await c.route('**/study/cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:authStub}));
   await c.addInitScript(v=>{
     localStorage.setItem('matteos.sprak.v3',JSON.stringify({v:3,profiles:{
      grade8:{tasks:v?{'en:synthetic:q1':{at:Date.now(),n:2,lastOk:false}}:{},texts:{}},
      grade9:{tasks:{'en:other:q1':{at:Date.now(),n:2,lastOk:false}},texts:{}}
     }}));
   },grade8HasReading);
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.goto(base);await p.locator('.ux-landing').waitFor();
   if(grade8HasReading){
    const hero=p.locator('.mo-home-next > .mo-cross-hero');
    await hero.waitFor({timeout:15000});
    assert.match(await hero.innerText(),/Hitta stöd i lästexten/);checks++;
    assert.equal(await hero.locator('a').getAttribute('href'),'lara/#/texter/en');checks++;
    assert.equal(await p.locator('.mo-home-next > .card.hero').count(),1,'one primary action, not two competing heroes');checks++;
   }else{
    assert.equal(await p.locator('.mo-cross-hero').count(),0,'grade9 data never guides grade8 learner');checks++;
   }
   assert.deepEqual(errors,[],'no browser errors '+errors.join(';'));checks++;
   await c.close();
  }
  await checkCross(true);await checkCross(false);
  console.log('CROSS-SUBJECT HOME E2E '+checks+'/'+checks+' PASS: paused lesson, English reading priority and sibling isolation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
