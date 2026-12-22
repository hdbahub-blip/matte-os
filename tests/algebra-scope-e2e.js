'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const http=require('node:http');
const fs=require('node:fs/promises');
const {chromium,webkit}=require('playwright');
const root=path.resolve(process.env.MATTE_SITE||path.join(__dirname,'..')); // CI: the package that would be published
const banned=['f8-formulas','f8-factor'];
const load=async engine=>process.env.MATTE_BROWSER_HELPER?require(process.env.MATTE_BROWSER_HELPER).setup(engine):({chromium,webkit}[engine]).launch({headless:true});
(async()=>{
 const s=http.createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,'http://127.0.0.1'),n=decodeURIComponent(u.pathname);const f=path.resolve(root,'.'+n+(n.endsWith('/')?'index.html':''));
   if(!f.startsWith(root+path.sep))throw Error('not in fixture');
   const bytes=await fs.readFile(f);
   res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.json':'application/json'})[path.extname(f)]||'application/octet-stream'});res.end(bytes);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port+'/';
 try{for(const engine of (process.argv[2]?[process.argv[2]]:['chromium','webkit'])){
  const b=await load(engine);try{
   const c=await b.newContext({viewport:{width:393,height:852},serviceWorkers:'allow'});
   await c.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort());
   const p=await c.newPage(),errors=[];p.on('pageerror',err=>errors.push(err.message));
   await p.goto(base);await p.locator('.pc-onboarding .pc-grade8').click();
   await p.goto(base+'#/k/f8-alg');await p.getByRole('heading',{name:'Algebra',exact:true}).waitFor();
   const main=await p.locator('main').innerText();assert.match(main,/Konjugatregeln/);assert(!/\b(Formler|Faktorisera)\b/i.test(main));
   for(const id of banned){
    await p.goto(base+'#/l/'+id+'/0');
    await p.waitForURL(/#\/k\/f8-alg$/);
   }
   await p.goto(base+'#/l/f8-conjugate/0');await p.getByRole('heading',{name:'Konjugatregeln',exact:true}).waitFor();
   const exam=base+'prov/?g=grade8&ch=f8-alg';
   await p.goto(exam);await p.locator('.mode[data-start=diagnos]').waitFor();
   assert.match(await p.locator('.mode[data-start=diagnos]').innerText(),/8 frågor/);
   assert.match(await p.locator('.mode[data-start=prov]').innerText(),/10 frågor/);
   for(const mode of ['diagnos','prov']){
    await p.locator('.mode[data-start='+mode+']').click();
    const items=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('matte-prov-v1-active')).items);
    assert.equal(items.length,mode==='diagnos'?8:10);
    assert(items.some(x=>x.sid==='f8-conjugate')&&!items.some(x=>banned.includes(x.sid)));
    await p.evaluate(()=>sessionStorage.removeItem('matte-prov-v1-active'));
    await p.reload();await p.locator('.mode[data-start=diagnos]').waitFor();
   }
   await p.evaluate(()=>{
    const raw=JSON.parse(localStorage.getItem('matte-prov-v1'));
    raw.attempts=[{id:'synthetic-done',grade:'grade8',chapter:'f8-alg',chapterName:'Algebra',mode:'diagnos',startedAt:1,finishedAt:2,correct:1,total:1,percent:100}];
    localStorage.setItem('matte-prov-v1',JSON.stringify(raw));
    sessionStorage.setItem('matte-prov-v1-active',JSON.stringify({grade:'grade8',chapter:'f8-alg',mode:'prov',index:0,items:[{sid:'f8-factor'}],answers:{0:'synthetic-old-answer'}}));
   });
   await p.reload();await p.getByText('Algebrainnehållet har uppdaterats.',{exact:false}).waitFor();
   const old=await p.evaluate(()=>{
    const k=Object.keys(sessionStorage).find(x=>x.startsWith('matte-prov-v1-active-quarantined.'));
    return {answers:JSON.parse(sessionStorage.getItem(k)).answers,attempts:JSON.parse(localStorage.getItem('matte-prov-v1')).attempts};
   });
   assert.equal(old.answers[0],'synthetic-old-answer');assert.equal(old.attempts[0].id,'synthetic-done');
   await p.evaluate(async()=>{await navigator.serviceWorker.ready;}); await p.waitForFunction(()=>navigator.serviceWorker.controller);
   if(engine==='chromium'){
    await c.setOffline(true);
    await p.reload();await p.locator('.mode[data-start=diagnos]').waitFor();
    assert.match(await p.locator('.mode[data-start=diagnos]').innerText(),/8 frågor/);
    assert.match(await p.locator('.mode[data-start=prov]').innerText(),/10 frågor/);
    await c.setOffline(false);
   }
   assert.deepEqual(errors,[]);await c.close();
   console.log('PASS',engine,'grade8 algebra UI, old deep links, 8/10 new assessments, stale run safeguarded, submitted history preserved');
  }finally{await b.close()}
 }}finally{await new Promise(r=>s.close(r));}
})().catch(err=>{console.error(err);process.exitCode=1;});
