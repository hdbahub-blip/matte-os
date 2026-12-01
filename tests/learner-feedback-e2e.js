'use strict';
/* Synthetic learner local progress. Do not use any real credentials or responses. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.argv[2]||'http://127.0.0.1:8765/').replace(/\/?$/,'/');
(async()=>{
const browser=await chromium.launch({headless:true});let checks=0;
try{for(const width of [390,1280]){
 const context=await browser.newContext({viewport:{width,height:840},serviceWorkers:'block'});
 await context.addInitScript(()=>{
  const t=Date.now();
  const data={v:5,active:'grade8',profiles:{
   grade8:{name:'Syntetisk elev',attempts:[
     {s:'f8-fractions-compare',t:t-55000,ok:false,first:false,h:0,sol:false,m:'train'},
     {s:'f8-fractions-compare',t:t-30000,ok:false,first:false,h:0,sol:false,m:'train'}
   ],lessons:{},tests:[],tables:{facts:{},sessions:[]}},
   grade9:{attempts:[],lessons:{},tests:[],tables:{facts:{},sessions:[]}}
  }};
  if(!localStorage.getItem('matteos.v5'))localStorage.setItem('matteos.v5',JSON.stringify(data));
 });
 await context.route('**/study/cloud.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:"window.MO_STUDY={init:async()=>{},profile:()=>({user_id:'22222222-2222-4222-8222-222222222222',role:'learner',grade:'grade8'}),info:()=>({online:true,status:'synced',waiting:0}),links:async()=>[],canWriteLocal:()=>true};"}));
 const p=await context.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(new URL('study/',base).href);
 await p.locator('.study-personal-feedback').waitFor();
 let note=await p.locator('.study-personal-feedback').innerText();
 assert.ok(note.includes('Öva ett mattemoment en gång till'),'actual local wrong attempts lead to bounded tip');checks++;
 assert.ok(note.includes('sparade försök'),'basis explicitly local only');checks++;
 assert.equal(await p.locator('.study-personal-feedback a[href="../#/trana"]').count(),1,'one-tap route to relevant practice');checks++;
 assert.ok(!note.includes('betyg:')&&!note.includes('diagnos:'),'no grading or diagnosis invented');checks++;
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no overflow width '+width);checks++;
 assert.equal(errs.length,0,'no page error '+errs.join('|'));checks++;
 await p.evaluate(()=>{const v=JSON.parse(localStorage.getItem('matteos.v5'));for(const a of v.profiles.grade8.attempts)a.t=Date.now()-29*86400000;localStorage.setItem('matteos.v5',JSON.stringify(v));});
 await p.reload();await p.locator('.study-personal-feedback').waitFor();
 note=await p.locator('.study-personal-feedback').innerText();
 assert.ok(note.includes('Börja med ett nytt övningspass'),'old attempts do not become current weakness');checks++;
 await context.close();
}}finally{await browser.close();}
console.log('LEARNER FEEDBACK E2E '+checks+'/'+checks+' PASS');
})().catch(e=>{console.error(e);process.exit(1)});
