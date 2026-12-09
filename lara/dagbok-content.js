/* Pedagogiskt innehåll: Svenska åk 8 · Dagboksinlägg. Inga elevuppgifter. */
(function(root,factory){
  'use strict';
  const content=factory();
  if(typeof module==='object'&&module.exports)module.exports=content;
  if(root&&typeof root==='object')root.MODiaryContent=content;
})(typeof window==='object'?window:null,function(){
  'use strict';

  const lessons=[
    {id:'perspektiv',title:'Skriv inifrån karaktären',lead:'Skriv jag, mig och min. Läsaren ska uppleva dagen med den som skriver. Välj Erik Ponti eller en annan karaktär i romanen.',example:'Utifrån: ”Erik blev nervös.” Inifrån Erik: ”Jag ville säga något, men orden fastnade.”',why:'Jag-form visar vems blick vi följer. Karaktären kan berätta vad andra gör, men bara gissa vad de tänker.',tip:'Ring in namn och ”han/hon” som syftar på din huvudperson. Byt där det behövs, inte överallt.'},
    {id:'kalla',title:'Skilj boken från din tolkning',lead:'Hitta en faktisk händelse i boken. Lägg sedan till en tanke du föreställer dig att karaktären skulle kunna ha.',example:'Boken: ”Här antecknar jag vad Pierre faktiskt gör i mitt valda avsnitt.” Tolkning: ”Med Pierre känner jag mig mindre ensam.”',why:'Du förankrar texten i romanen utan att låtsas att boken har berättat alla känslor.',tip:'Anteckna gärna avsnitt eller sida för dig själv. Hitta inte på ett kalenderdatum eller en replik som du tillskriver boken.'},
    {id:'bygg',title:'Bygg din dag i fem delar',lead:'Öppna med dagens stämning. Berätta om en vald händelse, visa en känsla, fundera över varför och avsluta med en tanke framåt.',example:'Öppning: ”Jag trodde att allt skulle kännas lättare här.” Slut: ”I morgon vill jag veta vad jag vågar säga.”',why:'En händelse får ta plats. Början väcker en fråga, och slutet återvänder till den.',tip:'Kedjan som stöd: händelse → känsla → varför → handling → reflektion → framtid. Det är ingen tvingande mall.'},
    {id:'gestalta',title:'Visa vad känslan gör',lead:'Välj en liten handling, en tanke eller ett kroppstecken. Läsaren behöver inte få hela känslan förklarad på en gång.',example:'”Jag var arg.” → ”Jag bet ihop käkarna innan jag svarade.”',why:'En precis detalj låter läsaren upptäcka känslan. En detalj som passar scenen räcker långt.',tip:'Testa en tanke, ett kroppstecken eller en handling. Välj den som passar dina ord bäst.'},
    {id:'ordval',title:'Välj ordet som passar',lead:'Byt inte bara ord för variation. Välj ett ord som stämmer med vad karaktären faktiskt känner och varför.',example:'”Jag var ledsen.” → ”Jag var besviken. Jag hade trott att någon skulle säga ifrån.”',why:'Besviken säger något mer precist än ledsen: karaktären hade hoppats på ett annat resultat.',tip:'Läs meningen högt. Skulle din karaktär formulera sig så, när ingen annan läser?'},
    {id:'samband',title:'Bind ihop meningar',lead:'Visa hur tankarna hänger ihop. Eftersom leder till orsaken, därför leder till följden och men ställer två saker mot varandra.',example:'”Jag sa inget eftersom jag var rädd.” Orsak: rädsla. ”Jag var rädd. Därför sa jag inget.” Följd: tystnad.',why:'Ett passande sambandsord gör att läsaren slipper gissa vilket håll tanken går.',tip:'Välj sambandsord för betydelsen, inte för att texten ska låta svårare.'},
    {id:'skiljetecken',title:'Sätt punkt och komma',lead:'En punkt avslutar en tanke. Komma skiljer ord i en uppräkning och kan göra gränsen tydlig före men mellan två hela satser.',example:'Uppräkning: ”Jag var arg, ledsen och rädd.” Två hela satser: ”Jag ville svara, men jag behöll lugnet.”',why:'”Jag var arg, jag gick till mitt rum” fogar bara ihop två hela meningar med komma. Sätt punkt eller skriv exempelvis ”Jag var arg och gick till mitt rum”.',tip:'Läs högt. Om tanken är färdig, prova en punkt. Börja nästa mening med stor bokstav.'},
    {id:'reflektion',title:'Gå från känsla till tanke',lead:'Fråga ”Varför kändes det så?” och ”Vad hade kunnat hända om jag agerat annorlunda?” Låt karaktären ha två känslor samtidigt.',example:'”En del av mig vill slå tillbaka. Samtidigt vill jag inte ge någon en anledning att straffa mig.”',why:'Två skäl som drar åt olika håll gör valet svårare och tanken mer trovärdig.',tip:'Skriv en tanke som bara just den här karaktären hade kunnat ha i situationen.'},
    {id:'rod-trad',title:'Håll ihop dagen',lead:'Ny tanke eller nytt skede? Börja ett nytt stycke. Låt styckena föra samma händelse framåt i stället för att börja om.',example:'Stycke 1: ”Jag höll tillbaka orden.” Stycke 2: ”Nu undrar jag vad som hade hänt om jag sagt något.”',why:'Nästa stycke tar vid där det första slutar. Den röda tråden är frågan om att tala eller tiga.',tip:'Variera gärna längden: en kort mening kan dra blicken till det viktigaste.'},
    {id:'kontroll',title:'Läs som din egen redaktör',lead:'Kontrollera en sak åt gången. Börja med perspektivet och händelsen. Gå sedan vidare till språket och sist till formatet.',example:'Lärarens format: rubriken ”Dagboksinlägg”, datum, 150–300 ord och Times New Roman i storlek 12.',why:'Om du börjar med ett kommatecken kan du missa en viktigare sak: att en händelse i texten behöver kontrolleras i boken.',tip:'Läs högt en gång. Markera en sak som fungerar och välj bara en konkret ändring att börja med.'}
  ];

  const topics=[
    {id:'orattvisa',title:'När något känns orättvist',event:'Leta i romanen efter en situation där någon behandlas annorlunda. Välj vad karaktären faktiskt ser.',feeling:'Frustrerad',reason:'Jag upplever att samma regler inte gäller för alla.',thought:'Vad hade jag tyckt om jag stått på den andra sidan?',action:'Överväg vad karaktären gör när det blir orättvist. Utgå från lästa handlingar.',effect:'Det jag gör eller låter bli kan påverka vem som känner sig trygg efteråt.',start:'Det som känns mest orättvist är …'},
    {id:'mobbning',title:'Att se någon bli utsatt',event:'Sök en passage där någon blir förminskad, utpekad eller utesluten. Kontrollera vem som gör vad.',feeling:'Orolig eller skamsen',reason:'Jag märker hur svårt det är att agera när andra ser på.',thought:'Blir det lättare för dem som bestämmer om jag inte säger något?',action:'Låt karaktären tänka över vad hen gjorde, eller vad hen önskar att hen gjort.',effect:'Tystnad kan kännas trygg för mig i stunden och tung efteråt.',start:'Jag märkte det, och ändå …'},
    {id:'makt',title:'Vem bestämmer över vem?',event:'Hitta ett ställe på Stjärnsberg som visar hur äldre och yngre elever behandlas. Kontrollera detaljerna i texten.',feeling:'Misstänksam',reason:'Jag är osäker på om reglerna eller människorna bestämmer.',thought:'Varför låter andra den ordningen fortsätta?',action:'Beskriv en faktisk handling; fundera sedan över vilka alternativ karaktären såg.',effect:'Ett litet val kan förändra hur andra ser på mig eller hur jag ser på mig själv.',start:'Det är inte bara orden som stör mig. Det är att …'},
    {id:'pierre',title:'Vänskap och tillit',event:'Hitta ett avsnitt där Pierre påverkar din valda karaktär. Ta en verklig detalj från just den passagen.',feeling:'Lättad eller tacksam',reason:'Jag behöver inte alltid bära samma oro ensam.',thought:'Vad gör att jag litar på honom just nu?',action:'Skriv vad din karaktär faktiskt gör. Lägg till en tänkbar tanke, inte en påhittad replik ur boken.',effect:'Jag lägger märke till vad vänskap gör med de val jag vågar överväga.',start:'Med Pierre behöver jag inte …'},
    {id:'nyborjan',title:'En ny början på Stjärnsberg',event:'Leta efter en passage om ankomsten eller den första tiden på skolan. Välj en kontrollerbar detalj.',feeling:'Förväntansfull och osäker',reason:'Jag hoppas på förändring men vet inte vad som väntar.',thought:'Vad är faktiskt nytt, och vad känner jag igen?',action:'Visa vad karaktären tittar efter, väntar på eller försöker förstå.',effect:'Det första intrycket kan förändra vad jag hoppas på i morgon.',start:'Innan jag kom hit trodde jag att …'},
    {id:'mod',title:'Mod fast det känns läskigt',event:'Välj ett bokställe där karaktären överväger något som känns riskfyllt. Skriv vad texten faktiskt visar.',feeling:'Rädd men beslutsam',reason:'Jag ser ett skäl att agera trots att jag inte vet hur det slutar.',thought:'Vad är jag rädd att förlora, och vad är jag rädd att göra?',action:'Visa ett konkret val, även om det bara är att vänta, hålla sig lugn eller våga säga något.',effect:'Att känna rädsla gör inte mitt beslut mindre modigt.',start:'Jag var rädd för … Ändå …'},
    {id:'gemenskap',title:'Utanför eller en del av något',event:'Leta efter en situation där en person ställs utanför eller får vara med. Undersök vilka detaljer boken ger.',feeling:'Ensam, trygg eller överraskad',reason:'Jag vill veta om någon märker att jag är där.',thought:'Försöker jag passa in, eller kan jag vara mig själv?',action:'Välj en liten handling som visar hur karaktären reagerar på situationen.',effect:'Ett ögonblick av gemenskap kan förändra resten av dagen.',start:'Jag brukar låtsas att det inte spelar någon roll, men …'},
    {id:'sjalvkontroll',title:'Ilska och självkontroll',event:'Hitta en konflikt i romanen. Skilj vad som faktiskt händer från vad karaktären skulle kunna vilja göra.',feeling:'Arg, pressad eller kluven',reason:'Jag vill försvara mig men också tänka på vad som kan hända efteråt.',thought:'Kan jag reagera utan att ge någon mer makt över mig?',action:'Beskriv ett ögonblick innan karaktären svarar eller agerar.',effect:'Ett snabbt val kan få en lång följd. Säg vilken följd karaktären oroar sig för.',start:'Det första jag ville göra var … Men …'},
    {id:'konflikt',title:'Två viljor samtidigt',event:'Välj en passage där din karaktär ställs inför ett val. Kontrollera vad hen faktiskt väljer.',feeling:'Kluven',reason:'Båda alternativen kostar något.',thought:'En del av mig vill … Samtidigt …',action:'Skriv vad karaktären valde. Använd sedan dagboken för att utforska det andra möjliga valet.',effect:'Det motsatta valet hade kanske förändrat vem jag behöver förklara mig för.',start:'Om jag gör det ena … Om jag gör det andra …'},
    {id:'hopp',title:'Vad hoppas jag på nu?',event:'Hitta ett ögonblick i romanen som ger karaktären någon möjlighet. Använd en kontrollerad detalj ur passagen.',feeling:'Försiktigt hoppfull',reason:'Något har förändrats, även om allt inte är löst.',thought:'Vad kan jag påverka i morgon, och vad kan jag inte styra?',action:'Låt karaktären formulera ett litet hopp som passar händelsen.',effect:'Hoppet säger något om vad som blev viktigast under just den här dagen.',start:'I morgon hoppas jag …'}
  ];

  const connectors=[
    {title:'Orsak',words:['eftersom','därför att'],example:'Jag tvekar eftersom jag inte vet vad som väntar.'},
    {title:'Konsekvens',words:['därför','vilket gjorde att','därmed'],example:'Jag vågade inte svara. Därför blev jag tyst.'},
    {title:'Motsats',words:['men','däremot','trots att','även om'],example:'Trots att jag var nervös försökte jag säga vad jag menade.'},
    {title:'Tillägg',words:['dessutom','även'],example:'Jag var trött. Dessutom hade jag svårt att glömma det som hänt.'},
    {title:'Tid',words:['först','sedan','därefter','till slut'],example:'Först ville jag gå. Sedan stannade jag för att lyssna.'},
    {title:'Dubbla känslor',words:['samtidigt'],example:'Jag var glad att det var över. Samtidigt skämdes jag för min tystnad.'},
    {title:'Osäkerhet',words:['kanske','jag undrar om'],example:'Jag undrar om jag hade förstått det annorlunda om jag stått längre bort.'}
  ];

  const words=[
    {title:'Ilska',items:[
      {word:'irriterad',meaning:'Något stör mig, men jag är inte nödvändigtvis väldigt arg.',example:'Jag blev irriterad när jag inte fick tala till punkt.'},
      {word:'frustrerad',meaning:'Jag vill förändra något men kommer inte vidare.',example:'Jag var frustrerad över att ingen verkade vilja ändra på saken.'},
      {word:'rasande',meaning:'Jag är mycket arg. Ordet behöver passa styrkan i situationen.',example:'Jag var så rasande att jag tog en stund innan jag svarade.'}
    ]},
    {title:'Nedstämdhet',items:[
      {word:'sårad',meaning:'Det någon sa eller gjorde träffade mig personligt.',example:'Jag ville visa att jag inte blev sårad, fast jag blev det.'},
      {word:'besviken',meaning:'Det blev inte som jag hade hoppats.',example:'Jag blev besviken. Jag hade väntat mig stöd.'},
      {word:'nedstämd',meaning:'Jag känner mig låg eller dämpad.',example:'När jag blev ensam kände jag mig nedstämd.'}
    ]},
    {title:'Rädsla och oro',items:[
      {word:'orolig',meaning:'Jag undrar vad som kan hända och det gör mig spänd.',example:'Jag var orolig för vad de skulle säga senare.'},
      {word:'nervös',meaning:'Jag är spänd inför något särskilt som jag själv ska göra.',example:'Jag var nervös just innan jag skulle tala.'},
      {word:'osäker',meaning:'Jag vet inte hur jag ska förstå något eller vad jag ska göra.',example:'Jag var osäker på om frågan var allvarligt menad.'}
    ]},
    {title:'Glädje och lättnad',items:[
      {word:'glad',meaning:'Något gav mig glädje, inte nödvändigtvis efter en oro.',example:'Jag blev glad av att få prata en stund.'},
      {word:'lättad',meaning:'En oro eller ett tryck minskade.',example:'Jag var lättad när jag förstod att jag kunde gå.'},
      {word:'tacksam',meaning:'Jag uppskattar något som en annan person gjorde eller gav.',example:'Jag var tacksam för att någon lyssnade klart.'}
    ]},
    {title:'Ensamhet och gemenskap',items:[
      {word:'ensam',meaning:'Jag är för mig själv eller känner mig utan sällskap.',example:'Trots att andra var där kände jag mig ensam.'},
      {word:'utanför',meaning:'Jag känner att jag inte får vara med.',example:'När de pratade vidare utan mig kände jag mig utanför.'},
      {word:'övergiven',meaning:'Jag känner att någon jag räknade med har lämnat mig utan stöd.',example:'Jag kände mig övergiven när stödet jag litade på uteblev.'}
    ]},
    {title:'Mod och tvekan',items:[
      {word:'modig',meaning:'Jag vågar göra något trots att det känns svårt eller farligt.',example:'Att be om hjälp kändes modigt, fast jag darrade.'},
      {word:'beslutsam',meaning:'Jag har bestämt mig för att försöka hålla fast vid ett val.',example:'Jag var beslutsam: jag ville tänka innan jag svarade.'},
      {word:'tveksam',meaning:'Jag har inte bestämt mig eller är inte övertygad.',example:'Jag var tveksam till att säga vad jag tyckte.'},
      {word:'kluven',meaning:'Jag dras mellan två viljor eller övertygelser.',example:'Jag var kluven. Jag ville stanna, men ville också slippa bråket.'}
    ]}
  ];

  const levels=[
    {title:'Ilska och orättvisa',E:'Jag blev arg.',C:'Jag blev arg eftersom jag tyckte att de behandlade mig orättvist.',A:'Jag bet ihop. En del av mig ville slå tillbaka, men då hade de kanske fått en anledning att straffa mig.',why:'Samma känsla får först en orsak och sedan kroppsspråk, konflikt och en möjlig konsekvens.'},
    {title:'Vänskap med Pierre',E:'Pierre är en bra vän.',C:'Jag känner mig trygg med Pierre eftersom jag vågar säga vad jag tycker.',A:'Med Pierre behöver jag inte låtsas vara stark hela tiden. Det märker jag på hur lätt det är att prata med honom.',why:'Ett omdöme blir först en känsla. Sedan kommer en detalj som läsaren kan känna igen.'},
    {title:'Rädsla',E:'Jag var rädd.',C:'Jag var rädd för vad de äldre eleverna skulle kunna göra.',A:'Hjärtat slog hårt. Trots att jag var rädd ville jag inte låta dem bestämma vad jag skulle säga.',why:'Den starkare texten behåller orsaken och visar vad känslan gör med nästa val.'}
  ];

  const writing=[
    {id:'start',title:'Inledning',prompt:'Sätt datum för det valda avsnittet enligt uppgiften. Skriv sedan en första tanke som säger hur dagen kändes för din karaktär.',start:'När jag tänker tillbaka på dagen …',check:'Början hör ihop med det som händer senare.'},
    {id:'event',title:'Händelsen',prompt:'Välj en händelse ur boken. Skriv vad jagpersonen faktiskt såg, hörde eller gjorde. Kontrollera mot texten.',start:'Det började när …',check:'Min detalj går att hitta i romanen.'},
    {id:'feeling',title:'Känslor och reaktion',prompt:'Välj en känsla och visa den med något karaktären gör, tänker eller märker i kroppen.',start:'Innan jag hann tänka …',check:'Läsaren märker känslan utan att jag bara namnger den.'},
    {id:'reflection',title:'Reflektion',prompt:'Förklara varför det kändes så. Visa gärna en annan tanke som krockar med den första.',start:'En del av mig … Samtidigt …',check:'Jag har förklarat vad som stod på spel för karaktären.'},
    {id:'ending',title:'Avslutning',prompt:'Låt sista meningen blicka framåt eller återvända till tanken du öppnade med.',start:'I morgon hoppas jag …',check:'Slutet hör ihop med händelsen och börjar inte på en ny berättelse.'}
  ];

  const rubric=[
    {title:'Innehåll',levels:{
      E:'Texten följer uppgiften i huvudsak. Några händelser och känslor beskrivs enkelt. Karaktärens perspektiv antyds.',
      C:'Texten följer uppgiften tydligt. Händelser och känslor utvecklas. Karaktärens perspektiv framgår trovärdigt och gestaltas i viss mån genom tankar och känslor.',
      A:'Texten utvecklar både yttre händelser och inre känslor på ett nyanserat sätt. Karaktärens perspektiv gestaltas levande och konsekvent genom både reflektioner och handlingar.'
    }},
    {title:'Textstruktur',levels:{
      E:'Texten har en enkel dagboksstruktur med datum och kort händelsebeskrivning.',
      C:'Texten är tydligt uppbyggd med datum, beskrivning av dagens händelser och reflektioner/tankar. Innehållet hänger samman och är lätt att följa.',
      A:'Texten är välstrukturerad med en tydlig röd tråd. Händelser och reflektioner vävs ihop på ett sätt som skapar djup i berättelsen.'
    }},
    {title:'Språk och stil',levels:{
      E:'Enkelt språk med grundläggande ordförråd. Meningarna är begripliga men enkla. Vissa språkliga fel kan förekomma.',
      C:'Varierat språk med relativt fungerande meningsbyggnad. Språkliga fel stör sällan förståelsen. Dagboksstilen används tydligt.',
      A:'Välutvecklat och varierat språk som lyfter innehållet. Dagboksstilen är tydlig, trovärdig och anpassad till karaktärens perspektiv. Språket är säkert och nyanserat.'
    }},
    {title:'Helhetsbedömning',levels:{
      E:'Innehåll och form fungerar i huvudsak som en dagbokstext utifrån uppgiften.',
      C:'Innehåll och form fungerar relativt väl som en dagbokstext utifrån uppgiften.',
      A:null
    },partialA:'Innehåll och form fungerar väl som en dagbokstext utifrån uppgiften. Texten är trovärdig, samman-',note:'Resten av A-kriteriet är avklippt i lärarens bild.'}
  ];

  const model={
    intro:'Modell i en annan, påhittad berättelse: Noor skriver efter en repetition. Texten visar tekniken och går inte att använda som inlämning om Ondskan.',
    text:`Dagboksinlägg

[Datum]

Jag tog med den nya texten till repetitionen i dag. Jag hade vikt papperet fyra gånger för att kunna stoppa det i fickan. Ändå höll jag det i handen hela vägen dit. Jag tänkte att jag skulle läsa första raden så fort det blev tyst.

När det äntligen blev min tur läste jag för snabbt. På andra raden tappade jag bort mig. Jag försökte skratta, men jag vek papperet en gång till och tittade ner. Ingen annan skrattade. Sam bad mig bara att börja om, lite långsammare.

Det svåra var inte att läsa fel. Det svåra var att jag hade tagit för givet att de andra skulle tycka att min text var dålig. Jag undrar hur ofta jag bestämmer i förväg vad de tänker. När jag läste på nytt hann jag höra mina egna ord. De lät annorlunda när jag inte skyndade mig förbi dem.

I morgon vill jag läsa den nya slutraden också. Jag behöver inte börja om från början den här gången.`,
    notes:[
      'Vikt papper och sänkt blick visar nervositet utan att berättaren behöver skriva ”jag var nervös” först.',
      'Repliken återges indirekt. Noor kan höra vad Sam ber om, men vet inte vad Sam tänker.',
      '”Jag undrar hur ofta …” är reflektion: Noor tolkar sin egen reaktion i stället för att bara återberätta.',
      'Slutet återvänder till att läsa högt. Det känns som en fortsättning på samma dag, inte som en ny handling.'
    ]
  };

  const exercises=[];
  const choice=(lesson,id,prompt,help,options,answer,why)=>exercises.push({id,lesson,kind:'choice',prompt,help,options,answer,model:options[answer],why});
  const open=(lesson,id,prompt,help,model,why,...criteria)=>exercises.push({id,lesson,kind:'open',prompt,help,model,why,criteria});
  const order=(lesson,id,prompt,help,options,indices,why)=>exercises.push({id,lesson,kind:'order',prompt,help,options,order:indices,model:indices.map(i=>options[i]).join(' '),why});

  // Egna övningsmeningar. De är inte citat eller belägg för scener i romanen.
  choice('perspektiv','p01','Vilken mening passar bäst när Erik skriver om sin egen osäkerhet?','Leta efter en mening där den som tänker säger jag.',[
    'Erik märkte att han tvekade.','Jag visste inte om jag vågade svara.','Det var tydligt för alla att Erik var osäker.'
  ],1,'Erik säger jag och skriver vad han själv vet: att han inte är säker på om han vågar svara.');
  open('perspektiv','p02','Gör om ”Erik hade händerna i fickorna” till Eriks dagbok. Lägg till en kort tanke.','Byt vem som säger meningen. Försök inte ändra vad som faktiskt sker.','Jag hade händerna i fickorna. Jag ville inte att någon skulle se att de darrade.','Första meningen berättar vad jag gjorde. Den andra lägger till ett möjligt motiv.','Jag-form.','Tanken hör ihop med handlingen.');
  choice('perspektiv','p03','Vilket påstående håller sig inom den som skriver sitt perspektiv?','Du kan se vad en annan gör, men inte läsa tankar.',[
    'När Pierre blev tyst undrade jag om han var orolig.','När Pierre blev tyst visste jag exakt vad han tänkte.','Pierre ville aldrig säga något till mig igen, det var säkert.'
  ],0,'”Undrade” gör det tydligt att ”orolig” är en gissning och att tystnaden är vad berättaren märker.');
  open('perspektiv','p04','Skriv om: ”Pierre undrade om Erik skulle säga något” så att det är Pierre som skriver.','Vems fundering kommer läsaren att få höra?','Jag undrade om Erik skulle säga något.','Pierre blir ”jag”. Erik är fortfarande den andra personen och behåller sitt namn.','Pierre är jagpersonen.','Erik har inte blivit ”jag”.');
  order('perspektiv','p05','Lägg meningsbitarna så att rösten först märker något, sedan berättar om sin egen tanke.','Det synliga kommer före tanken i just den här övningen.',[
    'Jag undrade om de hade hört mig.','De vände sig om.','Jag visste inte vad de tänkte.'
  ],[1,0,2],'Utifrån det som händer kan jag undra, men jag kan inte veta vad någon annan tänker.');
  open('perspektiv','p06','Gör meningen mer dagbokslik: ”Erik tyckte det var svårt att vara ny.”','Prova ”Jag trodde … men …” och behåll känslan av att vara ny.','Jag trodde att det skulle kännas enklare att vara ny. Varför känner jag mig fortfarande så osäker?','En egen fråga låter som något jagpersonen verkligen funderar på.','Använd jag-form.','Välj en fråga eller tanke som känns personlig.');
  choice('perspektiv','p07','Vilka ord behöver bytas när ”Erik gömde sina händer” skrivs av Erik i jag-form?','Både huvudpersonen och vem händerna tillhör behöver ändras.',[
    '”Erik” till ”jag”; låt ”sina” stå kvar.','”Erik” till ”vi”; ”sina” till ”era”.','”Erik” till ”jag”; ”sina” till ”mina”.'
  ],2,'”Jag gömde mina händer” visar både vem som gör något och vems händer det gäller.');

  choice('kalla','k01','Vilket är ett exempel på en tolkning, inte ett sakpåstående om romanen?','En tolkning är en möjlig läsning av en tanke, ett motiv eller en känsla.',[
    'Boken heter Ondskan.','Erik Ponti är ett namn i lärarens uppgift.','Jag föreställer mig att Erik känner sig tryggare med Pierre.'
  ],2,'”Föreställer mig” visar att tryggheten är en möjlig tolkning, inte en kontrollerad uppgift ur boken.');
  open('kalla','k02','Du hittar en passage där någon sänker blicken. Skriv en synlig handling och en möjlig jag-tanke om den.','Börja med vad man kan se. Lägg sedan till ”kanske”.','Hen tittade ner. Kanske ville hen slippa möta min blick.','Den första meningen kan beläggas om passagen visar det. Den andra är min gissning om varför.','Gör handlingen konkret.','Visa att tanken är en tolkning.');
  choice('kalla','k03','Du minns en scen tydligt från filmen men hittar den inte i boken. Vad gör du?','Uppgiften gäller romanen, inte filmversionen.',[
    'Byter till en händelse jag kan hitta i romanen.','Skriver att filmen är ett citat ur romanen.','Hittar på en boksida för scenen.'
  ],0,'Välj den källa läraren ber om. Filmen kan påminna dig om ett tema, men styrker inte vad romanen faktiskt berättar.');
  open('kalla','k04','Gör texten källärligare: ”Jag vet att de skrattade åt mig.” Skriv om om det enda som är säkert är att karaktären hör skratt.','Skilj vad du hör från hur du tolkar det.','Jag hörde ett skratt. Jag undrade om det var mig de skrattade åt.','Läsaren får både den säkra detaljen och en trovärdig osäker tanke.','Nämn vad som säkert hände.','Skriv en undran eller gissning, inte ett påstående om andras motiv.');
  order('kalla','k05','Ordna arbetsstegen: först fakta, sedan tolkning, till sist kontroll.','Börja med att öppna romanen.',[
    'Läs igenom och markera att känslan är min tolkning.','Välj en händelse som jag kan hitta i boken.','Lägg till hur jag föreställer mig att karaktären reagerar.'
  ],[1,2,0],'Med ett belägg först blir det lättare att hålla isär vad som hände och vad man själv läser in.');
  choice('kalla','k06','Du vill skriva ett datum men romanen ger dig inte ett exakt datum. Vilket är mest källärligt medan du skriver?','Ett osäkert datum ska inte presenteras som romanens uppgift.',[
    'Skriv vilket datum som helst och hänvisa till boken.','Markera datumet i utkastet och kontrollera vad du kan belägga innan du bestämmer hur datumraden ska skrivas.','Låtsas att läraren inte vill ha ett datum.'
  ],1,'Uppgiften behöver en datumrad, men det betyder inte att ett uppfunnet exakt datum ska framställas som belagt.');
  open('kalla','k07','Skriv en enkel kontrollfråga till dig själv när du vill lägga till en replik som du inte minns ordagrant.','Frågan ska hjälpa dig att bestämma vad du kan påstå.','Kan jag hitta exakt de här orden i romanen, eller ska jag berätta med mina egna ord vad jag uppfattade?','I dagboken kan du återge en händelse med egna ord och markera vad jagpersonen tolkar.','Frågan skiljer citat från återberättande.','Den hjälper dig att kontrollera i romanen.');

  choice('bygg','b01','Vilken öppning låter mest som någon som skriver för sig själv efter en svår dag?','Sök efter en röst, inte en uppsatsrubrik.',[
    'I dag har jag tänkt mycket på varför jag blev så tyst.','Denna redogörelse behandlar karaktärens dag.','Författaren visar i det följande att dagen är svår.'
  ],0,'Första meningen låter inifrån och sätter en fråga som resten av inlägget kan återvända till.');
  order('bygg','b02','Ordna delarna som en möjlig kort dagbok: upplevelse, känsla, fundering och tanke framåt.','Tanken om morgondagen kommer sist i den här övningen.',[
    'I morgon vill jag våga säga mer.','Jag blev orolig och lät den andra tala till punkt.','Jag undrar varför det är svårare när fler lyssnar.','I dag fick jag en fråga som jag inte väntade mig.'
  ],[3,1,2,0],'En tydlig situation leder till en reaktion. Sedan tänker karaktären över den och blickar framåt.');
  open('bygg','b03','Skriv två öppningsmeningar till en dagbok om att hoppas på en ny början.','Första meningen kan säga vad du hoppas på. Den andra kan visa vad du är osäker på.','Jag hade hoppats att det skulle kännas som en ny början. Nu undrar jag hur mycket som verkligen kommer att förändras.','Hopp och osäkerhet gör att läsaren vill veta vad som hände under dagen.','Två meningar i jag-form.','En tydlig tanke om resten av dagen.');
  open('bygg','b04','Skriv slutet till ett stycke som öppnade med: ”Jag ångrar att jag inte sa något.”','Återvänd till tystnaden i stället för att börja berätta om en annan dag.','I morgon vill jag försöka säga det jag höll tillbaka i dag. Jag måste inte säga allt på en gång.','Slutet svarar på den första ångern med ett litet hopp som hör till samma händelse.','Slutet återvänder till tystnaden.','Tanken är möjlig för karaktären att bära vidare.');
  choice('bygg','b05','Vad bör du skriva först när du har valt karaktär men inte valt någon scen?','Välj en händelse som kan bära känslan.',[
    'En lista över hela romanens händelser.','En kontrollerbar händelse jag vill skriva om och en kort tanke om den.','Ett exakt datum som jag inte har kontrollerat.'
  ],1,'En faktiskt läst händelse gör det lättare att hålla texten avgränsad och personlig.');
  open('bygg','b06','Skriv ett övergångssteg mellan ”Jag tog inte ordet där inne” och en tanke om morgondagen.','Ta reda på varför tystnaden betyder något innan du går vidare.','Efteråt tänkte jag att min tystnad nog handlade mer om rädsla än om att jag höll med.','Övergången hjälper läsaren att förstå varför tanken på nästa dag hör ihop med det som hände.','Knyt tillbaka till att inte ta ordet.','Lägg till en orsak eller fundering.');
  choice('bygg','b07','Vad får du gärna utelämna om du redan har datum, händelse och personlig reflektion?','Skilj lärarens krav från ett möjligt sätt att skriva.',[
    'Datumraden.','Jagpersonens tankar.','Hälsningen ”Kära dagbok”.'
  ],2,'Hälsningen kan passa men krävs inte. Dagboksrösten finns i perspektivet, ordvalet och reflektionen.');

  open('gestalta','g01','Visa att jagpersonen är nervös utan att skriva ordet nervös.','Välj en sak som går att märka i kroppen eller en liten handling.','Jag höll så hårt i kanten på bänken att fingrarna började värka.','Det lilla kroppstecknet ger läsaren en chans att uppfatta spänningen.','Undvik ordet nervös.','Visa en konkret detalj som passar situationen.');
  choice('gestalta','g02','Vilken mening gestaltar lättnad bäst?','Leta efter att ett tryck eller en oro släpper.',[
    'Jag var mycket lättad.','Först då märkte jag att jag hade hållit andan.','Jag vet fortfarande inte vad som ska hända.'
  ],1,'Handlingen visar att spänningen släpper. Orden behöver inte namnge känslan.');
  open('gestalta','g03','Gör ”Jag var ledsen” mer levande. Låt det bara vara en mening.','En liten detalj räcker. Överdriv inte.','Jag tittade ner på mina skor och väntade tills det slutade sticka bakom ögonen.','Själva detaljen visar att jag försöker hålla ihop mig utan att skriva ut orsaken.','En konkret blick, rörelse eller upplevelse.','En enda begriplig mening.');
  choice('gestalta','g04','Vilken version visar en möjlig ilska utan att stapla samma känsla?','Välj en detalj som låter läsaren tolka.',[
    'Jag var arg, rasande, ursinnig och jättesur.','Det var allmänt känt att Erik var arg.','Jag knep ihop käkarna innan jag svarade.'
  ],2,'En fokuserad detalj är tydligare än fyra ord för samma känsla. Vad den betyder beror på sammanhanget.');
  order('gestalta','g05','Ordna detaljerna: först något märkbart, sedan min tolkning.','Läsaren ska först få höra vad som händer i rummet.',[
    'Jag tog tystnaden som ett tecken på att något hade förändrats.','Pratet dog bort på en gång.'
  ],[1,0],'Ljudet är vad jag märkte. Betydelsen jag ger det hör till min tolkning.');
  open('gestalta','g06','Visa lugn och oro samtidigt. Skriv vad andra kan se och vad jag känner inuti.','Det ena behöver inte utesluta det andra.','Jag svarade lugnt och jämnt. Under bordet plockade jag på ärmkanten tills en lös tråd kom fram.','Den yttre rösten och den lilla handlingen visar två sidor av samma ögonblick.','Två tydligt olika sidor.','Båda delarna hålls i jagperspektiv.');
  choice('gestalta','g07','Vilken detalj ger störst hjälp om berättaren känner sig tveksam före ett svar?','Sök efter en handling precis i valets ögonblick.',[
    'Jag öppnade munnen, stängde den igen och väntade.','Himlen var blå på morgonen.','Skolan hade många rum.'
  ],0,'Den avbrutna rörelsen visar tvekan i stället för att ge en detalj som inte hör till beslutet.');

  choice('ordval','o01','”Jag hade väntat på stöd, men ingen sa något.” Vilket ord passar bäst om det som gör ont är att det inte blev som jag hoppats?','Vilket ord har med en förväntan att göra?',[
    'Lättad','Beslutsam','Besviken'
  ],2,'Besviken passar när något man hoppats på inte infrias. Styrkan kan variera.');
  open('ordval','o02','Skriv om ”Jag var arg” med ett mer precist ord om det svåra är att jag försökt påverka något men inte kommit vidare.','Sök ett ord för att kämpa mot ett hinder, inte det starkaste ordet för ilska.','Jag blev frustrerad när jag försökte förklara och samtalet ändå fortsatte som förut.','Frustrerad betonar ett hinder och ett försök som inte lyckas.','Välj ett träffande känsloord.','Ge ordet ett tydligt sammanhang.');
  choice('ordval','o03','”Jag behövde inte längre oroa mig för om någon skulle följa efter.” Vad beskriver förändringen bäst?','Vad får man kalla känslan när en tidigare oro minskar?',[
    'Lättad','Kluven','Övergiven'
  ],0,'Lättad visar en förändring: jag var under press och något av trycket försvann.');
  open('ordval','o04','Byt bara ett av de upprepade orden: ”Jag var rädd före samtalet. Efteråt var jag rädd för hur de skulle reagera senare.”','Ordet före samtalet kan handla om spänning inför en särskild stund.','Jag var nervös före samtalet. Efteråt var jag rädd för hur de skulle reagera senare.','Nervös preciserar spänningen inför samtalet. Rädd får stå kvar där karaktären tänker på en möjlig följd.','Behåll händelseförloppet.','Byt ett ord där det nya ordet tillför en nyans.');
  choice('ordval','o05','Vilket ord passar bäst när jag både vill säga emot och vill undvika en konflikt?','Sök ett ord för två viljor som drar åt olika håll.',[
    'Tacksam','Kluven','Ensam'
  ],1,'Kluven handlar om dragkampen. Tveksam hade också kunnat beskriva osäkerhet, men säger inte lika tydligt att två viljor krockar.');
  open('ordval','o06','Skriv en vardaglig dagboksmening som uttrycker samma sak som ”Jag upplevde situationen som påfrestande”.','Vad hade du sagt till dig själv efter en sådan dag?','Det där tog mer på mig än jag ville visa.','Det personliga ordvalet passar dagboken bättre och antyder att karaktären dolde sin reaktion.','Behåll att situationen tog på karaktären.','Välj ord som låter personliga.');
  order('ordval','o07','Lägg de här orden i ungefärligt stigande styrka för ilska.','Tänk på hur stark reaktion orden brukar signalera. Sammanhanget kan påverka.',[
    'Rasande','Irriterad','Arg'
  ],[1,2,0],'Irriterad är ofta mildare och rasande oftast starkast. Det gör inte det starkaste ordet bäst i alla texter.');

  choice('samband','s01','Välj ordet som passar: ”Jag sa inget ___ jag inte visste vilka som lyssnade.”','Den sista delen svarar på varför jag sa inget.',[
    'därför','eftersom','därefter'
  ],1,'”Eftersom jag inte visste vilka som lyssnade” förklarar varför jag sa inget.');
  choice('samband','s02','Välj ordet som visar en följd: ”Jag ville inte att någon skulle höra. ___ höll jag rösten låg.”','Efter luckan kommer vad jag gjorde till följd av min oro.',[
    'Dessutom','Eftersom','Därför'
  ],2,'Därför leder från första meningens skäl till vad berättaren gör. Eftersom leder åt andra hållet, till en orsak.');
  open('samband','s03','Sätt ihop meningarna med ett ord som visar motsats: ”Jag ville fråga. Jag vågade inte.”','De två viljorna drar åt olika håll.','Jag ville fråga, men jag vågade inte.','Men visar att viljan och det som blev möjligt inte stämmer överens.','Välj ett sambandsord för motsats.','Behåll båda delarnas innebörd.');
  order('samband','s04','Ordna de tre meningarna med hjälp av tidsorden.','”Till slut” stänger den här tidsföljden.',[
    'Till slut valde vi att gå in igen.','Först stannade vi vid dörren.','Sedan lyssnade vi en stund.'
  ],[1,2,0],'Först, sedan och till slut hjälper läsaren att förstå vad som händer före nästa steg.');
  open('samband','s05','Du har skrivit ”Jag kände mig lättad. Jag skämdes för att jag inte sa något.” Visa att båda känslorna finns kvar.','Pröva ordet ”samtidigt”. Du kan behålla punkten.','Jag kände mig lättad. Samtidigt skämdes jag för att jag inte hade sagt något.','Samtidigt gör klart att lättnaden inte suddar ut skammen.','Båda känslorna står kvar.','Det framgår att känslorna kan finnas samtidigt.');
  choice('samband','s06','Vilken mening visar osäkerhet snarare än en bestämd slutsats?','Leta efter hur karaktären kan undra utan bevis.',[
    'Kanske hade jag valt annorlunda om jag inte varit så trött.','Därför är det säkert att jag inte hade något val.','Dessutom visste jag exakt vad alla andra tänkte.'
  ],0,'Kanske markerar en möjlighet. Det passar en dagbokstanke som prövas i stället för att slås fast.');
  open('samband','s07','Skriv två meningar där den andra lägger till ett nytt skäl till att kvällen kändes svår.','”Dessutom” lägger till. ”Därför” skulle visa en följd.','Jag hade svårt att släppa det vi pratade om. Dessutom oroade jag mig för vad som skulle hända nästa dag.','Det andra skälet är en ny del av oron, inte bara ett annat ord för den första tanken.','Ge två olika skäl.','Markera tillägg med ett ord som betyder ”också”.');

  choice('skiljetecken','t01','Var ska kommatecknen stå i den här uppräkningen?','Skilj delarna med komma. Sist binder ”och” ihop de två sista delarna.',[
    'Jag var trött, arg och besviken.','Jag var, trött arg och, besviken.','Jag var trött arg, och, besviken.'
  ],0,'Kommat skiljer trött från arg. Det sista ordet kopplas till listan med och.');
  open('skiljetecken','t02','Rätta satsradningen med en punkt: ”Jag var arg, jag gick till mitt rum.”','Båda delarna kan stå som en egen mening.','Jag var arg. Jag gick till mitt rum.','En punkt och en ny stor bokstav ger två fullständiga meningar utan ett ensamt sammanbindande komma.','Sätt en punkt efter den första fullständiga meningen.','Nästa mening börjar med stor bokstav.');
  choice('skiljetecken','t03','Vilken version sätter gränsen tydligast före men mellan de två fullständiga satserna?','Läs delarna var för sig: ”Jag ville svara.” ”Jag behöll lugnet.”',[
    'Jag ville, svara men jag behöll lugnet.','Jag ville svara, men jag behöll lugnet.','Jag ville svara men, jag behöll lugnet.'
  ],1,'Om du använder komma för att markera gränsen ska det stå före men, inte mitt i en sats eller efter men.');
  open('skiljetecken','t04','Rätta ”Jag blev rädd, jag gick därifrån” till en mening som tydligt visar orsak och följd.','Du kan börja med följden och lägga till ett skäl med ”eftersom”.','Jag gick därifrån eftersom jag blev rädd.','Eftersom binder ihop delarna och visar vilket skälet var. Det ersätter inte bara kommat rent mekaniskt.','Skriv en sammanhängande mening.','Gör klart att rädslan är orsaken.');
  choice('skiljetecken','t05','Vilken avslutning passar den direkta funderingen ”Varför vågade jag inte säga ifrån” i dagboken?','Lyssna efter vad meningen gör: frågar den eller påstår den?',[
    'Varför vågade jag inte säga ifrån.','Varför vågade jag inte säga ifrån,','Varför vågade jag inte säga ifrån?'
  ],2,'Det är en direkt fråga som jagpersonen ställer till sig själv. Avsluta med frågetecken.');
  order('skiljetecken','t06','Lägg delarna i ordning. Börja med det du hörde och gör sedan en ny mening om vad du undrade.','Använd den punkt som hör till det första påståendet.',[
    'Jag undrade om någon hade hört mig.','Jag hörde hur någon stannade utanför.'
  ],[1,0],'Två meningar skiljer direkt iakttagelse från frågan som jag bär inom mig.');
  open('skiljetecken','t07','Dela upp: ”Jag ville gå och jag visste inte vad de tänkte och jag hörde att det blev tyst och då stannade jag”. Skriv högst tre meningar.','Sätt punkt när en tanke är färdig. Ett ”och” kan vara kvar om det hjälper flödet.','Jag ville gå, men jag visste inte vad de tänkte. Sedan blev det tyst. Då stannade jag.','Punkterna ger läsaren pauser. Men och sedan visar hur de olika tankarna hör ihop.','Använd stor bokstav och punkt.','Behåll att jagpersonen till sist stannar.','Behåll osäkerheten om vad andra tänker.');

  choice('reflektion','r01','Vilken fortsättning förklarar varför ”Jag blev arg” utan att upprepa känslan?','Leta efter vad som väckte känslan.',[
    'Jag hade hoppats att vi skulle få samma chans, men det fick vi inte.','Jag blev riktigt, riktigt arg.','Morgonen hade varit tidig.'
  ],0,'Den uteblivna chansen gör ilskan begriplig. Läsaren förstår vad karaktären uppfattade som orättvist.');
  open('reflektion','r02','Utveckla: ”Jag ville säga ifrån”. Lägg till en motvilja och varför den finns.','Börja andra meningen med ”Samtidigt …”.','Jag ville säga ifrån. Samtidigt ville jag inte göra läget värre för den som redan var utsatt.','Två viljor och en följd gör beslutet nyanserat.','Behåll viljan att säga ifrån.','Lägg till ett begripligt skäl åt andra hållet.');
  choice('reflektion','r03','Vilken tanke handlar om en möjlig följd av ett val, inte om ett säkert utfall?','Leta efter ”om” eller ”kunde”.',[
    'Jag vet vad andra kommer att tycka i morgon.','Om jag svarade hårt kunde det ge dem en anledning att straffa mig.','Jag svarade och gick sedan därifrån.'
  ],1,'Om och kunde visar vad karaktären föreställer sig skulle kunna hända.');
  order('reflektion','r04','Ordna meningarna från händelse till eftertanke.','Låt den konkreta situationen komma innan slutsatsen om vad jag ville.',[
    'I efterhand inser jag att jag var rädd att förlora deras förtroende.','Jag ångrade att jag inte frågade vidare.','När de frågade mig sa jag inget först.'
  ],[2,1,0],'En situation leder till ånger. Eftertanken hjälper sedan karaktären förstå varför.');
  open('reflektion','r05','Välj en konsekvens karaktären oroar sig för om hen håller tyst. Skriv som en jag-tanke.','Vad kan mitt val få för följd för mig eller andra?', 'Om jag fortsätter att tiga kanske de tror att jag tycker det som händer är okej.','Oron får ett konkret innehåll. Kanske gör att framtiden fortfarande är öppet formulerad.','Skriv i jag-form.','Beskriv en möjlig följd av att tiga.');
  choice('reflektion','r06','Vilken mening fördjupar ”Pierre är en bra vän” genom att visa vad vänskapen betyder för mig?','Titta efter vad som förändras för den som skriver.',[
    'Jag har en vän som heter Pierre.','Pierre är snäll och bra.','Med Pierre vågar jag säga att jag inte har alla svar.'
  ],2,'Meningen visar tillit genom ett konkret sätt att vara tillsammans, inte bara med ett omdöme.');
  open('reflektion','r07','Skriv en tanke som tar upp en fråga utan att besvara den helt. Temat är mod.','Låt frågan hjälpa läsaren förstå vad karaktären fortfarande grubblar på.','Är jag feg som väntade, eller var det just då modigt att tänka innan jag svarade?','Ett val kan ha flera tolkningar. Det visar en levande tankegång snarare än ett självklart facit.','Ställ en personlig fråga.','Visa varför svaret inte är självklart.');

  order('rod-trad','d01','Ordna tre ministycken: dagens händelse, eftertanke, nästa dag.','Låt orden om att svara bli en röd tråd.',[
    'I morgon vill jag försöka formulera ett svar innan jag går dit.','Jag fick frågan när flera andra hörde. Jag hann inte svara.','Efteråt tänkte jag ut vad jag hade velat säga.'
  ],[1,2,0],'Alla styckena hör till samma obesvarade fråga men fyller olika funktioner.');
  choice('rod-trad','d02','Vilken övergång hör ihop med ”Jag önskar att jag hade sagt något” och leder från händelse till reflektion?','Knyt tillbaka till något redan sagt.',[
    'Det som blev kvar efteråt var tystnaden. Varför vågade jag inte bryta den?','Nästa sommar kanske jag reser långt bort.','För övrigt är den här texten en dagbok.'
  ],0,'Övergången plockar upp tystnaden och går från vad som hände till vad karaktären funderar på.');
  open('rod-trad','d03','Dela ett stycke vid skiftet mellan händelse och eftertanke: ”Jag gick därifrån och lät dörren stå öppen. På kvällen undrade jag om någon förstått varför.”','Ny tidpunkt och ny uppgift för texten kan betyda nytt stycke.','Jag gick därifrån och lät dörren stå öppen.\n\nPå kvällen undrade jag om någon förstått varför.','Den tomma raden markerar att vi går från handlingen till vad jag tänker om den senare.','Behåll de två meningarnas innehåll.','Markera en styckebrytning där eftertanken börjar.');
  choice('rod-trad','d04','Vilken mening bör utvecklas eller tas bort om dagen i texten handlar om ett svårt val och tillit till en vän?','Välj den som inte hjälper läsaren förstå valet, vännen eller följden.',[
    'Jag hade velat höra vad Pierre tyckte innan jag bestämde mig.','Det finns olika sätt att göra spagetti.','Efteråt tänkte jag att jag borde ha väntat lite längre.'
  ],1,'Meningen om spagetti kan vara bra i en annan text, men här bryter den spåret från val till eftertanke.');
  open('rod-trad','d05','Gör meningslängden mer varierad utan att byta händelse: ”Jag gick fram. Jag väntade. Jag sa ingenting. Jag var rädd.”','Två korta kan bli en. Spara en kort mening till det som behöver betonas.','Jag gick fram och väntade, men orden kom inte. Jag var rädd.','En längre rörelse leder in i en kort mening som betonar varför jag blev tyst.','Behåll händelsen.','Variera längden och låt någon tanke få eftertryck.');
  choice('rod-trad','d06','Vilken slutmening tar upp samma tråd som inledningen ”Jag ville bara hitta någon som skulle lyssna”?','Sök efter vad som hände med längtan att bli hörd.',[
    'Jag tror att skolan byggdes för länge sedan.','Jag hade också hunnit äta lunch.','I morgon vill jag leta upp den som lät mig tala till punkt.'
  ],2,'Den återknyter till att bli lyssnad på och gör planen framåt till en följd av dagen.');
  open('rod-trad','d07','Skriv en första mening till nästa stycke efter ”Jag höll tillbaka orden”. Låt den öppna en eftertanke.','Prova ”Nu undrar jag …” och håll kvar tystnaden som tråd.','Nu undrar jag om det var rädsla eller försiktighet som gjorde mig tyst.','Vi stannar i samma situation men kommer närmare karaktärens motiv.','Knyt tillbaka till orden som inte sades.','Öppna en ny tanke om orsaken.');

  choice('kontroll','x01','Vilket format säger läraren att den färdiga texten ska ha?','Tänk på rubrik, omfång och typsnitt tillsammans.',[
    '”Mitt liv”, 100–150 ord, valfritt typsnitt.','”Dagboksinlägg”, 150–300 ord, Times New Roman 12.','”Dagboksinlägg”, minst 300 ord, Times New Roman 10.'
  ],1,'Det är lärarens synliga formatkrav. Dagboksstrukturen beskrivs med datum i matrisen.');
  open('kontroll','x02','Din text är två meningar för kort och du har bara berättat vad som hände. Skriv en personlig tanke du kan lägga till efter händelsen.','Utveckla något som saknas i uppgiften i stället för att fylla ut med upprepningar.','Jag undrar om jag hade förstått den där tystnaden annorlunda om jag känt mig tryggare. Det är svårt att veta vad jag vågar när andra lyssnar.','Tankarna knyter an till upplevelsen och fördjupar perspektivet utan tomma utfyllnadsord.','Skriv i jag-form.','Lägg till varför-fråga, personlig tanke eller möjlig följd.');
  choice('kontroll','x03','Vilket förslag rättar det mest avgörande först när ett utkast har 220 ord och berättar mest om Erik utifrån?','Ordgränsen är redan uppfylld. Titta på vem som berättar.',[
    'Byt de flesta formuleringarna om huvudpersonen till jag-form och lägg till egna tankar för karaktären.','Byt allt till ett finare typsnitt och ändra inget i texten.','Lägg till fler adjektiv om skolan före nästa mening.'
  ],0,'Uppgiften handlar om en karaktärs dagbok, inte en text om karaktären utifrån.');
  order('kontroll','x04','Ordna en slutkontroll som går från innehåll till form.','Börja med vad texten säger. Avsluta med rubrik, ord och typsnitt.',[
    'Kontrollera rubrik, datum, antal ord och typsnitt.','Kontrollera att händelsen finns i boken och att rösten är i jag-form.','Läs högt och se över stycken, punkt och sambandsord.'
  ],[1,2,0],'Det är lättare att justera småspråket när innehållet och perspektivet redan bär texten.');
  open('kontroll','x05','Ändra en sak i ”Jag var ledsen. Jag blev arg. Jag var rädd.” så att läsaren förstår vad som hände inuti jagpersonen.','Välj en känsla och utveckla varför. Du behöver inte behålla alla tre orden.','Först blev jag besviken, för jag hade trott att de skulle hjälpa till. När ingen sa något blev jag i stället rädd för hur det skulle sluta.','Känslorna får en ordning, en orsak och en följd i stället för att bara listas.','Förklara en känsla.','Gör en ändring som hjälper läsaren förstå sammanhanget.');
  choice('kontroll','x06','Vilket är bästa sättet att använda exempel på E, C och A?','Exemplen visar ett sätt att utveckla texten, inte en genväg till ett betyg.',[
    'Kopiera A-exemplet så får mitt inlägg automatiskt A.','Lägg till exakt tre svåra ord, oavsett vad jag försöker säga.','Jämför vad exemplen gör med en tanke och förbättra sedan en egen mening.'
  ],2,'Matrisen beskriver flera aspekter. En enskild modellmening kan visa teknik men aldrig garantera ett betyg.');
  open('kontroll','x07','Skriv en sista kontrollfråga som hjälper dig att se både händelsen och känslan i ditt utkast.','Frågan ska gå att besvara med ett konkret ställe i din egen text.','Var i min text syns både vad jagpersonen upplevde och varför det tog så hårt på hen?','Frågan hjälper dig hitta sambandet mellan det yttre som händer och det inre som förändras.','Går att använda på ett eget utkast.','Kopplar ihop yttre händelse och inre reaktion.');

  return Object.freeze({lessons,topics,exercises,rubric,model,connectors,words,levels,writing,
    exampleNotice:'Alla exempel är skrivövningar, inte citat eller belägg ur Ondskan. Kontrollera konkreta händelser och datum mot romanen.',
    levelsNotice:'Övningsexemplen visar olika sätt att utveckla texten. De är inte betygsbesked.'});
});
