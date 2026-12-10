'use strict';
/* Synthetic mentor school draft acceptance; no live account or Supabase requests. */
const assert=require('node:assert/strict');
const pw=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:8796/').replace(/\/?$/,'/');
const mentor='11111111-1111-4111-8111-111111111111',a='22222222-2222-4222-8222-222222222222',b='33333333-3333-4333-8333-333333333333',grade9='44444444-4444-4444-8444-444444444444',foreign='55555555-5555-4555-8555-555555555555';
const now=new Date().toISOString();
const valid=(learner_id,text)=>({learner_id,revision:7,updated_at:now,body:{date:'10 december',parts:{start:text,body:'Jag trodde att allt skulle bli enklare.',end:'I morgon försöker jag igen.'},notes:['PRIVAT_STÖDORD_SKA_INTE_VISAS']}});
const links=[[a,'grade8'],[b,'grade8'],[grade9,'grade9']].map(([learner_id,grade])=>({learner_id,grade,mentor_id:mentor}));
const local='DAVKA_PRIVAT_TEXT';
const first='SYNTHETISKT DELAT: <b>det här är text</b>';
const second='ANDRA KOPPLADE ELEVEN: LÄSBART';
const mockStudy=()=>{
 const prefix='window.__ds={p:{role:"mentor",user_id:'+JSON.stringify(mentor)+'},reads:[],next:null,held:null,links:'+JSON.stringify(links)+'};';
 const suffix='const db={from(table){ const call={table}; return {select(fields){call.fields=fields;return this;},eq(key,value){call.key=key;call.value=value;return this;},limit(n){call.limit=n;window.__ds.reads.push(call);const next=window.__ds.next;window.__ds.next=null;return next?.hold?new Promise(resolve=>{window.__ds.held=resolve;}):Promise.resolve(next||{data:[],error:null});}};}};window.MO_STUDY={profile:()=>window.__ds.p,offlineProfile:()=>null,info:()=>({connected:true,online:true,status:"connected"}),client:()=>db};';
 return prefix+suffix;
};
const mockParent='window.MO_STUDY_PARENT={info:()=>({ready:true,links:window.__ds.links,rows:[],attempts:[],lastLoad:Date.now(),error:""}),reportForLearner:(g,id)=>({v:1,grade:g,sections:{}}),has:()=>true,load:async()=>{}};';
let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++;};
async function set(p,data,error=null,hold=false){await p.evaluate(input=>{window.__ds.next=input;},{data,error,hold});}
async function group(page,label){await page.getByRole('heading',{name:label,exact:true}).waitFor();}
(async()=>{
 const options={headless:true},exe=process.env.MATTE_OS_TEST_BROWSER;
 if(exe)options.executablePath=exe;
 const browser=await pw[process.env.MATTE_OS_TEST_ENGINE||'chromium'].launch(options);
 try{
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:840},reducedMotion:'reduce',serviceWorkers:'block'});
   await context.route('**/study/cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:mockStudy()}));
   await context.route('**/foralder/cloud-parent.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:mockParent}));
   await context.addInitScript(text=>{localStorage.setItem('matteos.dagbok.studio.v1.learner.grade8.sample',JSON.stringify({parts:[text]}));},local);
   const p=await context.newPage(),errors=[];p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));
   await p.goto(new URL('foralder/',base).href,{waitUntil:'domcontentloaded'});
   await group(p,'Välj vem du vill följa');
   await p.getByRole('button',{name:'Följ Årskurs 9'}).click();await group(p,'Årskurs 9 · översikt');
   ok(await p.getByRole('button',{name:'Öppna skoluppgiften'}).count()===0,'no school diary for grade 9');
   await p.getByRole('button',{name:'Årskurs 8',exact:true}).click();await group(p,'Årskurs 8 · översikt');
   ok(await p.evaluate(()=>window.__ds.reads.length)===0,'grade selection and rendered school card do not fetch drafts');
   await set(p,[valid(a,first)]);
   await p.getByRole('button',{name:'Öppna skoluppgiften'}).click();await group(p,'Dagboksinlägg · Ondskan');
   const paper=p.locator('#mh-diary-paper');await paper.waitFor();
   const body=await paper.innerText();
   ok(body.includes(first)&&body.includes('Senast sparat i molnet:')&&body.includes('10 december'),'explicit opening fetches structured shared draft and timestamp');
   ok(await paper.getByText('det här är text',{exact:true}).count()===0&&await paper.locator('b').count()===0,'draft HTML-like content remains literal');
   ok(!body.includes('PRIVAT_STÖDORD')&&!body.includes(local),'local private draft and metadata are not displayed');
   ok(await p.evaluate(()=>JSON.stringify(window.__ds.reads))===JSON.stringify([{table:'study_diary_drafts',fields:'learner_id,revision,body,updated_at',key:'learner_id',value:a,limit:1}]),'only exact selected learner requested');
   await set(p,[]);await p.getByRole('button',{name:'Hämta senaste delade version'}).click();
   await p.getByText('Inget delat utkast att visa för den här eleven.').waitFor();
   ok(await paper.isHidden()&&!(await p.locator('body').innerText()).includes(first),'unshared/no RLS row scrubs previous text');
   await p.getByRole('button',{name:'Elev 2',exact:true}).click();
   ok(await p.evaluate(()=>window.__ds.reads.length)===2,'learner switch clears draft without background fetch');
   await set(p,[valid(foreign,first)]);
   await p.getByRole('button',{name:'Hämta delat utkast',exact:true}).click();
   await p.getByText('Inget delat utkast att visa för den här eleven.').waitFor();
   ok(await paper.isHidden()&&await p.evaluate(()=>window.__ds.reads.at(-1).value)===b,'wrong-pupil response ignored even if passed to UI');
   await set(p,[valid(b,second)]);await p.getByRole('button',{name:'Hämta delat utkast',exact:true}).click();await paper.waitFor();
   ok((await paper.innerText()).includes(second),'second linked account explicitly loads its own shared draft');
   await set(p,null,null,true);await p.getByRole('button',{name:'Hämta senaste delade version'}).click();
   ok(await paper.isHidden(),'old text removed while rechecking consent');
   await p.getByRole('button',{name:'Aktivitet',exact:true}).click();await group(p,'Vad eleven har gjort');
   await p.evaluate(row=>window.__ds.held({data:[row],error:null}),valid(b,second));
   ok(!(await p.locator('body').innerText()).includes(second),'late response does not mount in activity');
   await p.goBack();await group(p,'Dagboksinlägg · Ondskan');
   ok(await paper.isHidden()&&await p.evaluate(()=>window.__ds.reads.length)===5,'Back restores school assignment without displaying or silently fetching a draft');
   await set(p,[valid(b,second)],{code:'42501'});
   await p.getByRole('button',{name:'Hämta delat utkast',exact:true}).click();
   await p.getByText('Kunde inte hämta ett delat utkast.',{exact:false}).waitFor();
   ok(await paper.isHidden(),'permission/error response hides body even if data is present');
   await set(p,[valid(b,second)]);await p.getByRole('button',{name:'Hämta delat utkast',exact:true}).click();await paper.waitFor();
   await p.evaluate(()=>{window.__ds.p=null;window.dispatchEvent(new CustomEvent('matte-study-status'));});
   ok(!await p.getByRole('article',{name:'Elevens delade utkast'}).isVisible() && !(await p.locator('body').innerText()).includes(second),'lost identity erases rendered text');
   ok(await p.evaluate(([txt1,txt2])=>![...Object.values(localStorage),...Object.values(sessionStorage),JSON.stringify(history.state??{})].some(s=>s.includes(txt1)||s.includes(txt2)),[first,second]),'no published draft in browser storage or history');
   ok(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))&&errors.length===0,'no overflow or page exceptions '+width);
   await context.close();
  }
 }finally{await browser.close();}
 console.log('MENTOR DIARY E2E '+checks+'/'+checks+' PASS');
})().catch(err=>{console.error(err);process.exit(1);});
