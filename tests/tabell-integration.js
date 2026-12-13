/* Tabellarenan integrated-route regression.
   Run: node tests/tabell-integration.js
   No browser dependencies. Simulated ShadowRoot and localStorage.
*/
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const base=path.join(__dirname,'..');
const code=name=>fs.readFileSync(path.join(base,name),'utf8');
const storage={};
const win={localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>storage[k]=String(v),removeItem:k=>delete storage[k]},addEventListener(){},scrollTo(){}};
for(const p of ['js/core.js','js/content9.js','js/content8.js','js/engine.js','js/tables.js'])new Function('window','globalThis',code(p))(win,win);
win.MOEngine.load();win.MOEngine.state().active='grade9';win.MOEngine.save();
let shadow,hash='#/tabell/home',host;
const fields={answer:{value:''},player1:{value:'A'},player2:{value:'B'}};
const activeTimers=new Map();let tid=0;
const mockTimeout=(fn)=>{const id=++tid;activeTimers.set(id,fn);return id};
const clearMock=id=>activeTimers.delete(id);
const mockInterval=()=>++tid;
const tick=()=>{const [id,fn]=activeTimers.entries().next().value||[];if(!fn)throw Error('No pending duel phase timer');activeTimers.delete(id);fn();mount();};
const doc={getElementById:id=>id==='arena'?host:null};
const loc={get hash(){return hash},set hash(v){hash=v},search:'',protocol:'https:'};
new Function('window','document','location','navigator','scrollTo','setTimeout','clearTimeout','setInterval','clearInterval',code('js/tabell-arena.js'))(win,doc,loc,{serviceWorker:{}},()=>{},mockTimeout,clearMock,mockInterval,()=>{});
function mount(){
  for(let k=0;k<4;k++){
    const prev=hash;
    host={attachShadow(){
      shadow={innerHTML:'',events:{},addEventListener(e,fn){this.events[e]=fn},getElementById:id=>fields[id],querySelector:()=>null,activeElement:null};
      return shadow;
    }};
    win.MOTabellArena.mount();
    if(hash===prev)break;
  }
}
const goto=v=>{hash='#/tabell/'+v;mount()};
const click=(act,value)=>{shadow.events.click({target:{closest:()=>({dataset:{act,value}})}});mount()};
const submit=(id,value)=>{if(id==='answerform')fields.answer.value=String(value);shadow.events.submit({target:{id},preventDefault(){}});mount()};
let checks=0,failed=[];
const ok=(cond,id)=>{checks++;if(!cond)failed.push(id)};
mount();ok(shadow.innerHTML.includes('Lär dig en tabell'),'home learning is explicit');
ok(shadow.innerHTML.indexOf('class="grid"')<shadow.innerHTML.indexOf('class="selected-front"'),'learn tiles before mixed practice');
for(let n=1;n<=10;n++){
  goto('table/'+n);
  ok(shadow.innerHTML.includes(n+' × 3 är tre grupper med '+n+' i varje'),'worked groups '+n);
  ok(shadow.innerHTML.includes('<b>= '+(n*3)+'</b>'),'worked answer '+n);
  ok(shadow.innerHTML.indexOf('class="ta-learn-example"')<shadow.innerHTML.indexOf('href="#/tabell/practice/'+n+'"'),'learn before practice '+n);
  ok(Array.from({length:10},(_,i)=>i+1).every(k=>shadow.innerHTML.includes('<b>'+n+'</b> × '+k)&&shadow.innerHTML.includes('= '+(n*k))),'all reference equations '+n);
}
goto('table/7');ok(shadow.innerHTML.includes('Göm alla svar'),'study default shows all');
click('toggleStudyAnswers');
ok(shadow.innerHTML.includes('Visa alla svar')&&shadow.innerHTML.includes('Svaren är dolda'),'study answers hidden');
ok((shadow.innerHTML.match(/class="answer answer-placeholder"/g)||[]).length===10,'all 10 reference answers concealed');
ok(!shadow.innerHTML.includes('<span class="answer">= 49</span>'),'no numeric answer rendered when hidden');
click('toggleStudyRow','7');
ok(shadow.innerHTML.includes('<span class="answer">= 49</span>'),'reveal one answer');
ok((shadow.innerHTML.match(/class="answer answer-placeholder"/g)||[]).length===9,'other nine answers still hidden');
click('toggleStudyRow','7');
ok((shadow.innerHTML.match(/class="answer answer-placeholder"/g)||[]).length===10,'hide individual answer again');
click('toggleStudyRow','6');
goto('table/8');
ok((shadow.innerHTML.match(/class="answer answer-placeholder"/g)||[]).length===10,'switching table clears individual reveals but retains hide mode');
click('toggleStudyAnswers');
ok(shadow.innerHTML.includes('Göm alla svar')&&shadow.innerHTML.includes('<span class="answer">= 56</span>'),'show all again');
goto('practice/7');ok(shadow.innerHTML.includes('1 / 10'),'deep-linked table practice');
for(let i=0;i<10;i++){
  const m=shadow.innerHTML.match(/<div class="equation">(\d+) <span>×<\/span> (\d+)/);
  if(!m){ok(false,'question '+i);break}
  submit('answerform',Number(m[1])*Number(m[2]));
  ok(shadow.innerHTML.includes('Rätt!'),'correct feedback '+i);
  click('next');
}
ok(shadow.innerHTML.includes('10/10'),'practice scoring');
goto('home');click('mixed');ok(shadow.innerHTML.includes('BLANDPROV'),'mixed starts');
for(let i=0;i<20;i++){
  const m=shadow.innerHTML.match(/<div class="equation">(\d+) <span>×<\/span> (\d+)/);
  if(!m){ok(false,'mixed question '+i);break}
  submit('answerform',Number(m[1])*Number(m[2]));
  if(i<19)ok(!shadow.innerHTML.includes('class="feedback'),'no live correction in mixed '+i);
}
ok(shadow.innerHTML.includes('20/20'),'mixed scoring');

goto('selftest');
ok(shadow.innerHTML.includes('Vilka tabeller vill du testa?'),'selected setup reachable');
ok(shadow.innerHTML.includes('data-act="selectedStart" disabled'),'empty selection prevents start');
click('selectedTable','3');ok(shadow.innerHTML.includes('Valda tabeller: 3:an'),'first chosen table');
ok(shadow.innerHTML.includes('data-act="selectedCount" data-value="20" aria-pressed="false" disabled'),'one table only has ten unique questions');
click('selectedTable','6');click('selectedTable','9');
click('selectedCount','20');
ok(shadow.innerHTML.includes('Starta självtest · 20 frågor'),'selected quiz configured');
click('selectedStart');
ok(shadow.innerHTML.includes('SJÄLVTEST')&&shadow.innerHTML.includes('1 / 20'),'selected quiz starts');
const sampledTables=new Set(),uniqueQuestions=new Set();
for(let i=0;i<20;i++){
 const m=shadow.innerHTML.match(/<div class="equation">(\d+) <span>×<\/span> (\d+)/);
 if(!m){ok(false,'selected question '+i);break}
 const a=Number(m[1]),b=Number(m[2]);
 sampledTables.add(a);uniqueQuestions.add(a+'x'+b);
 ok([3,6,9].includes(a),'only selected operands '+i);
 ok(!shadow.innerHTML.includes('class="feedback'),'no early correction '+i);
 submit('answerform',a*b);
 if(i<19)ok(!shadow.innerHTML.includes('class="feedback'),'no correction after answer '+i);
}
ok(sampledTables.size===3,'each selected table included');
ok(uniqueQuestions.size===20,'all ordered equations unique');
ok(shadow.innerHTML.includes('20/20')&&shadow.innerHTML.includes('Resultat per tabell'),'result breakdown');
ok(['3:ans tabell','6:ans tabell','9:ans tabell'].every(t=>shadow.innerHTML.includes(t)),'chosen tables breakdown');
const selectedSession=win.MOEngine.prof('grade9').tables.sessions.at(-1);
ok(selectedSession.mode==='mixed'&&selectedSession.selectedTables.join(',')==='3,6,9'&&selectedSession.total===20,'selected session saved');
ok(win.MOEngine.prof('grade8').tables.sessions.length===0,'other profile isolated');
click('selectedAgain');
ok(shadow.innerHTML.includes('SJÄLVTEST')&&shadow.innerHTML.includes('1 / 20'),'retry chosen tables');

goto('selftest');
click('selectedCount','all');
ok(shadow.innerHTML.includes('Alla frågor · 30 st'),'full mode shows 30 for three tables');
ok(shadow.innerHTML.includes('Starta självtest · 30 frågor'),'full mode launch shows 30');
click('selectedStart');
ok(shadow.innerHTML.includes('1 / 30'),'full selected round begins with 30');
const fullByTable={3:new Set(),6:new Set(),9:new Set()},fullUnique=new Set();
for(let i=0;i<30;i++){
 const m=shadow.innerHTML.match(/<div class="equation">(\d+) <span>×<\/span> (\d+)/);
 if(!m){ok(false,'full round question '+i);break}
 const x=Number(m[1]),y=Number(m[2]);
 ok([3,6,9].includes(x),'full round selected table only '+i);
 fullByTable[x].add(y);fullUnique.add(x+'x'+y);
 ok(!shadow.innerHTML.includes('class="feedback'),'full round no early feedback '+i);
 submit('answerform',x*y);
}
ok(fullUnique.size===30,'30 distinct ordered equations');
ok(Object.values(fullByTable).every(vals=>vals.size===10),'all ten factors in each selected table');
ok(shadow.innerHTML.includes('30/30')&&shadow.innerHTML.includes('Resultat per tabell'),'full round result and breakdown');
const fullSession=win.MOEngine.prof('grade9').tables.sessions.at(-1);
ok(fullSession.total===30&&fullSession.selectionMode==='all'&&fullSession.selectedTables.join(',')==='3,6,9','full mode saved');
click('selectedAgain');
ok(shadow.innerHTML.includes('1 / 30'),'retry keeps all-questions choice');
goto('selftest');
click('selectedAll');
ok(shadow.innerHTML.includes('Alla frågor · 100 st'),'ten selected tables allow all one hundred');
let previous=new Set();
for(let i=0;i<50;i++){
 const current=new Set(win.MOTabellArena.qa.mixedQs().map(q=>[q.a,q.b].sort((a,b)=>a-b).join('x')));
 ok(current.size===20&&[...current].every(k=>!previous.has(k)),'mixed deck avoids preceding pairs including reversed operands');
 previous=current;
}
const hundred=win.MOTabellArena.qa.selectedQs(Array.from({length:10},(_,i)=>i+1),'all');
ok(hundred.length===100&&new Set(hundred.map(q=>q.a+'x'+q.b)).size===100,'100 unique ordered equations in all-tables mode');
ok(Array.from({length:10},(_,i)=>i+1).every(t=>hundred.filter(q=>q.a===t).length===10),'all ten factors sampled for each of ten tables');
click('selectedClear');
click('selectedTable','7');
click('selectedCount','all');
ok(shadow.innerHTML.includes('Starta självtest · 10 frågor'),'one table full mode has ten');
ok(win.MOTabellArena.qa.selectedQs([7],'all').length===10,'one table full sampling');
goto('home');
goto('duel/setup');ok(shadow.innerHTML.includes('duelform'),'duel setup');
click('duelSubset');click('duelTable','6');click('duelTable','9');
ok(shadow.innerHTML.includes('aria-pressed="true" data-act="duelTable" data-value="7"') && shadow.innerHTML.includes('aria-pressed="true" data-act="duelTable" data-value="8"'),'selected two tables');
click('duelFirstSec','8');click('duelSecondSec','5');
ok(shadow.innerHTML.includes('data-act="duelFirstSec" data-value="8"'),'config first timer');
ok(shadow.innerHTML.includes('data-act="duelSecondSec" data-value="5"'),'config second timer');
submit('duelform');ok(shadow.innerHTML.includes('Fråga 1 av 10'),'duel starts');
click('buzz','0');ok(shadow.innerHTML.includes('Första svarschansen')&&shadow.innerHTML.includes('id="duel-clock"'),'first timer visible');
ok(!shadow.innerHTML.includes('Facit ·'),'no early facit');
tick();ok(shadow.innerHTML.includes('Andra svarschansen'),'second player has separate timer');
tick();ok(shadow.innerHTML.includes('Facit ·'),'facit appears automatically');
const duelEq=shadow.innerHTML.match(/<div class="duel-question">(\d+) <span>×<\/span> (\d+)/);
ok(!!duelEq && [7,8].includes(Number(duelEq[1])),'selected table sample');
ok(!!duelEq && shadow.innerHTML.includes('= '+(Number(duelEq[1])*Number(duelEq[2]))),'correct computed answer');
click('awardDuel','1');ok(shadow.innerHTML.includes('+1 poäng till B'),'non-buzzer may win');
click('undoDuel');ok(shadow.innerHTML.includes('Facit ·'),'undo during 3-second buffer');
click('awardDuel','1');ok(shadow.innerHTML.includes('+1 poäng till B'),'award again after undo');
tick();ok(shadow.innerHTML.includes('Fråga 2 av 10'),'next question automatic');
click('buzz','0');tick();tick();click('awardDuel','none');ok(shadow.innerHTML.includes('Ingen poäng'),'no point choice');tick();
for(let i=2;i<10;i++){click('buzz',String(i%2));tick();tick();click('awardDuel',String(i%2));tick();}
ok(shadow.innerHTML.includes('DUELL KLAR'),'duel result');
ok(activeTimers.size===0,'no dangling duel countdown');
ok(win.MOEngine.prof('grade9').tables.sessions.length===4,'duel does not contaminate pupil mastery');
ok(!!JSON.parse(win.MOEngine.exportData()).state.profiles.grade9.tables,'backup includes table state');
console.log('Tabellarenan integrated QA: '+(checks-failed.length)+'/'+checks+' PASS');
if(failed.length){console.error(failed.join('\n'));process.exitCode=1}
