/* Matte OS Ordlek: independent vocabulary, mistakes per profile, no raw writing storage. */
(function(root,factory){const o=factory(root);if(typeof module==='object'&&module.exports)module.exports=o;root.MO_ORDLEK=o;})(typeof window!=='undefined'?window:globalThis,function(root){
'use strict';
const WORDS=[{"lang":"sv","word":"tolka","meaning":"förstå vad något betyder","sentence":"Vi ska tolka vad slutet på berättelsen betyder.","level":1},{"lang":"sv","word":"antyda","meaning":"ge en ledtråd utan att säga allt","sentence":"Han vill antyda att något har hänt.","level":1},{"lang":"sv","word":"motivera","meaning":"förklara varför med ett skäl","sentence":"Motivera ditt svar med ett exempel.","level":1},{"lang":"sv","word":"konsekvens","meaning":"något som händer som följd av något","sentence":"En konsekvens av regnet var att matchen ställdes in.","level":1},{"lang":"sv","word":"perspektiv","meaning":"ett sätt att se eller berätta om något","sentence":"Texten berättas ur systerns perspektiv.","level":1},{"lang":"sv","word":"källa","meaning":"den plats informationen kommer ifrån","sentence":"Kontrollera vilken källa som står bakom nyheten.","level":1},{"lang":"sv","word":"pålitlig","meaning":"något man kan lita på","sentence":"En pålitlig källa går att kontrollera.","level":2},{"lang":"sv","word":"jämföra","meaning":"se vad som är lika och olika","sentence":"Vi ska jämföra de två förslagen.","level":2},{"lang":"sv","word":"sammanfatta","meaning":"berätta det viktigaste med färre ord","sentence":"Kan du sammanfatta kapitlet?","level":2},{"lang":"sv","word":"orsak","meaning":"anledningen till att något händer","sentence":"En orsak till förseningen var ett tekniskt fel.","level":2},{"lang":"sv","word":"slutsats","meaning":"det man kommer fram till från ledtrådar","sentence":"Hon drog en slutsats av fotspåren.","level":2},{"lang":"sv","word":"argument","meaning":"ett skäl som stödjer en åsikt","sentence":"Ge ett argument för längre raster.","level":2},{"lang":"sv","word":"förtydliga","meaning":"göra något lättare att förstå","sentence":"Läraren ska förtydliga uppgiften.","level":3},{"lang":"sv","word":"motsägelse","meaning":"två påståenden som inte kan stämma samtidigt","sentence":"Det finns en motsägelse mellan vittnena.","level":3},{"lang":"sv","word":"samband","meaning":"hur två saker hänger ihop","sentence":"Det finns ett samband mellan sömn och minne.","level":3},{"lang":"sv","word":"anpassa","meaning":"ändra så att det passar","sentence":"Du kan anpassa ditt språk efter läsaren.","level":3},{"lang":"en","word":"although","meaning":"även om; trots att","sentence":"Although it was raining, we played outside.","level":1},{"lang":"en","word":"however","meaning":"däremot; men","sentence":"The test was hard. However, we finished it.","level":1},{"lang":"en","word":"because","meaning":"eftersom; därför att","sentence":"She took the bus because it was raining.","level":1},{"lang":"en","word":"evidence","meaning":"bevis eller stöd för något","sentence":"The writer provides evidence for the claim.","level":1},{"lang":"en","word":"reliable","meaning":"pålitlig; går att lita på","sentence":"We need a reliable source.","level":1},{"lang":"en","word":"compare","meaning":"jämföra","sentence":"Compare the two characters.","level":1},{"lang":"en","word":"suggest","meaning":"föreslå; antyda","sentence":"The teacher may suggest a different method.","level":2},{"lang":"en","word":"disappointed","meaning":"besviken","sentence":"He felt disappointed after the match.","level":2},{"lang":"en","word":"confident","meaning":"säker på sig själv","sentence":"She felt confident after practising.","level":2},{"lang":"en","word":"notice","meaning":"lägga märke till","sentence":"Did you notice the change?","level":2},{"lang":"en","word":"explain","meaning":"förklara","sentence":"Please explain your answer.","level":2},{"lang":"en","word":"predict","meaning":"förutsäga vad som händer","sentence":"Can you predict what happens next?","level":2},{"lang":"en","word":"consequence","meaning":"följd av något","sentence":"One consequence was a missed train.","level":3},{"lang":"en","word":"perspective","meaning":"synvinkel; sätt att se något","sentence":"We hear the story from Maya's perspective.","level":3},{"lang":"en","word":"meanwhile","meaning":"under tiden; samtidigt","sentence":"Meanwhile, I was reading the map.","level":3},{"lang":"en","word":"convince","meaning":"övertyga","sentence":"She tried to convince the group.","level":3}];
const EXTRA=(typeof module==='object'&&module.exports)?require('./words-extra.js'):(root.MO_WORDS_EXTRA||[]);
WORDS.push(...EXTRA);

/* Vocabulary Studio 2: one established learning system, with progressive disclosure.
   Backward-compatible v1 student records, export and role/grade isolation. */
const LAB=root.MO_WORD_LAB||(typeof require==='function'?require('./word-lab-content.js'):null);
if(LAB){const all=LAB.combine(WORDS);WORDS.length=0;WORDS.push(...all);}
const KEY='matteos.ordlek.v1',GRADES=['grade8','grade9'],COUNTS=[10,15,20,30];
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const config={sv:{level:0,category:'all',topic:'all',count:10,filters:false},en:{level:0,category:'all',topic:'all',count:10,filters:false}};
const I={
sv:{back:'Till Svenska',title:'Ordjakten',sub:'Förstå orden. Använd dem. Bli säkrare när du skriver och pratar.',how:'Så går det till',howText:'Välj ordet som passar i luckan eller förklara ett begrepp. Du får ett konkret exempel efter varje svar.',choose:'Välj ämne, nivå och antal ord',all:'Alla ämnen',subtopic:'Underområde',allTopics:'Alla underområden',level:'Svårighetsgrad',length:'Antal olika ord',allLevels:'Blandade nivåer',levels:['','1 · Start','2 · Bygg vidare','3 · Utmana'],available:'olika ord på ditt val',limited:'I det här urvalet finns färre ord än du valt. Passet använder alla som finns.',tried:'prövade ord',repeat:'att repetera',gap:'Fyll luckan',gapDesc:'Välj vilket ord som passar i meningen.',explain:'Förklara ord',explainDesc:'Säg eller skriv betydelsen och jämför med ett exempel.',meaning:'Vad betyder ordet?',meaningDesc:'Känn igen betydelsen bland tre förklaringar.',mixed:'Blanda övningar',mixedDesc:'Varva luckor och begrepp.',more:'Fler sätt att träna',review:'Öva mina fel',reviewDesc:'Prova igen utan att tappa dina tidigare försök.',sentence:'Vilket ord passar i luckan?',meaningQ:'Vad betyder',explainQ:'Hur förklarar du det här ordet?',clue:'Det vi söker betyder:',fill:'Välj ett ord för att fylla luckan',check:'Kontrollera',next:'Nästa ord',finish:'Se resultat',quit:'Avsluta pass',correct:'Bra! Du använde rätt ord.',try:'Bra försök – här är ordet som passar bäst.',word:'Ordet',means:'Betyder',example:'Så används det',other:'Du valde',why:'och det betyder',round:'Ord',of:'av',summary:'Omgång klar!',summaryNote:'Du har tränat dina ord i sammanhang. Ett fel är ett ord att komma tillbaka till.',right:'rätt av',tryAgain:'Ny omgång',againReview:'Träna missade ord',home:'Till ordjakten',type:'Prova att förklara med egna ord eller säga svaret högt.',placeholder:'Din egen förklaring (sparas inte)',reveal:'Visa betydelsen',could:'Jag kunde förklara',need:'Behöver öva mer',self:'Du bedömer själv, inte appen.',noStore:'Det du skriver här sparas inte.',noWrong:'Inga fel att repetera just nu.',blocked:'Öppna rätt elevkonto innan du fortsätter.',writeError:'Resultatet kunde inte sparas på den här enheten.',progress:'Framsteg i den här omgången',selected:'Valt ord',empty:'Inga ord finns för den kombinationen.',noGrade:'Det här är övning, inte ett betyg.'},
en:{back:'Back to English',title:'Word Quest',sub:'Learn the meaning. Use the word. Speak and write with confidence.',how:'How it works',howText:'Choose a word that fits a sentence or explain a concept. See a real example after each answer.',choose:'Choose topic, level and round length',all:'All topics',subtopic:'Subtopic',allTopics:'All subtopics',level:'Difficulty',length:'Different words per round',allLevels:'Mixed levels',levels:['','1 · Start','2 · Build','3 · Challenge'],available:'different words in your selection',limited:'This selection has fewer words than requested. The round will use all available words.',tried:'words tried',repeat:'to practise again',gap:'Fill the gaps',gapDesc:'Choose the word that belongs in the sentence.',explain:'Explain a word',explainDesc:'Say or write the meaning, then compare with a real example.',meaning:'What does it mean?',meaningDesc:'Choose the correct meaning among three explanations.',mixed:'Mix the challenges',mixedDesc:'Switch between sentences and definitions.',more:'More ways to practise',review:'Practise mistakes',reviewDesc:'Try again without losing earlier attempts.',sentence:'Which word belongs in the gap?',meaningQ:'What does',explainQ:'How would you explain this word?',clue:'The word you need means:',fill:'Choose a word to fill the gap',check:'Check my answer',next:'Next word',finish:'See results',quit:'Finish round',correct:'Well done! That fits.',try:'Good try – here is the intended word.',word:'Word',means:'Meaning',example:'See it in a sentence',other:'You picked',why:'which means',round:'Word',of:'of',summary:'Round complete!',summaryNote:'You practised words in context. A mistake is a word worth revisiting.',right:'correct out of',tryAgain:'New round',againReview:'Practise tricky words',home:'Back to Word Quest',type:'Explain it in your own words, aloud or in writing.',placeholder:'Your own explanation (not saved)',reveal:'Reveal the meaning',could:'I could explain it',need:'Need more practice',self:'You judge your answer, not the app.',noStore:'What you type here is never saved.',noWrong:'No mistakes to revisit yet.',blocked:'Open your own learner account to continue.',writeError:'This device could not save the result.',progress:'Progress in this round',selected:'Chosen word',empty:'No words in this combination.',noGrade:'Practice only. Not an exam grade.'}
};
const tx=(lang,key)=>I[lang==='en'?'en':'sv'][key];
const startData=()=>({v:1,profiles:{grade8:{attempts:{},rounds:{sv:0,en:0},drawn:{}},grade9:{attempts:{},rounds:{sv:0,en:0},drawn:{}}}});
const idOf=(w,kind)=>w.lang+':'+w.word+':'+kind;
const vocabularyKeys=new Set(WORDS.map(w=>w.lang+':'+w.word));
const allowable=new Set(WORDS.flatMap(w=>['meaning','sentence','explain'].map(k=>idOf(w,k))));
function sanitized(raw){
 const out=startData();if(raw?.v!==1)return out;
 for(const g of GRADES){const p=raw.profiles?.[g]||{};
  out.profiles[g].exposure={};
  for(const [key,n] of Object.entries(p.exposure||{}))if(vocabularyKeys.has(key)&&Number.isSafeInteger(n)&&n>=0)out.profiles[g].exposure[key]=n%60000;
  for(const lang of ['sv','en'])out.profiles[g].rounds[lang]=Math.max(0,Math.min(9999,Math.floor(Number(p.rounds?.[lang])||0)));
  for(const [key,round] of Object.entries(p.drawn||{}).slice(0,1300))if(WORDS.some(w=>w.lang+':'+w.word===key)&&Number.isSafeInteger(round)&&round>=0&&round<=9999)out.profiles[g].drawn[key]=round;
  for(const [key,val] of Object.entries(p.attempts||{})){
   if(!allowable.has(key)||!val||!Number.isFinite(val.at)||val.at<1600000000000)continue;
   out.profiles[g].attempts[key]={at:Math.floor(val.at),n:Math.max(1,Math.min(999,Math.floor(Number(val.n)||1))),wrong:Math.max(0,Math.min(999,Math.floor(Number(val.wrong)||0))),first:val.first===true,last:val.last===true};
  }
 }
 return out;
}
function store(){try{return root.localStorage}catch{return null}}
function load(){try{return sanitized(JSON.parse(store()?.getItem(KEY)||'null'))}catch{return startData()}}
let state=load(),session=null,error='';
function save(){
 if(root.MO_STUDY?.canWriteLocal?.()===false){error=tx(session?.lang||'sv','blocked');return false;}
 try{store()?.setItem(KEY,JSON.stringify(state));root.MO_STUDY?.markDirty?.('vocab');error='';return true}
 catch{error=tx(session?.lang||'sv','writeError');return false}
}
function profile(){const p=root.MOL_ACTIVE?.()||'grade9';return GRADES.includes(p)?p:'grade9'}
function hash(s){let x=2166136261>>>0;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619)>>>0;return x}
function shuffled(a,seed){const out=a.slice();let h=hash(seed);for(let i=out.length-1;i>0;i--){h=(Math.imul(1664525,h)+1013904223)>>>0;const j=h%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out}
function wordsFor(lang,cfg){return LAB?LAB.available(WORDS,{lang,level:cfg.level,category:cfg.category,topic:cfg.topic}):WORDS.filter(w=>w.lang===lang&&(!cfg.level||w.level===cfg.level))}
function pending(lang,g=profile()){return Object.entries(state.profiles[g].attempts).filter(([k,r])=>k.startsWith(lang+':')&&r.wrong>0&&!r.last).map(([k])=>k)}
// Avoid presenting close synonyms as simultaneous accepted-looking choices.
const confusable={
 sv:['orsak|skäl','följd|konsekvens|implikation','åsikt|ståndpunkt|tes','pålitlig|trovärdig','förklara|förtydliga','granska|undersöka|bedöma','sammanhang|perspektiv','avsikt|målsättning','relevant|lämplig','underlag|beslutsunderlag','samband|orsakssamband','delaktighet|medbestämmande','glädje|lättnad'],
 en:['consequence|consequences|implication','opinion|point of view|perspective|different perspective','confident|confidence|self-belief','reliable source|credible source','reliable|credible','trust|mutual trust','approach|practical alternative|alternative way','inclusion|belonging|sense of belonging','equal opportunity|fair chance','equality|equity|fairness','team spirit|team effort','fair play|sportsmanship','reason|root cause','audience|public attention','due|deadline']
};
function nearSynonym(a,b,lang){return confusable[lang].some(raw=>{const words=raw.split('|');return words.includes(a)&&words.includes(b);});}
function options(w,kind,round=0){
 const k=kind==='explain'?'meaning':kind,field=k==='sentence'?'word':'meaning',norm=LAB?.answerKey||((v)=>String(v).trim().toLowerCase());
 const seed=round?'|'+round:'';
 let pool=WORDS.filter(x=>x.lang===w.lang&&norm(x.word)!==norm(w.word)&&norm(x.meaning)!==norm(w.meaning)&&norm(x[field])!==norm(w[field])&&!nearSynonym(norm(x.word),norm(w.word),w.lang));
 pool=pool.sort((a,b)=>{
  const score=x=>Number(x.category===w.category)*6+Number(x.topic===w.topic)*4+Number(x.level===w.level)*3+Number(Math.abs(x.word.length-w.word.length)<4);
  return score(b)-score(a)||hash(w.word+'|'+k+'|'+a.word+seed)-hash(w.word+'|'+k+'|'+b.word+seed);
 });
 const pick=[],seen=new Set([norm(w[field])]);
 for(const a of pool){const value=norm(a[field]);if(seen.has(value))continue;seen.add(value);pick.push(a);if(pick.length===2)break;}
 const items=[w[field],...pick.map(x=>x[field])];
 const ids=shuffled(items.map((_,i)=>i),idOf(w,k));
 // Rotate the correct slot with a round, but never re-shuffle an in-flight answer.
 if(ids.length===3&&round){const from=ids.indexOf(0),to=(from+round)%3;[ids[from],ids[to]]=[ids[to],ids[from]];}
 return {items:ids.map(i=>items[i]),correct:ids.indexOf(0),sources:ids.map(i=>i===0?w:pick[i-1])};
}
function tasks(lang,kind,review=false){
 const cfg=config[lang],pool=wordsFor(lang,cfg),record=state.profiles[profile()],round=record.rounds[lang]||0;
 const need=new Set(pending(lang));let chosen=[];
 if(review){
  const all=WORDS.filter(w=>w.lang===lang).flatMap(w=>['sentence','meaning','explain'].map(k=>({w,kind:k,key:idOf(w,k)}))).filter(x=>need.has(x.key));
  const seen=new Set();chosen=shuffled(all,'review|'+lang+'|'+round).filter(x=>{const key=x.w.word.toLocaleLowerCase();if(seen.has(key))return false;seen.add(key);return true;});
 }else{
  // Preserve explicit category and level filters, favour previously unseen words.
  const ordered=shuffled(pool,'new|'+lang+'|'+cfg.category+'|'+cfg.topic+'|'+cfg.level);
  const pivot=ordered.length?round%ordered.length:0;
  const seeded=ordered.slice(pivot).concat(ordered.slice(0,pivot));
  const recent=w=>record.drawn?.[w.lang+':'+w.word]||0;
  const fresh=seeded.map((w,order)=>({w,order,at:recent(w)})).sort((a,b)=>a.at-b.at||a.order-b.order);
  chosen=fresh.slice(0,cfg.count).map(({w},i)=>{
   const actualKind=kind==='mixed'?(i%2?'meaning':'sentence'):kind;
   return {w,kind:actualKind,key:idOf(w,actualKind)};
  });
 }
 // Context and options are frozen for this round so UI, grading and replay agree.
 return chosen.slice(0,review?cfg.count:chosen.length).map(item=>{
  // Count this word, not unrelated rounds. Even-sized decks used to lock a
  // returning word to the same sentence every time.
  const key=item.w.lang+':'+item.w.word;
  const r=record.exposure?.[key]??record.drawn?.[key]??0;
  const sentence=LAB?.contextSentence(item.w,r)||item.w.sentence;
  const opt=item.kind==='explain'?null:options(item.w,item.kind,r);
  return {...item,sentence,opt};
 });
}
function begin(lang,kind,review=false){
 if(!['sv','en'].includes(lang)||!['mixed','meaning','sentence','explain'].includes(kind))return;
 const items=tasks(lang,kind,review);
 if(!items.length){error=tx(lang,review?'noWrong':'empty');draw();return;}
 session={g:profile(),lang,kind,items,review,idx:0,pick:null,checked:false,correct:0,draft:''};error='';
 const p=state.profiles[profile()];p.exposure??={};
 if(!review){
  if(p.rounds[lang]>=9999){
   const keys=Object.keys(p.drawn).filter(k=>k.startsWith(lang+':')).sort((a,b)=>p.drawn[a]-p.drawn[b]);
   keys.forEach((k,i)=>p.drawn[k]=i+1);p.rounds[lang]=keys.length;
  }
  p.rounds[lang]++;
 }
 for(const item of items){
  const key=item.w.lang+':'+item.w.word;
  p.exposure[key]=((p.exposure[key]??p.drawn[key]??0)+1)%60000;
  if(!review)p.drawn[key]=p.rounds[lang];
 }
 save();
 draw();
}
function remember(item,correct){
 const a=state.profiles[profile()].attempts,r=a[item.key];
 if(r){r.at=Date.now();r.n++;r.wrong+=correct?0:1;r.last=correct;}
 else a[item.key]={at:Date.now(),n:1,wrong:correct?0:1,first:correct,last:correct};
 save();
}
function draw(){root.MOL_RENDER?.()}
function labelCat(lang,id){const c=LAB?.categories.find(x=>x.id===id);return c?c[lang]:tx(lang,'all')}
function labelTopic(lang,cat,id){const c=LAB?.categories.find(x=>x.id===cat),t=c?.topics.find(x=>x[0]===id);return t?t[lang==='sv'?1:2]:tx(lang,'allTopics')}
function control(type,label,val,active,extra=''){return '<button type="button" class="ov-chip'+(active?' is-active':'')+'" data-ord="'+type+'" '+extra+' aria-pressed="'+(!!active)+'">'+esc(label)+'</button>'}
function selectors(lang){
 const cfg=config[lang],T=I[lang],pool=wordsFor(lang,cfg),max=pool.length;
 return '<details class="ov-settings"'+(cfg.filters?' open':'')+'><summary><span>⚙ '+T.choose+'</span><small>'+esc(labelCat(lang,cfg.category))+' · '+esc(cfg.level?T.levels[cfg.level]:T.allLevels)+' · '+cfg.count+'</small></summary><div class="ov-settings-content">'
  +'<h3>'+T.all+'</h3><div class="ov-category-grid">'+control('category',T.all,'all',cfg.category==='all','data-category="all"')
  +(LAB?.categories||[]).map(c=>control('category',c.emoji+' '+c[lang],c.id,cfg.category===c.id,'data-category="'+c.id+'"')).join('')+'</div>'
  +(cfg.category!=='all'?'<h3>'+T.subtopic+'</h3><div class="ov-chips">'+control('topic',T.allTopics,'all',cfg.topic==='all','data-topic="all"')+(LAB?.categories.find(x=>x.id===cfg.category)?.topics||[]).map(t=>control('topic',t[lang==='sv'?1:2],t[0],cfg.topic===t[0],'data-topic="'+t[0]+'"')).join('')+'</div>':'')
  +'<h3>'+T.level+'</h3><div class="ov-chips">'+control('level',T.allLevels,0,cfg.level===0,'data-level="0"')+[1,2,3].map(n=>control('level',T.levels[n],n,cfg.level===n,'data-level="'+n+'"')).join('')+'</div>'
  +'<h3>'+T.length+'</h3><div class="ov-chips">'+COUNTS.map(n=>control('count',String(n),n,cfg.count===n,'data-count="'+n+'"')).join('')+'</div>'
  +'<p class="ov-availability" role="status">'+max+' '+T.available+(max<cfg.count?' · '+T.limited:'')+'</p></div></details>';
}
function landing(lang){
 const T=I[lang],cfg=config[lang],d=state.profiles[profile()],tested=new Set(Object.keys(d.attempts).filter(x=>x.startsWith(lang+':')).map(x=>x.split(':')[1])).size,wrong=pending(lang).length,can=wordsFor(lang,cfg).length;
 return '<div class="ov-root" data-ov-screen="home" data-ov-lang="'+lang+'"><a class="ov-back" href="#/studio/'+lang+'">‹ '+T.back+'</a>'
 +'<header class="ov-hero"><span class="ov-eyebrow">'+(lang==='sv'?'SVENSKA · ORDVERKSTAD':'ENGLISH · WORD LAB')+'</span><h1>'+T.title+'</h1><p>'+T.sub+'</p><div class="ov-meter"><span>✦ '+tested+' '+T.tried+'</span><span>↻ '+wrong+' '+T.repeat+'</span></div></header>'
 +'<div class="ov-explain"><strong>1</strong><span>'+T.howText+'</span></div>'
 +selectors(lang)
 +'<h2 class="ov-section-title">'+(lang==='sv'?'Välj din övning':'Choose your challenge')+'</h2>'
 +'<div class="ov-modes">'
 +'<button class="ov-mode primary" data-ord="start" data-kind="sentence" data-lang="'+lang+'"'+(can?'':' disabled')+'><span class="ov-mode-emoji">▣</span><span><strong>'+T.gap+'</strong><small>'+T.gapDesc+'</small></span><i aria-hidden="true">→</i></button>'
 +'<button class="ov-mode primary alt" data-ord="start" data-kind="explain" data-lang="'+lang+'"'+(can?'':' disabled')+'><span class="ov-mode-emoji">💭</span><span><strong>'+T.explain+'</strong><small>'+T.explainDesc+'</small></span><i aria-hidden="true">→</i></button>'
 +'</div><details class="ov-more"><summary>'+T.more+'</summary>'
 +'<div class="ov-modes"><button class="ov-mode" data-ord="start" data-kind="meaning" data-lang="'+lang+'"'+(can?'':' disabled')+'><span class="ov-mode-emoji">Aa</span><span><strong>'+T.meaning+'</strong><small>'+T.meaningDesc+'</small></span><i aria-hidden="true">→</i></button>'
 +'<button class="ov-mode" data-ord="start" data-kind="mixed" data-lang="'+lang+'"'+(can?'':' disabled')+'><span class="ov-mode-emoji">↔</span><span><strong>'+T.mixed+'</strong><small>'+T.mixedDesc+'</small></span><i aria-hidden="true">→</i></button></div></details>'
 +'<button class="ov-review" data-ord="start" data-kind="mixed" data-lang="'+lang+'" data-review="1"'+(wrong?'':' disabled')+'>↻ '+T.review+' <span>'+wrong+'</span></button>'
 +'<p class="ov-note">'+T.noGrade+'</p>'
 +(error?'<p class="ov-note" role="status">'+esc(error)+'</p>':'')+'</div>';
}
function round(lang,s){
 const T=I[lang],item=s.items[s.idx],total=s.items.length,percent=Math.round((s.idx/total)*100);
 if(!item)return '<div class="ov-root" data-ov-screen="finished" data-ov-lang="'+lang+'"><div class="ov-result"><span class="ov-result-star" aria-hidden="true">✦</span><h1>'+T.summary+'</h1><strong>'+s.correct+' / '+total+'</strong><p>'+T.summaryNote+'</p><button class="ov-main" data-ord="repeat">'+T.tryAgain+'</button><button class="ov-secondary" data-ord="review"'+(pending(lang).length?'':' disabled')+'>'+T.againReview+'</button><button class="ov-secondary" data-ord="end">'+T.home+'</button></div></div>';
 const w=item.w,kind=item.kind,opt=item.opt,sentence=item.sentence;
 const gap=LAB?.makeGap(w,sentence)||sentence.replace(w.word,'_____');
 const picked=s.pick===null?'_____':opt.items[s.pick];
 const selected=gap.startsWith('_____')&&sentence[0]===sentence[0]?.toUpperCase()?picked?.replace(/^./u,c=>c.toUpperCase()):picked;
 const filled=esc(gap).replace('_____',s.pick===null?'<span class="ov-blank">_____</span>':'<span class="ov-insert">'+esc(selected)+'</span>');
 const title=kind==='sentence'?T.sentence:kind==='meaning'?T.meaningQ+' “'+esc(w.word)+'”'+(lang==='en'?' mean?':'?'):T.explainQ;
 const choices=kind==='explain'?'':'<div class="ov-answer-grid" aria-label="'+T.fill+'">'+opt.items.map((v,i)=>'<button class="ov-answer'+(s.pick===i?' is-picked':'')+'" type="button" data-ord="pick" data-i="'+i+'" aria-pressed="'+(s.pick===i)+'"'+(s.checked?' disabled':'')+'><b>'+('ABC'[i])+'</b><span>'+esc(v)+'</span></button>').join('')+'</div>';
 const feedback=s.checked?(kind==='explain'?'<div class="ov-feedback" role="status"><h2>'+T.means+': '+esc(w.meaning)+'</h2><p>'+T.example+': '+esc(sentence)+'</p><p>'+T.self+'</p></div><div class="ov-self"><button data-ord="self" data-ok="1">'+T.could+'</button><button data-ord="self" data-ok="0">'+T.need+'</button></div>':
 '<div class="ov-feedback '+(s.pick===opt.correct?'good':'try')+'" role="status"><h2>'+(s.pick===opt.correct?T.correct:T.try)+'</h2><p><strong>'+T.word+':</strong> '+esc(w.word)+'</p><p><strong>'+T.means+':</strong> '+esc(w.meaning)+'</p><p><strong>'+T.example+':</strong> '+esc(sentence)+'</p>'
 +(s.pick!==opt.correct?'<p><strong>'+T.other+':</strong> '+esc(opt.items[s.pick])+' – '+T.why+' '+esc(opt.sources[s.pick]?.meaning||'')+'.</p>':'')+'</div><button class="ov-main" type="button" data-ord="next">'+(s.idx===total-1?T.finish:T.next)+' →</button>'):'';
 return '<div class="ov-root" data-ov-screen="round" data-ov-lang="'+lang+'"><div class="ov-round-top"><button class="ov-back-btn" data-ord="end">‹ '+T.home+'</button><span class="ov-round-label">'+T.round+' '+(s.idx+1)+' '+T.of+' '+total+'</span></div>'
 +'<div class="ov-progress" role="progressbar" aria-label="'+T.progress+'" aria-valuenow="'+s.idx+'" aria-valuemin="0" aria-valuemax="'+total+'"><span style="width:'+percent+'%"></span></div>'
 +'<div class="ov-round-context">'+esc(labelCat(lang,w.category))+' <span>·</span> '+esc(T.levels[w.level]||T.allLevels)+'</div>'
 +'<section class="ov-task"><h1>'+title+'</h1>'
 +(kind==='sentence'?'<p class="ov-sentence">'+filled+'</p><p class="ov-clue">'+T.clue+' <b>'+esc(w.meaning)+'</b></p>':'')
 +(kind==='explain'?'<p class="ov-word">'+esc(w.word)+'</p><p>'+T.type+'</p><label for="ov-explain-answer" class="ov-text-label">'+T.placeholder+'</label><textarea id="ov-explain-answer" rows="3" maxlength="400" placeholder="'+T.placeholder+'"'+(s.checked?' disabled':'')+'>'+esc(s.draft||'')+'</textarea><p class="ov-privacy">'+T.noStore+'</p>'
  +(s.checked?'':'<button class="ov-main" data-ord="reveal">'+T.reveal+'</button>'):'')
 +choices+(kind!=='explain'&&!s.checked?'<button class="ov-main" data-ord="check"'+(s.pick===null?' disabled':'')+'>'+T.check+'</button>':'')
 +feedback+'</section></div>';
}
function screen(lang){
 lang=lang==='en'?'en':'sv';const s=session?.g===profile()&&session?.lang===lang?session:null;
 return s?round(lang,s):landing(lang);
}
function act(type,b){
 if(!b)return;const lang=b.dataset.lang==='en'?'en':b.dataset.lang==='sv'?'sv':b.closest('[data-ov-lang]')?.dataset.ovLang||session?.lang||'sv',cfg=config[lang];
 if(type==='level'){const n=Number(b.dataset.level);if(![0,1,2,3].includes(n))return;cfg.level=n;cfg.filters=true;session=null;draw();return;}
 if(type==='count'){const n=Number(b.dataset.count);if(!COUNTS.includes(n))return;cfg.count=n;cfg.filters=true;session=null;draw();return;}
 if(type==='category'){const id=b.dataset.category;if(id!=='all'&&!LAB?.categories.some(c=>c.id===id))return;cfg.category=id;cfg.topic='all';cfg.filters=true;session=null;draw();return;}
 if(type==='topic'){const id=b.dataset.topic;if(id!=='all'&&!LAB?.categories.find(c=>c.id===cfg.category)?.topics.some(x=>x[0]===id))return;cfg.topic=id;cfg.filters=true;session=null;draw();return;}
 if(type==='start'){begin(lang,b.dataset.kind,b.dataset.review==='1');return;}
 if(type==='end'){session=null;draw();return;}
 if(type==='repeat'){const s=session;session=null;begin(s?.lang||lang,s?.kind||'sentence',false);return;}
 if(type==='review'){const s=session;session=null;begin(s?.lang||lang,'mixed',true);return;}
 const s=session;if(!s||s.g!==profile())return;
 if(type==='pick'&&!s.checked){const i=Number(b.dataset.i);if(Number.isInteger(i)&&i>=0&&i<3){s.pick=i;draw();}return;}
 if(type==='reveal'&&!s.checked&&s.items[s.idx]?.kind==='explain'){s.draft=b.closest('.ov-root')?.querySelector('#ov-explain-answer')?.value||'';s.checked=true;draw();return;}
 if(type==='self'&&s.checked&&s.items[s.idx]?.kind==='explain'){
  const yes=b.dataset.ok==='1';remember(s.items[s.idx],yes);if(yes)s.correct++;s.idx++;s.checked=false;s.pick=null;s.draft='';draw();return;
 }
 if(type==='check'&&!s.checked&&s.pick!==null){
  const item=s.items[s.idx],opt=item.opt,yes=s.pick===opt.correct;
  s.checked=true;if(yes)s.correct++;
  root.MO_STUDY?.capture?.({grade:profile(),module:'vocab',question_id:item.key,question_text:item.kind==='meaning'?'Meaning: '+item.w.word:(LAB?.makeGap(item.w,item.sentence)||item.sentence),answer:opt.items[s.pick],solution_text:opt.items[opt.correct],is_correct:yes,help_used:false,type:'choice',mode:item.kind,level:item.w.level,content_version:'2.2.0'});
  remember(item,yes);draw();return;
 }
 if(type==='next'&&s.checked){s.idx++;s.pick=null;s.checked=false;s.draft='';draw();}
}
if(typeof document!=='undefined')document.addEventListener('click',ev=>{const b=ev.target.closest('[data-ord]');if(b){ev.preventDefault();act(b.dataset.ord,b)}});
function exportData(){return JSON.parse(JSON.stringify(state))}
function importData(v){if(v?.v!==1)return false;state=sanitized(v);session=null;save();return true}
function resetProfile(p){if(!GRADES.includes(p))return;state.profiles[p]=startData().profiles[p];session=null;save()}
return {screen,exportData,importData,resetProfile,KEY,_test:{WORDS,options,tasks,pending,sanitized,startData,get:()=>JSON.parse(JSON.stringify(state)),set:v=>{state=sanitized(v)},remember,begin,config,available:lang=>wordsFor(lang,config[lang])}};
});
