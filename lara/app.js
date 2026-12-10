/* Matte OS · Lärande v1 — local-first UI. Written responses and speech are NOT uploaded or stored. */
(function(){'use strict';
const D=window.MOL_CONTENT, M=window.MOL_LOGIC, app=document.getElementById('app');
const LOOK='matteos.appearance.v1';
const mode=()=>{try{return localStorage.getItem(LOOK)==='dark'?'dark':'light'}catch{return 'light'}};
function toggleMode(){const v=mode()==='dark'?'light':'dark';try{localStorage.setItem(LOOK,v)}catch{}document.documentElement.dataset.mode=v;render()}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const short={grade8:'Åk 8',grade9:'Åk 9'}, cats={sv:'Svenska',en:'Engelska',study:'Lär dig lära'};
function rootProfile(){try{const a=JSON.parse(localStorage.getItem('matteos.v5'));return a?.v===5&&['grade8','grade9'].includes(a.active)?a.active:null;}catch{return null;}}
function load(){try{return M.sanitize(JSON.parse(localStorage.getItem(M.STORE)),D.lessons,D.baseline);}catch{return M.initial();}}
let state=load(),ui={route:'',phase:0,assist:false,show:false,answer:'',showModel:false,soloRated:false,practiceDone:false,soloDone:false,partnerDone:false,duel:null,coop:null,pickProfile:false,notice:'',lastFocus:''};
// New learners start with the profile selected in original Matte OS. This app stores its own separate progress.
const rp=rootProfile();if(rp)state.active=rp; // Follow deliberately selected maths grade without changing another profile's history.
function save(){if(window.MO_STUDY?.canWriteLocal?.()===false){ui.notice='Öppna rätt konto igen innan du fortsätter. Dina gamla framsteg är kvar.';return false;}try{localStorage.setItem(M.STORE,JSON.stringify(state));window.MO_STUDY?.markDirty('learning');return true;}catch{ui.notice='Framstegen kunde inte sparas på den här enheten. Använd säkerhetskopian om det går.';return false;}}
function syncRootProfile(p){if(signedLearner())return;try{const raw=localStorage.getItem('matteos.v5');if(!raw)return;const x=JSON.parse(raw);if(x&&x.v===5&&x.profiles?.grade8&&x.profiles?.grade9){x.active=p;localStorage.setItem('matteos.v5',JSON.stringify(x));}}catch{/* Fail closed: no maths progress mutation */}}
const signedLearner=()=> (window.MO_STUDY?.profile?.()||window.MO_STUDY?.offlineProfile?.())?.role==='learner';
const active=()=>{const p=window.MO_STUDY?.profile?.()||window.MO_STUDY?.offlineProfile?.();return p?.role==='learner'&&['grade8','grade9'].includes(p.grade)?p.grade:state.active;};
const subjectLessons=s=>D.lessons.filter(l=>l.subject===s);
function pct(n,all){return all?Math.round(n*100/all):0;}
function h(s){location.hash=s;}
function toast(msg){ui.notice=msg;render();}
function banner(){return ui.notice?`<div class="notice" role="status">${esc(ui.notice)}<button data-a="dismiss" aria-label="Stäng meddelande">×</button></div>`:'';}
function header(){
  const auth=window.MO_STUDY?.profile?.()||window.MO_STUDY?.offlineProfile?.();
  if(auth?.role==='learner'){
    const grade=auth.grade==='grade8'?'Åk 8':'Åk 9';
    return '<header class="sitehead"><div class="headinner"><a class="brand" href="#/"><span class="mark">M</span><span>MATTE OS <small>LÄRANDE</small></span></a><button class="theme-toggle" data-a="appearance" aria-label="Växla dag- och kvällsläge">'+(mode()==='dark'?'☀':'☾')+'</button><a class="profile" href="../study/" aria-label="Mitt konto och synk">'+grade+' · Mitt konto</a><a class="quick-logout" href="../study/?logout=1" aria-label="Logga ut från Matte OS">Logga ut</a></div></header>';
  }
 const guests=window.MOTogether?.load()?.guests||[];
 const gradeCards=['grade9','grade8'].map(p=>{
   const is9=p==='grade9',chosen=active()===p;
   return '<button type="button" class="pc-card '+(is9?'pc-grade9':'pc-grade8')+'" data-a="choose-profile" data-p="'+p+'"'
     +(chosen?' aria-current="true"':'')+' aria-label="Välj '+short[p]+'">'
     +'<span class="pc-avatar" aria-hidden="true">'+(is9?'Å9':'Å8')+'</span>'
     +'<span class="pc-name">'+short[p]+'</span><span class="pc-sub">Matte · språk · egna framsteg</span>'
     +(chosen?'<span class="pc-picked" aria-label="Nu vald">✓</span>':'')+'</button>';
 }).join('');
 const guestCards=guests.map(g=>'<a class="pc-card pc-'+esc(g.theme)+'" href="../tillsammans/?guest='+encodeURIComponent(g.id)+'">'
   +'<span class="pc-avatar" aria-hidden="true">J</span><span class="pc-name">'+esc(g.name)+'</span>'
   +'<span class="pc-sub">Joker · lokal profil</span></a>').join('');
 const chooser='<div class="profileMenu pc-learning-overlay" role="dialog" aria-modal="true" aria-labelledby="pc-learning-title">'
   +'<div class="pc-learning-modal pc-chooser"><div class="pc-heading"><div><span class="pc-kicker">MATTE OS · ALLA PROFILER</span>'
   +'<h2 id="pc-learning-title">Vem pluggar?</h2><p>Välj din profil för att börja.</p></div>'
   +'<button type="button" class="pc-close" data-a="profile" aria-label="Stäng profilvalet">×</button></div>'
   +'<div class="pc-grid" role="group" aria-label="Tillgängliga profiler">'+gradeCards+guestCards
   +'<a class="pc-card pc-parent" href="../foralder/" aria-label="Öppna Min översikt"><span class="pc-avatar pc-monogram" aria-hidden="true">M</span>'
   +'<span class="pc-name">Min översikt</span><span class="pc-sub">Åk 8 och 9</span></a></div>'
   +'<a class="pc-dropin" href="../tillsammans/?dropin=1"><span class="pc-dropin-spark" aria-hidden="true">✦</span><span><strong>Hoppa in som Joker</strong><small>Utan sparade svar eller konto</small></span><span aria-hidden="true">›</span></a>'
   +'<a class="pc-learning-manage" href="../?profiles=1">Hantera profiler och namn</a>'
   +'<p class="pc-footnote">Årskursernas framsteg förblir separata. Jokrar sparas lokalt.</p></div></div>';
 return '<header class="sitehead"><div class="headinner"><a class="brand" href="#/" aria-label="Till startsidan för svenska och engelska"><span class="mark">M</span><span>MATTE OS <small>LÄRANDE</small></span></a>'
   +'<button class="theme-toggle" data-a="appearance" aria-pressed="'+(mode()==='dark')+'" aria-label="'+(mode()==='dark'?'Ljust läge':'Nattläge')+'">'+(mode()==='dark'?'☀':'☾')+'</button>'
   +'<button class="profile" data-a="profile" aria-expanded="'+ui.pickProfile+'" aria-label="Välj bland alla profiler"><span class="avatar">'+(active()==='grade8'?'8':'9')+'</span> '+short[active()]+' <span aria-hidden="true">⌄</span></button></div></header>'
   +(ui.pickProfile?chooser:'');
}
function bottom(){return `<nav class="bottom" aria-label="Välj ämne eller spel">
 <a href="../" aria-label="Matte OS start"><span aria-hidden="true">⌂</span>Start</a>
 <a href="../#/trana"><span aria-hidden="true">∑</span>Matte</a>
 <a href="#/studio/sv" ${activeNav()==='sv'?'aria-current="page"':''}><span aria-hidden="true">S</span>Svenska</a>
 <a href="#/studio/en" ${activeNav()==='en'?'aria-current="page"':''}><span aria-hidden="true">E</span>Engelska</a>
 <a href="#/spel" ${route().startsWith('/spel')?'aria-current="page"':''}><span aria-hidden="true">◈</span>Spela</a></nav>`;}
function localizeEnglishChrome(){
  const en=activeNav()==='en';
  document.documentElement.lang=en?'en':'sv';
  document.documentElement.dataset.studyLanguage=en?'en':'sv';
  if(!en)return;
  const header=app.querySelector('.sitehead');
  if(header){
    const small=header.querySelector('.brand small');
    if(small)small.textContent='LEARNING';
    const brand=header.querySelector('.brand');
    if(brand)brand.setAttribute('aria-label','Back to the learning home');
    const toggle=header.querySelector('.theme-toggle');
    if(toggle)toggle.setAttribute('aria-label',mode()==='dark'?'Switch to light mode':'Switch to dark mode');
    const profile=header.querySelector('.profile');
    if(profile){
      profile.setAttribute('aria-label','Choose or open your learning profile');
      for(const node of profile.childNodes)if(node.nodeType===3){
        node.textContent=node.textContent.replace(/Åk 8/g,'Year 8').replace(/Åk 9/g,'Year 9').replace('Mitt konto','My account');
      }
    }
    const signout=header.querySelector('.quick-logout');
    if(signout){signout.textContent='Sign out';signout.setAttribute('aria-label','Sign out of Matte OS');}
    const modal=app.querySelector('.pc-learning-overlay');
    if(modal){
      const translations=[['MATTE OS · ALLA PROFILER','MATTE OS · ALL PROFILES'],['Vem pluggar?','Who is learning?'],['Välj din profil för att börja.','Choose your profile to begin.'],['Min översikt','My overview'],['Hantera profiler och namn','Manage profiles and names'],['Hoppa in som Joker','Play as a guest'],['Utan sparade svar eller konto','No account needed'],['Åk 8 och 9','Years 8 and 9'],['Årskursernas framsteg förblir separata. Jokrar sparas lokalt.','School years keep separate progress. Guest profiles stay on this device.'],['Matte · språk · egna framsteg','Maths · language · your progress'],['Joker · lokal profil','Guest · local profile'],['Nu vald','Selected']];
      const walker=document.createTreeWalker(modal,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){const n=walker.currentNode;for(const [sv,enText] of translations)n.textContent=n.textContent.replaceAll(sv,enText);n.textContent=n.textContent.replaceAll('Åk 8','Year 8').replaceAll('Åk 9','Year 9');}
      modal.querySelector('[aria-label="Stäng profilvalet"]')?.setAttribute('aria-label','Close profile chooser');
      modal.querySelector('[aria-label="Tillgängliga profiler"]')?.setAttribute('aria-label','Available profiles');
      modal.querySelectorAll('[aria-label^="Välj Åk"]').forEach(el=>el.setAttribute('aria-label',el.getAttribute('aria-label').replace('Välj Åk','Choose Year')));
    }
  }
  const nav=app.querySelector('.bottom');
  if(nav){
    nav.setAttribute('aria-label','Learning navigation');
    const labels={'../':'Home','../#/trana':'Maths','#/studio/sv':'Swedish','#/studio/en':'English','#/spel':'Games'};
    for(const a of nav.querySelectorAll('a[href]')){
      const label=labels[a.getAttribute('href')];if(!label)continue;
      let textNode=[...a.childNodes].filter(n=>n.nodeType===3).at(-1);
      if(textNode)textNode.textContent=label;else a.append(document.createTextNode(label));
      if(a.getAttribute('aria-label')==='Matte OS start')a.setAttribute('aria-label','Matte OS home');
    }
  }
}
function shell(body){app.innerHTML=header()+banner()+'<main id="main" tabindex="-1">'+body+'</main>'+bottom();localizeEnglishChrome();document.title=activeNav()==='en'?'English · Matte OS':'Matte OS · Lärande';}
function route(){return decodeURIComponent(location.hash.replace(/^#/,''))||'/';}
function activeNav(){
  const r=route();
  if(r.startsWith('/lektion/')) return D.lessons.find(l=>l.id===r.split('/')[2])?.subject||'home';
  if(/(^|\/)sv(\/|$)/.test(r)) return 'sv';
  if(/(^|\/)en(\/|$)/.test(r)) return 'en';
  if(r.startsWith('/study')) return 'study';
  return 'home';
}
function progress(l){const v=M.level(state,active(),l.id);return{level:v,label:M.LABEL[v]};}
const btn=(title,to,secondary=false)=>`<a class="btn ${secondary?'ghost':''}" href="${esc(to)}">${esc(title)}</a>`;
function diaryEntry(){return active()==='grade8'?'<a class="teamCard" href="./dagbok.html"><span class="symbol" aria-hidden="true">S</span><span><strong>Dagboksinlägg · Ondskan</strong><small>Åk 8 · Lär dig, träna och skriv din egen text</small></span><span class="arrow" aria-hidden="true">›</span></a>':'';}
function home(){const s=['sv','en'];const recs=s.map(a=>M.recommend(state,active(),D.lessons,a,Date.now(),D.baseline));
 return `<div class="eyebrow">EN SAK I TAGET · ${short[active()]}</div><h1>Vad vill du lära dig?</h1><p class="mut lead">Välj ett språk. Börja läsa på ett tryck.</p>
 <div class="homegrid">
 ${s.map(x=>{const t=M.total(state,active(),D.lessons,x);return `<a class="subjectCard" href="#/studio/${x}"><span class="symbol">${x==='sv'?'S':x==='en'?'E':'L'}</span><span><strong>${cats[x]}</strong><small>${x==='sv'?'Ord · Läsa · Lyssna · Tala · Skriva':x==='en'?'Vocabulary · Reading · Listening · Speaking':'Förstå frågor · Kom igång · Minnas'}</small><small>${x==='study'?t.independent+' av '+t.total+' kortövningar gjorda':'Samma texter · 3 nivåer · belägg, ord och samtal'}</small></span><span class="arrow" aria-hidden="true">›</span></a>`;}).join('')}
 </div>${diaryEntry()}<a class="teamCard" href="#/spel"><span class="symbol team" aria-hidden="true">♧</span><span><strong>Kör tillsammans</strong><small>Välj Jokrar och ämne på samma mobil. Fem frågor för att komma igång.</small></span><span class="arrow" aria-hidden="true">›</span></a>
 <details class="learning-extra"><summary>Fler val och studieteknik</summary><div class="learning-extra-in"><a class="teamCard" href="#/study"><span class="symbol">L</span><span><strong>Studieteknik</strong><small>Kom igång · planera · minnas</small></span><span class="arrow" aria-hidden="true">›</span></a><a class="teamCard" href="#/tillsammans"><span class="symbol team" aria-hidden="true">2</span><span><strong>Ordduell eller förklara</strong><small>Extra samtalsövningar för två på samma mobil.</small></span><span class="arrow" aria-hidden="true">›</span></a>${active()==='grade9'?'<a class="teamCard" href="./np-muntligt.html"><span class="symbol">◉</span><span><strong>Muntlig fördjupning</strong><small>Öva på att presentera, fråga och leda ett samtal</small></span><span class="arrow" aria-hidden="true">›</span></a>':''}<a class="baselineLink" href="#/startkoll"><span class="baselineTitle">Frivillig startkoll · 8 frågor</span><span>Få förslag på vad du behöver öva.</span><strong>Öppna startkollen ›</strong></a><p class="mut small">Språkverkstaden finns under Svenska och Engelska. Där finns texter på tre nivåer, läsning och samtal.</p><a class="learning-admin-link" href="#/installningar">Inställningar och säkerhetskopia</a></div></details>`;}
function subject(s){const ls=subjectLessons(s),tot=M.total(state,active(),D.lessons,s),rec=M.recommend(state,active(),D.lessons,s,Date.now(),D.baseline),categories=[...new Set(ls.map(x=>x.category))];
 return `<a class="back" href="#/">‹ Alla ämnen</a><div class="eyebrow">${short[active()]} · ${ls.length} korta lektioner</div><h1>${cats[s]}</h1><p class="mut">Samma lektioner för båda, men du sparar dina egna framsteg. Öva själv först, prata sedan tillsammans.</p>
 <div class="summary"><div><b>${tot.independent}/${tot.total}</b><small>gjorda utan hjälp minst en gång</small></div><div><b>${tot.repeated}</b><small>repeterade senare</small></div></div>
 <a class="recommended" href="#/lektion/${rec.id}"><small>${esc(rec.recommendation)}</small><strong>${esc(rec.title)}</strong><span>Starta ›</span></a>
 ${categories.map(cat=>`<section class="lessonGroup"><h2>${esc(cat)}</h2>${ls.filter(l=>l.category===cat).map(l=>{const p=progress(l);return `<a class="lessonItem" href="#/lektion/${l.id}"><span><strong>${esc(l.title)}</strong><small>${esc(l.goal)}</small></span><span class="state state${p.level}">${esc(p.label)}</span></a>`}).join('')}</section>`).join('')}
 <a class="btn ghost wide" href="#/tillsammans">Träna detta tillsammans</a>`;}
function steps(phase){const names=['Förstå','Prova med stöd','Klara själv','Förklara'];return `<div class="steps" aria-label="Lektionens steg">${names.map((n,i)=>`<span class="${phase===i?'cur':phase>i?'done':''}"><i>${i+1}</i><b>${n}</b></span>`).join('')}</div>`;}
function question(a,isSolo){const listen=a.type==='listen',choices=['choice','listen'].includes(a.type);const hintAllowed=!!a.hint;
 return `<div class="question"><span class="eyebrow">${isSolo?'NY UPPGIFT · FÖRSÖK SJÄLV':'ÖVA MED STÖD'}</span><h2>${esc(a.prompt)}</h2>
 ${listen?`<div class="audioBox"><button class="btn ghost" data-a="listen">Spela upp meddelandet</button><small id="voiceSupport">Om ljud saknas kan den andra personen läsa manus högt.</small>${ui.assist?`<details open class="transcript"><summary>Manus för hjälp</summary><p>${esc(a.script)}</p></details>`:''}<button class="textbtn" data-a="transcript">${ui.assist?'Dölj manus':'Visa manus (räknas som hjälp)'}</button></div>`:''}
 ${choices?`<fieldset class="choices"><legend class="sr">Välj ett alternativ</legend>${a.options.map((o,i)=>`<label class="option"><input type="radio" name="answer" value="${i}" ${ui.answer===String(i)?'checked':''} ${ui.show?'disabled':''}><span>${esc(o)}</span></label>`).join('')}</fieldset>`:a.type==='write'?`<label class="fieldlabel" for="written">Skriv med egna ord (sparas inte)</label><textarea id="written" placeholder="Skriv ditt försök här …" rows="5" ${ui.show?'readonly':''}>${esc(ui.answer)}</textarea>`:`<div class="speaking"><p>Säg svaret högt. Du kan tänka en kort stund först.</p><p class="small mut">Ingen mikrofon behövs. Ingenting spelas in.</p></div>`}
 ${!ui.show?`${hintAllowed?`<button class="textbtn" data-a="hint">${ui.assist?'Ledtråd visad':'Jag behöver en liten ledtråd'}</button>`:''}${ui.assist?`<div class="hint" role="note"><b>Ledtråd</b><p>${esc(a.hint)}</p></div>`:''}<button class="btn wide" data-a="${isSolo?'submit-solo':'submit-guided'}">${choices?'Kontrollera svar':a.type==='speak'?'Jag har svarat högt':'Visa modell och kontrollera'}</button>`:''}
 ${ui.show?renderAnswer(a,isSolo):''}</div>`;}
function renderAnswer(a,isSolo){const choices=['choice','listen'].includes(a.type);if(choices){const correct=M.checkChoice(a,ui.answer);const msg=correct?'Rätt slutsats':'Titta på förklaringen';return `<div class="feedback ${correct?'ok':'review'}" role="status"><h3>${msg}</h3><p><b>Facit:</b> ${esc(a.options[a.correct])}</p><p>${esc(a.why)}</p>${isSolo?`<p class="small mut">${ui.assist?'Du använde stöd under uppgiften.':'Det här försöket sparas som '+(correct?'rätt':'behöver övas')+'.'}</p>`:''}</div><button class="btn wide" data-a="${isSolo?'go-partner':'go-solo'}">${isSolo?'Nästa steg: förklara':'Nästa steg: klara själv'} ›</button>`;}
 return `<div class="feedback review"><h3>Jämför med ett exempel</h3><p>${esc(a.model)}</p><h4>Kolla ditt eget svar:</h4><ul>${a.criteria.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><p class="small mut">Det här är en egen bedömning, inte automatisk rättning. Texten sparas inte.</p></div><div class="rating"><button class="btn" data-a="${isSolo?'rate-self':'go-solo'}" data-ok="true">${isSolo?'Jag uppfyllde punkterna':'Gå vidare'}</button>${isSolo?`<button class="btn ghost" data-a="rate-self" data-ok="false">Jag behöver öva mer</button>`:''}</div>`;}
function lesson(id){const l=D.lessons.find(x=>x.id===id);if(!l)return '<div class="card">Lektionen hittades inte. <a href="#/">Gå hem</a></div>';
 const nextWrite={
  'sv-skriva':['#/studio/sv/area/Skriva','Öppna Skrivverkstaden'],
  'sv-presentera':['#/studio/sv/write/sv-tala-presentera/presentera','Se modelltal och stödord'],
  'en-write':['#/studio/en/write/en-write-message','Read an example and write your message'],
  'en-present':['#/studio/en/write/en-talk-present/presentera','See a model presentation']
 }[id];
 const writingLink=nextWrite&&ui.phase===0?'<a class="btn wide" href="'+esc(nextWrite[0])+'">'+esc(nextWrite[1])+' ›</a>':'';

 if(!ui.show&&(ui.phase===1||ui.phase===2)){
  window.MO_STUDY?.beginActivity?.(active(),'learning',l.id+':'+(ui.phase===1?'guided':'solo'));
 }
 return `<a class="back" href="#/${l.subject}">‹ ${cats[l.subject]}</a><div class="eyebrow">${esc(l.category)} · ${short[active()]}</div><h1>${esc(l.title)}</h1><p class="mut">${esc(l.goal)}</p>${writingLink}${steps(ui.phase)}
 ${ui.phase===0?`<div class="card teaching"><span class="eyebrow">EN IDÉ I TAGET</span><h2>Så fungerar det</h2><p>${esc(l.explain)}</p><div class="example"><b>EXEMPEL</b><p>${esc(l.example)}</p></div><button class="btn wide" data-a="go-guided">Prova med stöd ›</button></div>`:''}
 ${ui.phase===1?question(l.guided,false):''}${ui.phase===2?question(l.solo,true):''}
 ${ui.phase===3?`<div class="card"><span class="eyebrow">SAMTAL · VALFRITT</span><h2>Förklara för varandra</h2><p>${esc(l.partner.prompt)}</p><div class="example"><b>FÖLJDFRÅGA</b><p>${esc(l.partner.follow)}</p><details><summary>Visa exempeltanke</summary><p>${esc(l.partner.model)}</p></details></div><div class="rowbuttons"><button class="btn ghost" data-a="partner-done">Vi gjorde samtalet</button><a class="btn" href="#/${l.subject}">Till alla lektioner</a></div><p class="small mut">Pratövningen sparas inte som ett kunskapsprov. Syftet är att använda orden och idéerna tillsammans.</p></div>`:''}
 <div class="lessonFoot">${ui.phase>0?`<button class="textbtn" data-a="back-phase">‹ Föregående steg</button>`:''}<a href="#/${l.subject}">Avsluta lektionen</a></div>`;}
function startkoll(){const info=M.baselineInfo(state,active(),D.baseline),ans=state.profiles[active()].baseline;
 if(info.finished)return `<a class="back" href="#/">‹ Start</a><div class="eyebrow">FRIVILLIG STARTKOLL · KLAR</div><h1>Nu vet du vad du kan öva på</h1><p class="mut">Det här är bara en kort första kontroll, inte ett betyg eller en diagnos. Muntliga färdigheter och läsflyt behöver också övas direkt.</p>${info.weak.length?`<h2>Förslag på nästa lektioner</h2>${[...new Set(info.weak.map(b=>b.lesson))].map(id=>{const l=D.lessons.find(x=>x.id===id);return `<a class="lessonItem" href="#/lektion/${l.id}"><span><strong>${esc(l.title)}</strong><small>${esc(l.goal)}</small></span><span class="arrow">›</span></a>`;}).join('')}`:`<div class="card"><h2>Du klarade de här frågorna</h2><p>Fortsätt med längre texter, muntliga uppgifter och självständiga förklaringar. Det finns alltid mer att öva på.</p></div>`}<a class="btn wide" href="#/">Till dagens träning</a>`;
 const b=D.baseline.find(x=>typeof ans[x.id]!=='boolean');const a=b.q;
 return `<a class="back" href="#/">‹ Avbryt startkoll</a><div class="eyebrow">STARTKOLL · FRÅGA ${info.answered+1} AV ${info.total}</div><h1>${cats[b.subject]}</h1><p class="mut">Välj ett svar utan ledtrådar. Om du inte vet, välj det som verkar rimligast. Inget betyg sätts.</p><div class="question"><h2>${esc(a.prompt)}</h2><fieldset class="choices"><legend class="sr">Välj svar</legend>${a.options.map((o,i)=>`<label class="option"><input type="radio" name="baselineAnswer" value="${i}"><span>${esc(o)}</span></label>`).join('')}</fieldset><button class="btn wide" data-a="baseline-next" data-id="${b.id}">Spara och nästa ›</button></div><p class="small mut">Svar sparas endast som rätt/fel lokalt på din enhet. Du kan alltid lära dig mer senare.</p>`;
}
function social(){return `<a class="back" href="#/">‹ Start</a><div class="eyebrow">TVÅ PERSONER · EN MOBIL</div><h1>Lär tillsammans</h1><p class="mut">Det du förklarar för någon annan kan bli lättare att förstå själv. Välj tävling eller samarbete.</p>
 <div class="modeCards"><a class="mode" href="#/valj-duell"><span class="modeNum">01</span><h2>Ordduell</h2><p>Samma fem frågor för båda årskurserna och alla enheter samma dag. Visa facit innan poäng delas ut.</p><b>Starta tävling ›</b></a><a class="mode" href="#/valj-samarbete"><span class="modeNum">02</span><h2>Bygg en förklaring</h2><p>Tänk var för sig, turas om att prata, ställ följdfrågor och jämför med ett exempel.</p><b>Starta tillsammans ›</b></a></div>
 <div class="card mutedCard"><h2>Rättvisa spelregler</h2><p>Snabbast får inte automatiskt poäng. Först måste svaret vara korrekt och förklarat. Om båda svarar helt samtidigt och rätt kan båda få poäng. Ni avgör poängen efter att facit visats.</p><p class="small mut">Inga poäng här förändrar elevens individuella färdighetsnivå.</p></div>`;}
function pickSubject(mode){return `<a class="back" href="#/tillsammans">‹ Tillsammans</a><h1>${mode==='duell'?'Välj duellämne':'Välj samtalsämne'}</h1><p class="mut">Välj det ni vill öva. Byt ämne när ni vill.</p>${['sv','en','study'].map(s=>`<a class="subjectCard" href="#/${mode}/${s}"><span class="symbol">${s==='sv'?'S':s==='en'?'E':'L'}</span><span><strong>${cats[s]}</strong><small>${mode==='duell'?'Fem korta frågor med facit':'En uppgift där ni bygger förståelse ihop'}</small></span><span class="arrow">›</span></a>`).join('')}`;}
function startDuel(subject){const deck=D.duels.filter(x=>x.subject===subject).slice();const d=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());let seed=2166136261;for(const ch of subject+'|'+d)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;for(let i=deck.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[deck[i],deck[j]]=[deck[j],deck[i]];}ui.duel={subject,deck:deck.slice(0,5),idx:0,shown:false,scores:{grade8:0,grade9:0},past:[],finished:false,saved:false};}
function duelScreen(subject){if(!ui.duel||ui.duel.subject!==subject)startDuel(subject);const d=ui.duel;if(d.finished)return `<a class="back" href="#/tillsammans">‹ Tillsammans</a><div class="result"><p class="eyebrow">ORDDUELL KLAR</p><h1>Bra jobbat tillsammans!</h1><p>Ni har tränat på att komma på och förklara svar högt.</p><div class="scoreboard"><span>Åk 8 <b>${d.scores.grade8}</b></span><span>Åk 9 <b>${d.scores.grade9}</b></span></div><p class="mut">Poängen är en rolig del av övningen, inte ett betyg.</p><button class="btn wide" data-a="restart-duel">Spela igen</button>${d.past.length?`<button class="btn ghost wide" data-a="undo-duel">Ångra sista poängen</button>`:''}${btn('Byt ämne','#/valj-duell',true)}</div>`;
 const q=d.deck[d.idx];return `<a class="back" href="#/tillsammans">‹ Avbryt duell</a><div class="eyebrow">${cats[subject]} · OMGÅNG ${d.idx+1} AV ${d.deck.length}</div><h1>Ordduell</h1><div class="scoreboard"><span>Åk 8 <b>${d.scores.grade8}</b></span><span>Åk 9 <b>${d.scores.grade9}</b></span></div><div class="card duelcard"><p class="eyebrow">SVARA HÖGT · FÖRKLARA</p><h2>${esc(q.q)}</h2><p class="mut small">Båda tänker först. Den som svarar förklarar sitt resonemang. Kontrollera innan ni ger poäng.</p>${!d.shown?`<button class="btn wide" data-a="reveal-duel">Visa facit</button>`:`<div class="feedback ok"><h3>Facit</h3><p>${esc(q.a)}</p><p><b>Extra fråga:</b> ${esc(q.follow)}</p></div><p class="small">Vem svarade först OCH korrekt?</p><div class="duelbuttons"><button data-a="duel-point" data-who="grade8">Åk 8 +1</button><button data-a="duel-point" data-who="grade9">Åk 9 +1</button><button data-a="duel-point" data-who="both">Samtidigt rätt · båda +1</button><button data-a="duel-point" data-who="none">Ingen fick rätt</button></div>`}</div>${d.past.length?`<button class="textbtn" data-a="undo-duel">Ångra senaste poängen</button>`:''}`;}
function startCoop(subject){ui.coop={subject,idx:0,phase:0,rounds:subjectLessons(subject).slice(0),finished:false};}
function coopScreen(subject){if(!ui.coop||ui.coop.subject!==subject)startCoop(subject);const d=ui.coop,l=d.rounds[d.idx];if(d.finished)return `<a class="back" href="#/tillsammans">‹ Tillbaka</a><h1>Ni har övat tillsammans</h1><p class="mut">Bra att ni båda fick tänka, förklara och ställa följdfrågor.</p>${btn('Träna något annat','#/tillsammans')}`;
 const phase=['Tänk var för sig','Förklara i tur och ordning','Fråga vidare','Jämför och sammanfatta'];return `<a class="back" href="#/tillsammans">‹ Avbryt samarbete</a><div class="eyebrow">${cats[subject]} · UPPGIFT ${d.idx+1} AV ${d.rounds.length}</div><h1>Bygg en förklaring</h1><div class="steps coopSteps">${phase.map((p,i)=>`<span class="${i===d.phase?'cur':i<d.phase?'done':''}"><i>${i+1}</i><b>${p}</b></span>`).join('')}</div><div class="card"><h2>${esc(phase[d.phase])}</h2>${d.phase===0?`<p>${esc(l.partner.prompt)}</p><p class="mut small">Ta en kort stund och fundera var för sig innan någon svarar.</p>`:''}${d.phase===1?`<p>Åk 8 får förklara först. Åk 9 lyssnar och försöker sedan förklara med andra ord. Byt ordning på nästa uppgift.</p><div class="example">${esc(l.partner.prompt)}</div>`:''}${d.phase===2?`<p>Ställ en fråga som bygger vidare på den andras förklaring.</p><div class="example">${esc(l.partner.follow)}</div>`:''}${d.phase===3?`<p>Jämför era förklaringar med det här exemplet. Lägg märke till vad som blev tydligare.</p><div class="example">${esc(l.partner.model)}</div>`:''}<button class="btn wide" data-a="coop-next">${d.phase===3?'Nästa uppgift':'Nästa steg'} ›</button></div><p class="small mut">Ingen poängräkning – målet är att båda får prata och förstå.</p>`;}
function settings(){return `<a class="back" href="#/">‹ Start</a><h1>Inställningar</h1><div class="card"><h2>Framsteg och integritet</h2><p>Lärandedelen sparar först framsteg lokalt för varje elevprofil. När elevkontot är inloggat sparas även inskickade val och skrivna svar i den skyddade molnhistoriken och kan läsas av en uttryckligen kopplad mentor. Utkast, mikrofonljud och ljudinspelningar lagras inte. Säkerhetskopian innehåller kortövningar, Språkverkstaden, ordlekar och sparade fel.</p><p>Det här är en separat lagring från Matte OS matematik. Dina matteframsteg ändras inte när du övar språk.</p><a class="btn ghost wide" href="../study/">Konto, autosynk och mentorskoppling</a><a class="btn ghost wide" href="../studera/">Studera tillsammans på två telefoner</a><button class="btn wide" data-a="export">Spara säkerhetskopia</button><a class="btn ghost wide" href="../foralder/#/dela/${active()}">Dela framstegsrapport med din översikt</a><label class="btn ghost wide fileButton" for="importfile">Återställ en säkerhetskopia</label><input type="file" accept=".json,application/json" id="importfile" hidden><p class="small mut">Om du byter enhet: spara säkerhetskopian här, öppna språkverkstaden på den andra enheten och välj Återställ. Autosynk blir aktiv när elevkontot skapats, kopplats och rätt årskurs har valts. Uppgifter utan inloggning finns fortfarande bara lokalt.</p></div><div class="card"><h2>Starta om språkframsteg</h2><p>Rensar bara språk- och studieteknikresultaten för ${short[active()]}. Matematiken påverkas inte.</p><button class="btn ghost wide" data-a="reset-one">${ui.resetConfirm?'Tryck igen för att rensa':'Rensa lärandeframsteg för '+short[active()]}</button></div><p class="small mut">Övningarna är pedagogiskt träningsmaterial, inte diagnostik eller officiella nationella prov. Talsyntesens tillgänglighet och uttal beror på enheten.</p>`;}
function render(){if(window.MO_STUDY?.needsAccountCheck?.()){window.MO_STUDY?.endActivity?.();app.innerHTML='<main class="container" aria-live="polite"><h1>Öppnar din studieprofil …</h1><p>Vi kontrollerar att uppgifterna hör till rätt konto.</p><a class="btn" href="../study/">Mitt konto</a></main>';return;}if(['workspace-blocked','workspace-changed','grade-mismatch'].includes(window.MO_STUDY?.info?.()?.status)){window.MO_STUDY?.endActivity?.();app.innerHTML='<main class="container" role="alert"><h1>Öppna rätt elevkonto</h1><p>Din personliga arbetsyta måste bekräftas innan du fortsätter.</p><a class="btn" href="../study/">Mitt konto</a></main>';return;}document.documentElement.dataset.mode=mode();document.documentElement.dataset.profile=active();const p=route();if(p!==ui.route){window.MO_STUDY?.endActivity?.();ui.route=p;ui.phase=0;ui.assist=false;ui.show=false;ui.answer='';ui.showModel=false;ui.practiceDone=false;ui.soloDone=false;ui.pickProfile=false;ui.resetConfirm=false;window.scrollTo?.(0,0);}let body='';
 if(p==='/')body=home();
  else if(p==='/spel'||p.startsWith('/studio/')||p.startsWith('/studio-game/'))body=(p==='/studio/sv'?diaryEntry():'')+window.MOL_STUDIO.render(p,active());
  else if(p==='/sv'||p==='/en'||p==='/texter/sv'||p==='/texter/en'){
    const lang=p.endsWith('sv')?'sv':'en';
    body='<a class="back" href="#/studio/'+lang+'">‹ '+(lang==='sv'?'Alla svenskamoment':'All English skills')+'</a>'+window.MO_WORKSHOP.library(lang,active());
  }
  else if(p.startsWith('/verkstad/'))body=window.MO_WORKSHOP.page(p,active());else if(/^\/ord\/(sv|en)$/.test(p))body=window.MO_ORDLEK.screen(p.split('/')[2]);else if(/^\/fel\/(sv|en)$/.test(p))body=window.MO_WORKSHOP.mistakes(p.split('/')[2],active());else if(p==='/korta/sv'||p==='/korta/en')body=subject(p.split('/')[2]);else if(p==='/study')body=subject('study');else if(p.startsWith('/lektion/'))body=lesson(p.slice(9));else if(p==='/tillsammans')body=social();else if(p==='/startkoll')body=startkoll();else if(p==='/valj-duell')body=pickSubject('duell');else if(p==='/valj-samarbete')body=pickSubject('samarbeta');else if(/^\/(duell|samarbeta)\/(sv|en|study)$/.test(p)){const [,mode,sub]=p.split('/');body=mode==='duell'?duelScreen(sub):coopScreen(sub);}else if(p==='/installningar')body=settings();else body=home();shell(body);document.body.style.overflow=ui.pickProfile?'hidden':'';}
function nextPhase(phase){ui.phase=phase;ui.assist=false;ui.show=false;ui.answer='';ui.practiceDone=false;render();window.scrollTo?.(0,0);}
function answerValue(a){if(['choice','listen'].includes(a.type))return document.querySelector('input[name=answer]:checked')?.value??'';if(a.type==='write')return document.getElementById('written')?.value.trim()??'';return '__spoken__';}
function cloudLesson(l,a,answer,mode,ok,help){
 if(!l||!a)return;
 window.MO_STUDY?.capture({grade:active(),module:'learning',question_id:l.id+':'+mode,
  question_text:a.prompt,answer:a.type==='speak'?'Muntligt svar (ej inspelat)':answer,
  solution_text:['choice','listen'].includes(a.type)?a.options[a.correct]||'':a.model||'',
  is_correct:typeof ok==='boolean'?ok:null,help_used:!!help,type:a.type,mode,
  content_version:D.version});
}
function submitGuided(){const l=D.lessons.find(x=>route()==='/lektion/'+x.id),a=l?.guided;if(!a)return;const v=answerValue(a);if(!v){toast('Skriv eller välj ett svar först.');return;}ui.answer=v;ui.show=true;cloudLesson(l,a,v,'guided',['choice','listen'].includes(a.type)?M.checkChoice(a,v):null,true);render();}
function submitSolo(){const l=D.lessons.find(x=>route()==='/lektion/'+x.id),a=l?.solo;if(!a)return;const v=answerValue(a);if(!v||(a.type==='write'&&v.length<8)){toast('Gör ett eget försök först. Ett kort svar räcker.');return;}ui.answer=v;ui.show=true;
 if(['choice','listen'].includes(a.type)){const ok=M.checkChoice(a,v);cloudLesson(l,a,v,'solo',ok,ui.assist);M.record(state,active(),{lesson:l.id,mode:'auto',ok,help:ui.assist},D.lessons);save();ui.soloDone=true;}render();}
function rateSelf(ok){if(ui.soloDone)return;const l=D.lessons.find(x=>route()==='/lektion/'+x.id);if(!l)return;cloudLesson(l,l.solo,ui.answer,'solo-self',null,ui.assist);M.record(state,active(),{lesson:l.id,mode:'self',ok,help:ui.assist},D.lessons);save();ui.soloDone=true;nextPhase(3);}
function speak(a){if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){ui.notice='Ingen uppläsningsröst tillgänglig. Låt en partner läsa texten högt, eller visa manus som stöd.';render();return;}window.speechSynthesis.cancel();const ut=new SpeechSynthesisUtterance(a.script);ut.lang=a.lang;ut.rate=.86;ut.pitch=1;try{window.speechSynthesis.speak(ut);}catch{ui.notice='Uppläsningen kunde inte starta. Låt en partner läsa upp manus.';render();}}
function exportFile(){const data=JSON.stringify({...state,sprak:window.MO_WORKSHOP?.exportData?.()||null,ordlek:window.MO_ORDLEK?.exportData?.()||null},null,2),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='matte-os-larande-sakerhetskopia.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Säkerhetskopian har förberetts för nedladdning.');}
function saveDuel(d){if(d.saved)return;d.saved=true;d.savedAt=Date.now();state.duels.push({at:d.savedAt,subject:d.subject,score8:d.scores.grade8,score9:d.scores.grade9});state.duels=state.duels.slice(-35);save();}
const actions={
 'jump-level':b=>{const n=Number(b.dataset.level);if(![1,2,3].includes(n))return;const h=document.getElementById('wk-level-'+n);if(h){h.scrollIntoView({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});h.focus({preventScroll:true});}},
 appearance:toggleMode,
 dismiss:()=>{ui.notice='';render();},'baseline-next':b=>{const v=document.querySelector('input[name=baselineAnswer]:checked')?.value;if(v==null){toast('Välj ett alternativ först.');return;}const question=D.baseline.find(x=>x.id===b.dataset.id);if(!question)return;M.recordBaseline(state,active(),question.id,M.checkChoice(question.q,v),D.baseline);save();render();},profile:()=>{if(signedLearner()){window.location.assign('../study/');return;}ui.pickProfile=!ui.pickProfile;render();},
 'choose-profile':b=>{if(signedLearner())return;const p=b.dataset.p;if(!['grade8','grade9'].includes(p))return;if(/\/verkstad\//.test(route())&&window.MO_WORKSHOP?._debug?.().ui?.view==='task'&&!window.confirm('Du har ett obesvarat steg. Byt profil och lämna det?'))return;state.active=p;save();syncRootProfile(p);ui.pickProfile=false;render();},
 'go-guided':()=>nextPhase(1),'go-solo':()=>nextPhase(2),'go-partner':()=>nextPhase(3),
 'back-phase':()=>nextPhase(Math.max(0,ui.phase-1)),hint:()=>{ui.assist=true;render();},
 transcript:()=>{ui.assist=true;render();},listen:()=>{const l=D.lessons.find(x=>route()==='/lektion/'+x.id);const a=ui.phase===2?l?.solo:l?.guided;if(a?.type==='listen')speak(a);},
 'submit-guided':submitGuided,'submit-solo':submitSolo,
 'rate-self':b=>rateSelf(b.dataset.ok==='true'),
 'partner-done':()=>toast('Samtalet är gjort. Bra att ni förklarade för varandra!'),
 'reveal-duel':()=>{if(ui.duel)ui.duel.shown=true;render();},
 'duel-point':b=>{const d=ui.duel;if(!d||!d.shown||d.finished)return;const who=b.dataset.who;if(!['grade8','grade9','both','none'].includes(who))return;d.past.push({...d.scores});d.scores=M.applyDuelRound(d.scores,who);d.idx++;d.shown=false;if(d.idx>=d.deck.length){d.finished=true;saveDuel(d);}render();},
 'undo-duel':()=>{const d=ui.duel;if(!d||!d.past.length)return;if(d.finished&&d.saved){if(state.duels.at(-1)?.at===d.savedAt){state.duels.pop();save();}d.saved=false;}d.scores=d.past.pop();d.idx=Math.max(0,d.idx-1);d.shown=true;d.finished=false;render();},
 'restart-duel':()=>{startDuel(ui.duel.subject);render();},
 'coop-next':()=>{const d=ui.coop;if(!d||d.finished)return;if(d.phase<3)d.phase++;else{d.phase=0;d.idx++;if(d.idx>=d.rounds.length)d.finished=true;}render();},
 export:exportFile,
 'reset-one':()=>{if(!ui.resetConfirm){ui.resetConfirm=true;render();return;}state.profiles[active()].attempts=[];save();window.MO_WORKSHOP?.resetProfile?.(active());window.MO_ORDLEK?.resetProfile?.(active());ui.resetConfirm=false;toast('Endast lärandeframstegen för '+short[active()]+' är rensade.');}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(!actions[b.dataset.a])return;e.preventDefault();actions[b.dataset.a](b);});
document.addEventListener('input',e=>{if(e.target.id==='written')ui.answer=e.target.value;else if(e.target.name==='answer')ui.answer=e.target.value;});
document.addEventListener('change',e=>{if(e.target.name==='answer')ui.answer=e.target.value;if(e.target.id==='importfile'&&e.target.files?.length){const f=e.target.files[0];if(f.size>2_000_000){toast('Filen är för stor.');return;}f.text().then(s=>{let obj;try{obj=JSON.parse(s);}catch{toast('Filen är inte giltig JSON.');return;}if(obj?.v!==1||!obj.profiles){toast('Det här är inte en Matte OS Lärande-säkerhetskopia.');return;}if(!window.confirm('Återställa säkerhetskopian? Den ersätter lärandeframsteg på den här enheten. Spara först en kopia om du vill behålla dem.'))return;
  const next=M.sanitize(obj,D.lessons,D.baseline),before=state;state=next;
  if(!save()){state=before;toast('Kunde inte återställa på den här enheten.');return;}if(obj.sprak)window.MO_WORKSHOP?.importData?.(obj.sprak);if(obj.ordlek)window.MO_ORDLEK?.importData?.(obj.ordlek);ui.pickProfile=false;toast('Lärandeframstegen återställda. Kontrollera att rätt elev är vald.');}).catch(()=>toast('Filen kunde inte läsas.'));}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.pickProfile){ui.pickProfile=false;render();}});
window.addEventListener('hashchange',render);
let displayedLearner=(()=>{const p=window.MO_STUDY?.profile?.();const status=window.MO_STUDY?.info?.()?.status||'';const gate=['workspace-blocked','workspace-changed','grade-mismatch'].includes(status)?status:'ready';return (p?.role==='learner'?p.user_id+':'+p.grade:'')+'|'+gate+'|'+(window.MO_STUDY?.needsAccountCheck?.()?'check':'ok');})();window.addEventListener('matte-study-status',()=>{const p=window.MO_STUDY?.profile?.();const status=window.MO_STUDY?.info?.()?.status||'';const gate=['workspace-blocked','workspace-changed','grade-mismatch'].includes(status)?status:'ready';const next=(p?.role==='learner'?p.user_id+':'+p.grade:'')+'|'+gate+'|'+(window.MO_STUDY?.needsAccountCheck?.()?'check':'ok');if(next!==displayedLearner){displayedLearner=next;render();}});
window.addEventListener('beforeunload',()=>{if('speechSynthesis'in window)window.speechSynthesis.cancel();});
window.MOL_RENDER=render;window.MOL_ACTIVE=active;window.MOL_DEBUG={getState:()=>structuredClone(state),getUi:()=>structuredClone(ui)};
render();
if('serviceWorker'in navigator){navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{/* App works online without SW */});}
})();
