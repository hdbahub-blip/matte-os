'use strict';
// Real Supabase Auth + PostgREST in a freshly started, loopback-only test stack.
// The local service-role key and database URL stay in Node. Browser bundles
// receive only the anonymous key; user sessions are created through real Auth.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {Client}=require('pg');
const {chromium,devices}=require('playwright');

function loopback(value,port,protocol){
 const u=new URL(String(value));
 assert.ok(['127.0.0.1','localhost'].includes(u.hostname)&&u.port===port&&
  u.protocol===protocol&&!u.hash&&!u.search,'Only the isolated local Supabase test endpoints are allowed');
 return u;
}
function jwtRole(key){
 try{return JSON.parse(Buffer.from(key.split('.')[1],'base64url')).role;}catch{return null;}
}
const env=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const api=loopback(env.API_URL,'54321','http:');
const db=loopback(env.DB_URL,'54322','postgresql:');
assert.ok(!api.username&&!api.password&&api.pathname==='/'&&db.pathname==='/postgres','Unexpected staging URL');
const app=new URL('http://127.0.0.1:8765/');
assert.equal(jwtRole(env.ANON_KEY),'anon','Browser key must be the local anon JWT');
assert.equal(jwtRole(env.SERVICE_ROLE_KEY),'service_role','Missing local fixture-admin key');
const anon=env.ANON_KEY;
let checks=0;
function ok(v,message){assert.ok(v,message);checks++;}
const root=path.resolve(__dirname,'..');
const cloud=fs.readFileSync(path.join(root,'study/cloud.js'),'utf8');
const pattern=/^const CONFIG=\{url:'[^']+',key:'[^']+'\};$/gm;
assert.equal([...cloud.matchAll(pattern)].length,1,'Expected one Study Cloud config line');
const stageCloud=cloud.replace(pattern,'const CONFIG='+JSON.stringify({url:api.origin,key:anon})+';');
const vendor=fs.readFileSync(path.join(root,'lara/vendor/supabase-2.118.0.js'));
const flow= '<!doctype html><meta charset="utf-8"><h1>Syntetiskt synkprov</h1>'+
 '<script src="/study/__supabase-vendor.js"></script><script src="/study/__staging-cloud.js"></script>';
const MARK='matte-staging-'+randomUUID();

async function createFixture(label){
 const email=label+'-'+randomUUID()+'@example.test', password=randomUUID()+'-Aa1';
 const res=await fetch(new URL('/auth/v1/admin/users',api),{
  method:'POST',redirect:'error',
  headers:{'content-type':'application/json',apikey:env.SERVICE_ROLE_KEY,authorization:'Bearer '+env.SERVICE_ROLE_KEY},
  body:JSON.stringify({email,password,email_confirm:true}),signal:AbortSignal.timeout(10000)
 });
 if(!res.ok)throw Error('Local Auth fixture failed: HTTP '+res.status);
 const user=await res.json();
 assert.match(user.id,/^[a-f0-9-]{36}$/i,'Missing local Auth ID');
 return {id:user.id,email,password};
}
async function provision(users){
 const pg=new Client({connectionString:db.href,connectionTimeoutMillis:10000});
 await pg.connect();
 try{
  await pg.query('begin');
  for(const [u,role,grade,label] of users)
   await pg.query('insert into public.study_profiles(user_id,role,grade,display_name) values ($1,$2,$3,$4)',[u.id,role,grade,label]);
  await pg.query('insert into public.study_links(learner_id,mentor_id,grade) values ($1,$2,$3)',[users[0][0].id,users[2][0].id,'grade8']);
  await pg.query('commit');
 }finally{await pg.end();}
}
async function client(browser,fixture,device){
 const ctx=await browser.newContext({...device,serviceWorkers:'block'});
 await ctx.route('**/*',route=>{
  const u=new URL(route.request().url());
  if(u.origin===api.origin)return route.continue();
  if(u.origin!==app.origin||route.request().method()!=='GET')return route.abort();
  if(u.pathname==='/study/index.html')return route.fulfill({contentType:'text/html',body:flow});
  if(u.pathname==='/study/__staging-cloud.js')return route.fulfill({contentType:'application/javascript',body:stageCloud});
  if(u.pathname==='/study/__supabase-vendor.js')return route.fulfill({contentType:'application/javascript',body:vendor});
  return route.abort();
 });
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.name));
 page.setDefaultTimeout(16000);
 await page.goto(new URL('/study/index.html',app).href);
 const profile=await page.evaluate(async ({email,password})=>{
  const me=await window.MO_STUDY.signIn(email,password);
  return {id:me?.user_id,role:me?.role,grade:me?.grade};
 },fixture);
 return {ctx,page,profile,errors};
}
async function eventRows(page){
 return page.evaluate(async key=>{
  const {data,error}=await window.MO_STUDY.client().from('study_events')
    .select('event_id,learner_id,grade,module,answer').eq('question_id',key);
  return {rows:data,error:error?.code||null};
 },MARK);
}
(async()=>{
 const A=await createFixture('learner-a'),B=await createFixture('learner-b'),M=await createFixture('mentor');
 await provision([[A,'learner','grade8','Testelev A'],[B,'learner','grade9','Testelev B'],[M,'mentor',null,'Testmentor']]);
 const browser=await chromium.launch();
 try{
  const a=await client(browser,A,devices['iPhone SE']);
  ok(a.profile.id===A.id&&a.profile.role==='learner'&&a.profile.grade==='grade8','first device belongs to signed-in test learner');
  await a.ctx.setOffline(true);
  await a.page.waitForFunction(()=>navigator.onLine===false);
  ok(await a.page.evaluate(key=>window.MO_STUDY.capture({
   grade:'grade8',module:'math',question_id:key,question_text:'2x = 10',answer:'5',is_correct:true
  }),MARK),'actual Study Cloud stores a synthetic response offline');
  ok(await a.page.evaluate(()=>window.MO_STUDY.info().waitingAnswers===1),'exactly one offline response queued');

  const second=await client(browser,A,{viewport:{width:950,height:720}});
  ok(second.profile.id===A.id&&second.profile.grade==='grade8','same test learner signed in on second clean browser');
  const notYet=await eventRows(second.page);
  ok(!notYet.error&&notYet.rows?.length===0,'offline response is not visible on the second device yet');

  await a.ctx.setOffline(false);
  await a.page.waitForFunction(()=>navigator.onLine===true&&window.MO_STUDY.info().waitingAnswers===0,{},{timeout:20000});
  const synced=await eventRows(second.page);
  ok(!synced.error&&synced.rows?.length===1&&synced.rows[0].learner_id===A.id&&
   synced.rows[0].grade==='grade8'&&synced.rows[0].answer?.value==='5','reconnect uploads through real REST without a manual sync button');
  await a.page.reload();
  await a.page.waitForFunction(()=>window.MO_STUDY.profile()?.role==='learner'&&window.MO_STUDY.info().waitingAnswers===0);
  const same=await eventRows(second.page);
  ok(!same.error&&same.rows?.length===1&&same.rows[0].event_id===synced.rows[0].event_id,'reload does not duplicate the event');

  const mentor=await client(browser,M,{viewport:{width:1280,height:850}});
  const linked=await eventRows(mentor.page);
  ok(mentor.profile.role==='mentor'&&!linked.error&&linked.rows?.length===1&&linked.rows[0].learner_id===A.id,
   'normal linked mentor session sees the received test response');
  const other=await client(browser,B,devices['iPhone 13']);
  const noCross=await eventRows(other.page);
  ok(other.profile.grade==='grade9'&&!noCross.error&&noCross.rows?.length===0,'unlinked test pupil sees no other learner response');
  ok(await mentor.page.evaluate(learner=>window.MO_STUDY.unlink(learner),A.id),'test mentor can end own fixture linkage normally');
  const unlinked=await eventRows(mentor.page);
  ok(!unlinked.error&&unlinked.rows?.length===0,'mentor no longer sees the response once the fixture link ends');
  ok([a,second,mentor,other].every(x=>x.errors.length===0),'no browser runtime errors');
  console.log('REAL LOCAL SUPABASE STUDY STAGING '+checks+'/'+checks+' PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error('Supabase staging failed:',error.message);process.exitCode=1;});
