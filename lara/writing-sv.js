'use strict';
(function(root){
const data={
  "sv-skriva-argument": {
    "title": "Argumenterande text",
    "purpose": "Påverka vad läsaren tycker eller vill göra. En tes säger vad du vill ändra. Dina argument visar varför.",
    "topic": "Ungas skärmtid",
    "modelTitle": "Ge kvällarna en skärmpaus",
    "parts": [
      {
        "label": "1. Inledning och tes",
        "text": "Det skulle bara bli en snabb koll i mobilen. När jag tittar på klockan igen har en halvtimme gått. Jag tycker att vi ungdomar ska prova en mobilfri halvtimme före läggdags, utan att förbjuda mobilen resten av kvällen.",
        "why": "De första meningarna gör frågan konkret. Sista meningen är tesen: exakt vad skribenten vill ändra. Ungas skärmtid är ämnet; den mobilfria halvtimmen är åsikten.",
        "ask": "Vilken förändring vill du att läsaren ska hålla med om? Skriv först vad du tycker i en enda mening.",
        "starter": "Jag tycker att … eftersom …"
      },
      {
        "label": "2. Argument 1 · Varför?",
        "text": "För det första kan pausen göra det lättare att avsluta kvällen i tid. När jag tittar på en kort video är det lätt att direkt välja en till. Om jag i stället lägger mobilen på laddning utanför rummet får jag en tydlig signal om att jag är klar för i kväll.",
        "why": "Skribenten ger ett skäl och förklarar hur lösningen hjälper. Det egna exemplet gör skälet lättare att förstå. Det är inte bevis för att alla påverkas likadant.",
        "ask": "Säg ett skäl. Fråga ”hur skulle det märkas?” och ge ett konkret exempel.",
        "starter": "För det första … Det skulle till exempel märkas när …"
      },
      {
        "label": "3. Argument 2 · Ett nytt skäl",
        "text": "Dessutom ger pausen plats för något jag annars lätt hoppar över. En kväll kan jag packa väskan i lugn och ro. En annan kan jag hinna läsa några sidor eller bara prata med någon hemma. Poängen är inte att varje minut måste vara nyttig, utan att jag själv får välja vad jag gör med den.",
        "why": "Det här skälet gäller valfri tid, inte när kvällen slutar. Två olika skäl gör mer än två omskrivningar av samma skäl.",
        "ask": "Vad finns det mer för skäl? Förklara hur skäl två skiljer sig från skäl ett.",
        "starter": "Ett annat skäl är … Till exempel …"
      },
      {
        "label": "4. Motargument · Vad säger någon som inte håller med?",
        "text": "En invändning är att kvällen ibland är enda tiden då kompisar kan prata. Ett mobilfritt slut på kvällen skulle kunna kännas som att man missar samtal som betyder något.",
        "why": "Skribenten beskriver en verklig invändning så rättvist att någon som håller med om den skulle känna igen sig.",
        "ask": "Vad skulle någon med en annan åsikt kunna säga? Välj ett bra skäl, inte det lättaste att avfärda.",
        "starter": "En invändning är att …"
      },
      {
        "label": "5. Bemötande · Svara på just invändningen",
        "text": "Det är ett bra skäl att inte lägga undan mobilen hela kvällen. Men förslaget gäller bara den sista halvtimmen. Jag kan skriva till kompisarna tidigare och säga när jag loggar ut. Om jag väntar på något viktigt behöver jag kunna göra undantag.",
        "why": "Skribenten håller med om en del och svarar sedan med en ändring som gör förslaget mer rimligt. Bemötandet handlar om kontakten med kompisar, inte om ett nytt sidospår.",
        "ask": "Vad kan du hålla med om? Hur går det ändå att genomföra eller ändra ditt förslag?",
        "starter": "Det stämmer att … Men …"
      },
      {
        "label": "6. Avslutning · Få läsaren att minnas tesen",
        "text": "En skärmpaus behöver alltså inte betyda mindre tid med kompisar eller ett förbud mot allt roligt. Prova att lägga undan mobilen en halvtimme före läggdags i tre kvällar. Känn efter om du vill fortsätta. Kvällen blir mer din när det är du som väljer när du är färdig.",
        "why": "Skribenten knyter ihop resonemanget, återvänder till tesen med nya ord och avslutar med något läsaren kan prova. Inget nytt huvudargument dyker upp här.",
        "ask": "Vad vill du att läsaren ska ta med sig, tycka eller prova efter att ha läst?",
        "starter": "Därför tycker jag att … Ett första steg är …"
      }
    ],
    "topics": [
      {
        "name": "Ungas skärmtid",
        "ideas": [
          "Välj en del av skärmtiden: egen mobilpaus före läggdags. Säg hur lång paus du föreslår.",
          "Förklara vad som kan hjälpa dig att avsluta kvällen. Beskriv hur din sista koll brukar se ut.",
          "Visa vad en paus kan ge plats för: exempelvis en lugn pratstund eller något du själv väljer.",
          "Ta en riktig invändning: vissa kompisar har tid att prata först på kvällen.",
          "Svara på kontakten med kompisar. Gör pausen kort och ge ett exempel på ett rimligt undantag.",
          "Utmana läsaren att prova en liten förändring, inte att kasta mobilen."
        ]
      },
      {
        "name": "Längre lunchrast",
        "ideas": [
          "Ta ställning: skolan borde prova tio minuter längre lunchrast under en period.",
          "Förklara hur mer tid kan minska stressen för någon som hamnar sist i kön.",
          "Lägg till ett annat skäl: ge tid att prata med någon eller gå ut en stund.",
          "Beskriv problemet med att förlänga rasten: tiden måste tas från något eller skoldagen sluta senare.",
          "Föreslå ett prov under en vecka och säg hur skolan kan fråga elever och personal vad det gav.",
          "Säg vad du vill att elevrådet eller skolan gör först."
        ]
      },
      {
        "name": "Fler lugna platser på skolan",
        "ideas": [
          "Välj plats och föreslå vad skolan kan göra där.",
          "Visa med en situation hur en lugn plats kan hjälpa den som vill ta paus från ljud.",
          "Hitta ett annat skäl: en ledig lugn plats ger fler sätt att använda en rast.",
          "Fundera över om ett rum redan används eller behöver vuxennärvaro.",
          "Möt just den invändningen: prova i ett befintligt rum en bestämd tid och utvärdera.",
          "Be om ett första försök i stället för att lova att alla problem försvinner."
        ]
      }
    ],
    "checks": [
      "Hittar läsaren min tes utan att behöva gissa?",
      "Har varje argument ett skäl och en förklaring eller ett exempel?",
      "Är mina argument olika?",
      "Skulle en person som tycker tvärtom känna igen sitt skäl? Svarar jag på det?",
      "Kan jag visa varifrån eventuella fakta, siffror eller citat kommer?",
      "Knyter slutet tillbaka till det jag ville säga?"
    ],
    "challenge": "Gör ditt starkaste skäl ännu tydligare: förklara när det gäller och när det kanske inte gäller. Om du använder en siffra, kontrollera vad den faktiskt visar och skriv vem den kommer ifrån. Lärarens uppgift bestämmer omfång och eventuella källkrav.",
    "speech": {
      "model": [
        "Har ni någon gång tagit upp mobilen för att kolla en sak, och lagt ner den först en halvtimme senare? Så blir det ibland för mig. Därför vill jag att vi provar en mobilfri halvtimme innan vi lägger oss.",
        "Mitt första skäl är att en paus ger kvällen ett tydligt slut. Jag kan lägga mobilen på laddning utan att behöva välja mellan ännu en video och att lägga mig.",
        "Det andra skälet är att pausen ger plats för något jag själv väljer: kanske att prata med någon hemma eller att göra mig klar i lugn och ro.",
        "Men tänk om kompisarna bara kan prata på kvällen? Det förstår jag. Jag säger inte att vi ska förbjuda mobilen. Jag föreslår en kort paus, och jag kan stanna kvar om jag väntar på något viktigt.",
        "Det var mitt förslag: inte ett förbud, utan en paus. Prova i tre kvällar och se vad du vill behålla. Tack!"
      ],
      "notes": [
        "En snabb koll? → paus före läggdags",
        "Skäl 1 → tydligt slut på kvällen",
        "Skäl 2 → tid att själv välja",
        "Invändning → kompisar sent | svar → kort paus, undantag",
        "Tre kvällar → prova → tack"
      ],
      "tip": "Läs första meningen högt och pausa efter frågan. Byt sedan texten mot stödorden. Titta upp vid varje ny punkt, inte mitt i en mening. Övergångar som ”mitt första skäl” hjälper den som lyssnar."
    }
  },
  "sv-skriva-beratta": {
    "title": "Berättande text · novell",
    "purpose": "Låt läsaren följa en person genom en händelse där något förändras. En kort berättelse hinner ofta bäst med en huvudperson och ett huvudproblem.",
    "topic": "Sista bussen",
    "modelTitle": "Två minuter kvar",
    "parts": [
      {
        "label": "1. Början · In i scenen",
        "text": "Busschauffören tände lampan över dörren. Noor såg sin egen spegelbild i glaset och klev på. Sista bussen. Om två minuter skulle den rulla, och äntligen skulle hon hinna hem innan pappa började ringa.",
        "why": "Plats, person och vad hon vill framgår genom handling. Det behövs ingen lång bakgrund.",
        "ask": "Vem följer vi? Var är personen och vad försöker hen göra just nu?",
        "starter": "När … stod jag vid …"
      },
      {
        "label": "2. Problem · Något står i vägen",
        "text": "Precis när dörren skulle stängas såg hon en liten pojke dra i handtaget på terminalens låsta dörr. Han tittade upp mot tidtabellen, sedan ner på sin släckta mobil. Noor kände efter i fickan. Hennes egen telefon hade fortfarande batteri.",
        "why": "Pojkens problem krockar med Noors mål. Detaljerna visar att något är fel innan någon säger det.",
        "ask": "Vad stoppar planen? Visa problemet genom en synlig detalj eller en replik.",
        "starter": "Just när … fick hen syn på …"
      },
      {
        "label": "3. Vändpunkt · Ett val förändrar läget",
        "text": "”Kör vi?” frågade chauffören. Noor öppnade munnen för att säga ja. Sedan såg hon att pojkens fingrar darrade mot dörrhandtaget. ”Vänta”, sa hon, och klev av igen. ”Vill du låna min telefon?”",
        "why": "Vändpunkten är det ögonblick då Noor väljer något nytt. Vi ser vad hon gör och hör vad hon säger.",
        "ask": "Vilket val, vilken upptäckt eller oväntad händelse förändrar berättelsens riktning?",
        "starter": "Hen hade tänkt … Men när … valde hen att …"
      },
      {
        "label": "4. Slut · Visa följden",
        "text": "Pojkens mamma svarade på första signalen. När Noor lade på lyste bussens lampor fortfarande på asfalten. Chauffören höll upp två fingrar. ”Två minuter till”, sa han. Noor skrev till pappa: Jag blir lite sen. Den här gången tryckte hon på skicka utan att tveka.",
        "why": "Följden knyter tillbaka till både två minuter och pappas oro, men betydelsen har ändrats. Slutet visar skillnaden i en liten handling.",
        "ask": "Vad händer efter vändningen? Kan en detalj från början få ny mening?",
        "starter": "När allt var över … Den här gången …"
      }
    ],
    "topics": [
      {
        "name": "Ett brev på fel plats",
        "ideas": [
          "Låt någon hitta ett brev precis innan en viktig tid.",
          "Visa varför brevet verkar ligga fel. Vad riskerar personen att missa?",
          "Låt en detalj på kuvertet få personen att välja vem den ska prata med.",
          "Visa följden med samma kuvert eller ett nytt meddelande."
        ]
      },
      {
        "name": "När strömmen går",
        "ideas": [
          "Börja mitt i en träning, uppvisning eller annan vanlig händelse.",
          "Låt mörkret göra något viktigt svårt. Visa ett ljud eller en rörelse.",
          "Låt en person fatta ett val som ingen väntar sig.",
          "Knyt tillbaka till något som lyste eller hördes i början."
        ]
      }
    ],
    "checks": [
      "Förstår läsaren vem vi följer och vad personen vill?",
      "Förändras något som får betydelse för personen?",
      "Visar jag minst en detalj, replik eller handling?",
      "Går det att förstå vad slutet har med början att göra?"
    ],
    "challenge": "Pröva att ge huvudpersonen en tanke som hen aldrig säger högt. Visa den med en handling i stället, utan att förklara tanken efteråt."
  },
  "sv-skriva-saktext": {
    "title": "Förklarande saktext",
    "purpose": "Gör något begripligt för en läsare som inte redan kan det. Visa hur eller varför något händer. Lägg delarna i den ordning de inträffar.",
    "topic": "Imma på spegeln",
    "modelTitle": "Varför immar badrumsspegeln?",
    "parts": [
      {
        "label": "1. Fråga · Vad ska läsaren förstå?",
        "text": "Efter en varm dusch kan spegeln bli så grumlig att du knappt ser dig själv. Vad är det som fastnar på glaset?",
        "why": "Texten börjar med något som går att känna igen och formulerar en avgränsad fråga.",
        "ask": "Vad vill du förklara, och vilken konkret situation visar problemet?",
        "starter": "När … händer … Det beror på att …"
      },
      {
        "label": "2. Första orsaken · Var börjar det?",
        "text": "En del av det varma duschvattnet avdunstar. Det betyder att vatten lämnar vätskan och blandas med luften som osynlig vattenånga. Luften i badrummet blir då fuktigare.",
        "why": "Första ledet förklaras före nästa. Ett svårt ord förklaras direkt när det används.",
        "ask": "Vad händer först? Vilket ord behöver läsaren hjälp att förstå?",
        "starter": "Först … Det betyder att …"
      },
      {
        "label": "3. Nästa led · Vad leder det till?",
        "text": "När den fuktiga luften möter den svalare spegeln kyls luften närmast glaset. Då kan en del av vattenångan bli till små vattendroppar. Det kallas kondensation. Dropparna sprider ljuset, så spegelbilden blir suddig.",
        "why": "Sambanden ”när”, ”då” och ”så” hjälper läsaren följa orsak och följd.",
        "ask": "Vad händer på grund av det första steget? Visa hur varje led hänger ihop.",
        "starter": "När …, då … Därför …"
      },
      {
        "label": "4. Sammanfattning · Svara på frågan",
        "text": "Det som fastnar på spegeln är alltså små droppar av vatten, inte ett lager av rök. När luften blir torrare kan dropparna avdunsta igen och spegeln klarna.",
        "why": "Svaret kommer med enkla ord. Det knyter tillbaka till situationen som öppnade texten.",
        "ask": "Hur skulle du besvara frågan med en eller två meningar?",
        "starter": "Det beror alltså på …"
      }
    ],
    "topics": [
      {
        "name": "Imma på ett kallt glas",
        "ideas": [
          "Beskriv ett kallt glas på ett bord en varm dag. Var kommer dropparna utanpå ifrån?",
          "Förklara att luft runt glaset innehåller vattenånga.",
          "Visa att luften intill glaset kyls och att vattenångan kan bli droppar.",
          "Svara att dropparna kommer från luften utanför glaset."
        ]
      },
      {
        "name": "Varför bildas en skugga?",
        "ideas": [
          "Beskriv hur din skugga syns när solen lyser.",
          "Börja med en ljuskälla och ett föremål som inte släpper igenom ljuset.",
          "Visa att föremålet blockerar ljus från den källan bakom sig.",
          "Knyt ihop ljus, föremål och platsen där skuggan hamnar."
        ]
      }
    ],
    "checks": [
      "Svarar min text på en tydlig hur- eller varför-fråga?",
      "Kan läsaren följa händelserna steg för steg?",
      "Förklarar jag begrepp första gången de behövs?",
      "Är eventuella källor angivna enligt uppgiften?"
    ],
    "challenge": "Läs varje länk i förklaringen: kan du säga ”det här händer därför att …”? Lägg in ett saknat steg där läsaren annars måste gissa."
  },
  "sv-skriva-utreda": {
    "title": "Utredande text",
    "purpose": "Undersök en fråga. Jämför vad olika underlag faktiskt visar och avsluta med ett försiktigt svar. Observationerna i modellen är påhittade för övningen.",
    "topic": "Ett rum för olika sorters plugg",
    "modelTitle": "Hur kan bibliotekets grupprum fungera för fler?",
    "parts": [
      {
        "label": "1. Inledning · Fråga och avgränsning",
        "text": "Bibliotekets grupprum ska ge plats för både arbete på egen hand och samtal i grupp. De två behoven kan krocka. Vilket upplägg skulle kunna göra rummet användbart för fler under lunchrasten?",
        "why": "Skribenten ställer en fråga i stället för att börja med en färdig åsikt. Platsen och tiden avgränsar undersökningen.",
        "ask": "Vilken fråga ska utredas? Avgränsa till en plats, en tid eller en viss grupp.",
        "starter": "I den här texten undersöker jag …"
      },
      {
        "label": "2. Underlag A · Vad talar för det ena?",
        "text": "I övningens observationslogg från måndagen satt flera elever och läste tyst i början av lunchrasten. När en grupp kom in och började öva sin presentation gick två av läsarna ut. Loggen visar att olika sätt att använda rummet krockade just då. Den säger inte varför var och en gick.",
        "why": "Ett underlag redovisas med avsändare eller typ av underlag. Texten skiljer observation från antaganden om varför.",
        "ask": "Vad visar ditt första underlag? Vad kan det inte säga?",
        "starter": "I … framgår … Det visar … men inte …"
      },
      {
        "label": "3. Underlag B · Vad visar det andra?",
        "text": "I övningens provlogg delades lunchrasten på onsdagen in i en tyst tid och en samtalstid. Då stannade läsarna kvar under den tysta tiden, men en grupp hann inte slutföra sin genomgång. Tidsdelning kan ge båda grupperna en plats, men varje grupp får mindre tid än om den hade haft hela rasten.",
        "why": "Det andra underlaget tillför något som det första inte visade. Fördelen och nackdelen blir tydliga.",
        "ask": "Hur förändrar ett annat underlag, exempel eller perspektiv bilden?",
        "starter": "Å andra sidan visar … En följd kan vara …"
      },
      {
        "label": "4. Slutsats · Vad går att säga nu?",
        "text": "De två övningsloggarna talar för att testa samma tider en vecka till, så att alla vet när rummet är tyst. De räcker inte för att säga att tidsdelning alltid fungerar bäst. Frågan återstår om grupperna då får tillräckligt med tid och om andra dagar ser likadana ut.",
        "why": "Slutsatsen bygger på det som just redovisats. Den säger också vad som är osäkert och vad som behöver undersökas vidare.",
        "ask": "Vad är svaret utifrån just dina underlag? Vilken viktig osäkerhet finns kvar?",
        "starter": "Utifrån … verkar … Samtidigt vet vi ännu inte …"
      }
    ],
    "topics": [
      {
        "name": "Hur kan skolkön gå smidigare?",
        "ideas": [
          "Avgränsa till lunchkön en viss tid.",
          "Planera ett underlag som visar var kön brukar stanna till.",
          "Jämför med vad personal eller elever säger om väntan och vad som får plats.",
          "Knyt en försiktig slutsats till det ni faktiskt såg eller fick veta."
        ]
      },
      {
        "name": "Hur kan fler hitta tillbaka till skolbiblioteket?",
        "ideas": [
          "Avgränsa frågan till exempelvis elever som inte lånat på länge.",
          "Vill ni undersöka öppettiderna? Planera att kontrollera när biblioteket är tillgängligt.",
          "Jämför med en andra uppgift, exempelvis vilka böcker en grupp önskar.",
          "Väg vad som skulle hjälpa och nämn något ni inte hunnit undersöka."
        ]
      }
    ],
    "checks": [
      "Är frågan tydlig?",
      "Syns varifrån uppgifterna kommer?",
      "Jämför jag vad underlagen visar i stället för att bara lägga dem efter varandra?",
      "Svarar jag på frågan utan att gå längre än underlagen räcker?"
    ],
    "challenge": "Om två underlag pekar åt olika håll, beskriv vilken omständighet som kan förklara skillnaden. Exempel: de gäller olika tider eller olika personer."
  },
  "sv-skriva-kronika": {
    "title": "Krönika",
    "purpose": "Börja i något du själv har märkt. Låt det öppna en större tanke som fler kan känna igen. I en krönika får din personliga röst höras.",
    "topic": "Att vänta utan att plocka upp mobilen",
    "modelTitle": "Fyra minuter som fick vara tomma",
    "parts": [
      {
        "label": "1. Öppning · En vardagsscen",
        "text": "Bussen skulle komma om fyra minuter. Jag sträckte mig efter mobilen som vanligt. Fickan var tom. Först såg jag mig omkring som om alla på hållplatsen visste att jag stod där helt utan plan.",
        "why": "En liten händelse ger läsaren en plats och en känsla. Den personliga rösten märks redan i jämförelsen.",
        "ask": "Vilken liten händelse kan du berätta från insidan? Börja när något händer.",
        "starter": "Jag hade precis … när …"
      },
      {
        "label": "2. Vändning · Från jag till något större",
        "text": "Efter en stund tittade jag inte längre efter min telefon. Jag såg en hund som vägrade gå förbi en vattenpöl. Dess människa stod tålmodigt kvar. Då kom jag på att jag sällan låter ens en väntan bara vara en väntan. Jag försöker fylla den innan den hinner börja.",
        "why": "Hunden är fortfarande en detalj i scenen. Tanken om att fylla all tid är större och berör fler än berättarjaget.",
        "ask": "Vad säger din händelse om en vana, en oro eller något vi tar för givet?",
        "starter": "Det fick mig att undra varför …"
      },
      {
        "label": "3. Fördjupa · Tänk ett varv till",
        "text": "Jag gillar mobilen. En tråkig bussresa blir roligare när en kompis skickar en bild. Det är nog inte skärmen jag reagerar på, utan min reflex att alltid välja bort tystnaden. Ibland kanske det är i de där tomma minuterna som jag hinner märka vad jag själv tänker.",
        "why": "Skribenten tänker vidare och nyanserar, inte bara predikar. Krönikan kan ha en åsikt utan att behöva en hel debattstruktur.",
        "ask": "Vänd på din tanke. Finns det en annan sida, eller något du själv gör trots allt?",
        "starter": "Samtidigt … Kanske är det egentligen …"
      },
      {
        "label": "4. Slut · Knyt tillbaka",
        "text": "Bussen kom. På vägen hem stod hunden kvar i huvudet, med tassarna precis vid vattenpölen. Fyra minuter hade inte förändrat mitt liv. Men de hade åtminstone fått vara mina.",
        "why": "Slutet återvänder till både hunden och tiden. Sambandet ger en eftertanke utan att texten säger åt alla vad de måste göra.",
        "ask": "Vilken detalj från början kan du ge en ny mening på slutet?",
        "starter": "När … tänkte jag fortfarande på …"
      }
    ],
    "topics": [
      {
        "name": "När någon sparar en plats åt dig",
        "ideas": [
          "Börja med en konkret stol, bussplats eller plats vid ett bord.",
          "Fundera över när det märks att någon verkligen väntar på en.",
          "Tänk på motsatsen: när vill man vara själv, eller missförstår omtanken?",
          "Återvänd till den tomma eller upptagna platsen."
        ]
      },
      {
        "name": "Den perfekta bilden som aldrig blev tagen",
        "ideas": [
          "Visa exakt vad någon höll på att fotografera.",
          "Gå från din bild till varför vi vill bevara eller visa upp stunder.",
          "Fundera över när ett foto hjälper dig minnas och när det tar dig ur det som händer.",
          "Knyt tillbaka till något du ändå minns från stunden."
        ]
      }
    ],
    "checks": [
      "Börjar jag i en situation läsaren kan se eller höra?",
      "Går jag från en egen händelse till en större tanke?",
      "Hörs min röst utan att jag bara berättar vad alla borde tycka?",
      "Hänger sista tanken ihop med det jag öppnade med?"
    ],
    "challenge": "Markera en mening där din uppfattning förändras. Gör den mer exakt genom att visa vilken detalj som fick dig att tänka om."
  },
  "sv-skriva-analysera": {
    "title": "Analysera en text",
    "purpose": "Säg vad du tolkar, visa var du ser det och förklara hur textens ord stödjer din tanke. Vi övar på den här påhittade miniscenen: ”Handtaget var kallt. På andra sidan drog någon långsamt en stol över golvet. Inez lät handen glida bort från dörren.”",
    "topic": "Spänning i en kort scen",
    "modelTitle": "Varför blir dörren hotfull?",
    "parts": [
      {
        "label": "1. Tolkning · Svara på frågan",
        "text": "Scenen blir spännande därför att vi får uppleva det okända tillsammans med Inez. Vi hör att någon finns där, men får inte veta vem.",
        "why": "Tolkningen svarar på hur spänningen byggs. Den återberättar inte hela scenen.",
        "ask": "Vilken tolkning svarar på din uppgift? Säg vad du tror att texten gör.",
        "starter": "Jag tolkar det som … eftersom …"
      },
      {
        "label": "2. Belägg · Visa ett spår",
        "text": "Ljudet beskrivs med orden ”drog någon långsamt en stol över golvet”. Ordet ”någon” avslöjar inte personen. ”Långsamt” får ljudet att dröja kvar.",
        "why": "Exakt citat visar vad analysen bygger på. Skribenten zoomar in på två val som läsaren själv kan hitta.",
        "ask": "Vilket kort citat eller vilken konkret detalj stödjer tolkningen bäst?",
        "starter": "Det märks i orden ”…” där …"
      },
      {
        "label": "3. Förklaring · Koppla spåret till tolkningen",
        "text": "När Inez sedan tar bort handen får vi en ledtråd till att hon tvekar. Vi kan föreställa oss att hon inte vet om hon vill öppna. Hade berättaren direkt sagt vem som flyttade stolen skulle vi inte behöva vänta på samma svar.",
        "why": "Skribenten förklarar hur fördröjd information påverkar läsaren. ”Kan” visar att reaktionen är en tolkning.",
        "ask": "Hur påverkar ordvalet, perspektivet eller händelsen den som läser?",
        "starter": "Det gör att läsaren … Om författaren i stället hade …"
      },
      {
        "label": "4. Slutsats · Knyt ihop bevis och tanke",
        "text": "Det är alltså kombinationen av en tydlig detalj, det långsamma ljudet, och informationen som utelämnas som gör att en vanlig dörr känns hotfull.",
        "why": "Sista meningen binder ihop belägget och analysens svar. Den påstår inte vem som faktiskt står på andra sidan.",
        "ask": "Vad visar dina belägg tillsammans? Svara kort med egna ord.",
        "starter": "Tillsammans gör … att …"
      }
    ],
    "topics": [
      {
        "name": "En scen ur en bok ni läser",
        "ideas": [
          "Läs frågan. Välj en scen som går att hitta igen.",
          "Markera ett kort citat du har kontrollerat i boken.",
          "Förklara varför det valda citatet stödjer just din tolkning.",
          "Knyt slutsatsen till frågan, inte till något du gissar om författaren."
        ]
      },
      {
        "name": "Känslan i en dikt",
        "ideas": [
          "Säg vilken stämning du läser in, med ett enkelt ord först.",
          "Välj en bild, upprepning eller rad ur dikten.",
          "Förklara hur ordets betydelse, rytmen eller raden bidrar till känslan.",
          "Säg vad de valda dragen gör tillsammans."
        ]
      }
    ],
    "checks": [
      "Svarar jag på den fråga jag fick?",
      "Har jag ett tydligt belägg som går att hitta i texten?",
      "Förklarar jag varför belägget stödjer min tanke?",
      "Skiljer jag på det som faktiskt står och det jag tolkar?"
    ],
    "challenge": "Pröva en andra tolkning. Vilka ord stödjer den, och vilka ord gör att du ändå lutar åt din första?"
  },
  "sv-skriva-redigera": {
    "title": "Bearbeta en text",
    "purpose": "Gör din text lättare att förstå utan att tappa det du ville säga. Modellen är en färdig, bearbetad text. Vid varje del ser du vad skribenten ändrade.",
    "topic": "Träningslådan på skolgården",
    "modelTitle": "Låna ett redskap på rasten",
    "parts": [
      {
        "label": "1. Säg vad det gäller direkt",
        "text": "Från och med på måndag kan du låna bollar och hopprep i den blå lådan vid idrottshallen.",
        "why": "Före: ”Det kommer att finnas nya saker snart.” Efter: vi vet vad, när och var. Skribenten började med läsarens fråga.",
        "ask": "Läs bara första meningen. Förstår en ny läsare vad texten handlar om?",
        "starter": "Byt ”det” och ”saker” mot det du faktiskt menar."
      },
      {
        "label": "2. Gör meningarna lättare att följa",
        "text": "Välj ett redskap och skriv ditt namn på listan i lådan. Lämna tillbaka redskapet innan rasten är slut.",
        "why": "Före: ”Ta något från lådan och lämna tillbaka det innan rasten är slut och skriv upp namnet först.” Efter: skribenten lade handlingarna i rätt ordning och delade upp den långa meningen.",
        "ask": "Vilken mening gör mer än ett jobb? Dela den där en ny handling börjar.",
        "starter": "Gör först … Gör sedan …"
      },
      {
        "label": "3. Lägg förklaringen där den behövs",
        "text": "Stryk ditt namn när redskapet ligger tillbaka. Då ser nästa person att det går att låna igen. Om något går sönder, säg till rastvärden.",
        "why": "Före: ”Du ska stryka namnet efteråt.” Efter: läsaren får veta varför namnet ska strykas. Instruktionen säger också vem som kan hjälpa om något går sönder.",
        "ask": "Finns ett ”varför” som hjälper läsaren? Lägg förklaringen direkt efter det som behöver förklaras.",
        "starter": "Gör … Då kan …"
      },
      {
        "label": "4. Testa texten med rätt mottagare",
        "text": "Prova gärna lådan nästa rast. Om du undrar något finns en rastvärd vid idrottshallen.",
        "why": "Slutet är vänligt och genomförbart. Skribenten tog bort ett otydligt ”fråga någon”.",
        "ask": "Vad ska läsaren kunna göra nu? Läs högt och rätta de ställen där du själv stannar.",
        "starter": "Nu kan du … Om du undrar …"
      }
    ],
    "topics": [
      {
        "name": "Mitt eget utkast",
        "ideas": [
          "Skriv ned vem som ska läsa och vad den behöver förstå först.",
          "Dela en lång mening och flytta ihop meningar som handlar om samma sak.",
          "Lägg till ett ledord där ett riktigt samband behöver visas.",
          "Läs två meningar högt och rätta ett ställe du fastnade på."
        ]
      },
      {
        "name": "Instruktion till en klassaktivitet",
        "ideas": [
          "Börja med vad aktiviteten är och när den händer.",
          "Sätt stegen i den ordning en ny elev behöver dem.",
          "Förklara varför ett viktigt steg behövs.",
          "Avsluta med var man kan få hjälp."
        ]
      }
    ],
    "checks": [
      "Förstår min läsare innehållet snabbare än förut?",
      "Har varje stycke ett tydligt jobb?",
      "Förklarar de nya orden ett verkligt samband?",
      "Är det fortfarande min tanke, med tydligare språk?"
    ],
    "challenge": "Spara två versioner av en mening. Välj den som fungerar bäst för din mottagare och säg varför, inte bara vilken som är kortast."
  },
  "sv-tala-presentera": {
    "title": "Muntlig presentation",
    "purpose": "Hjälp den som lyssnar att följa en tanke från början till slut. Skriv ett kort manus först. Gör sedan stödord så att du inte behöver läsa allt.",
    "topic": "En lugn plats på rasten",
    "modelTitle": "Var finns det plats för en lugn paus?",
    "parts": [
      {
        "label": "1. Inledning · Fånga lyssnaren",
        "text": "Tänk er att ni har tio minuter kvar till lektionen. I korridoren hörs både musik och prat, och det finns ingen ledig plats att sitta på. Var går ni om ni vill ha en lugn paus? Jag vill visa ett sätt att ordna en sådan plats utan att bygga om skolan.",
        "why": "En situation hjälper publiken att föreställa sig problemet. Därefter berättar talaren vad presentationen ska handla om.",
        "ask": "Vilken fråga eller bild fångar vem som lyssnar? Säg sedan tydligt vad du ska visa.",
        "starter": "Tänk er att … Jag ska visa …"
      },
      {
        "label": "2. Huvuddel · En tanke med exempel",
        "text": "Mitt förslag är att öppna ett rum nära biblioteket under en del av lunchrasten. Sätt ett enkelt schema på dörren. Den som vill kan läsa, vila en stund eller jobba tyst. Det behöver inte ersätta ställen där vi pratar och umgås.",
        "why": "Förslaget sägs först. Några få konkreta exempel förklarar hur det fungerar. Lyssnaren behöver inte minnas en lång lista.",
        "ask": "Vilken huvudpunkt behöver publiken förstå? Ge ett exempel som gör den synlig.",
        "starter": "Min första tanke är … Ett exempel är …"
      },
      {
        "label": "3. Huvuddel · Vad kommer sedan?",
        "text": "Vi kunde prova två dagar i veckan först. Säg i förväg när rummet är öppet och vem som har ansvar. Efter en vecka kan elever och personal berätta vad som fungerade och vad som behöver ändras.",
        "why": "Talaren ger ett nästa steg och visar vad gruppen behöver ordna. ”Först” och ”efter” gör ordningen hörbar.",
        "ask": "Vilken punkt brukar folk vilja veta efter den första? Förklara med en tydlig övergång.",
        "starter": "För att prova det skulle vi först … Sedan …"
      },
      {
        "label": "4. Avslutning · Hjälp publiken minnas",
        "text": "Så vad vill jag att vi minns? En lugn paus ska vara ett val, inte något man måste leta efter. Nästa steg är att fråga elevrådet om vi kan prova. Tack!",
        "why": "Talaren upprepar huvudtanken kort och avslutar tydligt. Tack markerar att presentationen är slut.",
        "ask": "Om lyssnaren bara minns en mening, vilken vill du att det ska vara?",
        "starter": "Det viktigaste jag vill att ni tar med er är …"
      }
    ],
    "topics": [
      {
        "name": "Presentera min argumenterande text",
        "ideas": [
          "Börja med en konkret fråga eller situation och säg din tes högt.",
          "Säg ditt första skäl och visa ett exempel. Ta bara med det viktigaste.",
          "Gå vidare till ditt starkaste nya skäl. Bemöt en vanlig invändning om uppgiften kräver det.",
          "Upprepa tesen kort. Avsluta med vad mottagaren kan tänka på eller göra."
        ]
      },
      {
        "name": "Berätta om något jag kan",
        "ideas": [
          "Välj en fråga som en nybörjare undrar över.",
          "Visa ett tydligt första steg eller en viktig sak.",
          "Förklara den vanligaste svårigheten utan att stapla detaljer.",
          "Summera vad lyssnaren kan prova själv."
        ]
      }
    ],
    "checks": [
      "Hör man tidigt vad jag ska prata om?",
      "Har jag högst några huvudpunkter som går att skilja åt?",
      "Har jag ett konkret exempel till det jag vill förklara?",
      "Har jag övat högt med stödorden, och följt lärarens tidsram om en finns?"
    ],
    "challenge": "Testa presentationen på någon. Be personen säga vad huvudtanken var utan ledtrådar. Flytta fram eller förtydliga den om den inte fastnade.",
    "speech": {
      "model": [
        "Tänk er att ni har tio minuter kvar till lektionen. I korridoren hörs både musik och prat, och det finns ingen ledig plats att sitta på. Var går ni om ni vill ha en lugn paus? Jag vill visa ett sätt att ordna en sådan plats utan att bygga om skolan.",
        "Mitt förslag är att öppna ett rum nära biblioteket under en del av lunchrasten. Sätt ett enkelt schema på dörren. Den som vill kan läsa, vila en stund eller jobba tyst. Det behöver inte ersätta ställen där vi pratar och umgås.",
        "Vi kunde prova två dagar i veckan först. Säg i förväg när rummet är öppet och vem som har ansvar. Efter en vecka kan elever och personal berätta vad som fungerade och vad som behöver ändras.",
        "Så vad vill jag att vi minns? En lugn paus ska vara ett val, inte något man måste leta efter. Nästa steg är att fråga elevrådet om vi kan prova. Tack!"
      ],
      "notes": [
        "10 minuter kvar → var tar man paus?",
        "Rum vid biblioteket → läs, vila, jobba tyst",
        "Två provdagar → schema → fråga efteråt",
        "Ett val → elevrådet → tack"
      ],
      "tip": "Läs manuset en gång. Öva sedan med bara stödorden. Pausa vid varje ny punkt. Om du tappar bort dig: titta på nästa stödord och fortsätt där, utan att börja om."
    }
  },
  "sv-skriva-recension": {
    "title": "Recension",
    "purpose": "Hjälp någon avgöra om en bok, film eller ett spel kan passa dem. Berätta kort vad den handlar om, värdera med exempel och rekommendera för rätt publik.",
    "topic": "En påhittad ungdomsbok",
    "modelTitle": "När dörren stängs · en bok för den som gillar gåtor",
    "parts": [
      {
        "label": "1. Presentation · Vad recenserar du?",
        "text": "I den påhittade ungdomsboken När dörren stängs råkar Mira låsa in sin väska i skolans musikrum. När hon går tillbaka för den ligger ett foto under dörren. På fotot syns väskan, fast bilden verkar vara tagen innan hon kom dit.",
        "why": "Läsaren får titel, texttyp och en kort ingång utan att få veta upplösningen. I en riktig recension tar du med exempelvis författare om det ingår i uppgiften.",
        "ask": "Vad är det du recenserar? Välj en eller två meningar om grundsituationen. Undvik att avslöja slutet.",
        "starter": "Boken … handlar om …"
      },
      {
        "label": "2. Omdöme · Vad fungerar?",
        "text": "Jag gillar hur boken planterar små ledtrådar. Mira hör till exempel samma tre toner från musikrummet vid olika tillfällen. Det gjorde att jag själv började leta efter mönster medan jag läste.",
        "why": "”Jag gillar” är omdömet; tonerna är ett konkret exempel. Sista meningen förklarar varför exemplet spelar roll.",
        "ask": "Vad uppskattade du? Visa ett exakt, spoilerfritt exempel och förklara effekten.",
        "starter": "Det som fungerar bäst är … Det märks när …"
      },
      {
        "label": "3. Nyansera · Vad fungerar sämre?",
        "text": "Mitten av boken tappar lite fart. I två scener diskuterar Mira och hennes vän samma misstanke utan att upptäcka något nytt. Jag hade hellre sett att den andra scenen gjorde deras vänskap eller mysteriet mer komplicerat.",
        "why": "Det här omdömet säger vad som inte fungerar lika bra och varför, utan att bara kalla boken tråkig.",
        "ask": "Finns det något som inte fungerade lika bra, eller något olika läsare kan reagera olika på?",
        "starter": "Jag hade önskat … eftersom …"
      },
      {
        "label": "4. Rekommendation · För vem?",
        "text": "Jag skulle rekommendera boken till den som vill använda ledtrådarna för att gissa själv. Om du helst vill ha snabba vändningar på varje sida får du ha lite tålamod i mitten.",
        "why": "Rekommendationen bygger på det utpekade pluset och minuset, inte ett godtyckligt betyg.",
        "ask": "Vem skulle du tipsa och varför? Vem kanske vill välja något annat?",
        "starter": "Om du gillar … passar den för dig, särskilt …"
      }
    ],
    "topics": [
      {
        "name": "En film jag sett",
        "ideas": [
          "Ange titel och händelsen som startar filmen.",
          "Välj en verklig scen som visar vad som fungerar.",
          "Förklara vad som fungerade sämre utan att avslöja slutet.",
          "Rekommendera filmen för en bestämd typ av tittare."
        ]
      },
      {
        "name": "Ett spel jag spelat",
        "ideas": [
          "Ange namn, speltyp och vad spelaren försöker göra.",
          "Använd en konkret nivå, uppgift eller regel som exempel.",
          "Förklara om någon svårighet känns genomtänkt eller mest frustrerande.",
          "Vem kan uppskatta spelet och varför?"
        ]
      }
    ],
    "checks": [
      "Säger jag vad jag recenserar utan att avslöja slutet?",
      "Underbygger jag ett omdöme med ett konkret exempel?",
      "Skiljer jag på min smak och saker läsaren själv kan upptäcka?",
      "Hänger rekommendationen ihop med exemplen?"
    ],
    "challenge": "Värdera samma egenskap för två olika publikgrupper. Hur kan ett lugnt tempo vara en styrka för en läsare men en nackdel för en annan?"
  },
  "sv-skriva-insandare": {
    "title": "Insändare",
    "purpose": "Skriv kort till en tidnings eller webbplats läsare om något du vill ändra. Var konkret om förändringen och vem som kan göra den.",
    "topic": "En cykelpump vid idrottshallen",
    "modelTitle": "Sätt en cykelpump där fler kan använda den",
    "parts": [
      {
        "label": "1. Rubrik och åsikt",
        "text": "Flera cykelställ står utanför vår idrottshall, men där finns ingen pump. Jag vill att kommunen sätter upp en pump vid ingången.",
        "why": "Rubriken säger vad som föreslås. Första stycket berättar var, vad och vem som kan göra något.",
        "ask": "Vad vill du ändra och vem vill du nå? Gör förslaget möjligt att föreställa sig.",
        "starter": "Jag vill att … på …"
      },
      {
        "label": "2. Skäl och konkret exempel",
        "text": "Det skulle göra det enklare att ta sig hem när däcket är mjukt. När mitt bakdäck tappade luft efter träningen fick jag leda cykeln hela vägen. Med en pump nära ställen hade jag kunnat prova om däcket bara behövde luft.",
        "why": "Ett skäl blir tydligare med en konkret, begränsad situation. Skribenten påstår inte att en pump kan laga en punktering.",
        "ask": "Varför är ändringen värd att göra? Visa en verklig eller tydligt tänkt situation.",
        "starter": "Det skulle hjälpa när … Till exempel …"
      },
      {
        "label": "3. Bemöt det som kan invändas",
        "text": "En pump kostar pengar och kan gå sönder. Kommunen skulle kunna börja med en robust modell på en plats som redan ses över av personal. Då går det att kontrollera efter ett tag om den används och håller.",
        "why": "Skribenten tar kostnaden på allvar och föreslår ett avgränsat försök.",
        "ask": "Vad är en rimlig invändning? Svara på just den, om det hjälper din insändare.",
        "starter": "Det kan stämma att … Därför kan vi börja med …"
      },
      {
        "label": "4. Uppmaning och avsändare",
        "text": "Kommunen, prova med en pump vid idrottshallen. Det är en liten sak som kan göra det lättare att välja cykeln. En elev som cyklar till träningen.",
        "why": "Avslutningen ber en verklig mottagare om en konkret handling. Signaturen passar sammanhanget. Följ tidningens egna regler om texten ska skickas.",
        "ask": "Vad vill du konkret att någon gör, och vilken avsändare passar uppgiften?",
        "starter": "Därför ber jag … att …"
      }
    ],
    "topics": [
      {
        "name": "Bättre belysning på gångvägen",
        "ideas": [
          "Säg vilken väg det handlar om och vem som har ansvar, om du vet.",
          "Beskriv vad som blir svårt i mörkret. Undvik att hitta på olyckssiffror.",
          "Visa hur en begränsad åtgärd kan hjälpa även om hela vägen inte kan byggas om.",
          "Be om att en bestämd plats undersöks."
        ]
      },
      {
        "name": "En extra krok i omklädningsrummet",
        "ideas": [
          "Nämn ett litet problem och en tydlig ändring.",
          "Ge ett konkret elevexempel med väskor eller jackor.",
          "Fundera över plats eller städning och föreslå extra krokar där de passar.",
          "Rikta förslaget till någon som kan se över rummet."
        ]
      }
    ],
    "checks": [
      "Framgår mitt förslag tidigt?",
      "Bygger skälet på något konkret?",
      "Kan mottagaren förstå och prova det jag ber om?",
      "Har jag följt uppgiftens instruktioner om längd och avsändare?"
    ],
    "challenge": "Läs insändaren som mottagaren. Markera en sak som går att besluta om och stryk en mening som bara upprepar den."
  },
  "sv-skriva-stycke": {
    "title": "Bygg ett tydligt stycke",
    "purpose": "Samla en huvudtanke, en förklaring och ett exempel i samma stycke. Ett stycke gör ett jobb i taget och är en byggsten i många olika texter.",
    "topic": "Varför vi behöver tydligare mötesplatser",
    "modelTitle": "När vi hittar varandra",
    "parts": [
      {
        "label": "1. Huvudtanke",
        "text": "Tydliga mötesplatser gör det lättare att hitta varandra efter lektionen.",
        "why": "Första meningen säger vad hela stycket handlar om. Den lämnar plats att förklara varför.",
        "ask": "Vad vill du förklara i stycket? Börja med en tanke, inte tre.",
        "starter": "En viktig sak är …"
      },
      {
        "label": "2. Förklaring",
        "text": "Om alla vet vilken dörr eller skylt gruppen samlas vid behöver ingen leta i hela korridoren.",
        "why": "Det här förklarar hur huvudtanken fungerar. Det upprepar den inte bara.",
        "ask": "Varför stämmer det eller hur fungerar det?",
        "starter": "Det beror på att …"
      },
      {
        "label": "3. Exempel",
        "text": "Till exempel kan en grupp säga ”vi ses vid den blå dörren”, i stället för ”vi ses där ute”.",
        "why": "Ett konkret exempel gör skillnaden synlig. I en hel text kan ett sammanhängande stycke sedan sluta här, om läsaren har förstått.",
        "ask": "Vilken liten situation visar din tanke?",
        "starter": "Ett exempel är …"
      }
    ],
    "topics": [
      {
        "name": "En idé som gör rasten bättre",
        "ideas": [
          "Säg en sak som skulle göra rasten bättre.",
          "Förklara hur idén hjälper.",
          "Visa ett konkret tillfälle där den skulle vara användbar."
        ]
      },
      {
        "name": "En sak jag lärde mig i dag",
        "ideas": [
          "Säg vad du lärde dig med en mening.",
          "Förklara hur det fungerar eller hur du kom på det.",
          "Visa hur du kan använda det en annan gång."
        ]
      }
    ],
    "checks": [
      "Har stycket en huvudtanke?",
      "Förklarar nästa mening något, i stället för att bara säga samma sak?",
      "Passar exemplet till huvudtanken?"
    ],
    "challenge": "Lägg till ett exempel som tillför något, inte bara ett till för antalets skull. Kontrollera sedan om båda exemplen verkligen hör till samma huvudtanke."
  }
};
if(typeof module==='object'&&module.exports)module.exports=data;
root.MOL_WRITING_SV=data;
})(typeof window!=='undefined'?window:globalThis);
