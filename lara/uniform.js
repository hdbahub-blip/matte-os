(function(root){
'use strict';
const {sources,essay,speech,cases}=root.MO_UNIFORM_DATA;
const base='#/studio/sv/skoluniform/', write='#/studio/sv/write/sv-skriva-argument';
const sections={text:'Text',tal:'Tala',svar:'Svara',duell:'Duell',kallor:'Källor'};
const tag=t=>'<span class="sk-tag">'+t+'</span>';
const link=(to,t,cl='')=>'<a class="sk-link '+cl+'" href="'+base+to+'">'+t+'</a>';
const button=(action,text,cls='')=>'<button type="button" class="sk-link '+cls+'" data-sk="'+action+'">'+text+'</button>';
const more=(t,b,open=false)=>'<details'+(open?' open':'')+'><summary>'+t+'</summary>'+b+'</details>';
function source(i){
 if(i==null)return '<p class="sk-note">Tänkt exempel. Säg ”kan” eller ”jag tror” och beskriv hur du skulle testa idén.</p>';
 const [name,fact,limit,url]=sources[i];
 return more('Källa '+(i+1)+' · '+name,'<p>'+fact+'</p><p><strong>Tänk på det här</strong><br>'+limit+'</p><a class="sk-out" target="_blank" rel="noopener noreferrer" href="'+url+'">Öppna originalet ↗</a>');
}
const strictEssay=[
 'Om nästan hela klassen klär sig likadant men tre personer väljer något annat, vem kommer då att synas mest? Jag är för att alla elever som huvudregel ska bära en skoluniform under skoldagen. Jag argumenterar för en ändring av reglerna. Skolan ska stå för kläderna och erbjuda flera modeller och nödvändiga undantag.',
 'För det första kan en gemensam regel ge även den som inte vill vara först mod att släppa märkesjakten. Om tröjan ingår i skoldagen behöver jag inte själv förklara varför jag valde bort ett populärt märke. Det fungerar sämre om bara några få vågar använda skolans set.',
 'För det andra skulle alla få tillgång till användbara skolkläder utan särskild ansökan. Enligt SCB levde 6 procent av barnen i Sverige i familjer med låg inkomststandard 2024. Det är ett skäl att kräva kostnadsfria plagg. Det bevisar i sig inte att de måste vara obligatoriska.',
 'För det tredje kan skolan planera byten när elever växer. En gemensam modell gör det enklare att lämna tillbaka en för liten tröja och få en större. Om plaggen faktiskt används igen kan det minska behovet av nyköp.',
 'Det starkaste argumentet emot är att skolan tar ifrån oss ett sätt att uttrycka vilka vi är. Jag håller med om att det är ett verkligt pris. Men jag tycker att ett gemensamt val under skoltid väger tyngre om det bryter en press som en enskild elev har svårt att stå emot. Därför vill jag begränsa regeln till skoltid, låta eleverna välja mellan flera modeller och ge utrymme för personliga detaljer.',
 'Ingen ska missa undervisning för att ett plagg är trasigt eller inte passar. Det ska finnas reservkläder och rätt till anpassning. Låt eleverna bedöma om klädpressen verkligen minskar. Om friheten blir mindre utan att vardagen blir bättre ska regeln tas bort. Jag är för en gemensam uniform för att ingen ska behöva stå ensam när vi ändrar vanorna i korridoren.'
];
const extra=[
 ['Varför ett krav?','En gemensam regel kan bryta ett grupptryck som få vågar bryta själva.','Gratis lån räcker. Varför tvinga mig?','Lån löser priset. Frågan är vem som vågar vara först när ett visst märke ger status. En gemensam regel kan lösa just det problemet.','Är det värt att begränsa allas frihet?','Bara om pressen faktiskt minskar och en mildare lösning inte räcker. Därför vill jag att regeln omprövas.',null],
 ['Regler i Sverige','Jag försvarar en ändring som skulle tillåta en gemensam skoluniform.','Skolinspektionen har ju kritiserat krav.','Ja. I Ystad var just intrycket av tvång ett problem. Min tes gäller hur reglerna borde se ut framöver.','Så rektorn ska bestämma detta i morgon?','Nej. Först måste reglerna tillåta det. Jag vill att vi diskuterar en ändring öppet och låter elever påverka utformningen.',5],
 ['Krav utan straff?','Skolan ska alltid ha rena reservplagg.','Vad händer om jag glömmer min uniform?','Du får låna på plats och går till lektionen som vanligt. Ingen ska behöva gå hem.','Om jag vägrar varje dag då?','Skolan får prata med dig och ta reda på varför. Om regeln bara fungerar genom utestängning är det ett skäl att ändra den.',null],
 ['Vem passar in?','Ett gemensamt set kan ha flera snitt, material och längder.','Undantag gör att vissa elever pekas ut.','Låt alla välja modell utan motivering och gör anpassningar diskret. Det gemensamma är färgerna och grundformen.','Då ser vi inte exakt likadana ut.','Det behövs inte. Vi kan känna igen lagtröjor i olika storlekar. Samma tanke kan fungera här.',6]
];
function essayPage(){
 return '<article>'+tag('Modelltext · för')+'<h2>'+essay[0][1]+'</h2>'+
 '<p class="sk-note">Läs allt i ett svep eller öppna hjälpen under ett stycke. Skriv sedan med din egen röst.</p>'+
 more('Står det ”alla ska ha uniform”?','<strong>Försvara då själva kravet.</strong> Här är ett helt alternativ för en debatt om ändrade regler. Läs det gärna högt som tal.'+strictEssay.map(p=>'<p>'+p+'</p>').join('')+source(0)+source(5)+link('tal-krav','Öva talet om en gemensam regel →','sk-main')+link('krav','Öva på tvång och frihet'))+
 essay.map(([label,title,p,tip,id],i)=>'<section>'+tag(label)+'<p>'+p+'</p>'+more('Så gör du · steg '+(i+1),'<p>'+tip+'</p>')+(id!=null?source(id):'')+'</section>').join('')+
 '<a class="sk-link sk-main" href="'+write+'">Skriv själv i verkstaden →</a></article>'+
 more('Ordval, punkt och komma','<p><b>Räkna upp.</b> ”Vi kan tvätta, laga och låna ut plaggen.” Sätt komma mellan de första leden. Behåll sista ”och”.</p><p><b>Två tankar.</b> ”Uniformen kostar, skolan betalar” blir tydligare som ”Uniformen kostar. Skolan betalar.”</p><p><b>Förklara varför.</b> ”Jag vill ha lån eftersom alla inte kan köpa nytt.”</p><p><b>Visa följden.</b> ”Skolan står för plaggen. Därmed behöver ingen köpa en uniform.”</p><p><b>Visa en invändning.</b> ”Jag förstår din oro, men vi kan prova i liten skala.”</p><p><b>Skriv ihop.</b> skola + uniform blir skoluniform. Klädpress och märkeskläder skrivs också som ett ord.</p>')+link('tal','Öva talet →');
}
const strictSpeech=[
 ['Tesen · en regel','Vem vågar vara först med en annan tröja när alla andra följer samma trend? Jag tycker att skoluniform ska vara huvudregel under skoldagen. Jag argumenterar för en regeländring, inte för att vår rektor kan införa kravet redan i morgon.'],
 ['Grupptryck · samma start','Mot klädpress hjälper det ibland inte att ge varje elev ett val. Den som vill slippa märkesjakten måste ändå våga välja annorlunda. En gemensam regel kan göra det mindre ensamt.'],
 ['Kostnad · samma chans','Skolan ska betala och se till att det finns rena reservplagg. Enligt SCB levde ungefär sex av hundra barn i Sverige 2024 i familjer med låg inkomststandard. Det motiverar gratis plagg, inte i sig ett krav.'],
 ['Invändning · stil och frihet','Du kanske säger att kläder är ett sätt att visa vem du är. Jag håller med. Det är en verklig nackdel, och det räcker inte att säga att alla ser lika ut.'],
 ['Svar · olika modeller','Därför ska det finnas olika modeller, utrymme för egna detaljer och anpassningar när de behövs. Ingen ska missa undervisning för att ett plagg inte passar eller har glömts.'],
 ['Följdfråga · varför inte lån?','Om gratis lån räcker för att minska pressen vill jag inte begränsa allas val. Mitt skäl för en regel är att få fler att våga ändra en gemensam vana.'],
 ['Slutet · ompröva','Fråga elever på båda sidor före och efter. Om pressen inte minskar, eller om någon stängs ute, ska regeln omprövas. En gemensam tröja är bara värd något om skoldagen faktiskt blir bättre.']
];
const speaking={tal:speech,'tal-krav':strictSpeech}, cues={tal:0,'tal-krav':0};
let deck=[],game=null,interval=0;
function talk(strict){
 const mode=strict?'tal-krav':'tal', cards=speaking[mode], cue=cues[mode];
 return '<article>'+tag(strict?'Talmanus · gemensam regel':'Talmanus · cirka 90 sekunder')+'<h2>'+(strict?'Ska vi ha en gemensam regel?':'Får jag ha samma tröja?')+'</h2>'+
 '<p class="sk-note">'+(strict?'Använd det här manuset när uppgiften säger att alla ska ha uniform. Försvara själva kravet, inte bara gratis lån.':'Använd det här manuset när du får föreslå ett frivilligt försök. Läs en gång och tala sedan med stödorden.')+'</p>'+
 '<nav class="sk-row" aria-label="Välj tes för talet"><a class="sk-link'+(strict?'':' sk-main')+'" href="'+base+'tal"'+(strict?'':' aria-current="page"')+'>Valfritt lån</a><a class="sk-link'+(strict?' sk-main':'')+'" href="'+base+'tal-krav"'+(strict?' aria-current="page"':'')+'>Gemensam regel</a></nav>'+
 '<div class="sk-cue">'+tag('Stödkort '+(cue+1)+' av '+cards.length)+'<h3>'+cards[cue][0]+'</h3>'+more('Visa repliken','<p>'+cards[cue][1]+'</p>')+
 '<div class="sk-row">'+(cue?button('prev','← Förra'):'')+button('next',cue===cards.length-1?'Börja om':'Nästa →','sk-main')+'</div></div>'+
 cards.map(([t,p])=>'<section>'+tag(t)+'<p>'+p+'</p></section>').join('')+source(0)+source(strict?5:2)+'</article>'+
 (strict?link('krav','Öva invändningar mot kravet →','sk-main'):link('duell','Testa talet mot en kompis →','sk-main'));
}
const exchange=([t,a,b,c,d,e,k])=>'<p><b>För</b> · '+a+'</p><p><b>Emot</b> · '+b+'</p><p><b>Ditt svar</b> · '+c+'</p><p><b>De trycker på</b> · '+d+'</p><p><b>Din slutreplik</b> · '+e+'</p>'+source(k);
function answers(strict){
 const rows=strict?extra:cases;
 return '<article>'+tag('Replikträning')+'<h2>Lyssna. Svara. Vänd frågan.</h2><p>”Jag hör att du oroar dig för … Det håller jag med om. Därför vill jag … Hur skulle du själv lösa det?”</p>'+
 link(strict?'svar':'krav',strict?'Till de 16 vanliga frågorna':'Om uniformen är obligatorisk →')+'</article>'+
 rows.map((row,i)=>more((i+1)+' · '+row[0],exchange(row)+button('try-'+i,'Öva just den här →','sk-main'),i===0)).join('')+link('duell','Spela tillsammans');
}
const prompts=['Ge ett konkret exempel från en skoldag.','Förklara vad som skulle få dig att ändra dig.','Skilj mellan vad du vet och vad du tror.','Ställ en fråga som får den andra att tänka ett steg till.','Sammanfatta den andras bästa skäl först.'];
const pick=n=>Math.floor(Math.random()*n);
const lastCards=[];
function draw(){
 if(!deck.length){

  deck=cases.map((_,i)=>i);
  for(let i=deck.length-1;i>0;i--){let j=pick(i+1);[deck[i],deck[j]]=[deck[j],deck[i]];}
  // At a deck boundary, keep the preceding two cards out of this round.
  const recent=new Set(lastCards);
  deck.sort((a,b)=>Number(recent.has(cases[b]))-Number(recent.has(cases[a])));
 }
 const card=cases[deck.pop()];lastCards.push(card);if(lastCards.length>2)lastCards.shift();return card;
}
function start(card,solo=false,swap=false){
 const chosen=card||draw();
 game={card:chosen,round:1,limit:card?1:3,step:0,stars:0,solo,swap,seconds:30,bonus:pick(prompts.length)};
}
function duel(){
 if(!game)return '<article class="sk-intro">'+tag('3 kort · en mobil')+'<h2>Vem har sista ordet?</h2><p>Du är för skoluniform. Din kompis är emot. Läs varannan replik och försök sedan utan hjälp.</p>'+button('pair','Spela två →','sk-main')+button('solo','Träna själv')+'<p class="sk-note">Ni samlar stjärnor ihop för bra argument. Tidtagning är valfri. Inget ljud spelas in.</p></article>'+link('svar','Välj en särskild invändning');
 const g=game,[title,a,b,c,d,e,k]=g.card;
 if(g.step===5)return '<article>'+tag('Klart · '+g.stars+' av '+(3*g.limit)+' stjärnor')+'<h2>En sista sak …</h2><p>Säg vilken replik som fick dig att tänka om. Prova den med egna ord.</p>'+button(g.solo?'solo':'swap',g.solo?'Tre nya kort':'Byt sida och spela igen','sk-main')+link('svar','Se alla svar')+'</article>';
 if(g.step===4)return '<article>'+tag('Kort '+g.round+' av '+g.limit)+'<h2>'+(g.solo?'Vad fick du med?':'Vad hörde ni?')+'</h2><p>Ge en stjärna för varje sak som kom med.</p>'+['Ett tydligt skäl med exempel','Ett svar på själva invändningen','En källa med gräns eller ett tydligt villkor'].map(t=>'<label><input type="checkbox"> '+t+'</label>').join('')+button('score',g.round===g.limit?'Visa resultat':'Dra nästa kort →','sk-main')+'</article>';
 const pro=g.step%2===0,who=g.solo?(pro?'Din tur':'Motspelaren'):('Spelare '+(pro!==g.swap?'1':'2'));
 const line=[a,b,c,d][g.step],text=[a,b,b,d][g.step];
 return '<article>'+tag('Kort '+g.round+' av '+g.limit+' · '+title)+'<h2 tabindex="-1">'+who+' · '+(pro?'för':'emot')+'</h2>'+
 '<div class="sk-track" aria-hidden="true">'+[0,1,2,3].map(n=>'<i class="'+(n<=g.step?'on':'')+'"></i>').join('')+'</div>'+
 '<p class="sk-quote">'+text+'</p><p>'+['Börja med skälet ovan. Lägg till ett eget exempel.',g.solo?'Läs motspelarens invändning. Vad är personens största oro?':'Läs invändningen eller hitta på en svårare.','Svara först högt. Öppna sedan tipset.',g.solo?'Ge din slutreplik högt innan du vänder på kortet.':'Ställ frågan ovan. Låt den som är för ge sin slutreplik.'][g.step]+'</p>'+
 (g.step>=2?more(g.step===2?'Se ett möjligt svar':'Visa slutrepliken','<p>'+ (g.step===2?line:e)+'</p>'):'')+
 (g.step===3?'<p class="sk-note">Bonus · '+prompts[g.bonus]+'</p>':'')+
 button('advance',[g.solo?'Visa invändningen':'Ge ordet till motståndaren','Svara nu →',g.solo?'Visa följdfrågan →':'Ställ följdfrågan →','Dela ut stjärnor'][g.step],'sk-main')+
 '<div class="sk-row">'+button('timer','Starta tid')+'<strong role="timer">'+g.seconds+' s</strong></div>'+source(k)+'</article>'+button('exit','Avsluta rundan');
}
function stop(){clearInterval(interval);interval=0;}
function clock(b){
 const el=b.parentElement.querySelector('[role=timer]');
 if(interval){stop();b.textContent='Fortsätt';return;}
 if(!game.seconds)game.seconds=30;
 const end=Date.now()+game.seconds*1000;
 b.textContent='Pausa';el.textContent=game.seconds+' s';
 interval=setInterval(()=>{
  if(!el.isConnected||!game){stop();return;}
  game.seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
  el.textContent=game.seconds?game.seconds+' s':'Avrunda lugnt';
  if(!game.seconds){stop();b.textContent='Ny tid';}
 },200);
}
function render(id){
 stop();
 const section=Object.hasOwn(sections,id)||id==='krav'||id==='tal-krav'?id:'text';
 const content=section==='text'?essayPage():(section==='tal'||section==='tal-krav')?talk(section==='tal-krav'):section==='duell'?duel():section==='kallor'?
 '<article>'+tag('Källkoll')+'<h2>Vad kan jag faktiskt säga?</h2><p>”Enligt SCB … Det får mig att tänka … Men siffran visar inte …”</p><p class="sk-note">Öppna ett kort för att se vad källan visar och vad som är osäkert. Originalen kräver nät.</p></article>'+sources.map((s,i)=>source(i)).join(''):answers(section==='krav');
 return '<div class="sk" lang="sv"><div class="sk-head"><a href="#/studio/sv">‹ Svenska</a><h1>Skoluniform</h1></div><div class="sk-nav" role="navigation" aria-label="Skoluniform">'+Object.entries(sections).map(([v,t])=>'<a href="'+base+v+'" '+(v===(section==='krav'?'svar':section==='tal-krav'?'tal':section)?'aria-current="page"':'')+'>'+t+'</a>').join('')+'</div>'+content+'</div>';
}
root.document?.addEventListener('click',ev=>{
 const b=ev.target.closest('.sk [data-sk]');if(!b)return;
 const a=b.dataset.sk;
 if(a==='timer'){clock(b);return;}
 stop();
 if(a==='prev'||a==='next'){
  const mode=location.hash.endsWith('/tal-krav')?'tal-krav':'tal';
  cues[mode]=a==='prev'?Math.max(0,cues[mode]-1):(cues[mode]+1)%speaking[mode].length;
 }
 if(a==='pair'||a==='solo'||a==='swap')start(null,a==='solo',a==='swap'&&!game.swap);
 if(a.startsWith('try-')){start((location.hash.endsWith('/krav')?extra:cases)[Number(a.slice(4))],true);location.hash=base+'duell';return;}
 if(a==='exit')game=null;
 if(a==='advance'){game.step++;game.seconds=30;}
 if(a==='score'){
  game.stars+=b.closest('article').querySelectorAll('input:checked').length;
  if(game.round>=game.limit)game.step=5;
  else Object.assign(game,{card:draw(),round:game.round+1,step:0,seconds:30,bonus:(game.bonus+1)%prompts.length});
 }
 root.MOL_RENDER();
 const title=document.querySelector(a==='prev'||a==='next'?'.sk-cue h3':'.sk h2');
 if(title){title.tabIndex=-1;title.focus({preventScroll:true});title.scrollIntoView({block:'nearest'});}
});
root.addEventListener('hashchange',()=>{stop();if(!location.hash.startsWith(base)){game=null;cues.tal=cues['tal-krav']=0;}});
root.addEventListener('pagehide',stop);
root.MO_UNIFORM={render};
})(window);
