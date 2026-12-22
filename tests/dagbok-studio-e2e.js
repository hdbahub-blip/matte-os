'use strict';
/* New studio: offline PWA delivery, approved lesson, local draft, account isolation and no-text-on-the-wire. */
const release=require('./release-version.js');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium,webkit}=require('playwright');
const headless=process.env.MATTE_OS_TEST_ENGINE==='webkit'?webkit:chromium;
const exe=process.env.MATTE_OS_TEST_BROWSER;
const http=require('node:http'),path=require('node:path');
const repo=path.resolve(process.env.MATTE_SITE||path.join(__dirname,'..')); // CI: the package that would be published
let reachable=true, base, origin, interrupted=0;
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
const fixture=http.createServer(async(req,res)=>{
 if(!reachable){interrupted++;req.socket.destroy();return;}
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const filename=path.resolve(repo,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if(!filename.startsWith(repo+path.sep))throw Error('bad path');
  const bytes=await fs.readFile(filename);
  res.writeHead(200,{'Content-Type':mime[path.extname(filename)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(bytes);
 }catch{res.writeHead(404);res.end('Not found');}
});
const warmCache=release.cacheName('learning');
const privateLine='Min egen syntetiska scen, aldrig till molnet: åäö & <prov>';
const A='15550000-0000-4000-8000-000000000001', B='15550000-0000-4000-8000-000000000002';
const activityId='offline-synthetic-activity';
async function chooseGrade(page,grade='grade8') {
 await page.addInitScript(g=>{
  if(!localStorage.getItem('matteos.v5'))localStorage.setItem('matteos.v5',JSON.stringify({v:5,active:g,profiles:{grade8:{},grade9:{}}}));
 },grade);
}
(async()=>{
 await new Promise(resolve=>fixture.listen(0,'127.0.0.1',resolve));
 base='http://127.0.0.1:'+fixture.address().port+'/';origin=new URL(base).origin;
 const browser=await headless.launch({headless:true,...(exe?{executablePath:exe}:{})});
 const issues=[];
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow',locale:'sv-SE'});
  await c.route('**/*',r=>new URL(r.request().url()).origin!==origin?r.abort():r.continue());
  const page=await c.newPage(),outgoing=[];
  page.on('pageerror',e=>issues.push(e.message));
  page.on('request',r=>outgoing.push(r.url()+' '+(r.postData()||'')));
  await chooseGrade(page);
  await page.goto(base+'lara/#/studio/sv');
  await page.locator('a[href$="dagbok.html"]').first().click();
  await page.getByRole('heading',{name:'Så skriver du ett dagboksinlägg'}).waitFor();
  const files=['dagbok.html','dagbok-guide.js?v=3.0.0-studio','dagbok-studio.js?v=3.1.0-account-draft','dagbok-sync.js?v=1.0.0-account-draft','vendor/supabase-2.118.0.js','dagbok-studio.css?v=3.0.0-studio','dagbok-local.js?v=3.0.0-studio','dagbok-store.js?v=2.0.0-verkstad','dagbok-docx.js?v=2.0.0-verkstad'];
  await page.waitForFunction(async ({key,files})=>{
   if(!navigator.serviceWorker.controller||!(await caches.keys()).includes(key))return false;
   const c=await caches.open(key);
   const archive=await Promise.all(files.map(name=>c.match(new URL(name,document.baseURI).href)));
   return archive.every(Boolean);
  },{key:warmCache,files},{timeout:27000});
  await page.getByRole('button',{name:'Visa steg för steg'}).click();
  for(let i=1;i<7;i++){
   assert((await page.locator('#learn-step').innerText()).includes(i+' AV 7'));
   await page.getByRole('button',{name:'Nästa steg'}).click();
  }
  assert((await page.locator('#learn-body').innerText()).includes('167 ord'));
  await page.locator('#learn-next').click();
  reachable=false;
  await page.locator('#writing').fill(privateLine);
  await page.getByRole('button',{name:'Nästa stycke'}).click();
  await page.locator('#writing').fill('Jag undrade vad som hände sedan.');
  await page.getByRole('button',{name:'Nästa stycke'}).click();
  await page.locator('#writing').fill('Nu ville jag göra något annat.');
  await page.getByRole('button',{name:'Granska min text'}).click();
  await page.locator('#story-date').fill('12 september');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Läs igenom och ladda ner'}).waitFor();
  assert((await page.locator('#paper-body').innerText()).includes(privateLine));
  assert.equal(await page.locator('#story-date').inputValue(),'12 september');
  const download=page.waitForEvent('download');
  await page.getByRole('button',{name:'Ladda ner Word-utkast'}).click();
  const bytes=await fs.readFile(await(await download).path());
  assert(bytes.includes(Buffer.from('Times New Roman')));
  assert(bytes.includes(Buffer.from('åäö &amp; &lt;prov&gt;')));
  assert(bytes.includes(Buffer.from('12 september')));
  // Closing a tab should not discard its on-device writer draft.
  await page.close();
  const reopened=await c.newPage();
  reopened.on('pageerror',e=>issues.push(e.message));
  await reopened.goto(base+'lara/dagbok.html');
  await reopened.getByRole('heading',{name:'Läs igenom och ladda ner'}).waitFor();
  assert((await reopened.locator('#paper-body').innerText()).includes(privateLine));
  assert(interrupted>0,'test did not disconnect the origin');
  reachable=true;
  await reopened.evaluate(g=>localStorage.setItem('matteos.v5',JSON.stringify({v:5,active:g})), 'grade9');
  await reopened.reload();
  await reopened.getByRole('heading',{name:'För årskurs 8'}).waitFor();
  assert(!(await reopened.locator('body').innerText()).includes(privateLine));
  assert(!(outgoing.some(x=>x.includes(privateLine))),'private draft sent to network');
  assert.deepEqual(issues,[]);
  await c.close();
  // Signed owners and stale tabs never borrow one another's local drafts.
  const privacy=await browser.newContext({viewport:{width:320,height:780},serviceWorkers:'block'});
  const one=await privacy.newPage(),two=await privacy.newPage();
  const seed=({owner,grade,role})=>{
   localStorage.setItem('matteos.study.workspace-owner.v1',owner);
   localStorage.setItem('matteos-study-auth-v1',JSON.stringify({user:{id:owner}}));
   localStorage.setItem('matteos.study.identity.v1',JSON.stringify({user_id:owner,role:role||'learner',grade}));
  };
  await privacy.route('https://bjyahpcpthumpbktrxnc.supabase.co/**',r=>r.abort());
  await one.goto(base+'lara/dagbok.html');
  await one.evaluate(seed,{owner:A,grade:'grade8'});
  await one.reload();
  await one.goto(base+'lara/dagbok.html#skriv-1');
  await one.locator('#writing').fill('Unikt utkast A');
  await two.goto(base+'lara/dagbok.html');
  await two.evaluate(seed,{owner:B,grade:'grade8'});
  await two.reload();
  await two.goto(base+'lara/dagbok.html#skriv-1');
  assert(!(await one.locator('body').innerText()).includes('Unikt utkast A'));
  assert.equal(await two.locator('#writing').inputValue(),'');
  await two.locator('#writing').fill('Unikt utkast B');
  const noOverflow=await two.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);
  assert(noOverflow);
  await one.evaluate(seed,{owner:A,grade:'grade8'});
  await one.reload();
  await one.goto(base+'lara/dagbok.html#skriv-1');
  assert.equal(await one.locator('#writing').inputValue(),'Unikt utkast A');
  assert(!(await two.locator('body').innerText()).includes('Unikt utkast B'));
  await privacy.close();
  // The actual Maths cloud client, with an in-memory server for QA only. No
  // manual flush once connectivity comes back: the 'online' handler owns it.
  const sync=await browser.newContext({serviceWorkers:'block'});
  await sync.route('**/*',r=>new URL(r.request().url()).origin!==origin?r.abort():r.continue());
  await sync.addInitScript(user=>{
   const live={user:{id:user}}, profile={user_id:user,role:'learner',grade:'grade8'};
   localStorage.setItem('matteos.study.workspace-owner.v1',user);
   localStorage.setItem('matteos-study-auth-v1',JSON.stringify(live));
   localStorage.setItem('matteos.study.identity.v1',JSON.stringify(profile));
   window.__sentEvents=[];window.__uploadRequests=[];
   window.supabase={createClient:()=>({
    auth:{getSession:async()=>({data:{session:live}}),onAuthStateChange:()=>({})},
    from(name){return {select(){return this},eq(){return this},order(){return this},
     maybeSingle:async()=>({data:name==='study_profiles'?profile:null,error:null}),
     limit:async()=>({data:[],error:null}),
     upsert:async data=>{if(!navigator.onLine)return {error:{message:'Offline'}};
      if(name==='study_events')for(const e of data){window.__uploadRequests.push(e.question_id);if(!window.__sentEvents.some(x=>x.event_id===e.event_id))window.__sentEvents.push(e);}
      return {error:null};}}}
   })};
  },A);
  const learner=await sync.newPage();
  await learner.goto(base);
  await learner.waitForFunction(()=>window.MO_STUDY?.profile?.()?.grade==='grade8');
  await sync.setOffline(true);
  await learner.waitForFunction(()=>navigator.onLine===false);
  assert(await learner.evaluate(question_id=>MO_STUDY.capture({grade:'grade8',module:'math',question_id,answer:'synthetic QA'}),activityId));
  assert.equal(await learner.evaluate(()=>window.__sentEvents.length),0);
  assert.equal(await learner.evaluate(()=>MO_STUDY.info().waitingAnswers),1);
  await sync.setOffline(false);
  await learner.waitForFunction(id=>window.__sentEvents.filter(x=>x.question_id===id).length===1&&MO_STUDY.info().waitingAnswers===0,activityId,{timeout:15000});
  assert.equal(await learner.evaluate(id=>window.__uploadRequests.filter(q=>q===id).length,activityId),1);
  await sync.close();
  console.log('DAGBOK STUDIO E2E PASS: 7 lessons, installed cache, offline edit/reload/reopen/Word, 320/390 px, isolated accounts and no private draft traffic; Maths reconnect sends exactly once without manual sync.');
 }finally{await browser.close();fixture.close();}
})().catch(err=>{fixture.close();console.error(err);process.exit(1)});
