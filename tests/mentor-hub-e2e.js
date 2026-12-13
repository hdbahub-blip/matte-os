'use strict';
/* Authenticated mentor UI acceptance with synthetic linked and deliberately unlinked pupils. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
const mentorMock="window.MO_STUDY={profile:()=>({role:\"mentor\",user_id:\"11111111-1111-4111-8111-111111111111\"}),offlineProfile:()=>null,info:()=>({connected:true,online:true,status:\"connected\",role:\"mentor\"}),client:()=>null};";
const cloudMock="window.MO_STUDY_PARENT={\n info:()=>({ready:true,links:[\n {learner_id:\"22222222-2222-4222-8222-222222222222\",mentor_id:\"11111111-1111-4111-8111-111111111111\",grade:\"grade8\"},\n {learner_id:\"33333333-3333-4333-8333-333333333333\",mentor_id:\"11111111-1111-4111-8111-111111111111\",grade:\"grade9\"}],\n rows:[{learner_id:\"22222222-2222-4222-8222-222222222222\",grade:\"grade8\",module:\"math\",updated_at:new Date().toISOString(),payload:{}}],\n attempts:[\n {learner_id:\"22222222-2222-4222-8222-222222222222\",grade:\"grade8\",module:\"math\",question_id:\"synthetic1\",question_text:\"Vilket bråk är störst?\",answer:{value:\"ett halvt\"},solution_text:\"1/2\",is_correct:true,answered_at:new Date().toISOString()},\n {learner_id:\"33333333-3333-4333-8333-333333333333\",grade:\"grade9\",module:\"reading\",question_id:\"synthetic2\",question_text:\"Vad betyder ordet?\",answer:{value:\"en förklaring\"},solution_text:\"Bedöm resonemang\",is_correct:null,answered_at:new Date().toISOString()},\n {learner_id:\"44444444-4444-4444-8444-444444444444\",grade:\"grade9\",module:\"math\",question_id:\"foreign\",question_text:\"CROSS_TENANT_SECRET_NEVER_SHOW\",answer:{value:\"secret\"},is_correct:true,answered_at:new Date().toISOString()}],\n lastLoad:Date.now(),error:\"\"}),\n reportForGrade:g=>({v:1,grade:g,sections:{}}),has:g=>true,load:async()=>{} };";
(async()=>{
 const browser=await chromium.launch({headless:true});let checks=0;
 const ok=(x,m)=>{assert.ok(x,m);checks++};
 try{
  for(const width of [390,1280]){
   const context=await browser.newContext({viewport:{width,height:840},serviceWorkers:'block'});
   await context.route('**/study/cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:mentorMock}));
   await context.route('**/foralder/cloud-parent.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:cloudMock}));
   const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.goto(new URL('foralder/',base).href,{waitUntil:'domcontentloaded'});
   await p.locator('#mh-root').waitFor();
   if(require('node:fs').existsSync('test-screenshots'))await p.screenshot({path:'test-screenshots/mentor-'+width+'.png'});
   ok(await p.locator('form#unlock,form#setup').count()===0,'no second PIN for verified mentor');
   ok((await p.locator('.mh-pupil').count())===2,'two linked pupils shown');
   ok(await p.locator('.mh-activity').count()===1,'14-day evidence-labelled mentor activity panel rendered');
   ok((await p.locator('.mh-activity').innerText()).includes('datakällor mottagna'),'source coverage disclosed in mentor trend');
   ok((await p.locator('.mh-pupil-grade9 .mh-pupil-stats strong').first().innerText())==='—','unreceived grade9 snapshot is unknown, not zero progress');
   ok((await p.locator('body').innerText()).includes('Deras lärande'),'mentor home visible');
   ok(!(await p.locator('body').innerText()).includes('CROSS_TENANT_SECRET_NEVER_SHOW'),'unlinked learner cannot leak');
   await p.locator('.mh-jump [data-grade=grade8][data-tab=answers]').click();
   await p.locator('.mh-answer').first().waitFor();
   ok((await p.locator('.mh-answer').count())===1,'only selected linked learner answers visible');
   ok((await p.locator('body').innerText()).includes('Vilket bråk är störst?'),'archived question visible');
   await p.locator('[data-mh=grade][data-grade=grade9]').first().click();
   ok((await p.locator('.mh-metrics').innerText()).includes('Inga synkade data'),'unsynced subjects labeled unknown, never zero mastery');
   await p.locator('.mh-menu [data-mh=tab][data-tab=answers]').click();
   ok((await p.locator('body').innerText()).includes('Vad betyder ordet?'),'selected grade9 answer visible');
   ok(!(await p.locator('body').innerText()).includes('Vilket bråk är störst?'),'cross-grade isolation');
   await p.locator('.mh-menu [data-mh=tab][data-tab=pupil]').click();
   ok(await p.locator('.mh-device').count()===1,'read-only learner curriculum mirror visible');
   ok((await p.locator('.mh-device details.mh-answer').count())>0,'mathematics mirror exposes actual authored questions');
   await p.locator('.mh-subject-sv').click();
   await p.locator('.mh-device details.mh-answer').first().waitFor();
   ok((await p.locator('.mh-device').innerText()).includes('Öppna hela lästexten'),'reading mirror exposes complete original passages');
   await p.locator('.mh-subject-en').click();
   ok((await p.locator('.mh-device details.mh-answer').count())>0,'English reading questions are inspectable');
   await p.locator('.mh-subject-vocab').click();
   ok((await p.locator('.mh-device select[data-mh-filter=book] option').count())>=450,'the whole bilingual word source remains inspectable');

   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
   ok(!overflow,'layout fits '+width);
   ok(errors.length===0,'no JS exceptions '+errors.join(';'));
   await context.close();
  }
 }finally{await browser.close();}
 console.log('MENTOR HUB E2E '+checks+'/'+checks+' PASS');
})().catch(err=>{console.error(err);process.exit(1)});
