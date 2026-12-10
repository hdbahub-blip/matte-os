/* Dagboksstudion v4 — guidance and local-first school drafts. */
(function(){
'use strict';
const q=(id)=>document.getElementById(id);
const {MODEL,MODEL_LABELS,lessons,writer,checks}=window.DiaryGuide;
const Local=window.DiaryLocal, Old=window.MODiaryStore;
const limit=Local.limit;
const names=['home','learn','write','review'];
const pages=Object.fromEntries(names.map(name=>[name,q(name)]));
const field=q('writing'), dateField=q('story-date');
const bounded=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const clean=(value,max=limit)=>typeof value==='string'?value.slice(0,max):'';
const count=(value)=>(value.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu)||[]).length;
let state=Local.blank(), identity=null, token=null, conflict=false;
const draft=()=>state.parts.filter(x=>x.trim()).map(x=>x.trim()).join('\n\n');
const ownParagraphs=()=>draft().split(/\n(?:\s*\n)+|\r?\n/).map(x=>x.trim()).filter(Boolean);
const text=(tag,value,className)=>{
  const e=document.createElement(tag);e.textContent=value;
  if(className)e.className=className;
  return e;
};
const button=(label,cls)=>{const b=text('button',label,cls);b.type='button';return b;};
const scope=()=>Local.scope(window,Old);
const signedId=()=>identity?.kind==='learner'?identity.key.split('.').at(-1):'';
const ownCloud=id=>!!id&&signedId()===id&&scope().key===identity?.key&&!conflict;
const sync=window.DiarySync?.connect(window,{
 get:()=>ownCloud(signedId())?{id:signedId(),state,token}:null,
 current:ownCloud,
 apply(id,expected,body){
  if(!ownCloud(id)||expected!==token)return false;
  const previous=state;
  const parts=['start','body','end'].map(k=>body.parts[k]);
  state={...state,parts,date:body.date,checks:body.checks,answers:body.progress.answers,
   lesson:state.mode==='home'?body.progress.lesson:state.lesson,
   part:state.mode==='home'?body.progress.part:state.part};
  if(!save(false)){state=previous;return false;}
  if(state.mode==='write'){
   const next=parts[state.part];
   if(field.value!==next){
    const from=field.selectionStart,to=field.selectionEnd;
    field.value=next;
    if(document.activeElement===field)field.setSelectionRange(Math.min(from,next.length),Math.min(to,next.length));
   }
   wordCount();
  }else if(state.mode==='review'){
   renderReview();
  }else if(state.mode==='home')renderHome();
  return true;
 }
});
function showBlocked(result){
  state=Local.blank();identity=null;token=null;conflict=false;
  field.value='';dateField.value='';q('paper-body').replaceChildren();q('paper-date').textContent='';
  q('older-notes-content').replaceChildren();
  Object.values(pages).forEach(p=>p.hidden=true);
  q('diary-nav').hidden=true;q('draft-conflict').hidden=true;
  const messages={
    choose:['Välj årskurs 8 först','Välj årskurs 8 i Matte OS och öppna Svenska igen. Då hamnar utkastet på rätt profil.'],
    grade:['För årskurs 8','Den här skoluppgiften finns bara i Svenska för årskurs 8. Inga utkast har öppnats.'],
    account:['Öppna rätt elevkonto','Vi kan inte bekräfta vem som använder appen. Tidigare utkast ligger kvar och visas inte här.'],
    storage:['Lokal lagring är inte tillgänglig','Tillåt lokal lagring för Matte OS. Inga tidigare utkast har ändrats.'],
    draft:['Utkastet kunde inte öppnas','Det gamla utkastet har inte skrivits över. Öppna Matte OS igen innan du försöker på nytt.'],
  };
  const msg=messages[result.reason]||messages.account;
  q('blocked-title').textContent=msg[0];q('blocked-note').textContent=msg[1];q('blocked').hidden=false;
}
function bind(initial=false,force=false){
  const next=scope();
  if(!next.ok){showBlocked(next);return false;}
  if(identity?.key===next.key&&!force)return true;
  const data=Local.load(window,Old,next);
  if(!data.ok){showBlocked(data);return false;}
  identity=next;token=data.token;state=data.state;conflict=false;
  field.value='';dateField.value='';q('draft-conflict').hidden=true;
  q('blocked').hidden=true;q('diary-nav').hidden=false;
  if(initial&&location.hash&&location.hash!=='#app')applyHash(location.hash);
  history.replaceState(null,'',hashFor());
  render(false);
  return true;
}
function allowed(){
  const personal=scope();
  if(personal.ok&&identity?.key===personal.key)return true;
  bind(false);
  return false;
}
function save(schedule=true){
  if(!allowed())return false;
  const result=Local.save(window,Old,identity,state,token);
  if(result.ok){token=result.token;if(schedule&&signedId())sync?.poke();}
  if(result.reason==='account'){bind(false);return false;}
  if(result.reason==='conflict'){conflict=true;q('draft-conflict').hidden=false;}
  q('save-note').textContent=result.ok?'Utkastet sparas automatiskt.':
    conflict?'Nyare utkast finns i en annan flik. Ladda ner dina egna ändringar som Word-utkast om du vill behålla dem separat.':
    'Kunde inte spara på enheten. Behåll sidan öppen och ladda ner ett Word-utkast innan du stänger.';
  q('save-note').classList.toggle('failed',!result.ok);
  return result.ok;
}
function meter(id,step,total){
  q(id).replaceChildren(...Array.from({length:total},(_,i)=>text('span','',i===step?'here':i<step?'done':'')));
}
function wrapCard(title,body,cls='teach-card'){
  const card=text('section','',cls);
  card.append(text('h2',title),text('p',body));
  return card;
}
function renderPractice(data){
  const card=text('section','','practice');
  card.append(text('h2','Prova ett knep'),text('p',data.question,'prompt'));
  const opts=text('div','','options'), feedback=text('p','','reply');
  feedback.setAttribute('role','status');
  const bs=data.choices.map((choice,i)=>{
    const b=button(choice,i===data.correct?'correct':'');
    b.addEventListener('click',()=>{
      if(!allowed())return;state.answers[state.lesson]=i; save(); update();
    });
    return b;
  });
  const update=()=>{
    const chosen=state.answers[state.lesson],yes=chosen===data.correct;
    bs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
    feedback.hidden=chosen===null;
    feedback.classList.toggle('try',!yes&&chosen!==null);
    feedback.textContent=chosen===null?'':yes?'Precis. '+data.why:'Titta på skillnaden: '+data.why;
  };
  opts.append(...bs);card.append(opts,feedback);update();return card;
}
function renderModel(){
  const paper=text('article','','paper');
  paper.append(text('h2','Dagboksinlägg'),text('p','12 september · påhittat exempeldatum','paper-date'));
  MODEL.forEach((paragraph,i)=>{
    const item=text('div','','annotated');
    item.append(text('em',MODEL_LABELS[i][0]+' · '+MODEL_LABELS[i][1]),text('p',paragraph));
    paper.append(item);
  });
  const modelCheck=text('section','','teach-card');
  modelCheck.append(text('h2','Min kontroll före inlämning'));
  const ul=text('ul','','guard-list');
  [
    ['Innehåll','Ankomsten är hämtad ur handlingen. Väskdetaljen och de privata tankarna är skapade i övningsexemplet.'],
    ['Textstruktur','Datum först. Alla tre styckena handlar om samma dag.'],
    ['Språk och stil','Jag-form, tydliga punkter och sambandsord som ”men” och ”samtidigt”.'],
    ['Helhet','Slutet återvänder till att börja om. Inlägget låter som något Erik skriver för sig själv.'],
  ].forEach(([name,body])=>{const li=text('li','');li.append(text('b',name+': '),document.createTextNode(body));ul.append(li);});
  modelCheck.append(ul);
  return [paper,text('p',count(MODEL.join(' '))+' ord utan rubrik och datum. Ett övningsexempel, inte citat ur boken eller text att lämna in.','model-note'),modelCheck];
}
function renderLearn(){
  const step=state.lesson,item=lessons[step];
  q('learn-step').textContent='LÄR DIG · '+(step+1)+' AV '+lessons.length;
  meter('learn-meter',step,lessons.length);
  q('learn-title').textContent=item.title;
  q('learn-lead').textContent=item.lead;
  const cards=item.model?renderModel():item.sections.map(([t,b])=>wrapCard(t,b));
  if(item.scenes){
    const choices=text('details','','teach-card more-scenes');
    choices.append(text('summary','Fler scener att leta efter i boken'));
    for(const [t,b] of item.scenes)choices.append(wrapCard(t,b,'scene'));
    cards.push(choices);
  }
  if(item.trial)cards.push(renderPractice(item.trial));
  q('learn-body').replaceChildren(...cards);
  q('learn-next').textContent=item.model?'Skriv min egen text':'Nästa steg';
}
function sentenceKit(){
  const kit=text('div','','sentence-kit');
  kit.append(text('h2','Testa två meningar med egna ord'));
  const linkLabel=text('label','Vad vill du visa?');
  const select=document.createElement('select');select.id='help-link';linkLabel.htmlFor=select.id;
  for(const [rel,name] of [['orsak','En orsak · för att'],['krock','Två saker som krockar · men']]){
    const opt=text('option',name);opt.value=rel;select.append(opt);
  }
  const firstLabel=text('label','Första tanken');
  const secondLabel=text('label','Vad är anledningen?');
  function bit(id,hint,label){
    const input=document.createElement('input');input.type='text';input.id=id;input.maxLength=180;input.autocomplete='off';input.placeholder=hint;label.htmlFor=id;return input;
  }
  const first=bit('help-first','Jag gick undan',firstLabel);
  const second=bit('help-second','jag behövde tänka',secondLabel);
  const outcome=text('p','Din övningsmening visas här. Den ändrar inte ditt utkast.','micro');
  outcome.setAttribute('role','status');
  const clean=x=>x.trim().replace(/[.?!,:;]+$/,'').trimEnd();
  function show(){
    const causes=select.value==='orsak';
    secondLabel.textContent=causes?'Vad är anledningen?':'Vad krockar med första tanken?';
    second.placeholder=causes?'jag behövde tänka':'jag ville egentligen stanna';
    const a=clean(first.value).replace(/^./,ch=>ch.toLocaleUpperCase('sv-SE'));
    const b=clean(second.value).replace(/^(Jag|Du|Han|Hon|Hen|Vi|Ni|De)(?=\s|$)/,w=>w.toLocaleLowerCase('sv-SE'));
    outcome.textContent=a&&b?a+(causes?' för att ':', men ')+b+'.':'Din övningsmening visas här. Den ändrar inte ditt utkast.';
  }
  [first,second].forEach(f=>f.addEventListener('input',show));select.addEventListener('change',show);
  kit.append(linkLabel,select,firstLabel,first,secondLabel,second,outcome);
  return kit;
}
let helpOpen=false;
function renderWrite(){
  const i=state.part,item=writer[i];
  q('write-step').textContent='SKRIV · '+(i+1)+' AV '+writer.length;
  meter('write-meter',i,writer.length);
  q('write-title').textContent=item.title;
  q('write-goal').textContent=item.goal;
  q('write-example').replaceChildren(text('strong','Så kan det låta i exemplet'),text('p',item.example));
  q('migration').hidden=!state.imported||i!==0;
  const notes=(state.notes||[]).filter(pair=>pair[1]);
  q('older-notes').hidden=!notes.length||i!==0;
  q('older-notes-content').replaceChildren(...notes.map(([title,value])=>{
    const p=text('p','');p.append(text('b',title+': '),document.createTextNode(value));return p;
  }));
  field.value=state.parts[i];
  field.placeholder=item.placeholder;
  q('write-help').textContent=i===0?'Jag kommer inte på hur jag ska börja':i===1?'Hjälp mig att bygga en mening':'Hjälp mig att hitta ett slut';
  q('write-help').setAttribute('aria-expanded','false');
  q('write-help-body').hidden=true;
  const ul=text('ul','');
  item.help.forEach(([label,body])=>{const li=text('li','');li.append(text('b',label+': '),document.createTextNode(body));ul.append(li);});
  q('write-help-body').replaceChildren(ul,...(i===1?[sentenceKit()]:[]));
  helpOpen=false;
  q('write-back').textContent=i?'Förra stycket':'Till uppgiften';
  q('write-next').textContent=i===writer.length-1?'Granska min text':'Nästa stycke';
  wordCount();
}
function wordCount(){
  q('write-count').textContent=count(draft())+' ord totalt';
}
function renderCheckList(){
  const host=q('check-list');
  host.replaceChildren(...checks.map(([name,body,tip],i)=>{
    const wrapper=text('div','','check');
    const box=document.createElement('input');box.type='checkbox';box.id='check-'+i;box.checked=state.checks[i];
    const label=text('label','');label.htmlFor=box.id;label.append(text('b',name),text('small',body));
    const guide=text('p',tip,'check-tip');
    box.addEventListener('change',()=>{if(!allowed())return;state.checks[i]=box.checked;save();updateReview();});
    wrapper.append(box,label,guide);return wrapper;
  }));
}
function updateReview(){
  const n=count(draft()), hasDate=!!state.date.trim();
  const status=n<150?'Du behöver fortfarande '+(150-n)+' ord för att nå 150. Lägg till en orsak eller en tanke från dagen.':n>300?'Texten är '+(n-300)+' ord över gränsen. Stryk det som inte hör till dagen.':'Texten är inom ordgränsen.';
  q('review-stats').textContent=n+' ord av 150–300. '+status+(!hasDate?' Skriv också ett datum.':'');
  q('paper-date').textContent=hasDate?state.date:'[Ditt datum]';
  q('download').disabled=!draft().trim();
  q('download').textContent=hasDate&&n>=150&&n<=300&&state.checks.every(Boolean)?'Ladda ner Word-dokument':'Ladda ner Word-utkast';
}
function renderReview(){
  dateField.value=state.date;
  q('paper-body').replaceChildren(...(ownParagraphs().length?ownParagraphs().map(p=>text('p',p)):[text('p','Dina stycken visas här när du har skrivit.','micro')]));
  renderCheckList();updateReview();
  q('download-note').textContent='Du lämnar själv in dokumentet via skolans plattform.';
}
function renderHome(){
  q('home-write').textContent=draft()?'Fortsätt skriva':'Skriv min egen text';
  q('home').querySelector('[data-nav=learn]').textContent=state.lesson?'Fortsätt genomgången':'Visa steg för steg';
}
const headingIds={home:'home-title',learn:'learn-title',write:'write-title',review:'review-title'};
const hashFor=()=>state.mode==='home'?'#start':state.mode==='learn'?'#lar-'+(state.lesson+1):state.mode==='write'?'#skriv-'+(state.part+1):'#granska';
function applyHash(hash){
  const m=String(hash).match(/^#(lar|skriv)-(\d+)$/);
  if(m){
    state.mode=m[1]==='lar'?'learn':'write';
    if(state.mode==='learn')state.lesson=bounded(Number(m[2])-1,lessons.length-1);
    else state.part=bounded(Number(m[2])-1,writer.length-1);
  }else if(hash==='#granska')state.mode='review';
  else if(hash==='#start')state.mode='home';
}
function render(focus){
  Object.entries(pages).forEach(([name,page])=>{page.hidden=name!==state.mode;});
  document.querySelectorAll('nav [data-nav]').forEach(n=>{
    if(n.dataset.nav===state.mode||state.mode==='review'&&n.dataset.nav==='write')n.setAttribute('aria-current','page');
    else n.removeAttribute('aria-current');
  });
  ({home:renderHome,learn:renderLearn,write:renderWrite,review:renderReview})[state.mode]();
  save();
  if(focus){
    window.scrollTo(0,0);
    q(headingIds[state.mode]).focus({preventScroll:true});
  }
}
function go(mode,step,record=true){
  if(!allowed())return;
  state.mode=mode;
  if(mode==='learn'&&step!==undefined)state.lesson=bounded(step,lessons.length-1);
  if(mode==='write'&&step!==undefined)state.part=bounded(step,writer.length-1);
  if(record&&location.hash!==hashFor())history.pushState(null,'',hashFor());
  render(true);
}
document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.nav)));
q('learn-back').addEventListener('click',()=>state.lesson?go('learn',state.lesson-1):go('home'));
q('learn-next').addEventListener('click',()=>state.lesson===lessons.length-1?go('write'):go('learn',state.lesson+1));
q('write-back').addEventListener('click',()=>state.part?go('write',state.part-1):go('home'));
q('write-next').addEventListener('click',()=>state.part===writer.length-1?go('review'):go('write',state.part+1));
q('write-help').addEventListener('click',()=>{
  helpOpen=!helpOpen;
  q('write-help').setAttribute('aria-expanded',String(helpOpen));
  q('write-help-body').hidden=!helpOpen;
});
field.addEventListener('input',()=>{
  if(!allowed())return;
  state.parts[state.part]=field.value;
  state.checks=[false,false,false,false];
  save();wordCount();
});
q('edit-text').addEventListener('click',()=>go('write'));
dateField.addEventListener('input',()=>{
  if(!allowed())return;
  state.date=clean(dateField.value,100);
  if(state.checks[1]){state.checks[1]=false;q('check-1').checked=false;}
  save();updateReview();
});
q('download').addEventListener('click',()=>{
  if(!allowed())return;
  const paragraphs=ownParagraphs();if(!paragraphs.length)return;
  let url;
  try{
    const doc=window.MODiaryDocx;
    const bytes=doc.build({title:'Dagboksinlägg',date:state.date.trim()||'[Fyll i datum]',paragraphs});
    url=URL.createObjectURL(new Blob([bytes],{type:doc.mimeType}));
    const download=document.createElement('a');download.href=url;download.download='Dagboksinlagg.docx';
    document.body.append(download);download.click();download.remove();
    q('download-note').textContent='Öppna Word-filen när den har sparats. Du lämnar själv in den via skolans plattform.';
  }catch{
    q('download-note').textContent='Word-filen kunde inte laddas ner. Markera texten i förhandsvisningen och kopiera den till Word om du vill.';
  }finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),20000);}
});
q('read-latest').addEventListener('click',()=>bind(false,true));
function setAppearance(){
 try{document.documentElement.dataset.mode=localStorage.getItem('matteos.appearance.v1')==='dark'?'dark':'light';}
 catch{}
}
window.addEventListener('popstate',()=>{if(allowed()){applyHash(location.hash||'#start');render(true);}});
window.addEventListener('storage',e=>{
 if(e.key==='matteos.appearance.v1'){setAppearance();return;}
 if(e.key===null||e.key==='matteos-study-auth-v1'||e.key==='matteos.study.workspace-owner.v1'||
  e.key==='matteos.study.identity.v1'||e.key==='matteos.v5'||e.key==='matteos.larande.v1'){
  resume();return;
 }
 if(identity?.key===e.key&&e.newValue!==token){conflict=true;q('draft-conflict').hidden=false;}
});
function resume(){
 if(bind(false)&&signedId())sync?.poke(100);
}
window.addEventListener('pageshow',resume);
window.addEventListener('focus',resume);
window.addEventListener('online',resume);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
setInterval(()=>{if(!document.hidden&&ownCloud(signedId()))sync?.poke(100);},20000);
setAppearance();
bind(true);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
