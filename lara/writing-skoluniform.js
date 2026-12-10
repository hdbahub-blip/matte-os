(function(root){
'use strict';
const p=(label,text,why,ask,starter)=>({label,text,why,ask,starter});
const t=(name,...ideas)=>({name,ideas});
const data=[
 {
  name:'Skoluniform · för',
  title:'Argumenterande text · för skoluniform',
  purpose:'Påverka vad läsaren tycker genom att säga vad du vill, ge olika skäl och svara på ett rimligt motargument. Det här är ett övningsexempel, inte fakta om vad alla skolor eller elever gör.',
  topic:'Skoluniform · för',
  modelTitle:'Prova en enkel skoluniform',
  parts:[
   p('1. Inledning och tes','Tänk dig att du vill ta på dig samma tröja som i går, men oroar dig för vad någon i klassen ska säga. Så ska inte en skoldag behöva börja. Jag tycker att skolan ska prova en enkel skoluniform under en kort period.','Första meningen gör frågan konkret. Sista meningen är tesen. Den säger exakt vad skribenten vill att skolan ska göra: prova en uniform.','Vad är din ståndpunkt? Säg vad skolan borde göra i en enda mening.','Jag tycker att skolan ska …'),
   p('2. Argument 1 · Mindre klädpress','För det första kan gemensamma plagg göra det mindre viktigt att ha ett visst märke. Om alla till exempel kan välja samma enkla tröja behöver ingen skaffa den senaste modellen för att följa just den klädtrenden i skolan.','Skälet är mindre press att följa klädtrender. Tröjan är ett exempel som visar hur. Texten lovar inte att all press försvinner.','Vilken sorts klädpress vill du minska? Visa en konkret situation.','För det första … Till exempel …'),
   p('3. Argument 2 · Ett enklare val','För det andra blir klädvalet enklare för den som ofta fastnar framför garderoben. Den som vill kan plocka fram skolplaggen kvällen innan och slippa börja om med samma beslut nästa morgon.','Ett annat skäl: färre beslut på morgonen. Det handlar om själva valet, inte om vad andra tycker.','Vilket annat skäl kan få läsaren att förstå ditt förslag? Ge ett exempel som skiljer sig från det första.','Ett annat skäl är att …'),
   p('4. Motargument · Vad säger någon som inte håller med?','En invändning är att en uniform kan kosta pengar. Det vore orättvist om en familj måste köpa särskilda kläder fast eleven redan har det som behövs hemma.','Skribenten tar upp en verklig invändning och visar varför den är viktig.','Vilken nackdel skulle en elev eller förälder kunna lyfta? Förklara den rättvist.','En invändning är att …'),
   p('5. Bemötande · Svara på invändningen','Det håller jag med om. Därför borde skolan bara prova förslaget om den kan låna ut plaggen gratis, med flera bekväma modeller att välja mellan. Annars är priset ett skäl att avstå.','Skribenten accepterar att kostnaden kan vara ett problem. Villkoret om utlåning svarar på problemet utan att låtsas att kläderna är gratis för skolan.','Vad kan du hålla med om? På vilket villkor skulle ditt förslag ändå kunna fungera?','Det är sant att … Därför skulle skolan behöva …'),
   p('6. Avslutning · Återvänd till tesen','En uniform löser inte allt. Men ett kort försök kan visa hur eleverna upplever klädpressen och morgonvalet. Prova om det går att ordna utan kostnad för familjerna. Fråga sedan eleverna innan skolan bestämmer om den ska fortsätta.','Slutet samlar skälen och upprepar förslaget med nya ord. Det avslutar med ett tydligt nästa steg, utan att starta ett nytt argument.','Vad vill du att läsaren minns? Föreslå vad skolan ska göra först.','Därför föreslår jag att … Efteråt kan skolan …')
  ],
  topics:[
   t('Skoluniform · för','Föreslå ett kort försök och säg vilka plagg du menar.','Beskriv en vardagssituation där märkestrender kan spela mindre roll.','Visa hur färre klädval skulle kunna förenkla en morgon.','Ta upp vad ett extra klädköp skulle betyda för en familj.','Gör ett kostnadsfritt lån till villkor. Nämn flera modeller eller storlekar.','Föreslå att elever får säga vad som fungerade innan skolan väljer att fortsätta.'),
   t('Prova skoltröja i stället för hel uniform','Föreslå en gemensam tröja men egna kläder i övrigt.','Förklara varför en gemensam tröja kan minska pressen kring just den delen av klädseln.','Visa hur egna byxor eller kjol kan ge mer val än en hel uniform.','Ta upp att en tröja ändå kan kännas begränsande eller obekväm.','Föreslå att elever provar flera material eller modeller och får ge återkoppling.','Knyt tillbaka till ett begränsat försök, inte ett krav utan utvärdering.')
  ],
  checks:['Syns min tes tidigt?','Ger jag två olika skäl och visar vad de betyder i vardagen?','Är motargumentet rimligt och bemöter jag just det?','Skiljer jag på exempel, egna åsikter och sådant jag behöver en källa till?','Återkommer jag till tesen utan att börja om?'],
  challenge:'Pröva den svåra frågan: vem ansvarar för kostnaden när familjen lånar gratis? Om du inte vet kostnaden, säg vad skolan behöver ta reda på i stället för att hitta på en siffra.',
  speech:{
   model:['Har du någon gång tvekat att ta på dig en tröja för att du undrar vad andra ska säga? Jag vill att skolan provar en enkel uniform under en kort period.','Mitt första skäl är att ett gemensamt plagg kan göra ett visst märke mindre viktigt. Mitt andra skäl är att en del får ett enklare val på morgonen.','Men uniformer kostar. Det vore fel att kräva ett extra köp. Skolan ska bara prova om plaggen kan lånas gratis och elever kan välja något som sitter bekvämt.','Jag föreslår alltså ett försök, inte en regel för alltid. Fråga sedan eleverna hur det funkade innan skolan bestämmer sig. Tack.'],
   notes:['En tröja → oro → min tes: prova uniform kort','Skäl 1: färre märkestrender · skäl 2: enklare val','Invändning: kostnad → gratis lån och bekvämt val','Kort försök → fråga eleverna → tack'],
   tip:'Gör en paus efter öppningsfrågan. Säg sedan din tes tyst för dig själv eller högt innan du tränar resten. Använd stödorden i stället för att läsa hela texten.'
  }
 },
 {
  name:'Skoluniform · emot',
  title:'Argumenterande text · emot skoluniform',
  purpose:'Påverka vad läsaren tycker genom att säga vad du vill, ge olika skäl och svara på ett rimligt motargument. Det här är ett övningsexempel, inte fakta om vad alla skolor eller elever gör.',
  topic:'Skoluniform · emot',
  modelTitle:'Låt elever välja sina kläder',
  parts:[
   p('1. Inledning och tes','En elev gillar stora tröjor. En annan klär sig färgstarkt. Båda kan vara redo att lära sig även om de inte ser likadana ut. Jag tycker att skolan ska låta eleverna välja sina kläder i stället för att införa skoluniform.','Två bilder visar hur frågan märks i vardagen. Sista meningen är tesen, alltså textens huvudsakliga åsikt.','Vilken regel vill du ha eller slippa? Säg din ståndpunkt tidigt.','Jag tycker att skolan ska … i stället för att …'),
   p('2. Argument 1 · Utrymme att vara sig själv','För det första kan kläder vara ett sätt att uttrycka vem man är. En person kan till exempel visa sin musiksmak med en tröja, medan någon annan väljer en modell som känns bekväm. En hel uniform skulle minska de valen.','Det första skälet handlar om uttryck och att kunna välja något man känner sig bekväm i. Två små exempel förklarar vad valfrihet kan betyda.','Vad betyder fria klädval i praktiken? Använd ett litet exempel.','För det första … Ett exempel är …'),
   p('3. Argument 2 · Använd det som redan finns','För det andra kan en uniform bli ett extra inköp. En familj kan behöva köpa två uppsättningar för att hinna tvätta, trots att eleven redan har fungerande kläder.','Det andra skälet gäller pengar, inte personlig stil. Ordet ”om” gör skillnad: texten påstår inte att alla uniformssystem fungerar likadant.','Vad kan bli svårare eller dyrare i en konkret situation? Säg ”kan” om det inte gäller alla.','Ett annat skäl är att … Om … kan …'),
   p('4. Motargument · Ta den andra sidan på allvar','Den som vill ha uniform kan invända att lika kläder gör märken mindre synliga. Ingen ska behöva känna sig utanför för att ha en annan tröja.','Skribenten återger ett starkt argument för uniform så rättvist att den andra sidan kan känna igen sin tanke.','Vilket bra skäl har den som tycker tvärtom? Förklara utan att göra det löjligt.','Den som vill … kan säga att …'),
   p('5. Bemötande · Visa ett alternativ','Men det är kommentarerna om andras kläder vi behöver ändra. Skolan kan säga ifrån när någon blir retad, och elever kan prata om hur grupptryck märks. Då jobbar vi med problemet även när det gäller skor eller väskor.','Svaret tar upp samma problem som motargumentet, men ger en annan lösning. Det säger inte att klädpress är oviktig.','Vad kan skolan göra åt problemet utan att införa uniform? Visa hur det skulle hjälpa.','Det problemet behöver vi ta på allvar, men …'),
   p('6. Avslutning · Samla budskapet','Låt eleverna fortsätta använda kläder de trivs i och redan har. Lägg ansträngningen på att ingen blir retad för vad den har på sig. Det är viktigare att behandla varandra lika än att klä sig lika.','Slutet återvänder till tesen, sammanfattar alternativet och landar i en minnesvärd sista mening.','Vad vill du att läsaren kommer ihåg efter sista meningen? Ta inte upp ett nytt skäl här.','Därför tycker jag att … Det viktigaste är …')
  ],
  topics:[
   t('Skoluniform · emot','Ta tydlig ställning: elever ska få välja kläder själva.','Visa med ett plagg vad uttryck, passform eller bekvämlighet kan betyda.','Beskriv ett tänkt extra inköp utan att hitta på pris eller säga att det drabbar alla.','Erkänn att färre synliga märkesskillnader kan vara ett rimligt mål.','Förklara hur skolan kan bemöta retande eller kränkningar utan uniform.','Upprepa tesen kort och betona hur elever behandlar varandra.'),
   t('Klädval med enkla regler i stället för uniform','Föreslå egna kläder med en enkel regel som gäller i en viss situation.','Visa hur egna kläder kan tillåta olika storlek, stil eller passform.','Ge ett konkret exempel på när en orsak till en regel är tydlig, som skydd vid slöjd.','Erkänn att en uniform kan göra klädregeln enkel att förklara.','Föreslå en kort och begriplig regel för situationen som faktiskt behöver den.','Knyt tillbaka till fria val i vardagen och en tydlig regel där det behövs.')
  ],
  checks:['Kan jag hitta min tes direkt?','Skiljer jag mellan personlig stil och kostnad som två olika skäl?','Ger jag motargumentet en rättvis chans innan jag svarar?','Säger jag vad som skulle kunna hända, utan att presentera en gissning som fakta?','Låter sista meningen som ett avslut av hela texten?'],
  challenge:'Prova att skriva den invändning som känns svårast att svara på. Ge först den andra sidan rätt i något litet och formulera sedan den skillnad som fortfarande får dig att tycka som du gör.',
  speech:{
   model:['Titta på kläderna runt er. Någon väljer en stor tröja. Någon vill ha färg. Jag tycker att vi ska få välja själva i stället för att ha skoluniform.','Det första skälet är att våra kläder kan visa vad vi gillar och vad vi känner oss bekväma i. Det andra är att en uniform kan betyda ett extra inköp av plagg vi inte behöver hemma.','En del säger att uniform gör märken mindre synliga. Det är ett rimligt mål. Men skolan behöver säga ifrån när någon blir retad, vare sig det gäller tröjan, skorna eller väskan.','Behåll klädvalet och ta klädpressen på allvar. Det är viktigare att vi behandlar varandra lika än att vi klär oss lika. Tack.'],
   notes:['Olika tröjor → min tes: välj själv','Skäl 1: uttryck/bekvämt · skäl 2: extra inköp','Invändning: färre synliga märken → stoppa retandet','Behåll valet → behandla lika → tack'],
   tip:'Säg ditt sista budskap lugnt. Öva först med hela manuset och sedan med stödorden. Om du tappar en mening, gå vidare till nästa stödord.'
  }
 }
];
if(typeof module==='object'&&module.exports)module.exports=data;
root.MOL_WRITING_UNIFORMS=data;
})(typeof window!=='undefined'?window:globalThis);
