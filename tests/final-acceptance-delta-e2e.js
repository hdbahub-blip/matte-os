'use strict';
// Regression for three verified defects: mobile uniform thesis, offline account entry,
// and legacy mentor calendar/focus. Synthetic local data; no requests to a backend.
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const origin=process.argv[2]||'http://127.0.0.1:8765/';
const kind=process.argv[3]||'chromium';
const base=new URL(origin);
if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname))throw Error('Use an isolated local site.');
(async()=>{
 const options={headless:true,...(kind==='chromium'&&process.env.MATTE_BROWSER_EXE?{executablePath:process.env.MATTE_BROWSER_EXE,args:['--no-sandbox','--disable-gpu']}: {}),
  ...(kind==='webkit'&&process.env.MATTE_WEBKIT_EXE?{executablePath:process.env.MATTE_WEBKIT_EXE}:{})};
 const browser=await (kind==='webkit'?webkit:chromium).launch(options);
 let checks=0;const hit=(yes,label)=>{assert.ok(yes,label);checks++;};
 // The view is redrawn after the hash changes. Wait for the expected text instead of reading once at a random moment.
 const reads=async(where,text,label)=>{
  const end=Date.now()+5000;let seen='';
  while(!(seen=await where.innerText()).includes(text)&&Date.now()<end)await where.page().waitForTimeout(50);
  hit(seen.includes(text),label+' (saw: '+seen.slice(0,80)+')');
 };
 try{
  const c=await browser.newContext({...devices['iPhone SE'],viewport:{width:320,height:680},timezoneId:'Europe/Stockholm'});
  await c.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
  const p=await c.newPage(),errors=[];
  p.setDefaultTimeout(11000);p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base.href,{waitUntil:'domcontentloaded'});
  await p.locator('[data-p=grade8]').first().click();
  hit(await p.locator('html').getAttribute('data-theme')==='navy','Åk 8 remains navy');
  await p.waitForFunction(()=>!!navigator.serviceWorker?.controller);
  await p.goto(new URL('lara/#/studio/sv/skoluniform/text',base).href);
  await p.getByText('Står det ”alla ska ha uniform”?',{exact:true}).click();
  await p.getByRole('link',{name:/Öva talet om en gemensam regel/}).click();
  await reads(p.locator('.sk h2').first(),'gemensam regel','mandatory rubric opens its own speech');
  await reads(p.locator('.sk-cue h3'),'Tesen','strict cue starts at 1');
  for(let i=0;i<5;i++)await p.locator('.sk-cue [data-sk=next]').click();
  await reads(p.locator('.sk-cue h3'),'varför inte lån','specific counterquestion from cue');
  await p.getByRole('link',{name:'Valfritt lån',exact:true}).click();
  await reads(p.locator('.sk h2').first(),'Får jag ha samma tröja?','optional speech still includes the original title');
  await p.getByRole('link',{name:'Gemensam regel',exact:true}).click();
  await p.getByRole('heading',{name:'Ska vi ha en gemensam regel?'}).waitFor();
  await reads(p.locator('.sk-cue h3'),'varför inte lån','distinct cue position survives a thesis switch');
  await p.getByRole('link',{name:/Öva invändningar mot kravet/}).click();
  await p.getByRole('button',{name:'Öva just den här →'}).first().click();
  await p.getByRole('button',{name:'Visa invändningen'}).click();
  await reads(p.locator('.sk-quote'),'Gratis lån räcker','strict case reaches its matching duel objection');
  hit(await p.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth),'no narrow-screen horizontal overflow');
  // The headless WPE harness can deny the navigation before the worker gets
  // a fetch event. Pass this flag only for that known harness limitation;
  // the full offline branch below is still required in Chromium.
  if(!(kind==='webkit'&&process.argv[4]==='--skip-wpe-network-emulation')){
  await c.setOffline(true);
  await p.goto(new URL('study/',base).href,{waitUntil:'domcontentloaded'});
  await p.getByRole('heading',{name:'Du kan fortsätta öva.'}).waitFor();
  hit(await p.locator('#auth').count()===0,'offline account entry does not ask for unusable credentials');
  hit(await p.evaluate(()=>{
   const x=document.querySelector('link[href*="compact-login"]');
   return !!x?.sheet;
  }),'offline account style precached');
  await p.getByRole('link',{name:'Till övningarna'}).click();
  await p.getByRole('heading',{name:'Vad vill du göra?'}).waitFor();
  hit(await p.locator('html').getAttribute('data-theme')==='navy','offline escape returns to existing grade');
  }else{
   console.log('Offline navigation skipped only in the headless WPE harness; exercised with Chromium.');
  }
  hit(errors.length===0,'No application JS errors: '+errors.join('; '));
  await c.close();
  const d=await browser.newContext({viewport:{width:1280,height:850},timezoneId:'Europe/Stockholm',serviceWorkers:'block'});
  await d.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
  const m=await d.newPage();await m.goto(new URL('foralder/',base).href);
  const label=await m.evaluate(()=>{
   const today=new Date(),date=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
   localStorage.setItem('matteos.v5',JSON.stringify({v:5,active:'grade8',profiles:{grade8:{attempts:[{s:'f8-equations',x:'test-one',t:+today,first:true,ok:true,h:0,m:'train'}]},grade9:{attempts:[]}}}));
   return date;
  });
  await m.locator('#pin').fill('246813');await m.locator('#pin2').fill('246813');
  await m.locator('#setup button[type=submit]').click();
  await m.locator('[data-action="view"][data-view="grade8"]').first().press('Enter');
  hit(await m.evaluate(()=>document.activeElement?.tagName==='H1'),'Grade keyboard navigation focuses the new heading');
  const current=m.locator('[aria-label="'+label+': 1 händelser"]');
  hit(await current.count()>=1,'Current local date and its one event agree in chart');
  await m.locator('[data-action="view"][data-view="grade9"]').first().press('Enter');
  hit(await m.locator('[aria-label="'+label+': 1 händelser"]').count()===0,'No grade 8 activity bleeds into grade 9');
  await d.close();
  console.log('Final acceptance delta ('+kind+') '+checks+'/'+checks+' PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
