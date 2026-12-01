'use strict';
// Synthetic browser acceptance: no account can grant its own mentor role.
// Covers unprovisioned accounts and trusted-admin preprovisioned profiles.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const base=process.argv[2]||'http://127.0.0.1:8765/';
const engine=process.argv[3]==='webkit'?webkit:chromium;
let checks=0;
function ok(v,msg){assert(v,msg);checks++;}
async function run(browser,role,provisioned){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',locale:'sv-SE'});
 await context.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:'/* synthetic auth */'}));
 await context.addInitScript(({role,provisioned})=>{
  const saved=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
  let session=saved('matteos-study-auth-v1'),signupCalls=saved('__auth_qa_signup')||0,loginCalls=saved('__auth_qa_login')||0,profileInsertCalls=saved('__auth_qa_insert')||0;
  const uid=role==='mentor'?'11111111-1111-4111-8111-111111111111':'22222222-2222-4222-8222-222222222222';
  const profile=provisioned?{user_id:uid,role,grade:role==='mentor'?null:'grade9',display_name:'Elevtest'}:null;
  const query=table=>({
   select(){return this},eq(){return this},order(){return this},
   async maybeSingle(){return {data:table==='study_profiles'?profile:null,error:null}},
   then(resolve,reject){return Promise.resolve({data:[],error:null}).then(resolve,reject)},
   insert(){profileInsertCalls++;localStorage.setItem('__auth_qa_insert',JSON.stringify(profileInsertCalls));throw Error('UNTRUSTED PROFILE CREATION');}
  });
  window.supabase={createClient:()=>({
   auth:{
    onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),
    async getSession(){return {data:{session},error:null}},
    async signInWithPassword({email,password}){
     loginCalls++;localStorage.setItem('__auth_qa_login',JSON.stringify(loginCalls));
     if(password==='unconfirmed')return {data:{session:null},error:{message:'Email not confirmed',code:'email_not_confirmed'}};
     if(!email.includes('@')||password!=='test1234')return {data:{session:null},error:{message:'invalid credentials',code:'invalid_credentials'}};
     session={user:{id:uid},access_token:'synthetic-only'};localStorage.setItem('matteos-study-auth-v1',JSON.stringify(session));return {data:{session},error:null};
    },
    async signUp(){signupCalls++;localStorage.setItem('__auth_qa_signup',JSON.stringify(signupCalls));throw Error('PUBLIC SIGNUP MUST NOT BE CALLED')},
    async signOut(){session=null;localStorage.removeItem('matteos-study-auth-v1');return {error:null}}
   },from:query
  })};
  window.__authQa={get signupCalls(){return signupCalls},get profileInsertCalls(){return profileInsertCalls},get loginCalls(){return loginCalls}};
 },{role,provisioned});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto(new URL('study/',base).href);
  await p.locator('#auth').waitFor();
  ok(await p.locator('[data-mode="signup"]').count()===0,'no public signup');
  await p.locator('#email').fill(role+'@example.test');
  await p.locator('#password').fill('unconfirmed');
  await p.locator('#auth button[type=submit]').click();
  await p.getByText('E-postadressen är inte bekräftad i Supabase.',{exact:false}).waitFor();
  ok(await p.locator('#auth').count()===1,'unconfirmed email stays on login');
  await p.locator('#email').fill(role+'@example.test');
  await p.locator('#password').fill('test1234');
  await p.locator('#auth button[type=submit]').click();
  if(provisioned){
   if(role==='mentor'){
    await p.waitForURL(/\/foralder\/($|[?#])/,{timeout:15000});
     await p.locator('#mh-root').waitFor();
     ok(await p.locator('form#unlock,form#setup').count()===0,'mentor directly sees protected hub without extra PIN');
     await p.locator('.mh-pupil').first().waitFor({timeout:8000}).catch(async e=>{
      const diagnostics=await p.evaluate(()=>({
       profile:window.MO_STUDY?.profile?.(),studyInfo:window.MO_STUDY?.info?.(),
       cloudInfo:window.MO_STUDY_PARENT?.info?.(),page:document.querySelector('#app')?.innerText?.slice(0,380),
       scripts:[...document.scripts].map(x=>x.src).filter(x=>x.includes('study/cloud')||x.includes('cloud-parent'))
      }));
      throw Error('MENTOR_REDIRECT_DIAG '+JSON.stringify(diagnostics)+' '+e.message);
     });
     ok(await p.locator('.mh-pupil').count()===2,'mentor dashboard shows both grade cards after data load');
    }else{
    await p.locator('.study-quick-grid').waitFor();
    ok(await p.locator('.study-subject').count()===4,'preprovisioned learner sees four immediate subjects');
    ok(await p.locator('#redeem').count()===1,'new/unlinked learner can use a private invite from advanced help');
   }
  }else{
   await p.getByText('Din profil väntar på aktivering.',{exact:true}).waitFor();
   ok(await p.locator('#role,#grade,#create-profile').count()===0,'unprovisioned account cannot elect role or grade');
  }
  const evidence=await p.evaluate(()=>({signup:__authQa.signupCalls,inserts:__authQa.profileInsertCalls,logins:__authQa.loginCalls}));
  ok(evidence.signup===0&&evidence.inserts===0&&evidence.logins===2,'no signUp or client-side role write');
  ok(errors.length===0,'no page errors '+errors.join('|'));
  console.log('PASS '+role+' preprovisioned='+provisioned);
 }finally{await context.close();}
}
(async()=>{
 const browser=await engine.launch({headless:true,...(process.argv[3]!=='webkit'&&process.env.MATTE_BROWSER_EXE?{executablePath:process.env.MATTE_BROWSER_EXE}:{})});
 try{
  for(const role of ['mentor','learner'])for(const p of [false,true])await run(browser,role,p);
  console.log('STUDY AUTH ROLE E2E PASS '+checks+'/'+checks);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
