'use strict';
/* Synthetic mentor activity acceptance: no student data or live backend use. */
const assert=require('node:assert/strict');
const playwright=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:8786/').replace(/\/?$/,'/');
const asLib=()=>require('../foralder/mentor-hub.js');
const H=asLib();
const now=Date.now(),iso=days=>new Date(now-days*86400000).toISOString();
const linked8='22222222-2222-4222-8222-222222222222', linked9='33333333-3333-4333-8333-333333333333',other='44444444-4444-4444-8444-444444444444', mentor='11111111-1111-4111-8111-111111111111';
const event=(learner_id,grade,module,id,question_text,context={},days=0)=>({learner_id,grade,module,event_id:id,question_id:id,question_text,context,answered_at:iso(days),received_at:iso(0),answer:{value:'SYNTETISKT_DÖLJ_I_TIDSLINJE'},is_correct:true});
const a=event(linked8,'grade8','math','test_8a','Beräkna 24 % av 300.',{active_ms:45000});
const b=event(linked8,'grade8','exam','test_8b','Algebra – fråga 1.',{active_ms:85000,activity_scope:'exam'});
const c=event(linked8,'grade8','math','test_8c','Visa ¼ på tallinjen.');
const x=event(linked9,'grade9','reading','test_9a','Förklara den engelska rubriken.');
const hidden=event(other,'grade8','math','test_other','OBEHÖRIG_ELEV_UTAN_KOPPLING',{active_ms:965000});
const saved={v:1,grade:'grade8',sections:{math:{attempts:[{s:'f8-pct',t:now,ok:true,first:true},{s:'f8-pct',t:now-20*86400000,ok:true,first:true}]},reading:{tasks:{syncedOlder:{at:now,ok:true}}}}};
const mockState={ready:true,links:[{learner_id:linked8,mentor_id:mentor,grade:'grade8'},{learner_id:linked9,mentor_id:mentor,grade:'grade9'}],rows:[{learner_id:linked8,grade:'grade8',module:'math',updated_at:iso(0),payload:saved.sections.math}],attempts:[a,b,c,x,hidden],lastLoad:now,error:''};
const mentorMock='window.MO_STUDY={profile:()=>({role:"mentor",user_id:'+JSON.stringify(mentor)+'}),offlineProfile:()=>null,info:()=>({connected:true,online:true,status:"connected",role:"mentor"}),client:()=>null};';
const cloudMock='window.MO_STUDY_PARENT={info:()=>('+JSON.stringify(mockState)+'),reportForLearner:(g,id)=>id==='+JSON.stringify(linked8)+'?'+JSON.stringify(saved)+':{v:1,grade:g,sections:{}},has:()=>true,load:async()=>{}};';
let assertions=0;
const ok=(yes,desc)=>{assert.ok(yes,desc);assertions++};
const includes=(haystack,needle)=>haystack.includes(needle);
const near=H.activityByDay([a,b,c,a],saved,{now});
ok(near.length===1&&near[0].events.length===3&&near[0].measured===2&&near[0].active===130000,'dedup exact event ids without estimating elapsed time');
ok(near[0].history.reading===1&&near[0].history.math===undefined,'legacy summary and detailed responses not double counted');
ok(H.activityByDay([a,b,c],saved,{now,older:true}).length===2,'bounded recent view can reveal loaded older daily history');
ok(H.measuredMs({context:{active_ms:'45000'}})===null&&!H.measuredMs({context:{active_ms:-1}}),'untrusted and negative time treated as missing');
ok(H.durationLabel(null)==='Inte uppmätt'&&H.durationLabel(130000)==='2 min 10 sek','unknown, seconds and minute labels');

(async()=>{
 const options={headless:true};
 const executable=process.env.MATTE_OS_TEST_BROWSER||process.env.MATTE_OS_TEST_CHROMIUM;
 if(executable)options.executablePath=executable;
 const browser=await playwright[process.env.MATTE_OS_TEST_ENGINE||'chromium'].launch(options);
 try{
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:790},serviceWorkers:'block',reducedMotion:'reduce'});
   await context.route('**/study/cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:mentorMock}));
   await context.route('**/foralder/cloud-parent.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:cloudMock}));
   const p=await context.newPage(),errors=[];p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));
   await p.goto(new URL('foralder/',base).href,{waitUntil:'domcontentloaded'});
   await p.getByRole('heading',{name:'Välj vem du vill följa'}).waitFor();
   await p.locator('.mh-pupil-grade8 .mh-pupil-link').click();
   await p.getByRole('heading',{name:'Årskurs 8 · översikt'}).waitFor();
   ok(await p.locator('#mh-view-heading').evaluate(x=>x===document.activeElement),'best focus even when grade 8 already default');
   ok(await p.locator('.mh-pupil').count()===0,'card activation enters focused learner route');
   await p.locator('.mh-activity-open').click();
   await p.getByRole('heading',{name:'Vad eleven har gjort'}).waitFor();
   await p.locator('.mh-day summary').first().click();
   let page=await p.locator('.mh-log-panel').innerText();
   ok(includes(page,'Beräkna 24 % av 300.')&&includes(page,'Visa ¼ på tallinjen.'),'selected linked pupil details reachable from activity card');
   ok(includes(page,'2 min 10 sek')&&includes(page,'Inte uppmätt')&&includes(page,'Hela provpasset'),'mixed measured and unknown time, exam scope explicit');
   ok(includes(page,'Sparad sammanfattning utan detaljsvar')&&includes(page,'Läsförståelse: 1 registrering'),'historical summary shown independently by module');
   ok(!includes(page,'OBEHÖRIG_ELEV_UTAN_KOPPLING')&&!includes(page,'SYNTETISKT_DÖLJ_I_TIDSLINJE')&&!includes(page,'Förklara den engelska rubriken.'),'activity does not leak another pupil or repeat raw answers');
   await p.getByLabel('Ämne',{exact:true}).selectOption('math');
   await p.locator('.mh-day summary').first().click();
   page=await p.locator('.mh-log-panel').innerText();
   ok(!includes(page,'Algebra – fråga 1.')&&includes(page,'45 sek'),'subject changes both timeline and measured time');
   await p.getByRole('button',{name:'Visa även äldre dagar'}).click();
   ok(await p.locator('.mh-day').count()===2,'older snapshot becomes accessible');
   await p.locator('.mh-day summary').nth(1).click();
   ok(includes(await p.locator('.mh-day').nth(1).innerText(),'Ingen mätt tid'),'older summary never estimates minutes');
   const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
   ok(!overflow,'activity layout fits '+width);
   await p.goBack();await p.getByRole('heading',{name:'Årskurs 8 · översikt'}).waitFor();
   await p.goBack();await p.getByRole('heading',{name:'Välj vem du vill följa'}).waitFor();
   await p.getByRole('button',{name:'Följ Årskurs 9'}).press('Enter');
   await p.getByRole('heading',{name:'Årskurs 9 · översikt'}).waitFor();
   await p.locator('.mh-activity-open').click();await p.locator('.mh-day summary').first().click();
   page=await p.locator('.mh-log-panel').innerText();
   ok(includes(page,'Förklara den engelska rubriken.')&&!includes(page,'Beräkna 24 % av 300.'),'grade 9 keyboard activation preserves grade isolation');
   ok(errors.length===0,'no page error '+errors.join(';'));
   await context.close();
  }
 }finally{await browser.close();}
 console.log('MENTOR ACTIVITY E2E '+assertions+'/'+assertions+' PASS');
})().catch(err=>{console.error(err);process.exit(1)});
