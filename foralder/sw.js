/* Independent offline worker. Never deletes student learning, math or prov caches. */
const CACHE='matte-parent-1.3.4-activity-detail';
const ASSETS=['../css/joy-study.css?v=1.0.0','./','./index.html','./style.css?v=1.0.0','./model.js?v=1.0.1-question-replay','./app.js?v=1.3.0-one-account','../study/cloud.js?v=1.3.0-offline-activity','./cloud-parent.js?v=1.2.0-activity-detail','./mentor-hub.js?v=1.2.0-activity-detail','./mentor-hub.css?v=1.1.0-activity-detail','../js/learning-insights.js?v=0.1.0','../css/learner-feedback-20261202.css?v=0.1.0',
 '../js/core.js?v=5.5.8-study-bank','../js/content9.js?v=5.5.6','../js/content8.js?v=5.5.8-study-bank','../js/knep.js?v=5.5.7-activity-sync',
 '../lara/content.js?v=1.1.0','../lara/texts-extra-sv.js?v=4.0.1','../lara/texts-sv.js?v=4.0.1',
 '../lara/texts-extra-en.js?v=4.0.1','../lara/texts-en.js?v=4.0.1','../lara/words-extra.js?v=1.1.0','../lara/ordlek.js?v=2.1.0-no-repeat'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(x=>x.startsWith('matte-parent-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{const url=new URL(e.request.url),base=new URL(self.registration.scope);
 try{const response=await fetch(e.request);if(response.ok){const dest=e.request.mode==='navigate'?'./index.html':e.request;
 caches.open(CACHE).then(c=>c.put(dest,response.clone())).catch(()=>{});}return response;}
 catch{const offline=e.request.mode==='navigate'?'./index.html':e.request;return await caches.match(offline,{ignoreSearch:true})||await caches.match('./index.html');}})());});
