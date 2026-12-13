/* Matte OS Mentor Hub · one authenticated, read-only view over existing linked learners.
   Progress comes from study_events/study_snapshots via RLS. A shared school
   diary is fetched only in that specific assignment, never in the activity feed.
   No role switching, impersonation, persistent draft storage or database writes. */
(function(root,factory){
 const api=factory(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 root.MO_MENTOR_HUB=api;
})(typeof window!=='undefined'?window:globalThis,function(root){
'use strict';
const SUBS={math:'Matematik',reading:'Läsförståelse',vocab:'Ordträning',learning:'Språklektioner',memory:'Minnesknep',exam:'Prov'};
const GRADES=['grade8','grade9'];
const label=g=>g==='grade8'?'Årskurs 8':'Årskurs 9';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arr=x=>Array.isArray(x)?x:[];
const fmt=t=>{if(!t)return 'Inte synkat';try{const d=new Date(t);return Number.isNaN(d.getTime())?'Okänt':d.toLocaleString('sv-SE',{dateStyle:'medium',timeStyle:'short'});}catch{return 'Okänt';}};
const percent=(n,d)=>d?Math.round(100*n/d):0;
const TABS=['overview','activity','pupil','answers','school-diary'];
const state={tab:'overview',detail:false,grade:'grade8',learnerId:null,subject:'math',book:0,wordPage:0,answerModule:'all',answerPage:0,activityModule:'all',activityOlder:false,openDays:new Set(),notice:''};
const safety=p=>p?.role==='mentor'&&!!root.MO_STUDY?.info?.()?.connected;
function live(){
 if(!safety(root.MO_STUDY?.profile?.()))return null;
 const api=root.MO_STUDY_PARENT,model=root.MO_PARENT_MODEL;
 if(!api||!model)return null;
 const x=api.info(),all=arr(x.links).filter(v=>v&&GRADES.includes(v.grade)&&v.mentor_id===root.MO_STUDY.profile().user_id);
 return {all,rows:arr(x.rows).filter(v=>all.some(l=>l.learner_id===v.learner_id&&l.grade===v.grade)),
  attempts:arr(x.attempts).filter(v=>all.some(l=>l.learner_id===v.learner_id&&l.grade===v.grade)),
  ready:!!x.ready,error:x.error||'',lastLoad:x.lastLoad||0,model,api};
}
function age(last,now=Date.now()){
 if(!last||!Number.isFinite(Date.parse(last)))return {days:null,stale:true};
 const days=Math.max(0,Math.floor((now-Date.parse(last))/86400000));
 return {days,stale:days>7};
}
function recommendation(s,events,last,now=Date.now()){
 const quality=age(last,now);
 if(quality.stale)return {state:'stale',title:'Kontrollera synken först',body:'Det senast mottagna underlaget är äldre än sju dagar eller saknas. Dra inga slutsatser om aktuell nivå innan elevens enhet har synkat.',toStudent:null};
 // Draw on the same per-subject, de-duplicated evidence that the mentor sees.
 // A self-rated oral/written exercise or five answers to one question is not a diagnosis.
 const evidence=root.MO_LEARN_INSIGHTS?.forMentor?.(events,now);
 const urgent=evidence?.priorities?.[0];
 if(urgent)return {state:'practice',title:'Nästa steg · '+urgent.moduleLabel,
  body:'Ett möjligt repetitionsbehov inom '+urgent.moduleLabel.toLowerCase()+'. '+urgent.tip+' Föreslå en NY uppgift; samma frågas återförsök räcker inte för en säker bedömning.',
  toStudent:'Du tog dig vidare i några uppgifter. Prova gärna ett nytt exempel och visa hur du tänker.'};
 const mathPending=arr(s?.math?.needsSupport),vocabPending=arr(s?.vocabulary?.pending);
 if(mathPending.length&&vocabPending.length)return {state:'limited',title:'Välj ett nytt kort pass',body:'Både matte- och ordhistorik innehåller äldre repetitionsförslag utan tillräcklig jämförbarhet. Prova nya uppgifter och välj sedan efter aktuellt resultat.',toStudent:null};
 if(mathPending.length)return {state:'practice',title:'Nästa steg i matematik',body:'Öva mer på '+String(mathPending[0].title||'ett påbörjat mattemoment')+' med ett exempel och sedan ett nytt självständigt försök.',toStudent:'Välj ett nytt exempel och förklara varför metoden fungerar.'};
 if(vocabPending.length)return {state:'practice',title:'Repetera ord',body:'Sparad ordhistorik visar ett område att pröva med nya ord eller nya meningar.',toStudent:'Använd några ord i egna meningar och förklara varför de passar.'};
 if(evidence?.uniqueQuestions>=3&&evidence.firstCorrect===evidence.uniqueQuestions)return {
  state:'positive',title:'Bra resultat i flera olika uppgifter',
  body:'Minst tre olika registrerade frågor har bedömts rätt vid första försöket. Det är ett positivt tecken men inte ett bevis för självständig eller varaktig behärskning.',
  toStudent:'Bra jobbat med de senaste uppgifterna. Testa nu något nytt och berätta varför ditt svar stämmer.'};
 return {state:'limited',title:'Fler observationer behövs',body:'Det finns för få detaljerade, aktuella och jämförbara rättbedömningar för att prioritera en specifik kunskapslucka. Öppna svar kan vara värdefulla även när de inte kan poängsättas automatiskt.',toStudent:null};
}
function report(g,d,learnerId){
 try{
  const single=d.all.filter(l=>l.grade===g).length===1;
  return d.api.reportForLearner?.(g,learnerId)||(single?d.api.reportForGrade(g):null);
 }catch{return null;}
}
function byGrade(g,d){
 const links=d.all.filter(x=>x.grade===g);
 const selected=links.find(x=>x.learner_id===state.learnerId)||links[0]||null;
 const learnerId=selected?.learner_id;
 const rows=d.rows.filter(x=>learnerId&&x.learner_id===learnerId&&x.grade===g);
 const events=d.attempts.filter(x=>learnerId&&x.learner_id===learnerId&&x.grade===g);
 const latest=[...rows.map(x=>x.updated_at),...events.map(x=>x.received_at||x.answered_at)].filter(t=>t&&Number.isFinite(Date.parse(t))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]||null;
 const saved=selected?report(g,d,learnerId):null;
 let summary=null;
 try{if(saved)summary=d.model.summary(saved,d.model.metaFrom(root));}catch{/* Individual events can still be displayed. */}
 return {exists:!!selected,learnerId,learnerCount:links.length,learnerIndex:selected?links.indexOf(selected)+1:0,links,rows,events,latest,summary,report:saved};
}
function meter(labelText,n,total,sub,present=true){
 if(!present)return '<div class="mh-meter"><div class="mh-meter-head"><span>'+esc(labelText)+'</span><strong>Inga synkade data</strong></div><small>Aktivitet kan finnas på elevens enhet men är inte tillgänglig för denna rapport.</small></div>';
 return '<div class="mh-meter"><div class="mh-meter-head"><span>'+esc(labelText)+'</span><strong>'+(total?esc(n+' / '+total):'—')+'</strong></div>'+
 '<div class="mh-meter-track" role="progressbar" aria-label="'+esc(labelText)+'" aria-valuenow="'+(total?Math.min(n,total):0)+'" aria-valuemin="0" aria-valuemax="'+(total||0)+'"><i style="width:'+percent(n,total)+'%"></i></div>'+
 (sub?'<small>'+esc(sub)+'</small>':'')+'</div>';
}
function studentCard(g,d){
 const x=byGrade(g,d),s=x.summary,st=age(x.latest),short=g==='grade8'?'08':'09';
 if(!x.exists)return '<article class="mh-pupil mh-pupil-'+g+'"><span class="mh-year">'+label(g)+'</span><h3>Ingen kopplad elev</h3><p>En verifierad mentor–elevkoppling krävs för att läsa framsteg.</p></article>';
 return '<button type="button" class="mh-pupil mh-pupil-'+g+'" data-mh="grade" data-grade="'+g+'" aria-label="Följ '+label(g)+'"><span class="mh-year">'+label(g)+'</span>'+
 '<span class="mh-monogram" aria-hidden="true">'+short+'</span><span class="mh-pupil-title">Följ '+label(g)+'</span>'+
 '<span class="mh-pupil-status">'+(!x.rows.length&&!x.events.length?'Inga molnresultat mottagna ännu':(st.stale?'Senast synkat: '+fmt(x.latest)+' · behöver uppdateras':'Senast synkat: '+fmt(x.latest)))+'</span>'+
 '<span class="mh-pupil-stats"><span><strong>'+(s?.math?.present&&s.math.total?s.math.started:'—')+'</strong><small>Mattemoment påbörjade</small></span><span><strong>'+(s?.reading?.present&&s.reading.total?s.reading.done:'—')+'</strong><small>Lästa texter klara</small></span><span><strong>'+x.events.length+'</strong><small>Detaljsvar hämtade</small></span></span>'+
 '<span class="mh-pupil-link">Öppna elevens översikt <span aria-hidden="true">→</span></span></button>';
}
function gradeOverview(g,d){
 const x=byGrade(g,d);
 if(!x.exists)return studentCard(g,d);
 const hint=recommendation(x.summary,x.events,x.latest);
 const actions=[['activity','Aktivitet'],['answers','Svar'],['pupil','Innehåll']];
 return '<div class="mh-quick">'+studentCard(g,d)+
  '<div class="mh-signal">'+(x.learnerCount>1?'Elev '+x.learnerIndex+' av '+x.learnerCount+' · ':'')+esc(hint.title)+'</div>'+
  '<div class="mh-jump">'+actions.map(([tab,text])=>'<button type="button" data-mh="jump" data-grade="'+g+'" data-tab="'+tab+'" aria-label="'+text+' · '+label(g)+'">'+text+'</button>').join('')+'</div></div>';
}
function accuracy(g,d){
 const x=byGrade(g,d),tested=x.events.filter(a=>typeof a.is_correct==='boolean');
 if(!tested.length)return '<p class="mh-muted">Inga detaljerade rättade svar registrerade. Det är inte ett betyg eller bevis på att eleven inte tränat.</p>';
 const correct=tested.filter(a=>a.is_correct).length;
 return meter('Andel korrekta bland registrerade rättade svar',correct,tested.length,'Gäller endast dessa '+tested.length+' registrerade svar, inte hela ämnet.');
}
function activityPanel(g,s,last){
 const days=arr(s?.activity14).slice(-14),present=Object.values(s?.sectionsPresent||{}).filter(Boolean).length;
 const count=days.reduce((n,x)=>n+(Math.max(0,Number(x?.count)||0)),0);
 const max=Math.max(1,...days.map(x=>Math.max(0,Number(x?.count)||0)));
 return '<section class="mh-paper mh-activity mh-activity-'+g+'"><button class="mh-activity-open" type="button" data-mh="activity" data-grade="'+g+'"><span class="mh-activity-heading"><span><span class="mh-kicker">Registrerad aktivitet · '+label(g)+'</span><strong class="mh-activity-title">Senaste 14 dagarna</strong></span><strong>'+(present?count+' i sammanfattningen':'Ingen sammanfattning')+'</strong></span>'+
 (present&&days.length?'<span class="mh-activity-bars" aria-hidden="true">'+
 days.map(x=>'<span class="mh-activity-day"><span class="mh-activity-column"><i style="height:'+(x.count?Math.max(8,Math.round(Number(x.count)/max*100)):0)+'%"></i></span><small>'+esc(x.day?.split(' ')[0]||'')+'</small></span>').join('')+'</span>':
 '<span class="mh-muted">Ingen synkad sammanfattning än. Det kan ändå finnas detaljsvar.</span>')+
 '<span class="mh-activity-cta">Visa datum, tid och uppgifter <span aria-hidden="true">→</span></span></button>'+
 '<p class="mh-muted">Diagrammet visar en sammanfattning, inte betyg eller kunskapsnivå. Data kan saknas från enheter som inte har synkat. '+(age(last).stale?'Underlaget är inte färskt.':'')+'</p>'+
 '<small class="mh-data-coverage">'+present+' av 6 datakällor mottagna · Senaste registrerade molnuppdatering: '+fmt(last)+'</small></section>';
}
const timestamp=v=>typeof v==='number'?v:(typeof v==='string'?Date.parse(v):NaN);
function localDay(ms){
 const date=new Date(ms);
 if(!Number.isFinite(date.getTime()))return '';
 return String(date.getFullYear())+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
}
const dayLabel=day=>new Date(day+'T12:00:00').toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const timeLabel=ms=>new Date(ms).toLocaleTimeString('sv-SE',{hour:'2-digit',minute:'2-digit'});
function measuredMs(a){
 const n=a?.context?.active_ms;
 return Number.isSafeInteger(n)&&n>0&&n<=86400000?n:null;
}
function durationLabel(ms){
 if(ms===null)return 'Inte uppmätt';
 const seconds=Math.round(ms/1000);
 if(!seconds)return '< 1 sek';
 const mins=Math.floor(seconds/60),rem=seconds%60;
 const hrs=Math.floor(mins/60),rest=mins%60;
 if(hrs)return hrs+' tim'+(rest?' '+rest+' min':'');
 return mins?mins+' min'+(rem?' '+rem+' sek':''):rem+' sek';
}
const dict=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
function snapshotByDay(report){
 const sections=dict(report?.sections), days=new Map();
 function put(part,at){
  if(at===0||at===null||at===undefined||at==='')return;
  const d=localDay(timestamp(at));if(!d)return;
  const parts=days.get(d)||{};
  parts[part]=(parts[part]||0)+1;days.set(d,parts);
 }
 arr(sections.math?.attempts).forEach(a=>put('math',a?.t));
 arr(sections.math?.tables?.sessions).forEach(a=>put('math',a?.finishedAt));
 arr(sections.learning?.attempts).forEach(a=>put('learning',a?.at));
 Object.values(dict(sections.reading?.tasks)).forEach(a=>put('reading',a?.at));
 Object.values(dict(sections.vocab?.attempts)).forEach(a=>put('vocab',a?.at));
 Object.values(dict(sections.memory?.records)).forEach(x=>[x?.t0,x?.t1,x?.recall].forEach(a=>put('memory',a?.at)));
 arr(sections.exam?.attempts).filter(a=>!a?.grade||a.grade===report?.grade).forEach(a=>put('exam',a?.finishedAt));
 return days;
}
function activityByDay(events,report,options={}){
 const now=options.now??Date.now(),low=new Date(now),home=localDay(now),module=options.module||'all';
 low.setDate(low.getDate()-13);
 const min=localDay(low.getTime()),allow=d=>d&&d<=home&&(options.older||d>=min);
 const rows=new Map(),eventIds=new Set(),detailsByDay=new Map();
 for(const a of arr(events)){
  if(!a||!Object.hasOwn(SUBS,a.module))continue;
  const stamp=timestamp(a.answered_at),day=localDay(stamp);
  if(!allow(day))continue;
  if(a.event_id&&eventIds.has(a.event_id))continue;
  if(a.event_id)eventIds.add(a.event_id);
  if(!detailsByDay.has(day))detailsByDay.set(day,new Set());
  detailsByDay.get(day).add(a.module);
  if(module!=='all'&&a.module!==module)continue;
  if(!rows.has(day))rows.set(day,{day,events:[],history:{},measured:0,active:0});
  const row=rows.get(day),ms=measuredMs(a);
  row.events.push({a,stamp,ms});
  if(ms!==null){row.measured++;row.active+=ms;}
 }
 for(const [day,summary] of snapshotByDay(report)){
  if(!allow(day))continue;
  const source=Object.fromEntries(Object.entries(summary).filter(([part])=>(module==='all'||module===part)&&!detailsByDay.get(day)?.has(part)));
  if(!Object.keys(source).length)continue;
  if(!rows.has(day))rows.set(day,{day,events:[],history:{},measured:0,active:0});
  rows.get(day).history=source;
 }
 return [...rows.values()].sort((a,b)=>b.day.localeCompare(a.day)).map(row=>({...row,events:row.events.sort((a,b)=>b.stamp-a.stamp)}));
}
function activityItem({a,stamp,ms}){
 const fields=[a.passage_title,a.question_text].filter((v,i,items)=>typeof v==='string'&&v.trim()&&items.indexOf(v)===i);
 const title=fields.shift()||'Inlämnad uppgift';
 const brief=v=>v.length>205?v.slice(0,200).trimEnd()+' …':v;
 const status=a.is_correct===true?'Rätt':a.is_correct===false?'Öva mer':'Ej automatiskt bedömd';
 return '<li class="mh-log-item"><time datetime="'+esc(new Date(stamp).toISOString())+'">'+esc(timeLabel(stamp))+'</time>'+
 '<span class="mh-log-description"><small>'+esc(SUBS[a.module])+'</small><strong>'+esc(brief(title))+'</strong>'+
 (fields[0]?'<span>'+esc(brief(fields[0]))+'</span>':'')+
 '<em>'+esc(status)+(a.help_used?' · Med ledtråd':'')+'</em></span><span class="mh-log-time">'+esc(durationLabel(ms))+
 (ms!==null&&a.context?.activity_scope==='exam'?'<small>Hela provpasset</small>':'')+'</span></li>';
}
function activityDetails(g,d){
 const x=byGrade(g,d);
 if(!x.exists)return '<section class="mh-paper"><h2 id="mh-view-heading" tabindex="-1">Ingen elev kopplad till '+label(g)+'</h2><p>Inga elevdata att visa.</p></section>';
 const rows=activityByDay(x.events,x.report,{module:state.activityModule,older:state.activityOlder});
 const total=rows.reduce((n,x)=>n+x.events.length,0),measured=rows.reduce((n,x)=>n+x.measured,0),ms=rows.reduce((n,x)=>n+x.active,0);
 const history=rows.reduce((n,x)=>n+Object.values(x.history).reduce((a,b)=>a+b,0),0);
 const hasOlder=!state.activityOlder&&activityByDay(x.events,x.report,{module:state.activityModule,older:true}).length>rows.length;
 const dates=rows.map(({day,events,history,measured,active})=>{
  const past=Object.entries(history);
  return '<details class="mh-day" data-mh-day="'+day+'" '+(state.openDays.has(day)?'open':'')+'><summary><span><b>'+esc(dayLabel(day))+'</b><small>'+
   (events.length?events.length+' detaljsvar'+(past.length?' · Äldre sammanfattningar':''):'Endast sammanfattning')+
   '</small></span><span class="mh-day-time">'+esc(measured?durationLabel(active)+' mätt':'Ingen mätt tid')+'</span></summary>'+
   (events.length?'<ul class="mh-log" aria-label="Detaljer om inlämnade uppgifter">'+events.map(activityItem).join('')+'</ul>':'')+
   (past.length?'<div class="mh-older-summary"><strong>Sparad sammanfattning utan detaljsvar</strong><ul>'+past.map(([part,count])=>'<li>'+esc(SUBS[part])+': '+count+' '+(count===1?'registrering':'registreringar')+'</li>').join('')+'</ul><p>Inga enskilda svar eller tider finns för de här posterna.</p></div>':'')+
   '</details>';
 }).join('');
 return '<section class="mh-paper mh-log-panel"><span class="mh-kicker">'+label(g)+(x.learnerCount>1?' · elev '+x.learnerIndex:'')+' · registrerad aktivitet</span>'+
 '<h2 id="mh-view-heading" tabindex="-1">Vad eleven har gjort</h2><p class="mh-muted">Öppna en dag för att se uppgifter, klockslag, resultat och tid när den har mätts.</p>'+
 '<div class="mh-log-metrics"><span><small>Detaljsvar</small><strong>'+total+'</strong></span><span><small>Mätt aktiv tid</small><strong>'+esc(durationLabel(measured?ms:null))+'</strong></span>'+
 (history?'<span><small>Endast sammanfattning</small><strong>'+history+'</strong></span>':'')+'</div>'+
 '<p class="mh-muted">'+(measured?'Uppmätt på '+measured+' av '+total+' poster. För prov kan tiden gälla hela passet, inte en enskild fråga. Det här är inte elevens totala studietid.':'Ingen tid har mätts för de här uppgifterna. Det betyder inte att eleven inte har studerat.')+'</p>'+
 '<div class="mh-log-controls"><div class="mh-filter"><label for="mh-activity-module">Ämne</label><select id="mh-activity-module" data-mh-filter="activity-module"><option value="all">Alla ämnen</option>'+
 Object.entries(SUBS).map(([id,name])=>'<option value="'+id+'" '+(state.activityModule===id?'selected':'')+'>'+name+'</option>').join('')+'</select></div>'+
 ((hasOlder||state.activityOlder)?'<button class="mh-secondary" type="button" data-mh="activity-older" aria-pressed="'+state.activityOlder+'">'+(state.activityOlder?'Visa senaste 14 dagarna':'Visa även äldre dagar')+'</button>':'')+'</div>'+
 '<h3>'+(state.activityOlder?'Alla hämtade dagar':'Senaste 14 dagarna')+'</h3>'+
 (dates||'<p class="mh-empty">Inget har registrerats i det här urvalet. Resultat på en enhet som ännu inte synkat visas inte.</p>')+
 '<p class="mh-muted">Visar uppgifter som tagits emot från elevens konto. Äldre sammanfattningar är separata och räknas inte som detaljsvar.</p>'+
 '<div class="mh-actions"><button type="button" class="mh-secondary" data-mh="tab" data-tab="answers">Granska inlämnade svar</button></div></section>';
}
const learnerChooser=(g,x)=>x.learnerCount>1?'<section class="mh-paper mh-learner-select"><h3>Välj kopplad elev i '+label(g)+'</h3><div class="mh-learner-options">'+x.links.map((l,i)=>'<button type="button" data-mh="learner" data-learner="'+esc(l.learner_id)+'" aria-pressed="'+(l.learner_id===x.learnerId)+'">Elev '+(i+1)+'</button>').join('')+'</div><p class="mh-muted">Varje elevs resultat visas separat även om de går i samma årskurs.</p></section>':'';
const schoolDiaryCard=()=>'<section class="mh-paper mh-school-card"><div><span class="mh-kicker">Svenska · Skoluppgift</span><h3>Dagboksinlägg · Ondskan</h3>'+
 '<p class="mh-muted">Se uppgiften och det utkast eleven eventuellt har delat.</p></div><button type="button" class="mh-secondary" data-mh="school-diary">Öppna skoluppgiften</button></section>';
function studentOverview(g,d){
 const x=byGrade(g,d),s=x.summary,chooser=learnerChooser(g,x),school=g==='grade8'?schoolDiaryCard():'';
 if(!x.exists)return '<section class="mh-paper"><h2 id="mh-view-heading" tabindex="-1">Ingen elev kopplad till '+label(g)+'</h2><p>Kontrollera en befintlig inbjudan eller kontokoppling.</p></section>';
 if(!s)return chooser+'<section class="mh-paper"><h2 id="mh-view-heading" tabindex="-1">'+label(g)+'</h2><p>Ingen sammanfattning mottagen ännu. Öppna aktivitet för att se eventuella detaljsvar.</p></section>'+school+activityPanel(g,s,x.latest);
 const hint=recommendation(s,x.events,x.latest);
 const evidence=root.MO_LEARN_INSIGHTS?.forMentor(x.events);
 const moduleCounts=evidence?.modules?.length?'<div class="mo-module-counts" aria-label="Registrerade svar per ämne">'+evidence.modules.map(m=>'<div class="mo-module-item"><strong>'+esc(m.label)+'</strong><span>'+m.firstCorrect+' av '+m.uniqueQuestions+' rätt direkt · '+m.needsReview+' att följa upp</span></div>').join('')+'</div>':'';
 const evidenceHtml=evidence?.state==='ready'?'<section class="mh-paper mo-evidence"><span class="mh-kicker">Rättbedömda svar · senaste 14 dagarna</span><h3>Första försöket jämfört med senaste</h3><div class="mo-evidence-numbers"><span><b>'+evidence.uniqueQuestions+'</b><small>Olika frågor</small></span><span><b>'+evidence.firstCorrect+'</b><small>Rätt direkt</small></span><span><b>'+evidence.lastCorrect+'</b><small>Rätt senast</small></span></div><p>'+esc(evidence.body)+'</p>'+moduleCounts+(evidence.priorities.length?'<div class="mo-evidence-focus"><h4>Förslag på fokus</h4>'+evidence.priorities.slice(0,2).map(p=>'<div class="mo-evidence-item"><strong>'+esc(p.focus)+'</strong><p>'+esc(p.tip)+'</p><small>'+p.tries+' inskickningar på samma fråga; '+p.wrong+' felaktiga försök. '+(p.lastCorrect?'Senast rätt.':'Senast fel.')+'</small>'+(p.working.length?'<details><summary>Registrerade mellanled</summary><ol>'+p.working.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ol></details>':'')+'</div>').join('')+'</div>':'')+'</section>':'';
 return chooser+'<div class="mh-student-focus"><div><span class="mh-kicker">'+label(g)+(x.learnerCount>1?' · elev '+x.learnerIndex:'')+'</span><h2 id="mh-view-heading" tabindex="-1">'+label(g)+' · översikt</h2><p>Senast synkat: '+fmt(x.latest)+'.</p></div></div>'+
 '<section class="mh-insight"><span class="mh-kicker">Pedagogiskt nästa steg · '+(hint.state==='stale'?'äldre underlag':'registrerat underlag')+'</span>'+
 '<h3>'+esc(hint.title)+'</h3><p>'+esc(hint.body)+'</p>'+
 (hint.toStudent?'<div class="mh-feedback"><strong>Feedbackutkast för eleven</strong><p>'+esc(hint.toStudent)+'</p><button class="mh-secondary" type="button" data-mh="copy-feedback">Kopiera text</button><small>Utkastet är inte skickat till eleven.</small></div>':'')+'</section>'+
 school+
 activityPanel(g,s,x.latest)+
 '<div class="mh-metrics">'+meter('Mattemoment påbörjade',s.math.started,s.math.total,'',s.math.present)+
 meter('Texter avslutade',s.reading.done,s.reading.total,'',s.reading.present)+
 meter('Ord övade',s.vocabulary.started,s.vocabulary.total,'',s.vocabulary.present)+
 meter('Språklektioner påbörjade',s.language.started,s.language.total,'',s.language.present)+'</div>'+
 evidenceHtml+
 '<div class="mh-two"><section class="mh-paper"><h3>Att följa upp</h3>'+
 (arr(s.math.needsSupport).length?'<p>'+arr(s.math.needsSupport).slice(0,3).map(v=>esc(v.title)).join(' · ')+'</p>':'<p class="mh-muted">Inga säkra individuella svagheter kan fastställas från registrerade mattemoment.</p>')+
 '</section><section class="mh-paper"><h3>Rättade svar</h3>'+accuracy(g,d)+'</section></div>'+
 '<div class="mh-actions"><button type="button" class="mh-primary" data-mh="tab" data-tab="answers">Granska frågor och svar</button>'+
 '<button type="button" class="mh-secondary" data-mh="tab" data-tab="pupil">Se uppgiftsinnehållet</button></div>';
}
// No request, status, or copy of a draft is kept outside this one verified view.
let diaryRequest=0,viewDiary=null;
function diaryContext(){
 const study=root.MO_STUDY,p=study?.profile?.();
 if(state.tab!=='school-diary'||state.grade!=='grade8'||!safety(p))return null;
 if(root.document?.visibilityState==='hidden'||root.navigator?.onLine===false)return null;
 const d=live();
 if(!d?.ready||d.error)return null;
 const links=d.all.filter(x=>x.grade==='grade8');
 const link=links.find(x=>x.learner_id===state.learnerId)||links[0];
 if(!link||typeof link.learner_id!=='string')return null;
 return {learner:link.learner_id,mentor:p.user_id,db:study.client?.()};
}
const sameDiary=(a,b)=>a&&b&&a.learner===b.learner&&a.mentor===b.mentor&&a.db===b.db;
function clearDiary(){
 diaryRequest++;viewDiary=null;
 root.document?.getElementById?.('mh-diary-paper')?.replaceChildren();
}
const diaryNode=(tag,value,cls)=>{
 const e=root.document.createElement(tag);e.textContent=value;
 if(cls)e.className=cls;
 return e;
};
function paintDiary(){
 const box=root.document?.getElementById?.('mh-diary-paper'),status=root.document?.getElementById?.('mh-diary-status'),
  button=root.document?.querySelector?.('[data-mh="school-diary-refresh"]');
 if(!box||!status||!button)return;
 const ctx=diaryContext();
 if(viewDiary&&!sameDiary(viewDiary.context,ctx))clearDiary();
 const snap=viewDiary;
 box.replaceChildren();box.hidden=true;
 button.disabled=snap?.phase==='loading'||!ctx?.db;
 button.textContent=snap?.phase==='loading'?'Hämtar …':snap?.phase==='shown'?'Hämta senaste delade version':'Hämta delat utkast';
 const messages={
  loading:'Hämtar delat utkast …',
  empty:'Inget delat utkast att visa för den här eleven.',
  error:'Kunde inte hämta ett delat utkast. Försök igen när anslutningen fungerar.',
  shown:'Visar det delade utkast som kunde hämtas.',
 };
 status.textContent=snap?messages[snap.phase]:!ctx?.db?'En bekräftad elevkoppling och internet krävs för att hämta ett utkast.':
  'Bara en text som eleven har valt att dela kan visas här.';
 if(snap?.phase!=='shown')return;
 const paper=snap.paper;
 const header=diaryNode('div','','mh-diary-paper-top');
 header.append(diaryNode('span','Delat utkast','mh-kicker'),diaryNode('h3','Dagboksinlägg'));
 if(paper.updated)header.append(diaryNode('span','Senast sparat i molnet: '+fmt(paper.updated),'mh-muted'));
 if(paper.date.trim())header.append(diaryNode('p','Datum i texten: '+paper.date,'mh-diary-date'));
 box.append(header);
 for(const [name,value] of paper.parts){
  if(!value.trim())continue;
  const section=diaryNode('section','','mh-diary-part');
  section.append(diaryNode('h4',name),diaryNode('p',value));
  box.append(section);
 }
 box.hidden=false;
}
async function loadDiary(quiet=false){
 const ctx=diaryContext();
 if(!ctx?.db){clearDiary();paintDiary();return;}
 if(quiet&&viewDiary?.phase==='loading')return;
 const stay=quiet&&sameDiary(viewDiary?.context,ctx)&&viewDiary.phase==='shown';
 if(!stay){clearDiary();viewDiary={context:ctx,phase:'loading'};paintDiary();}
 const ticket=++diaryRequest;
 let error=null,data=null;
 try{
  // The RLS policy, not a local flag, decides whether the exact link can read.
  ({data,error}=await ctx.db.from('study_diary_drafts').select('learner_id,revision,body,updated_at')
   .eq('learner_id',ctx.learner).limit(1));
 }catch(_){error=true;}
 if(ticket!==diaryRequest||!sameDiary(ctx,diaryContext()))return;
 const row=Array.isArray(data)&&data.length===1?data[0]:null;
 const body=row&&row.learner_id===ctx.learner?dict(row.body):null;
 const main=dict(body?.parts);
 const parts=[['Början',main.start],['Mitten',main.body],['Slutet',main.end]]
  .map(([k,v])=>[k,typeof v==='string'?v.slice(0,30000):'']);
 if(stay&&!error&&row?.revision===viewDiary?.revision)return;
 if(error)viewDiary={context:ctx,phase:'error'};
 else if(!parts.some(([,p])=>p.trim()))viewDiary={context:ctx,phase:'empty'};
 else viewDiary={context:ctx,phase:'shown',revision:row.revision,paper:{
  date:typeof body.date==='string'?body.date.slice(0,100):'',parts,
  updated:typeof row.updated_at==='string'&&Number.isFinite(Date.parse(row.updated_at))?row.updated_at:null,
 }};
 paintDiary();
}
function diaryDetails(g,x){
 if(g!=='grade8'||!x.exists)return '<section class="mh-paper"><h2 id="mh-view-heading" tabindex="-1">Skoluppgift inte tillgänglig</h2><p>En kopplad elev i årskurs 8 krävs.</p></section>';
 if(typeof root.queueMicrotask==='function')root.queueMicrotask(paintDiary);
 else Promise.resolve().then(paintDiary);
 return '<section class="mh-paper mh-school-view"><span class="mh-kicker">Årskurs 8 · Svenska · Skoluppgift</span>'+
 '<h2 id="mh-view-heading" tabindex="-1">Dagboksinlägg · Ondskan</h2>'+
 '<p class="mh-school-lead">Skriv i jag-form som Erik Ponti eller en annan person i boken. Berätta vad som hände under dagen och hur personen tänkte och kände.</p>'+
 '<p class="mh-school-format">150–300 ord · Datum · Times New Roman, 12</p>'+
 '<div class="mh-diary-toolbar"><button type="button" class="mh-secondary" data-mh="school-diary-refresh" aria-controls="mh-diary-paper">Hämta delat utkast</button>'+
 '<p id="mh-diary-status" class="mh-muted" role="status"></p></div>'+
 '<article id="mh-diary-paper" class="mh-diary-paper" aria-label="Elevens delade utkast" hidden></article>'+
 '<p class="mh-muted mh-diary-note">Skrivskyddat. Ett utkast här är inte en inlämning till skolan.</p>'+
 '<button type="button" class="mh-secondary mh-diary-back" data-mh="school-diary-back">Till elevöversikten</button></section>';
}
function archived(g,d){
 const x=byGrade(g,d);
 const selected=x.events.filter(a=>state.answerModule==='all'||a.module===state.answerModule);
 const page=Math.max(0,state.answerPage),size=20;
 const list=selected.slice(page*size,(page+1)*size);
 const filter='<label class="mh-filter">Område <select data-mh-filter="module"><option value="all">Alla ämnen</option>'+
 Object.entries(SUBS).map(([id,name])=>'<option value="'+id+'" '+(state.answerModule===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label>';
 const value=v=>{if(v===null||v===undefined)return 'Ingen text registrerad';if(typeof v==='string')return v;
 try{return JSON.stringify(v);}catch{return 'Okänt format';}};
 const cards=list.map(a=>'<details class="mh-answer"><summary><span><small>'+esc(SUBS[a.module]||'Övning')+' · '+fmt(a.answered_at)+'</small><strong>'+esc(a.question_text||a.passage_title||a.question_id||'Uppgift')+'</strong></span>'+
 '<span class="mh-answer-grade">'+(a.is_correct===true?'Rätt':a.is_correct===false?'Öva mer':'Ej automatiskt bedömt')+'</span></summary>'+
 '<div class="mh-answer-body">'+(a.passage_text?'<details><summary>Visa lästext</summary><p class="mh-copy">'+esc(a.passage_text)+'</p></details>':'')+
 '<h4>Fråga</h4><p class="mh-copy">'+esc(a.question_text||'Endast fråge-ID sparat: '+(a.question_id||''))+'</p>'+
 '<h4>Elevens inskickade svar</h4><p class="mh-student-answer">'+esc(value(a.answer?.value===undefined?a.answer:a.answer.value))+'</p>'+
 (a.module==='math'&&arr(a.context?.working).some(x=>typeof x==='string'&&x.trim())?'<div class="mo-evidence-item"><h4>Elevens frivilliga mellanled</h4><ol>'+arr(a.context.working).filter(x=>typeof x==='string'&&x.trim()).slice(0,3).map(x=>'<li>'+esc(x.slice(0,140))+'</li>').join('')+'</ol><small>Dessa mellanled är självrapporterade och kan behöva granskas.</small></div>':'')+
 (a.solution_text?'<details><summary>Facit och bedömningsstöd</summary><p class="mh-copy">'+esc(a.solution_text)+'</p></details>':'<p class="mh-muted">Inget facit sparat för just denna händelse.</p>')+
 '<p class="mh-muted">'+(a.help_used?'Ledtråd registrerad':'Ingen ledtråd registrerad')+' · Bara inlämnade svar, aldrig osparade utkast</p></div></details>').join('');
 return '<section class="mh-paper"><span class="mh-kicker">Arkiv · '+label(g)+'</span><h2 id="mh-view-heading" tabindex="-1">Frågor, val och skrivna svar</h2>'+
 '<p class="mh-muted">Enbart faktiskt mottagna händelser för den kopplade eleven visas. Svar från andra elevkonton kan inte läsas.</p>'+
 filter+(!x.events.length?'<div class="mh-empty"><h3>Inga detaljerade svar har synkats</h3><p>Molnet innehåller framstegsögonblicksbilder, men ännu inga individuella svarshändelser. Be eleven logga in och träna, kontrollera därefter synkstatus. Vi fyller inte i luckorna med antaganden.</p></div>':
 (cards||'<p class="mh-empty">Inga sparade svar för detta filter.</p>')+
 (selected.length>size?'<div class="mh-pagination"><button data-mh="prev" '+(!page?'disabled':'')+'>Föregående</button><span>Sida '+(page+1)+' av '+Math.ceil(selected.length/size)+'</span><button data-mh="next" '+((page+1)*size>=selected.length?'disabled':'')+'>Nästa</button></div>':''))+
 '</section>';
}
function sourcePreview(g,d){
 const meta=d.model.metaFrom(root),sub=state.subject;
 let items=[];
 // Review the same authored example, guided task and independent practice that the pupil sees.
 const mathQuestion=q=>q&&q.q?{question:q.q,options:arr(q.opts||q.options),model:[q.ans!==undefined?String(q.ans):q.a!==undefined?String(q.a):'',...arr(q.sol).slice(0,4)].filter(Boolean).join(' · ')}:null;
 if(sub==='math')items=arr(meta.skills?.[g]).map(x=>({title:x.title,desc:x.idea||x.sub||'Undervisningsmoment',questions:[mathQuestion(x.ex),mathQuestion(x.g),...arr(x.p).map(mathQuestion)].filter(Boolean)}));
 if(sub==='sv'||sub==='en')items=arr(meta.books).filter(x=>x.lang===sub).map(x=>({title:x.title,desc:x.genre||'Läsförståelse',passage:arr(x.paragraphs).filter(v=>typeof v==='string').join('\n\n'),questions:arr(x.tasks).map(q=>({question:q.ask||q.prompt||q.id,options:q.options,model:q.why||q.explanation||q.evidence||''}))}));
 if(sub==='vocab')items=arr(meta.words).map(x=>({title:(x.lang==='en'?'EN · ':'SV · ')+x.word,desc:x.meaning||'',questions:[{question:x.sentence||'',model:x.meaning||''}]}));
 if(sub==='learning')items=arr(meta.miniLessons).map(x=>({title:x.title,desc:x.explain||x.goal||x.subject||'Studieteknik',questions:[x.guided,x.solo,x.partner].filter(Boolean).map(q=>({question:q.prompt||'',options:q.options,model:q.model||q.why||''}))}));
 const ix=Math.max(0,Math.min(state.book,items.length-1)),item=items[ix];
 return '<section class="mh-mirror"><div class="mh-mirror-head"><span class="mh-kicker">'+label(g)+' · skrivskyddad förhandsvisning</span>'+
 '<h2 id="mh-view-heading" tabindex="-1">Så är elevens innehåll organiserat</h2><p>Visar uppgifter ur samma publicerade innehållsbank. Det är inte en fjärrstyrd eller pixelidentisk elevsession. Elevens faktiskt inlämnade svar finns i arkivet.</p></div>'+
 '<div class="mh-device"><div class="mh-device-top"><span class="mh-device-dot"></span><strong>MATTE OS</strong><span>'+label(g)+'</span></div>'+
 '<div class="mh-device-body"><div class="mh-subjects">'+[['math','Matematik'],['sv','Svenska'],['en','Engelska'],['vocab','Ord'] ,['learning','Studieteknik']].map(([id,title])=>
 '<button data-mh="subject" data-subject="'+id+'" class="mh-subject mh-subject-'+id+'" aria-pressed="'+(sub===id)+'">'+title+'</button>').join('')+'</div>'+
 '<label class="mh-filter">Välj innehåll <select data-mh-filter="book">'+items.map((x,i)=>'<option value="'+i+'" '+(ix===i?'selected':'')+'>'+esc(x.title)+'</option>').join('')+'</select></label>'+
 (item?'<article class="mh-paper"><span class="mh-kicker">'+(ix+1)+' av '+items.length+'</span><h3>'+esc(item.title)+'</h3><p class="mh-copy">'+esc(item.desc)+'</p>'+ (item.passage?'<details class="mh-answer"><summary>Öppna hela lästexten</summary><div class="mh-answer-body"><p class="mh-copy">'+esc(item.passage)+'</p></div></details>':'')+
 arr(item.questions).map((q,i)=>'<details class="mh-answer"><summary><strong>Uppgift '+(i+1)+': '+esc(q.question)+'</strong></summary>'+
 '<div class="mh-answer-body">'+(arr(q.options).length?'<ul>'+q.options.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
 (q.model?'<p><strong>Förklarings- eller bedömningsstöd:</strong> '+esc(q.model)+'</p>':'<p>Ingen statisk facittext tillgänglig för denna uppgift.</p>')+'</div></details>').join('')+'</article>':
 '<p>Det finns inget innehåll i denna kategori ännu.</p>')+
 '</div></div></section>';
}
const route=()=>({tab:state.tab,grade:state.grade,detail:state.detail});
const validRoute=x=>x&&TABS.includes(x.tab)&&GRADES.includes(x.grade)&&typeof x.detail==='boolean'&&
 (x.tab!=='school-diary'||(x.grade==='grade8'&&x.detail===true));
let historyChecked=false;
function applyRoute(x){
 if(!validRoute(x))return false;
 if(state.tab==='school-diary'&&(x.tab!==state.tab||x.grade!==state.grade))clearDiary();
 if(state.grade!==x.grade){state.learnerId=null;state.book=0;state.answerModule='all';}
 state.tab=x.tab;state.grade=x.grade;state.detail=x.detail;
 state.answerPage=0;state.activityModule='all';state.activityOlder=false;state.openDays.clear();
 return true;
}
function focusDestination(){
 const target=root.document?.getElementById?.('mh-view-heading');
 if(!target)return;
 try{target.focus({preventScroll:true});}catch{target.focus();}
 const reduced=root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 target.scrollIntoView?.({behavior:reduced?'auto':'smooth',block:'start'});
}
function go(next){
 const current=route(),h=root.history;
 if(h&&JSON.stringify(current)!==JSON.stringify(next)){
  try{
   if(!validRoute(h.state?.matteMentorHub))h.replaceState({...h.state,matteMentorHub:current},'');
   h.pushState({...h.state,matteMentorHub:next},'');
  }catch{/* Navigation still works in a standalone app with history restrictions. */}
 }
 applyRoute(next);redraw();focusDestination();
}
function render(){
 const d=live();
 if(!d){if(viewDiary)clearDiary();return '';}
 if(!historyChecked){
  historyChecked=true;
  applyRoute(root.history?.state?.matteMentorHub);
 }
 const g=d.all.some(l=>l.grade===state.grade)?state.grade:(d.all.find(l=>GRADES.includes(l.grade))?.grade||'grade8');
 const nav=[['overview','Översikt'],['activity','Aktivitet'],['pupil','Elevens innehåll'],['answers','Frågor och svar']];
 const links=d.all.length;
 const home=state.tab==='overview'&&!state.detail;
 const x=home?byGrade(g,d):null;
 const selected=state.tab==='overview'?null:byGrade(g,d);
 if(viewDiary&&!sameDiary(viewDiary.context,diaryContext()))clearDiary();
 const grades='<div class="mh-student-select"><button type="button" class="mh-back" data-mh="home">‹ Alla elever</button><span>Vald årskurs</span>'+
 GRADES.filter(z=>d.all.some(l=>l.grade===z)).map(y=>'<button type="button" data-mh="grade" data-grade="'+y+'" aria-pressed="'+(y===g)+'">'+label(y)+'</button>').join('')+'</div>';
 return '<main class="mh-root" id="mh-root"><div class="mh-hero"><div><span class="mh-kicker">MATTE OS · MENTOR</span><h1>Deras lärande.<br><em>En överblick.</em></h1>'+
 '<p>Du ser det som kopplade elever har synkat. Vyn är skrivskyddad.</p></div><div class="mh-hero-counter"><strong>'+links+'</strong><span>kopplade elevkonton</span></div></div>'+
 '<div class="mh-menu"><nav aria-label="Mentorvyer">'+nav.map(([id,text])=>'<button type="button" data-mh="tab" data-tab="'+id+'" aria-current="'+(state.tab===id?'page':'false')+'">'+text+'</button>').join('')+'</nav>'+
 '<a href="../study/?logout=1" class="mh-signout">Logga ut</a></div>'+
 (d.error?'<div class="mh-alert" role="alert">'+esc(d.error)+'</div>':'')+
 (!d.ready?'<p role="status">Kontrollerar elevkopplingar och hämtar senaste registrerade uppgifter …</p>':
 '<div class="mh-main">'+(home?
 '<section class="mh-selection"><div class="mh-section-heading"><div><span class="mh-kicker">ELEVERNA</span><h2 id="mh-view-heading" tabindex="-1">Välj vem du vill följa</h2></div><p>Tryck på ett kort för nästa steg eller gå direkt till elevens svar.</p></div><div class="mh-grid">'+GRADES.map(y=>gradeOverview(y,d)).join('')+'</div></section>'+
 '<div class="mh-shortcuts"><a href="../lara/#/studio/sv/skoluniform/duell">Öva debatt ihop ↗</a><a href="../studera/">Följ med i en övning ↗</a></div>'+
 (x.exists?activityPanel(g,x.summary,x.latest):''):
 grades+(state.tab==='overview'?studentOverview(g,d):learnerChooser(g,selected)+(state.tab==='activity'?activityDetails(g,d):state.tab==='pupil'?sourcePreview(g,d):state.tab==='school-diary'?diaryDetails(g,selected):archived(g,d))))+
 '</div>')+
 '<div class="mh-bottom"><strong>Vad kan saknas?</strong><p>Data uppdateras när elevens konto synkar. Äldre data som finns kvar på elevens enhet kan komma med när den är online. Försvunna data eller tid som aldrig mättes kan inte återskapas. Feedback här är ett utkast, inte ett meddelande till eleven.</p>'+
 '<button type="button" data-mh="refresh">Hämta nytt underlag</button><span>'+(d.lastLoad?'Senast kontrollerat '+fmt(d.lastLoad):'Ingen lyckad hämtning ännu')+'</span></div></main>';
}
function redraw(){root.dispatchEvent?.(new CustomEvent('matte-mentor-hub-redraw'));}
if(root.document)root.document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-mh]');if(!b||!safety(root.MO_STUDY?.profile?.()))return;
 const a=b.dataset.mh;
 if(a==='school-diary'){
  const d=live();
  if(state.grade!=='grade8'||!d?.ready||!d.all.some(l=>l.grade==='grade8'))return;
  go({tab:'school-diary',grade:'grade8',detail:true});void loadDiary();return;
 }
 if(a==='school-diary-refresh'){if(state.tab==='school-diary')void loadDiary();return;}
 if(a==='school-diary-back'){go({tab:'overview',grade:'grade8',detail:true});return;}
 if(a==='tab'){
  const tab=b.dataset.tab;if(!TABS.includes(tab)||tab==='school-diary')return;
  if(tab==='overview'){go({tab,grade:state.grade,detail:false});return;}
  const d=live(),grade=d?.all.some(l=>l.grade===state.grade)?state.grade:(d?.all[0]?.grade||state.grade);
  go({tab,grade,detail:true});return;
 }
 if(a==='home'){go({tab:'overview',grade:state.grade,detail:false});return;}
 if(a==='jump'){
  const {grade,tab}=b.dataset,d=live();
  if(!GRADES.includes(grade)||!['answers','activity','pupil'].includes(tab)||!d?.ready||!d.all.some(l=>l.grade===grade))return;
  go({tab,grade,detail:true});return;
 }
 if(a==='grade'||a==='activity'){
  const grade=b.dataset.grade;if(!GRADES.includes(grade))return;
  const d=live();if(!d?.all.some(l=>l.grade===grade))return;
  go({tab:a==='grade'?'overview':'activity',grade,detail:true});return;
 }
 if(a==='activity-older'){state.activityOlder=!state.activityOlder;state.openDays.clear();}
 if(a==='learner'){const d=live();if(!d||!d.all.some(l=>l.grade===state.grade&&l.learner_id===b.dataset.learner))return;if(state.tab==='school-diary')clearDiary();state.learnerId=b.dataset.learner;state.answerPage=0;state.book=0;state.openDays.clear();}
 if(a==='subject'){state.subject=b.dataset.subject;state.book=0;}
 if(a==='prev')state.answerPage=Math.max(0,state.answerPage-1);
 if(a==='next')state.answerPage++;
 if(a==='refresh'){root.MO_STUDY_PARENT?.load?.().catch(()=>{});}
 if(a==='copy-feedback'){
  const d=live();const x=d&&byGrade(state.grade,d);const t=x&&recommendation(x.summary,x.events,x.latest).toStudent;
  if(t&&root.navigator?.clipboard?.writeText)root.navigator.clipboard.writeText(t).then(()=>{}).catch(()=>{});
 }
 if(a!=='refresh')redraw();
});
if(root.document)root.document.addEventListener('change',e=>{
 const target=e.target;if(!safety(root.MO_STUDY?.profile?.()))return;
 if(target.dataset.mhFilter==='module'){state.answerModule=target.value;state.answerPage=0;redraw();}
 if(target.dataset.mhFilter==='book'){state.book=Math.max(0,Number(target.value)||0);redraw();}
 if(target.dataset.mhFilter==='activity-module'&&(target.value==='all'||Object.hasOwn(SUBS,target.value))){
  state.activityModule=target.value;state.openDays.clear();redraw();
  root.document.querySelector('[data-mh-filter="activity-module"]')?.focus?.({preventScroll:true});
 }
});
if(root.document)root.document.addEventListener('toggle',e=>{
 const day=e.target.dataset?.mhDay;
 if(!day||state.tab!=='activity'||!e.target.isConnected)return;
 if(e.target.open)state.openDays.add(day);else state.openDays.delete(day);
},true);
root.addEventListener?.('popstate',e=>{
 if(!safety(root.MO_STUDY?.profile?.()))return;
 if(!applyRoute(e.state?.matteMentorHub))applyRoute({tab:'overview',grade:'grade8',detail:false});
 redraw();focusDestination();
});
const discardDiary=()=>{if(viewDiary){clearDiary();paintDiary();}};
root.addEventListener?.('pagehide',discardDiary);
root.addEventListener?.('offline',discardDiary);
root.addEventListener?.('online',()=>{if(state.tab==='school-diary')void loadDiary(true);});
if(root.document)root.setInterval?.(()=>{if(diaryContext()?.db)void loadDiary(true);},20000);
root.document?.addEventListener('visibilitychange',()=>{
 if(root.document.visibilityState==='hidden')discardDiary();
 else if(state.tab==='school-diary')void loadDiary(true);
});
root.addEventListener?.('matte-study-status',()=>{
 if(viewDiary&&!sameDiary(viewDiary.context,diaryContext()))discardDiary();
});
return {render,recommendation,age,live,byGrade,state,activityByDay,measuredMs,durationLabel,reset:()=>{clearDiary();applyRoute({tab:'overview',grade:'grade8',detail:false});state.learnerId=null;state.subject='math';state.book=0;state.answerModule='all';}};
});
