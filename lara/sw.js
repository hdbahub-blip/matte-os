/* Isolated offline cache. Does not intercept original Maths, Prov or Cup routes. */
const VERSION='matte-os-larande-5.19.3-20261222-skarpa-kort';
const FILES=['./debatt-arena.html?v=a6f9c5f','./dagbok.html','./dagbok-store.js?v=2.0.0-verkstad','./dagbok-docx.js?v=2.0.0-verkstad','./dagbok-local.js?v=3.0.0-studio','./dagbok-guide.js?v=3.0.0-studio','./dagbok-studio.js?v=3.1.0-account-draft','./dagbok-sync.js?v=1.0.0-account-draft','./dagbok-background.js?v=1.0.0-account-draft','./vendor/supabase-2.118.0.js','./dagbok-studio.css?v=3.0.0-studio','./speaking-lab.html?v=3.1.0-pace-words','./speaking-play.css?v=3.0.0','./speaking-lab-content.js?v=1.0.0','./speaking-lab-core.js?v=1.0.0','./speaking-lab-examples.js?v=2.0.0','./speaking-play.js?v=3.2.0-pace-words','./speaking-wordbank.js?v=1.0.0','./speaking-wordboost.css?v=1.0.0','./debatt.html?v=1.0.0','./debatt.css?v=1.0.0','./debatt-content.js?v=1.1.0','./debatt-core.js?v=1.0.0','./debatt-app.js?v=1.2.0-replik','../css/joy-study.css?v=1.0.1-quick-logout','../css/surface-harmony.css?v=1.0.0','../css/clarity-20261122.css?v=1.0.0','../css/ux-polish.css?v=5.6.0','./','../js/wayfind.js?v=1.2.0-quiet','../css/wayfind.css?v=1.2.0','./index.html','./studio-experience.css?v=2.1.0-wordlab','../css/unified-student-ui.css?v=1.0.0','./style.css?v=1.0.3-fullspec','./atelier.css?v=4.1.0-parent','./color-system.css?v=6.1.0', '../css/profile-chooser.css?v=1.0.0','../css/study-room-v2.css?v=1.0.0','../css/simple-navigation.css?v=1.0.0', './flow.css?v=1.0.0','./color-runtime.js?v=6.1.0','./content.js?v=1.1.0','./logic.js?v=1.0.0','./app.js?v=5.0.9-writing','./language-studio.js?v=1.9.0-royale','./writing-workbench.css?v=1.0.0','./uniform.js?v=2','./uniform-data.js?v=1','./uniform.css?v=1','./writing-sv.js?v=1.0.0','./writing-skoluniform.js?v=1.0.0','./writing-en.js?v=1.0.0','./writing-applications.js?v=1.0.0','./writing-workbench.js?v=1.1.0','./language-studio-content.js?v=1.1.0-more-sequences','./language-studio.css?v=1.0.0', '../tillsammans/model.js?v=2.0.0-dropin','./study-model.js?v=1.0.3-local-days','./study-cloud.js?v=1.4.0-account-sync','./texts-immersive-20261116.js?v=1.0.0','./texts-extra-sv.js?v=4.0.1','./texts-sv.js?v=4.0.2-immersive','./texts-extra-en.js?v=4.0.1','./texts-en.js?v=4.0.2-immersive','./reading-variety.js?v=1.1.0-cloze','./sprak.js?v=3.6.1-focus','./words-extra.js?v=1.1.0','./ordlek.js?v=2.3.0-rotation','./word-lab-content.js?v=2.1.0-contexts','./ordlab.css?v=2.0.0','./sprak.css?v=3.2.0-immersive','./np-muntligt.html?v=2.1.0','./np.css?v=2.0.0','./np-core.js?v=2.0.0','./np-content.js?v=2.0.0','./np-app.js?v=2.1.0','./np-source.js?v=1.0.0','./np-cloud.js?v=2.0.0'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('matte-os-larande-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=self.registration.scope,learningScope=new URL(scope).pathname;
 const sharedAssets=['../css/wayfind.css','../js/wayfind.js','../css/joy-study.css','../css/surface-harmony.css','../css/clarity-20261122.css','../css/profile-chooser.css','../css/study-room-v2.css','../css/simple-navigation.css','../css/unified-student-ui.css','../tillsammans/model.js'].map(p=>new URL(p,scope).pathname);
 if(e.request.method!=='GET'||u.origin!==location.origin||(!u.pathname.startsWith(learningScope)&&!sharedAssets.includes(u.pathname)))return;
 const pages={'debatt-arena.html':'./debatt-arena.html?v=a6f9c5f','dagbok.html':'./dagbok.html','np-muntligt.html':'./np-muntligt.html?v=2.1.0','debatt.html':'./debatt.html?v=1.0.0','speaking-lab.html':'./speaking-lab.html?v=3.1.0-pace-words'},pg=Object.keys(pages).filter(n=>u.pathname===new URL('./'+n,scope).pathname)[0];
 const key=e.request.mode==='navigate'?(pg?pages[pg]:'./index.html'):e.request;
 const fromCache=async()=>{const c=await caches.open(VERSION);return c.match(key,{ignoreSearch:e.request.mode==='navigate'});};
 e.respondWith((async()=>{
  if(self.navigator?.onLine===false){
   const archived=await fromCache();
   if(archived)return archived;
  }
  try{
   const r=await fetch(e.request);
   if(r.ok){const copy=r.clone();caches.open(VERSION).then(c=>c.put(key,copy)).catch(()=>{});}
   return r;
  }catch{return (await fromCache())||Response.error();}
 })());
});
