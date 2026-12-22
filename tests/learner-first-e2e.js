/* Synthetic, browser-level learner-first contract. No production accounts or external writes. */
'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const BASE=(process.argv[2]||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
(async()=>{
 const browser=await chromium.launch({headless:true});let checks=0;
 try{
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(BASE);
   await page.locator('.pc-onboarding .pc-grade8').click();
   await page.locator('.ux-landing').waitFor();
   await page.locator('.ux-math').click();
   await page.waitForURL(/#\/trana/);
   // The address changes before the view is drawn: wait for the content, then assert.
   await page.locator('#main .math-lesson-actions').first().waitFor({state:'attached'});
   assert.equal(await page.locator('#main .math-lesson-actions').count()>0,true,'old and new skills have the paired learn and train options');checks++;
   await page.goto(BASE+'#/l/f8-equations/0');
   await page.locator('.paper-answer').waitFor();
   await page.goto(BASE+'#/formler');
   await page.locator('#f-f8-equations [data-a=ftoggle]').click();
   await page.locator('#f-f8-equations [data-a=startTrain]').click();
   await page.waitForURL(/#\/run/);
   // A real algebra training set also includes a multiple-choice reasoning item.
   // Locate a numeric/expression question deterministically; never assume the
   // first randomized question offers a free-text input.
   await page.evaluate(()=>{
    const run=window.__MO_UI.run;
    const idx=run?.items?.findIndex(it=>{
      const q=window.MOEngine.item(it.s,it.key);
      return q&&(q.type||'num')!=='choice';
    })??-1;
    if(idx<0)throw Error('Missing open algebra item in grade-8 training set');
    [run.items[0],run.items[idx]]=[run.items[idx],run.items[0]];
    window.__MO_UI.ex=null;window.MO_RENDER();
   });
   await page.locator('form[data-form=answer] #ans').waitFor();
   const detail=page.locator('details.mo-work');
   assert.equal(await detail.count(),1,'algebra has voluntary workings');checks++;
   assert.equal(await detail.getAttribute('open'),null,'working collapsed by default');checks++;
   const item=await page.evaluate(()=>window.MOEngine.item(window.__MO_UI.ex.sid,window.__MO_UI.ex.key));
   assert(item&&item.type!=='choice');checks++;
   await detail.locator('summary').click();
   await detail.locator('#mo-work-1').fill('2x+3=16');
   await page.locator('#ans').fill(String(item.a));
   await page.locator('form[data-form=answer] [type=submit]').click();
   assert.match(await page.locator('.fb').innerText(),/Rätt|Prova ett steg till|Obs/i);checks++;
   const feedback=await page.locator('.fb').innerText();
   assert(/Mellanled|tolka|matematiskt|kontrollera/i.test(feedback),'working feedback is explicit and bounded');checks++;
   await page.goto(BASE+'#/');
   await page.evaluate(()=>{
    const p=window.MOEngine.prof('grade8');
    p.attempts.push({s:'f8-equations',x:'p2',ok:true,first:false,w:2,h:0,sol:false,m:'solo',t:Date.now()});
    window.MOEngine.save();window.MO_RENDER();
   });
   await page.locator('[data-a=startMicro]').click();
   await page.waitForURL(/#\/micro/);
   await page.locator('.mo-micro').filter({hasText:/1 av 2/i}).waitFor();
   assert.match(await page.locator('.mo-micro').innerText(),/1 av 2/i);checks++;
   for(let i=0;i<2;i++){
    const answer=await page.evaluate(()=>window.__MO_UI.micro.item.a);
    await page.locator('#micro-answer').fill(String(answer));
    await page.locator('form[data-form=micro] [type=submit]').click();
    assert.match(await page.locator('.mo-micro').innerText(),/Rätt!/);checks++;
    await page.locator('[data-a=microNext]').click();
   }
   assert.match(await page.locator('.mo-micro-end').innerText(),/två nya uppgifter/i);checks++;
   const widthCheck=await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2);
   assert(widthCheck,'no horizontal overflow '+width);checks++;
   assert.deepEqual(errors,[],'no browser runtime errors '+errors.join(';'));checks++;
   await context.close();
  }
  // Grade 9 numerical working is equally optional, with NO fabricated automatic
  // judgement on percentages, geometry or other unsupported calculations.
  const c9=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  const p9=await c9.newPage();
  await p9.goto(BASE);
  await p9.locator('.pc-onboarding .pc-grade9').click();
  await p9.goto(BASE+'#/l/s9-percent-share/0');
  await p9.locator('.paper-answer').waitFor();
  await p9.goto(BASE+'#/k/s9-procent');
  await p9.locator('[data-a=startTrain][data-sid=s9-percent-share]').click();
  await p9.waitForURL(/#\/run/);
  const w9=p9.locator('details.mo-work');
  await w9.first().waitFor({state:'attached'});
  assert.equal(await w9.count(),1,'grade9 numeric answer has optional working');checks++;
  await w9.locator('summary').click();
  assert.match(await w9.innerText(),/bedöms inte automatiskt/i);checks++;
  assert.doesNotMatch(await w9.innerText(),/mentor|synkstatus/i, "no sharing/sync prompts during practice");checks++;
  await w9.locator('#mo-work-1').fill('10% av 200 = 20');
  const a9=await p9.evaluate(()=>window.MOEngine.item(window.__MO_UI.ex.sid,window.__MO_UI.ex.key).a);
  await p9.locator('#ans').fill(String(a9));
  await p9.locator('form[data-form=answer] [type=submit]').click();
  assert.match(await p9.locator('.mo-step-result').innerText(),/bedöms inte automatiskt/i);checks++;
  await c9.close();

  console.log('LEARNER-FIRST E2E '+checks+'/'+checks+' PASS: responsive, optional algebra working, correct feedback, two generated practice tasks, navigation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
