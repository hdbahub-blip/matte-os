/* Matte OS · One page to read, one step to write. Drafts are isolated in this tab;
 * there is no persistence, submission, telemetry or automatic assessment here. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;root.MOL_WRITING=api;})(typeof window!=='undefined'?window:globalThis,function(root){
'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cards=(lang)=>lang==='en'?(root.MOL_WRITING_EN||{}):(root.MOL_WRITING_SV||{});
const get=(lang,id)=>Object.prototype.hasOwnProperty.call(cards(lang),id)?cards(lang)[id]:null;
function choicesFor(lang,id,d){
 const names=lang==='sv'&&id==='sv-skriva-argument'?root.MOL_WRITING_UNIFORMS:null;
 return Array.isArray(names)&&names.length&&names.every(m=>m.parts?.length===d.parts.length)?[...names,{...d,name:d.topic}]:[];
}
function chosen(base,variants,n){
 if(!variants.length)return base;
 const model=variants[n]||variants[0],topics=[];
 for(const a of variants)for(const t of a.topics||[])if(!topics.some(x=>x.name===t.name))topics.push(t);
 return {...model,title:base.title,purpose:base.purpose,topics};
}

const color=i=>'wb-tone-'+(i%5);
const rt=(lang,id)=>'#/studio/'+lang+'/write/'+encodeURIComponent(id);
const texts={
 sv:{example:'Lär dig',write:'Skriv själv',speech:'Presentera',home:'Alla skrivtyper',kind:'Skrivverkstad',sample:'Helt exempel',sampleLead:'Läs texten. Etiketterna visar vad varje del gör.',swap:'Läs utan markeringar',mark:'Visa markeringar',start:'Använd ett eget ämne',topic:'Välj ämne',custom:'Mitt eget ämne',customLabel:'Vad vill du skriva om?',customPlaceholder:'Till exempel: sovmorgon i skolan',stage:'Del',of:'av',stepLabel:'Tänk så här',suggestion:'Idé för ämnet',support:'Visa exempel och mening att börja med',starter:'Du kan börja så här',piece:'Dina ord',placeholder:'Börja med en mening …',next:'Nästa del',back:'Föregående',finish:'Läs ihop texten',joined:'Läs och förbättra din text',check:'Kolla texten en gång',draftNote:'Texten finns bara i den här fliken. Ladda ner den om du vill behålla den.',download:'Ladda ner texten',change:'Ändra en del',additional:'Om du vill gå ett steg längre',vocab:'Bra ord att kunna',speechModel:'Så kan presentationen låta',notes:'Stödord, inte hela manuset',ownNotes:'Gör egna stödord',notesPrompt:'Skriv bara några ord per del. Använd dem när du övar, så slipper du läsa hela texten.',rehearse:'Prova med din egen text',asSpeech:'Säg ditt huvudbudskap med en mening. Välj en detalj från varje viktig del. Öva högt och pausa mellan delarna.',empty:'Här hamnar dina delar när du skriver. Du kan börja med vilken del du vill.',topicHint:'Ämnet ändrar inte det du har skrivit. Du väljer själv vad som följer med.',skip:'Du får hoppa över en del och komma tillbaka.',modelTitle:'Modelltext',chooseModel:'Välj exempeltext',sentence:'Skriv ett kort svar',savedFile:'Nedladdningen startades.'},
 en:{example:'Learn',write:'Write your own',speech:'Present',home:'All writing types',kind:'Writing studio',sample:'Full example',sampleLead:'Read the text. The labels show what each part does.',swap:'Read without labels',mark:'Show labels',start:'Try your own topic',topic:'Choose a topic',custom:'My own topic',customLabel:'What do you want to write about?',customPlaceholder:'For example: a later start at school',stage:'Part',of:'of',stepLabel:'Think about this',suggestion:'An idea for this topic',support:'Show example and sentence starter',starter:'You could start like this',piece:'Your words',placeholder:'Start with one sentence …',next:'Next part',back:'Previous',finish:'Read your whole text',joined:'Read and improve your text',check:'Check your text once',draftNote:'This draft stays in this tab. Download it if you want to keep it.',download:'Download text',change:'Change a part',additional:'If you want a challenge',vocab:'Useful words',speechModel:'What a talk can sound like',notes:'Use notes, not a script',ownNotes:'Make your own speaking notes',notesPrompt:'Write just a few words for each part. Use these when you practise instead of reading the whole text.',rehearse:'Try this with your own text',asSpeech:'Say your main point in one sentence. Pick a detail from each important part. Practise aloud and pause between parts.',empty:'Your writing will appear here. You can start with any part.',topicHint:'Changing the topic keeps what you have already written.',skip:'You can skip a part and come back.',modelTitle:'Model text',chooseModel:'Choose a model text',sentence:'Write a short answer',savedFile:'The download has started.'}
};
const owner=()=>{const p=root.MO_STUDY?.profile?.()||root.MO_STUDY?.offlineProfile?.();return p?.role==='learner'?String(p.user_id||'')+':'+String(p.grade||''):'local';};
let scope='',active=null;
const memory=new Map();
function clear(){memory.clear();active=null;}
function current(lang,grade,id,data){
 const auth=owner(),s=auth+'|'+grade;
 if(scope!==s){clear();scope=s;}
 const key=lang+':'+id;
 if(!memory.has(key))memory.set(key,{view:'model',marked:true,step:0,topic:-1,model:0,own:'',draft:data.parts.map(()=>''),checks:new Set(),speechNotes:[],entry:''});
 active={data,key,auth,grade,lang,id,ui:memory.get(key)};return active.ui;
}
function routeIsActive(){const hash=root.location?.hash||'';return active && (hash===rt(active.lang,active.id)||hash===rt(active.lang,active.id)+'/presentera'||hash==='#/studio/'+active.lang+'/unit/'+encodeURIComponent(active.id)) && owner()===active.auth && (!root.MOL_ACTIVE||root.MOL_ACTIVE()===active.grade);}
const list=(lang)=>Object.entries(cards(lang)).filter(([,v])=>v?.parts?.length).map(([id,v])=>({id,title:v.title,purpose:v.purpose}));
const mode=(isSv,t)=>isSv?t[0]:t[1];
const button=(text,action,style='',value='')=>'<button type="button" class="wb-button '+style+'" data-wb="'+action+'"'+(value===''?'':' data-value="'+esc(value)+'"')+'>'+esc(text)+'</button>';
function nav(t,u,hasSpeech){
 const options=[['model',t.example],['write',t.write],...(hasSpeech?[['speech',t.speech]]:[])];
 return '<nav class="wb-tabs" aria-label="'+esc(t.kind)+'">'+options.map(([id,label])=>'<button type="button" data-wb="view" data-value="'+id+'" '+(u.view===id||u.view==='review'&&id==='write'?'aria-current="page"':'')+'>'+esc(label)+'</button>').join('')+'</nav>';
}
function link(lang,grade,id,title){
 return '<a class="wb-genre" href="'+rt(lang,id)+'"><span class="wb-genre-title">'+esc(title)+'</span><span class="wb-arrow" aria-hidden="true">›</span></a>';
}
function catalog(lang,grade,existing=[]){
 const t=texts[lang],sv=lang==='sv', named=new Set(existing.map(x=>x.id));
 const extra=list(lang).filter(x=>!named.has(x.id)&&!/^(sv-tala-|en-talk-)/.test(x.id));
 const ordered=existing.slice().sort((a,b)=>Number(/argument|argue/.test(b.id))-Number(/argument|argue/.test(a.id)));
 const items=[...ordered.map(x=>({...x,title:get(lang,x.id)?.title||x.title})),...extra];
 return '<div class="ls-root wb" data-ls-screen="writing-list" lang="'+lang+'"><a class="ls-back" href="#/studio/'+lang+'">‹ '+(sv?'Alla svenskamoment':'All English skills')+'</a>'
 +'<header class="wb-head"><p class="wb-kicker">'+esc(sv?'Läs ett exempel först':'Read an example first')+'</p><h1>'+esc(t.kind)+'</h1><p>'+esc(sv?'Välj texten du ska skriva. Läs ett helt exempel och få hjälp med ditt eget ämne.':'Choose what you need to write. Read a full example and get help with your own topic.')+'</p></header>'
 +'<div class="wb-genre-list">'+items.map(x=>link(lang,grade,x.id,x.title)).join('')+'</div></div>';
}
function modelPicker(t,u,variants){
 return variants.length>1?'<div class="wb-topic wb-model-picker"><label for="wb-model">'+esc(t.chooseModel)+'</label><select id="wb-model">'+variants.map((m,i)=>'<option value="'+i+'"'+(i===u.model?' selected':'')+'>'+esc(m.name)+'</option>').join('')+'</select></div>':'';
}
function example(d,t,u,variants){
 return '<section class="wb-pane" aria-labelledby="wb-focus">'+modelPicker(t,u,variants)+'<div class="wb-pane-head"><div><p class="wb-kicker">'+esc(t.sample)+'</p><h2 id="wb-focus" tabindex="-1">'+esc(d.modelTitle)+'</h2><p>'+esc(u.marked?t.sampleLead:'')+'</p></div></div>'
 +'<article class="wb-paper" aria-label="'+esc(t.modelTitle)+'">'+d.parts.map((p,i)=>'<section class="wb-part '+(u.marked?color(i):'wb-unmarked')+'">'
 +(u.marked?'<div class="wb-part-label"><span>'+String(i+1).padStart(2,'0')+'</span><h3>'+esc(String(p.label).replace(/^\d+\.\s*/,''))+'</h3></div>':'')
 +'<p class="wb-text">'+esc(p.text)+'</p>'+(u.marked?'<p class="wb-why">'+esc(p.why)+'</p>':'')+'</section>').join('')+'</article>'
 +'<div class="wb-actions">'+button(t.start,'view','wb-primary','write')+button(u.marked?t.swap:t.mark,'mark','wb-quiet')+'</div>'
 +(d.glossary?.length?'<details class="wb-detail"><summary>'+esc(t.vocab)+'</summary><dl>'+d.glossary.map(x=>'<div><dt>'+esc(x.term)+'</dt><dd>'+esc(x.meaning)+'</dd></div>').join('')+'</dl></details>':'')+'</section>';
}
function write(d,t,u,sv){
 const i=u.step,p=d.parts[i],idea=d.topics?.[u.topic]?.ideas?.[i];
 return '<section class="wb-pane" aria-labelledby="wb-focus"><div class="wb-topic">'+(d.topics?.length?'<label for="wb-topic">'+esc(t.topic)+'</label><select id="wb-topic"><option value="-1"'+(u.topic<0?' selected':'')+'>'+esc(t.custom)+'</option>'+ d.topics.map((q,j)=>'<option value="'+j+'"'+(u.topic===j?' selected':'')+'>'+esc(q.name)+'</option>').join('')+'</select>':'')
 +(u.topic<0?'<label for="wb-own">'+esc(t.customLabel)+'</label><input id="wb-own" maxlength="120" type="text" value="'+esc(u.own)+'" placeholder="'+esc(t.customPlaceholder)+'">':'')+'</div>'
 +'<div class="wb-step-list" aria-label="'+esc(t.stage)+'">'+d.parts.map((q,j)=>'<button type="button" title="'+esc(q.label)+'" aria-label="'+esc(q.label)+'" data-wb="step" data-value="'+j+'" '+(i===j?'aria-current="step"':'')+'>'+String(j+1).padStart(2,'0')+'</button>').join('')+'</div>'
 +'<section class="wb-builder '+color(i)+'"><p class="wb-kicker">'+esc(t.stage+' '+(i+1)+' '+t.of+' '+d.parts.length)+'</p><h2 tabindex="-1" id="wb-focus">'+esc(String(p.label).replace(/^\d+\.\s*/,''))+'</h2><p class="wb-how">'+esc(p.ask)+'</p>'
 +(u.topic<0?'<p class="wb-own-context" id="wb-own-context"'+(u.own.trim()?'':' hidden')+'><strong>'+esc(sv?'Ditt ämne: ':'Your topic: ')+'</strong><span id="wb-own-value">'+esc(u.own.trim())+'</span></p>':'')
 +(idea?'<p class="wb-idea"><strong>'+esc(t.suggestion)+'</strong><br>'+esc(idea)+'</p>':'')
 +'<details class="wb-detail"><summary>'+esc(t.support)+'</summary><div class="wb-tip"><p>'+esc(p.text)+'</p><p><strong>'+esc(t.starter)+':</strong> '+esc(p.starter)+'</p></div></details>'
 +'<label class="wb-draft-label" for="wb-draft">'+esc(t.piece)+'</label><textarea id="wb-draft" rows="5" maxlength="5000" placeholder="'+esc(t.placeholder)+'">'+esc(u.draft[i])+'</textarea>'
 +'<div class="wb-actions">'+(i>0?button(t.back,'step','wb-quiet',i-1):'')+(i<d.parts.length-1?button(t.next,'step','wb-primary',i+1):button(t.finish,'view','wb-primary','review'))+'</div>'
 +'<p class="wb-note">'+esc(t.skip)+'</p></section>'
 +(i<d.parts.length-1?'<div class="wb-actions">'+button(t.finish,'view','wb-quiet','review')+'</div>':'')+'</section>';
}
function review(d,t,u){
 const any=u.draft.some(x=>x.trim());
 return '<section class="wb-pane" aria-labelledby="wb-focus"><h2 tabindex="-1" id="wb-focus">'+esc(t.joined)+'</h2>'
 +(any?'<article class="wb-paper wb-review">'+u.draft.filter(x=>x.trim()).map(x=>'<p class="wb-text">'+esc(x.trim())+'</p>').join('')+'</article>':'<p>'+esc(t.empty)+'</p>')
 +'<details class="wb-detail"><summary>'+esc(t.check)+'</summary><div class="wb-checks">'+d.checks.map((x,i)=>'<label><input type="checkbox" data-wb-check="'+i+'"'+(u.checks.has(i)?' checked':'')+'>'+esc(x)+'</label>').join('')+'</div></details>'
 +'<div class="wb-actions">'+button(t.change,'view',any?'wb-quiet':'wb-primary','write')+(any?button(t.download,'download','wb-primary'):'')+'</div>'
 +'<p class="wb-note">'+esc(t.draftNote)+'</p><p class="wb-note" id="wb-status" role="status"></p></section>';
}
function speech(d,t,u,lang,id){
 const sv=lang==='sv',arg=/argument|argue/.test(id),labels=arg?
  (sv?['Start och tes','Första skälet','Andra skälet','Motargument och svar','Slutbudskap']:['Opening and position','First reason','Second reason','Objection and response','Final message']):
  (sv?['Start','Första huvudpunkten','Andra huvudpunkten','Avslutning']:['Opening','First main point','Second main point','Conclusion']);
 return '<section class="wb-pane" aria-labelledby="wb-focus"><p class="wb-kicker">'+esc(t.speech)+'</p><h2 id="wb-focus" tabindex="-1">'+esc(t.speechModel)+'</h2><article class="wb-paper wb-review">'+d.speech.model.map(p=>'<p class="wb-text">'+esc(p)+'</p>').join('')+'</article>'
 +'<section class="wb-notes"><h3>'+esc(t.notes)+'</h3><ol>'+d.speech.notes.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ol><p>'+esc(d.speech.tip)+'</p></section>'
 +'<section class="wb-notes"><h3>'+esc(t.rehearse)+'</h3><p>'+esc(t.asSpeech)+'</p><details class="wb-detail"><summary>'+esc(t.ownNotes)+'</summary><div class="wb-tip wb-own-notes"><p>'+esc(t.notesPrompt)+'</p>'
 +labels.map((label,i)=>'<label for="wb-speech-'+i+'">'+esc(label)+'</label><input id="wb-speech-'+i+'" data-wb-note="'+i+'" maxlength="100" type="text" value="'+esc(u.speechNotes[i]||'')+'">').join('')+'</div></details><div>'+button(t.write,'view','wb-primary','write')+'</div></section></section>';
}
function render(lang,grade,id,fallback=null,forceSpeech=false){
 const t=texts[lang],base=get(lang,id)||fallback;if(!base?.parts?.length)return '';
 const variants=choicesFor(lang,id,base);
 const u=current(lang,grade,id,base),entry=root.location?.hash||'';
 const d=chosen(base,variants,u.model);active.data=d;active.variants=variants;
 if(forceSpeech&&d.speech&&u.entry!==entry)u.view='speech';u.entry=entry;
 const back='#/studio/'+lang+(fallback?'/unit/'+encodeURIComponent(id):'/area/'+encodeURIComponent(lang==='sv'?'Skriva':'Writing'));
 let panel=u.view==='model'?example(d,t,u,variants):u.view==='review'?review(d,t,u):u.view==='speech'&&d.speech?speech(d,t,u,lang,id):write(d,t,u,lang==='sv');
 return '<div class="ls-root wb" data-ls-screen="workbench" lang="'+lang+'"><a class="ls-back" href="'+back+'">‹ '+esc(fallback?(lang==='sv'?'Till momentet':'Back to the skill'):t.home)+'</a>'
 +'<header class="wb-head"><p class="wb-kicker">'+esc(t.kind)+'</p><h1>'+esc(d.title)+'</h1><p>'+esc(d.purpose)+'</p></header>'+(id==='sv-skriva-argument'?'<a class="sk-launch" href="#/studio/sv/skoluniform/text"><span>Fördjupa dig i skoluniform<small>Hela texten, källor och 20 replikövningar.</small></span></a>':'')+nav(t,u,!!d.speech)+panel
 +(d.challenge&&grade==='grade9'?'<details class="wb-detail wb-challenge"><summary>'+esc(t.additional)+'</summary><p>'+esc(d.challenge)+'</p></details>':'')+'</div>';
}
function redraw(target){
 root.MOL_RENDER?.();
 const el=root.document?.getElementById(target||'wb-focus');if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'});}
}
function apply(event){
 if(!routeIsActive())return;
 const el=event.target;
 if(el.id==='wb-draft')active.ui.draft[active.ui.step]=el.value.slice(0,5000);
 if(el.id==='wb-own'){active.ui.own=el.value.slice(0,120);const p=root.document.getElementById('wb-own-context'),v=root.document.getElementById('wb-own-value');if(p&&v){v.textContent=active.ui.own.trim();p.hidden=!active.ui.own.trim();}}
 if(el.hasAttribute?.('data-wb-note')){const i=Number(el.dataset.wbNote);if(Number.isInteger(i)&&i>=0&&i<5)active.ui.speechNotes[i]=el.value.slice(0,100);}
 if(el.hasAttribute?.('data-wb-check')){const n=Number(el.dataset.wbCheck);if(el.checked)active.ui.checks.add(n);else active.ui.checks.delete(n);}
}
function change(event){
 if(!routeIsActive())return;
 const id=event.target.id,i=Number(event.target.value);
 if(id==='wb-model'&&Number.isInteger(i)&&i>=0&&i<active.variants.length){active.ui.model=i;redraw('wb-model');return;}
 if(id==='wb-topic'&&(i===-1||Number.isInteger(i)&&i>=0&&i<(active.data.topics||[]).length)){active.ui.topic=i;redraw(i===-1?'wb-own':'wb-topic');}
}
function action(event){
 const hit=event.target?.closest?.('[data-wb]');
 if(!hit||!routeIsActive())return;
 const {data,ui,lang}=active,{wb, value}=hit.dataset;
 if(wb==='view'&&['model','write','review','speech'].includes(value)&&(value!=='speech'||data.speech)){
  ui.view=value;redraw();
 }else if(wb==='step'&&Number.isInteger(Number(value))&&Number(value)>=0&&Number(value)<data.parts.length){
  ui.step=Number(value);ui.view='write';redraw();
 }else if(wb==='mark'){
  ui.marked=!ui.marked;redraw();
 }else if(wb==='download'){
  const joined=ui.draft.map(x=>x.trim()).filter(Boolean).join('\n\n');if(!joined)return;
  const url=root.URL.createObjectURL(new Blob([joined+'\n'],{type:'text/plain;charset=utf-8'}));
  const a=root.document.createElement('a');a.href=url;a.download=lang==='sv'?'Min-text.txt':'My-writing.txt';root.document.body.append(a);a.click();a.remove();
  root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
  const msg=root.document.getElementById('wb-status');if(msg)msg.textContent=texts[lang].savedFile;
 }
}
if(root.document){
 root.document.addEventListener('input',apply);
 root.document.addEventListener('change',change);
 root.document.addEventListener('click',action);
 root.addEventListener('matte-study-status',()=>{if(active&&owner()!==active.auth)clear();});
 root.addEventListener('hashchange',()=>{if(active&&!routeIsActive())active=null;});
}
return Object.freeze({render,catalog,get,list,route:rt,clear});
});
