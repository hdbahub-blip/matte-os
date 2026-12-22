'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path');
const fs=require('node:fs/promises'),{chromium,webkit}=require('playwright');
const root=path.resolve(process.env.MATTE_SITE||path.join(__dirname,'..')); // CI: the package that would be published
const origin='https://bjyahpcpthumpbktrxnc.supabase.co';
const A='15550000-0000-4000-8000-000000000001',B='15550000-0000-4000-8000-000000000002';
const server=http.createServer(async(req,res)=>{
 try{
  const file=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
  if(!file.startsWith(root+path.sep))throw Error('fixture path');
  const types={'.html':'text/html','.js':'application/javascript','.css':'text/css'};
  res.writeHead(200,{'Content-Type':(types[path.extname(file)]||'application/octet-stream')+'; charset=utf-8','Cache-Control':'no-store'});
  res.end(await fs.readFile(file));
 }catch{res.end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/lara/dagbok.html';
 const engine=process.env.MATTE_OS_TEST_ENGINE==='webkit'?webkit:chromium;
 const browser=await engine.launch({headless:true,...(process.env.MATTE_OS_TEST_BROWSER?{executablePath:process.env.MATTE_OS_TEST_BROWSER}:{})});
 const rows=new Map(),history=[],posts=[],errors=[];
 async function begin(id){
  const c=await browser.newContext({viewport:{width:390,height:850},serviceWorkers:'block'});
  await c.addInitScript(id=>{
   const user={id,aud:'authenticated',role:'authenticated'};
   const now=Math.floor(Date.now()/1000);
   const payload=btoa(JSON.stringify({sub:id,exp:now+3600,role:'authenticated'})).replace(/=/g,'');
   const session={access_token:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.'+payload+'.YQ',refresh_token:'fixture-refresh',expires_at:now+3600,user};
   localStorage.setItem('matteos.study.workspace-owner.v1',id);
   localStorage.setItem('matteos-study-auth-v1',JSON.stringify(session));
   localStorage.setItem('matteos.study.identity.v1',JSON.stringify({user_id:id,role:'learner',grade:'grade8'}));
  },id);
  await c.route(origin+'/**',async route=>{
   const req=route.request(),u=new URL(req.url());
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS','content-type':'application/json'};
   const send=(status,body)=>route.fulfill({status,headers,body:JSON.stringify(body)});
   const m=req.method(),owner=u.searchParams.get('learner_id')?.slice(3);
   if(m==='OPTIONS')return send(200,{});
   if(!u.pathname.endsWith('/study_diary_drafts'))return send(404,{message:'fixture route'});
   const previous=rows.get(owner||id);
   if(m==='GET')return send(200,previous?[previous]:[]);
   const sent=req.postDataJSON();
   posts.push({owner:id,body:sent.body});
   if(m==='POST'&&previous)return send(409,{code:'23505'});
   if(m==='PATCH'&&(!previous||u.searchParams.get('revision')!=='eq.'+previous.revision))return send(200,[]);
   if(previous)history.push(previous);
   const value={revision:(previous?.revision||0)+1,body:sent.body};
   rows.set(id,value);return send(m==='POST'?201:200,value);
  });
  const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(url+'#skriv-1');await p.locator('#writing').waitFor();
  return {c,p};
 }
 async function wait(fn){
  for(let i=0;i<200;i++){if(await fn())return;await new Promise(r=>setTimeout(r,80));}
  throw Error('Timed out waiting for shared draft');
 }
 try{
  const a=await begin(A),one='Jag döpte inget; jag ville förklara vad som hänt.';
  assert.equal(await a.p.locator('#writing').inputValue(),'');
  await a.c.setOffline(true);
  await wait(async()=>!(await a.p.evaluate(()=>navigator.onLine)));
  await a.p.locator('#writing').fill(one);
  await a.p.getByRole('button',{name:'Nästa stycke'}).click();
  await a.p.locator('#writing').fill('Eget mittenstycke.');
  assert.equal(rows.get(A),undefined);
  await a.c.setOffline(false);
  await wait(()=>rows.get(A)?.body.parts.body==='Eget mittenstycke.');
  assert.equal(posts.filter(p=>p.owner===A).length,1);
  assert.equal(rows.get(A).body.parts.start,one);
  assert(!(await a.p.locator('main').innerText()).includes('mentorn'));
  const two=await begin(A);
  await wait(async()=>await two.p.locator('#writing').inputValue()===one);
  await two.p.getByRole('button',{name:'Nästa stycke'}).click();
  await wait(async()=>await two.p.locator('#writing').inputValue()==='Eget mittenstycke.');
  await two.p.locator('#writing').fill('Fortsättning från andra enheten.');
  await wait(()=>rows.get(A)?.body.parts.body==='Fortsättning från andra enheten.');
  assert.equal(history.at(-1).body.parts.body,'Eget mittenstycke.');
  const other=await begin(B);
  assert.equal(await other.p.locator('#writing').inputValue(),'');
  assert(!posts.some(p=>p.owner===B));
  assert.deepEqual(errors,[]);
  console.log('PASS: offline without draft requests, reconnect autosave, second device resume, separate pupil, private version');
 }finally{await browser.close();server.close();}
})().catch(err=>{server.close();console.error(err);process.exit(1);});
