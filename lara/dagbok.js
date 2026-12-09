/* Matte OS · Svenska åk 8 · Dagboksinlägg. No cloud, analytics, or remote API. */
(function(){
'use strict';
const app=document.getElementById('app'), S=window.MODiaryStore, C=window.MODiaryContent, Docx=window.MODiaryDocx;
const STAGES=['Lär dig','Träna','Skriv','Kontrollera'];
const PARTS=[
 {title:'Inledning',question:'Hur börjar den här dagen för din karaktär?',start:'Idag …',check:'Få läsaren att förstå vem som berättar och vilken dag det handlar om.'},
 {title:'Händelsen',question:'Vad hände i boken som karaktären reagerar på?',start:'När … hände, …',check:'Ta en händelse du kan hitta i boken. Beskriv det personen lade märke till, inte hela kapitlet.'},
 {title:'Känslan',question:'Vad kände karaktären, och vad skulle någon kunna se?',start:'Jag märkte att jag …',check:'Välj en känsla. Visa den i en tanke, något kroppen gör eller något personen gör.'},
 {title:'Tanken och valet',question:'Vad vill karaktären göra, och vad håller personen tillbaka?',start:'En del av mig vill …, men …',check:'Skriv varför känslan uppstår och hur den påverkar valet. Du behöver inte ha två känslor om det inte passar.'},
 {title:'Avslutning',question:'Vad tänker karaktären på när dagen är slut?',start:'När jag tänker tillbaka …',check:'Knyt tillbaka till något du redan skrivit. Vad hoppas eller undrar karaktären inför nästa dag?'}
];
const CHECKS=[
 ['fact','Bok och tolkning','Händelsen kan jag hitta i boken. Tankarna jag lagt till är min tolkning.'],
 ['perspective','Perspektiv','Jag har hållit mig till samma karaktär och jag-form. Tankarna passar personen.'],
 ['cause','Känsla och varför','Jag visar hur personen reagerar och ger en anledning, inte bara ett känsloord.'],
 ['flow','Från händelse till reflektion','Texten har stycken och en avslutning som hänger ihop med inledningen.'],
 ['language','Språk och skiljetecken','Jag har läst högt och kollat ordval, stor bokstav, punkt och komma.'],
 ['date','Datum','Datumet jag använder passar avsnittet, eller så har jag frågat vad läraren vill att jag skriver.']
];
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const textList=a=>Array.isArray(a)?a:[];
const clamp=(n,max)=>Math.max(0,Math.min(max,Number.isInteger(n)?n:0));
const E=Object.fromEntries(textList(C?.exercises).map(x=>[x.id,x]));
const T=Object.fromEntries(textList(C?.topics).map(x=>[x.id,x]));
const LESSONS=textList(C?.lessons);
let key=null,data=null,scope=null, saveIssue=false, saveAttempted=false, transient='',rechecking=false,planOpen=false,knownStamp=0,staleDraft=false;
function btn(label,act,value='',kind=''){
 return '<button type="button" class="btn'+(kind?' '+kind:'')+'" data-a="'+act+'" data-v="'+esc(value)+'">'+esc(label)+'</button>';
}
function link(label,href,kind='ghost'){return '<a class="btn '+kind+'" href="'+esc(href)+'">'+esc(label)+'</a>';}
function details(title,content,open=false){
 return '<details class="extra"'+(open?' open':'')+'><summary>'+esc(title)+'</summary><div class="in">'+content+'</div></details>';
}
function example(label,value){return '<div class="example"><strong>'+esc(label)+'</strong><p>'+esc(value)+'</p></div>';}
function writeField(id,label,caption,placeholder='',kind='text',limit=1600,part=''){
 const val=id==='parts'?(data.parts[Number(part)]||''):(data[id]||'');
 const attr=' data-field="'+id+'"'+(id==='parts'?' data-part="'+part+'"':'');
 return '<label class="field">'+esc(label)+(caption?'<small>'+esc(caption)+'</small>':'')+(kind==='textarea'?'<textarea id="field-'+id+'" class="'+(id==='parts'?'draft':'')+'" rows="'+(id==='parts'?'6':'3')+'" maxlength="'+limit+'" placeholder="'+esc(placeholder)+'"'+attr+'>'+esc(val)+'</textarea>':'<input id="field-'+id+'" type="text" maxlength="'+limit+'" placeholder="'+esc(placeholder)+'" value="'+esc(val)+'"'+attr+'>')+'</label>';
}
function countWords(value){
 const found=String(value||'').match(/[\p{L}\p{N}]+(?:[’'\u2010\u2011-][\p{L}\p{N}]+)*/gu);
 return found?found.length:0;
}
const currentText=()=>textList(data.parts).map(s=>String(s||'').trim()).filter(Boolean);
const count=()=>countWords(currentText().join(' '));
function statusText(){
 if(staleDraft)return 'En annan flik har ett nyare utkast. Kopiera din text innan du laddar om.';
 if(saveIssue)return 'Det gick inte att spara lokalt. Kopiera din text innan du stänger fliken.';
 return saveAttempted?'Sparat här i webbläsaren. Inget har skickats.':'Sparas i den här webbläsaren, inte i molnet.';
}
function live(){
 if(!data)return;
 const n=count(),o=document.querySelector('[data-count]');if(o){o.textContent=n+' ord';o.dataset.valid=String(n>=150&&n<=300);}
 const s=document.querySelector('[data-saved]');if(s&&s.textContent!==statusText()){s.textContent=statusText();s.classList.toggle('bad',saveIssue);}
}
function persist(){
 if(!data||!key)return false;
 const now=S.scope(window);
 if(!now.ok||now.key!==key){bindScope(true);return false;}
 const disk=S.read(window,key);
 if(disk&&disk.updatedAt>knownStamp){staleDraft=true;saveIssue=true;live();return false;}
 data.updatedAt=Date.now();
 saveAttempted=true;saveIssue=!S.write(window,key,data);
 if(!saveIssue)knownStamp=S.read(window,key)?.updatedAt||data.updatedAt;
 live();return !saveIssue;
}
function showBlocked(result){
 const texts={
  grade:['För åk 8','Den här skoluppgiften finns bara i Svenska för åk 8. Inga utkast har öppnats.'],
  choose:['Välj åk 8 först','Välj Åk 8 i Matte OS och öppna Svenska igen. Då hamnar ditt utkast på rätt profil.'],
  account:['Öppna rätt elevkonto','Vi kan inte bekräfta vilken profil som är aktiv. Dina tidigare utkast är kvar och visas inte här.'],
  storage:['Webbläsaren blockerar lokal lagring','Öppna skrivverkstaden i en webbläsare där lokal lagring är tillåten. Inget utkast har ändrats.']
 };
 const entry=texts[result.reason]||texts.account;
 app.innerHTML='<section id="work" class="panel"><p class="eyebrow">Svenska · Matte OS</p><h1 tabindex="-1">'+esc(entry[0])+'</h1><p>'+esc(entry[1])+'</p><div class="actions">'+link('Till Matte OS','../','')+link('Till Svenska','./#/studio/sv')+(result.reason==='account'?link('Mitt konto','../study/'): '')+'</div></section>';
}
function bindScope(focus=false){
 if(rechecking)return;
 rechecking=true;
 try{
  const fresh=S.scope(window);scope=fresh;
  if(!fresh.ok){key=null;data=null;transient='';showBlocked(fresh);return;}
  if(data&&fresh.key===key)return;
  key=fresh.key;data=S.read(window,key)||S.blank();
  normalize();
  saveAttempted=!!data.updatedAt;knownStamp=data.updatedAt||0;saveIssue=false;staleDraft=false;planOpen=false;transient='';
  render(focus);
 }finally{rechecking=false;}
}
function safeScope(){
 const fresh=S.scope(window);
 if(!fresh.ok||fresh.key!==key){bindScope(true);return false;}
 return !!data;
}
function normalize(){
 data.stage=clamp(data.stage,3);data.lesson=clamp(data.lesson,Math.max(0,LESSONS.length-1));data.part=clamp(data.part,PARTS.length-1);
 if(!Array.isArray(data.parts)||data.parts.length!==5)data.parts=S.blank().parts;
 if(!data.pract)data.pract=S.blank().pract;
 data.pract.seen=[...new Set(textList(data.pract.seen).filter(id=>Object.hasOwn(E,id)))];
 if(data.pract.current&&!Object.hasOwn(E,data.pract.current)){data.pract.current=null;data.pract.last=null;}
 if(data.pract.focus&&!LESSONS.some(x=>x.id===data.pract.focus))data.pract.focus=null;
 if(!data.checks)data.checks={};
}
function teacher(){
 const rules='<p>Skriv som <strong>Erik Ponti eller en annan karaktär</strong> i <i>Ondskan</i>. Berätta om vad som hände under en dag och om hur personen tänker och känner. Skilj på det du kan hitta i romanen och det du själv tolkar.</p><p><strong>Rubrik:</strong> Dagboksinlägg. <strong>Längd:</strong> 150–300 ord. <strong>I Word:</strong> Times New Roman, 12 punkter.</p>';
 const matrix=textList(C.rubric).map(r=>details(r.title,'<div class="details-grid">'+['E','C','A'].map(l=>'<div><b>'+l+'</b><span>'+esc(r.levels?.[l]||(l==='A'&&r.partialA?r.partialA+' [avklippt]':'Raden är avklippt i lärarens bild.'))+'</span></div>').join('')+'</div>')).join('');
 return details('Uppgiften från läraren',rules+details('Bedömningsmatris, E · C · A','<p class="tiny">Här står det som gick att läsa. Sista A-beskrivningen är avklippt; resten är inte ifyllt.</p>'+matrix));
}
function optionalKnowledge(){
 const model=C.model||{}, words=textList(C.words), links=textList(C.connectors), levels=textList(C.levels);
 return details('Ord, sambandsord och exempel på djup',
  details('Ordbank',words.map(x=>'<h3>'+esc(x.title)+'</h3><div class="details-grid">'+textList(x.items).map(w=>'<div><b>'+esc(w.word)+'</b>'+esc(w.meaning)+'<p class="tiny">'+esc(w.example)+'</p></div>').join('')+'</div>').join(''))+
  details('Sambandsord',links.map(x=>'<div class="example"><strong>'+esc(x.title)+'</strong><p>'+esc(Array.isArray(x.words)?x.words.join(', '):x.words)+'</p><p>'+esc(x.example)+'</p></div>').join(''))+
  details('Samma tanke, mer nyanser', '<p class="tiny">Skillnaden är exempel, inte en betygsgaranti.</p>'+levels.map(x=>'<h3>'+esc(x.title)+'</h3><div class="details-grid">'+['E','C','A'].map(l=>'<div><b>'+l+'</b>'+esc(x[l])+'</div>').join('')+'</div><p><strong>Vad blev bättre?</strong> '+esc(x.why)+'</p>').join(''))+
  details('Läs en modelltext', '<p class="tiny">'+esc(model.intro||'Påhittat undervisningsexempel, inte ett romancitat eller en inlämning.')+'</p><div class="model-text preview">'+esc(model.text||'')+'</div><ul>'+textList(model.notes).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>')
 );
}
function learn(){
 const i=data.lesson,L=LESSONS[i], last=i===LESSONS.length-1;
 if(!L)return '<section class="panel" id="work"><h2>Innehållet kunde inte läsas</h2><p>Ladda om sidan.</p></section>';
 return '<section class="panel" id="work"><p class="eyebrow">Lär dig · '+(i+1)+' av '+LESSONS.length+'</p><h2 tabindex="-1">'+esc(L.title)+'</h2><p>'+esc(L.lead)+'</p>'+example('Så kan det låta',L.example)+
  '<p><strong>Varför det fungerar:</strong> '+esc(L.why)+'</p>'+(L.tip?details('Ett knep som hjälper','<p>'+esc(L.tip)+'</p>'):'')+
  '<div class="actions">'+(last?btn('Fortsätt till Träna','stage','1'):btn('Nästa: '+LESSONS[i+1].title,'lesson',i+1))+btn('Prova en uppgift','practice-lesson',L.id,'ghost')+(i?btn('Förra delen','lesson',i-1,'link'):'')+'</div>'+
  details('Välj en annan lärdel','<div class="chips">'+LESSONS.map((x,j)=>btn((j+1)+'. '+x.title,'lesson',j,j===i?'':'ghost')).join('')+'</div>')+'</section>'+teacher()+optionalKnowledge();
}
function chooseExercise(focus=null){
 const p=data.pract,seen=new Set(p.seen);
 let pool=Object.values(E).filter(x=>!seen.has(x.id));
 if(focus){
  const targeted=pool.filter(x=>x.lesson===focus);
  if(targeted.length)pool=targeted;
 }
 if(pool.length>1&&p.current){const old=E[p.current];const varied=pool.filter(item=>item.lesson!==old?.lesson&&item.kind!==old?.kind);if(varied.length&&!focus)pool=varied;}
 const x=pool[Math.floor(Math.random()*pool.length)]||null;
 p.current=x?.id||null;p.last=null;p.focus=null;
 if(x)p.seen.push(x.id);
}
function exercise(){
 const p=data.pract,x=E[p.current],a=p.last?.id===x?.id?p.last:null;
 if(!x)return '<section id="work" class="panel"><p class="eyebrow">Träna</p><h2 tabindex="-1">'+(p.seen.length?'Du har gått igenom uppgiftsbanken':'Prova ett kort exempel')+'</h2><p>'+ (p.seen.length?'Du får inga gamla uppgifter igen automatiskt. Gå vidare och använd det du lärt dig i din egen text.':'En uppgift i taget, med facit och en kort förklaring.')+'</p><div class="actions">'+(p.seen.length?btn('Skriv min egen text','stage',2):btn('Visa första uppgiften','next-question'))+(p.seen.length?btn('Börja om med samma bank','reset-questions','','ghost'):btn('Gå tillbaka till Lär dig','stage',0,'ghost'))+'</div></section>';
 const picks=textList(a?.picks), done=!!a?.show, lesson=LESSONS.find(l=>l.id===x.lesson);
 const opt=textList(x.options);
 let response='';
 if(x.kind==='open'){
  response='<label class="field">Prova med egna ord<textarea id="practice-open" data-practice-open maxlength="1800" rows="3" placeholder="En kort mening räcker.">'+esc(a?.open||'')+'</textarea></label>';
 }else{
  if(x.kind==='order'){
   response='<p class="tiny">Tryck på delarna i den ordning du vill ha dem. Du kan ångra ett val.</p>';
   if(picks.length)response+='<ol class="order-list" aria-label="Din ordning">'+picks.map(j=>'<li>'+esc(opt[j])+'</li>').join('')+'</ol>';
  }
  response+='<div class="options" role="group" aria-label="'+(x.kind==='order'?'Välj nästa del':'Välj svar')+'">'+opt.map((v,j)=>'<button type="button" data-a="pick" data-v="'+j+'" aria-pressed="'+picks.includes(j)+'"'+(done||x.kind==='order'&&picks.includes(j)?' disabled':'')+'>'+esc(v)+'</button>').join('')+'</div>';
  if(x.kind==='order'&&picks.length&&!done) response+='<div class="actions">'+btn('Ångra sista valet','undo-pick','','ghost')+'</div>';
 }
 const ok=done&&a.correct===true;
 const facit=done?'<section class="answerstate" aria-live="polite"><div class="notice '+(ok?'ok':'')+'"><strong>'+esc(x.kind==='open'?'Jämför med en modell':ok?'Det stämmer':'Titta på lösningen')+'</strong><p>'+esc(x.model)+'</p></div><p><strong>Varför:</strong> '+esc(x.why)+'</p>'+
  (x.kind==='open'&&textList(x.criteria).length?'<p class="tiny">Kontrollera ditt försök själv. Öppna svar får inget automatiskt betyg.</p><ul>'+x.criteria.map(y=>'<li>'+esc(y)+'</li>').join('')+'</ul>':'')+'</section>':'';
 return '<section id="work" class="panel"><p class="eyebrow">Träna · '+esc(lesson?.title||'Blandat')+'</p><h2 tabindex="-1">'+esc(x.prompt)+'</h2><div class="trace"><progress max="'+Object.keys(E).length+'" value="'+p.seen.length+'" aria-label="Visade uppgifter"></progress><span>'+p.seen.length+' av '+Object.keys(E).length+' visade</span></div>'+response+
  (x.help&&!done?details('Jag vill ha en ledtråd','<p>'+esc(x.help)+'</p>'):'')+facit+
  '<div class="actions">'+(done?btn('Nästa nya uppgift','next-question')+btn('Skriv min egen text','stage',2,'ghost'):btn(x.kind==='open'?'Se modell och jämför':'Kontrollera mitt svar','check-question')+btn('Hoppa till en annan uppgift','next-question','','link'))+'</div></section>';
}
function plan(){
 const t=T[data.topic];
 const opts='<option value="">Välj ett ämne om du vill</option>'+Object.values(T).map(x=>'<option value="'+esc(x.id)+'"'+(data.topic===x.id?' selected':'')+'>'+esc(x.title)+'</option>').join('');
 return details('Välj karaktär, datum och bokhändelse','<div class="fields">'+
  writeField('character','Vem skriver?','Erik Ponti, eller en annan karaktär enligt läraren.','Erik Ponti','text',90)+
  writeField('date','Datum i berättelsen','Utgå från avsnittet i boken. Om du är osäker, kolla med läraren.','Datum enligt avsnittet','text',90)+
  '<label class="field">Ämnesidé<select id="field-topic" data-field="topic">'+opts+'</select></label>'+
  (t?'<div class="tip"><strong>Idé att kontrollera i boken</strong><p>'+esc(t.event)+'</p><dl class="details-grid"><div><dt>Känsla och varför</dt><dd>'+esc(t.feeling)+': '+esc(t.reason)+'</dd></div><div><dt>Tanke</dt><dd>'+esc(t.thought)+'</dd></div><div><dt>Handling och följd</dt><dd>'+esc(t.action)+' '+esc(t.effect)+'</dd></div></dl><p class="tiny">Möjlig meningsstart: '+esc(t.start)+'</p></div>':'')+
  writeField('event','Vad händer faktiskt i boken?','En stödanteckning för dig. Den kommer inte med i Word.','Hitta en kort händelse du kan peka på.','textarea',1200)+
  writeField('page','Sida eller avsnitt (valfritt)','Skriv bara om du vet. Använd din egen utgåva.','Sida / avsnitt','text',90)+
  writeField('idea','Vad föreställer du dig att personen tänker?','Skriv gärna varför. Det är din tolkning, skild från händelsen.','Jag tror att karaktären … eftersom …','textarea',1200)+
  '</div>',planOpen);
}
function fieldbar(){
 const n=count();
 return '<div class="fieldbar"><output data-count data-valid="'+(n>=150&&n<=300)+'">'+n+' ord</output><span class="tiny">Mål: 150–300 · bara texten räknas</span></div><p class="tiny saved'+(saveIssue?' bad':'')+'" data-saved role="status">'+esc(statusText())+'</p>';
}
function write(){
 const i=data.part, q=PARTS[i];
 return '<section class="panel" id="work"><p class="eyebrow">Skriv · del '+(i+1)+' av 5</p><h2 tabindex="-1">'+q.title+'</h2><p>'+q.question+'</p>'+
  (i===0?plan():'')+
  writeField('parts','Dina ord','Mallen är ett stöd. Du behöver inte skriva i alla fem delar.',q.start,'textarea',4200,i)+fieldbar()+
  details('Om det är svårt att börja','<p><b>Meningsstart:</b> '+q.start+'</p><p>'+q.check+'</p>')+
  (i!==0?plan():'')+
  '<div class="actions">'+(i<PARTS.length-1?btn('Nästa skrivdel','part',i+1):btn('Kontrollera min text','stage',3))+
  (i?btn('Förra skrivdelen','part',i-1,'ghost'):'')+(i<PARTS.length-1?btn('Se hela utkastet','stage',3,'link'):'')+'</div></section>';
}
function review(){
 const n=count(), inside=n>=150&&n<=300,ps=currentText();
 const countNote=n<150?'Du är '+(150-n)+' ord från 150. Lägg till varför personen reagerade eller vad reaktionen ledde till.':n>300?'Texten är '+(n-300)+' ord över gränsen. Stryk det som berättar samma sak igen.':'Texten är inom lärarens ordgräns.';
 const preview='<div class="preview" aria-label="Förhandsvisning i Times New Roman 12"><h3>Dagboksinlägg</h3>'+(data.date.trim()?'<p>'+esc(data.date.trim())+'</p>':'')+(ps.length?ps.map(p=>'<p>'+esc(p)+'</p>').join(''):'<p class="tiny">Du har inte skrivit något ännu.</p>')+'</div>';
 return '<section class="panel" id="work"><p class="eyebrow">Kontrollera · före inlämning</p><h2 tabindex="-1">Läs ditt utkast</h2><div class="notice '+(inside?'ok':'warn')+'"><p>'+esc(countNote)+'</p></div>'+fieldbar()+preview+
  '<div class="actions">'+btn('Hämta Word-fil','download','',ps.length?'':'ghost')+btn('Kopiera text','copy','','ghost')+btn('Fortsätt skriva','stage',2,'link')+'</div>'+
  '<p class="tiny">Word-filen är redigerbar och har Times New Roman, 12 punkter. Kopiering ger vanlig text; välj typsnitt och storlek i Word.</p>'+
  details('Kontrollera i din egen takt',CHECKS.map(([id,label,desc])=>'<label class="check"><input type="checkbox" data-check="'+id+'"'+(data.checks[id]?' checked':'')+'><span><b>'+label+'</b><br><span class="tiny">'+desc+'</span></span></label>').join(''))+
  (!data.date.trim()?'<p class="tiny">Datum saknas. Utgå från din bok och lägg till det innan du lämnar in.</p><div class="actions">'+btn('Lägg till datum','date','','ghost')+'</div>':'')+
  teacher()+'</section>';
}
function header(){
 const stage=data.stage, large=stage===0&&data.lesson===0;
 const hero=large?'<section class="hero"><p class="eyebrow">Skrivverkstad · Ondskan</p><h1>Dagboksinlägg</h1><p>En dag ur en karaktärs liv, berättad med dina egna ord.</p><div class="meta"><span>150–300 ord</span><span>En sak i taget</span></div></section>':'<div class="legend"><span>Dagboksinlägg · Ondskan</span><span>Svenska åk 8</span></div>';
 return hero+'<nav class="steps" aria-label="Skrivverkstadens delar">'+STAGES.map((x,i)=>'<button type="button" data-a="stage" data-v="'+i+'"'+(stage===i?' aria-current="step"':'')+'><b aria-hidden="true">'+(i+1)+'</b>'+x+'</button>').join('')+'</nav>';
}
function render(focus=false){
 if(!data)return;
 const view=[learn,exercise,write,review][data.stage];
 const old=transient;transient='';
 app.innerHTML=header()+(old?'<div class="notice" role="status">'+esc(old)+'</div>':'')+view()+
  '<div class="legend"><span>Din text sparas inte i molnet.</span><a href="./#/studio/sv">Till Svenska</a></div>';
 if(focus){
  window.scrollTo(0,0);
  document.querySelector('#work h1, #work h2')?.focus({preventScroll:true});
 }
}
function goStage(stage,focus=null){
 data.stage=clamp(stage,3);planOpen=false;
 if(data.stage===1&&(!data.pract.current||focus&&(E[data.pract.current]?.lesson!==focus||data.pract.last?.show)))chooseExercise(focus);
 persist();render(true);
}
function setAnswer(){
 const p=data.pract,x=E[p.current];if(!x)return null;
 if(p.last?.id!==x.id)p.last={id:x.id,correct:null,show:false,picks:[],open:''};
 return p.last;
}
async function clipboard(str){
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(str);return true;}}catch{}
 const tmp=document.createElement('textarea');tmp.value=str;tmp.setAttribute('readonly','');tmp.className='copytemp';document.body.appendChild(tmp);tmp.select();
 let ok=false;try{ok=document.execCommand('copy');}catch{}tmp.remove();return ok;
}
async function exportOrCopy(action){
 if(!safeScope()||!currentText().length){transient='Skriv minst en mening först.';render();return;}
 const title='Dagboksinlägg', date=data.date.trim(), paragraphs=currentText();
 if(action==='copy'){
  const ok=await clipboard([title,date,...paragraphs].filter(Boolean).join('\n\n'));
  if(!safeScope())return;
  transient=ok?'Texten kopierades. Välj Times New Roman 12 om du klistrar in den i Word.':'Kopiering blockerades. Hämta Word-filen i stället.';
 } else {
  try{
   const bytes=Docx.build({title,date,paragraphs});
   const url=URL.createObjectURL(new Blob([bytes],{type:Docx.mimeType||'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
   const a=document.createElement('a');a.href=url;a.download='Dagboksinlägg.docx';document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),4000);
   transient='Word-filen skapades. Öppna den och kontrollera texten innan du lämnar in.';
  }catch{transient='Word-filen kunde inte skapas. Kopiera texten till Word i stället.';}
 }
 render();
}
app.addEventListener('input',ev=>{
 const el=ev.target,id=el.dataset?.field;
 if(!id&&!el.hasAttribute?.('data-practice-open'))return;
 if(!safeScope())return;
 if(el.hasAttribute('data-practice-open')){const a=setAnswer();if(a)a.open=el.value.slice(0,1800);}
 else if(id==='parts'){data.parts[clamp(Number(el.dataset.part),4)]=el.value.slice(0,4200);}
 else if(['character','event','idea','page','date','topic'].includes(id)){data[id]=el.value;}
 persist();
});
app.addEventListener('change',ev=>{
 const x=ev.target;if(!safeScope())return;
 if(x.dataset.field==='topic'){data.topic=Object.hasOwn(T,x.value)?x.value:'';planOpen=true;persist();render();document.getElementById('field-topic')?.focus();}
 if(CHECKS.some(row=>row[0]===x.dataset.check)){data.checks[x.dataset.check]=!!x.checked;persist();}
});
app.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-a]');if(!b||b.disabled||!safeScope())return;
 const act=b.dataset.a,v=b.dataset.v,n=Number(v);
 if(act==='stage'||act==='practice-lesson'){goStage(act==='stage'?n:1,act==='practice-lesson'?v:null);return;}
 if(act==='download'||act==='copy'){exportOrCopy(act);return;}
 if(act==='lesson'){data.lesson=clamp(n,LESSONS.length-1);persist();render(true);return;}
 if(act==='date'){data.stage=2;data.part=0;planOpen=true;persist();render(true);document.getElementById('field-date')?.focus();return;}
 if(act==='part'){data.part=clamp(n,PARTS.length-1);planOpen=false;persist();render(true);return;}
 if(act==='reset-questions'){
  if(!window.confirm('Börja om med samma uppgifter? Ditt utkast ändras inte.'))return;
  data.pract.seen=[];data.pract.current=null;data.pract.last=null;data.pract.answered=0;data.pract.correct=0;
  chooseExercise();persist();render(true);return;
 }
 if(act==='next-question'){chooseExercise();persist();render(true);return;}
 const p=data.pract,q=E[p.current];if(!q)return;
 const ans=setAnswer();if(!ans||ans.show)return;
 if(act==='pick'&&n>=0&&n<textList(q.options).length&&Number.isInteger(n)){
  ans.picks=q.kind==='order'?[...ans.picks,n]:[n];
  persist();render();app.querySelector(`[data-a=pick][data-v="${n}"]:not(:disabled)`)?.focus();return;
 }
 if(act==='undo-pick'){ans.picks.pop();persist();render();app.querySelector('[data-a=undo-pick]')?.focus();return;}
 if(act==='check-question'){
  if(q.kind==='open'&&!ans.open.trim()||q.kind==='choice'&&!ans.picks.length||q.kind==='order'&&ans.picks.length!==q.options.length){
   transient=q.kind==='open'?'Prova att skriva en kort mening först.':q.kind==='choice'?'Välj ett svar först.':'Välj ordning för alla delar först.';
   persist();render();app.querySelector(q.kind==='open'?'[data-practice-open]':'[data-a=pick]:not(:disabled)')?.focus();return;
  }
  ans.correct=q.kind==='choice'?ans.picks[0]===q.answer:q.kind==='order'?ans.picks.join(',')===q.order.join(','):null;
  ans.show=true;p.answered++;if(ans.correct===true)p.correct++;
  persist();render();app.querySelector('.answerstate')?.scrollIntoView({block:'nearest'});return;
 }
});
function initial(){
 try{document.documentElement.dataset.mode=localStorage.getItem('matteos.appearance.v1')==='dark'?'dark':'light';}catch{}
 if(!S||!C||!LESSONS.length){app.innerHTML='<section class="panel" id="work"><h1>Skrivverkstaden kunde inte laddas</h1><p>Kontrollera din uppkoppling och ladda om sidan.</p><a class="btn ghost" href="./#/studio/sv">Till Svenska</a></section>';return;}
 bindScope();
}
window.addEventListener('storage',e=>{
 if(e.key==='matteos.appearance.v1'){document.documentElement.dataset.mode=e.newValue==='dark'?'dark':'light';return;}
 bindScope();
});
window.addEventListener('pageshow',()=>{if(S&&C)bindScope();});
window.addEventListener('focus',()=>{if(S&&C)bindScope();});
window.addEventListener('matte-study-status',()=>{if(S&&C)bindScope();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&C)bindScope();});
initial();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
