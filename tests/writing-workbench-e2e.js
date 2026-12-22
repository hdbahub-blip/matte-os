'use strict';
const release=require('./release-version.js');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const sv=require('../lara/writing-sv.js');
const uniforms=require('../lara/writing-skoluniform.js');
const en=require('../lara/writing-en.js');
const apps=require('../lara/writing-applications.js');
const {chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.png':'image/png'};
async function server(){
 const s=http.createServer(async(req,res)=>{
  try{
   let name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
   if(name.endsWith('/'))name+='index.html';
   const file=path.resolve(root,'.'+name);
   if(!file.startsWith(root+path.sep))throw Error('not in fixture');
   const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(resolve=>s.listen(0,'127.0.0.1',resolve));
 return {url:'http://127.0.0.1:'+s.address().port+'/',close:()=>new Promise(resolve=>s.close(resolve))};
}
async function run(engine,base){
 const factory=process.env.MATTE_BROWSER_HELPER?require(process.env.MATTE_BROWSER_HELPER).setup:null;
 const browser=factory?await factory(engine):await ({chromium,webkit}[engine]).launch({headless:true});
 let count=0;
 try{
  for(const [width,grade,look] of [[320,'grade8','light'],[393,'grade9','dark']]){
   const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow',acceptDownloads:true});
   const allRequests=[];
   await ctx.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
   const page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('request',req=>allRequests.push([req.method(),req.url()]));
   await page.goto(base);
   await page.locator('.pc-onboarding .pc-'+grade).click();
   await page.locator('.ux-swedish').click();
   await page.getByRole('link',{name:/Argumenterande text/}).click();
   await page.locator('.wb-part').first().waitFor();
   if(look==='dark')await page.locator('.theme-toggle').click();
   assert.equal(await page.locator('html').getAttribute('data-profile'),grade);
   assert.equal(await page.locator('html').getAttribute('data-mode'),look);
   assert.equal(await page.locator('#wb-draft').count(),0);
   assert.equal(await page.locator('.wb-part').count(),6);
   assert.match(await page.locator('.wb-paper').innerText(),/tes.*Argument 1.*Argument 2.*Motargument.*Bemötande.*Avslutning/is);
   const p=await page.locator('.wb-text').allTextContents();
   assert.deepEqual(p,uniforms[0].parts.map(x=>x.text));
   await page.selectOption('#wb-model','1');
   assert.deepEqual(await page.locator('.wb-text').allTextContents(),uniforms[1].parts.map(x=>x.text));
   await page.selectOption('#wb-model','2');
   assert.deepEqual(await page.locator('.wb-text').allTextContents(),sv['sv-skriva-argument'].parts.map(x=>x.text));
   await page.selectOption('#wb-model','0');
   await page.getByRole('button',{name:'Läs utan markeringar',exact:true}).click();
   assert.equal(await page.locator('.wb-part-label').count(),0);
   assert.deepEqual(await page.locator('.wb-text').allTextContents(),p);
   await page.getByRole('button',{name:'Visa markeringar',exact:true}).click();
   assert.equal(await page.locator('.wb-part-label').count(),6);
   await page.getByRole('button',{name:'Skriv själv',exact:true}).click();
   await page.locator('#wb-own').fill('Fler bibliotek på lördag');
   assert.match(await page.locator('#wb-own-context').innerText(),/Fler bibliotek/);
   await page.getByText('Visa exempel och mening att börja med',{exact:true}).click();
   assert(await page.locator('.wb-builder .wb-tip').isVisible());
   await page.locator('#wb-draft').fill('TESTTEXT: Jag vill att biblioteket ska ha öppet på lördag.');
   await page.getByRole('button',{name:'Nästa del',exact:true}).click();
   await page.locator('#wb-draft').fill('TESTTEXT: Då kan fler läsa efter träningen.');
   await page.selectOption('#wb-topic','0');
   assert(await page.locator('.wb-idea').isVisible());
   assert.match(await page.locator('#wb-draft').inputValue(),/efter träningen/);
   await page.getByRole('button',{name:'Läs ihop texten',exact:true}).click();
   assert.match(await page.locator('.wb-review').innerText(),/öppet på lördag.*efter träningen/s);
   await page.getByText('Kolla texten en gång',{exact:true}).click();
   await page.locator('[data-wb-check]').first().check();
   const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Ladda ner texten',exact:true}).click()]);
   assert.equal(download.suggestedFilename(),'Min-text.txt');
   const bytes=await fs.readFile(await download.path(),'utf8');
   assert.match(bytes,/öppet på lördag.*efter träningen/s);
   await page.getByRole('button',{name:'Presentera',exact:true}).click();
   assert.equal(await page.locator('.wb-notes ol>li').count(),uniforms[0].speech.notes.length);
   await page.getByText('Gör egna stödord',{exact:true}).click();
   await page.locator('#wb-speech-0').fill('TESTTEXT: start och tes');
   await page.getByRole('button',{name:'Lär dig',exact:true}).click();
   await page.selectOption('#wb-model','1');
   await page.getByRole('button',{name:'Presentera',exact:true}).click();
   assert.deepEqual(await page.locator('.wb-notes ol>li').allTextContents(),uniforms[1].speech.notes);
   await page.getByText('Gör egna stödord',{exact:true}).click();
   assert.match(await page.locator('#wb-speech-0').inputValue(),/start och tes/);
   await page.getByRole('button',{name:'Skriv själv',exact:true}).first().click();
   assert.match(await page.locator('#wb-draft').inputValue(),/efter träningen/);
   assert.equal(await page.evaluate(()=>JSON.stringify(localStorage).includes('TESTTEXT')),false);
   assert(!allRequests.some(x=>x[0]!=='GET'),'no submission requests');
   count+=1;
   if(process.env.MATTE_CAPTURE&&width===393)await page.screenshot({path:process.env.MATTE_CAPTURE+'-'+engine+'.png',fullPage:false});
   for(const [lang,pool] of [['sv',sv],['en',en]]){
    const urls=[...Object.keys(pool),...apps.ids.filter(x=>x.startsWith(lang+'-'))];
    for(const id of urls){
     await page.goto(base+'lara/#/studio/'+lang+'/write/'+id);
     await page.locator('[data-ls-screen=workbench]').waitFor();
     assert((await page.locator('.wb-part').count())>=2||id==='sv-skriva-argument',id+' has an explained example');
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),id+' no side scroll at '+width);
     count+=1;
    }
   }
   if(width===393){
    await page.goto(base+'lara/#/studio/sv/write/sv-skriva-argument');
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    const cached=await page.evaluate(async name=>{
     const c=await caches.open(name);
     return Promise.all(['./index.html','./writing-workbench.css?v=1.0.0','./writing-sv.js?v=1.0.0','./writing-skoluniform.js?v=1.0.0','./writing-en.js?v=1.0.0','./writing-workbench.js?v=1.1.0','./writing-applications.js?v=1.0.0'].map(async u=>!!await c.match(new URL(u,location.href))));
    },release.cacheName('learning'));
    assert(cached.every(Boolean),'Writing assets are precached');
    await ctx.setOffline(true);
    // Linux Playwright WebKit may fail full navigation under setOffline; still
    // verify installed cache and offline writing in the already-open studio.
    if(engine==='chromium')await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('.wb-part').count(),6);
    await page.getByRole('button',{name:'Skriv själv',exact:true}).click();
    await page.locator('#wb-draft').fill('Skrivet utan nät.');
    await page.getByRole('button',{name:'Läs ihop texten',exact:true}).click();
    assert.match(await page.locator('.wb-review').innerText(),/Skrivet utan nät/);
    await ctx.setOffline(false);count+=1;
   }
   await page.goto(base+'lara/#/studio/sv/skoluniform/text');
   await page.locator('.sk article').waitFor();
   const capture=async name=>{
     if(engine==='chromium'&&require('node:fs').existsSync('test-screenshots'))await page.screenshot({path:'test-screenshots/'+name+'-'+width+'.png'});
   };
   await capture('skoluniform');
   assert.equal(await page.locator('.sk article section').count(),7);
   for(const id of ['tal','svar','kallor','duell']){
    await page.locator('.sk-nav a[href$="/'+id+'"]').click();
    await page.locator('.sk-nav a[aria-current][href$="/'+id+'"]').waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width '+width+' '+id);
    if(id==='kallor')assert.equal(await page.locator('.sk-out').count(),8);
   }
   const click=key=>page.locator('[data-sk="'+key+'"]').click();
   await click('pair');await capture('duell');
   await click('timer');await click('timer');
   const seen=new Set();
   for(let round=0;round<3;round++){
    seen.add((await page.locator('.sk-tag').first().innerText()).split('·').pop());
    for(let i=0;i<4;i++)await click('advance');
    await page.locator('.sk label').first().click();await click('score');
   }
   assert.equal(seen.size,3);
   assert.match(await page.locator('.sk').innerText(),/3 av 9/);
   await click('swap');assert.match(await page.locator('.sk h2').innerText(),/Spelare 2/);
   await page.goto(base);await page.locator('#mo-find').fill('skoluniform');
   assert.equal(await page.locator('#mo-hits a[href*="skoluniform"]').count(),3);
   await page.locator('#mo-hits a').first().click();await page.locator('.sk article').waitFor();
   assert.deepEqual(errors,[]);
   await ctx.close();
  }
 }finally{await browser.close();}
 console.log('PASS',engine,count,'journeys incl. real hub, 21 models incl. two uniforms positions, short responses, edit/download, offline, no learner-data writes');
}
(async()=>{
 const external=process.argv[2];const local=external?null:await server();const base=(external||local.url).replace(/\/?$/,'/');
 try{for(const e of (process.argv[3]?[process.argv[3]]:['chromium','webkit']))await run(e,base);}
 finally{if(local)await local.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
