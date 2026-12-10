/* Dagboksstudion v4 — fixed pedagogical copy, no learner data or outside requests. */
(function(){
'use strict';
const MODEL = [
  'I dag kom jag till Stjärnsberg. På min förra skola hade jag blivit relegerad. Här visste ingen vad jag hade gjort, åtminstone trodde jag det. Jag hade tänkt att en ny skola skulle kännas som en ny början. När jag kom fram stod jag ändå kvar en stund med handen om väskans rem innan jag gick vidare.',
  'Jag ville se lugn ut, men jag höll så hårt i remmen att den skar in i handen. Det var inte bara de andra jag var nervös för. Jag undrade också hur jag själv skulle reagera om någon retade mig. Skulle jag gå därifrån eller svara direkt? En del av mig ville visa att jag inte lät mig skrämmas. Samtidigt ville jag inte förstöra chansen att börja om.',
  'Nu i kväll undrar jag varför jag tror att jag måste välja mellan att tiga och att bråka. Det måste gå att säga ifrån på något annat sätt. I morgon ska jag försöka tänka efter innan jag svarar. Jag kan börja där.'
];
const MODEL_LABELS = [
  ['Början', 'Jag-form, dagens händelse och vad Erik hoppades på.'],
  ['Mitten', 'En detalj visar nervositet. Erik tänker på varför han är nervös och vad han vill göra.'],
  ['Slutet', 'Frågan om att börja om kommer tillbaka. Erik avslutar med något han vill försöka göra.']
];
const lessons = [
 { title:'1. Hitta en händelse', lead:'En händelse är något som faktiskt händer. Du behöver inte berätta hela boken.', sections:[
  ['Gör så här med boken','Bläddra till en scen. Peka på stället och fråga: Vem är med? Vad gör personen eller vad händer med personen? Skriv ner det i en kort rad.'],
  ['Jag visar','Jag väljer Erik. Han har blivit relegerad, alltså tvungen att sluta på sin förra skola, och kommer till internatskolan Stjärnsberg. Jag väljer själva ankomsten som min dagbokshändelse.'],
  ['Bokfakta eller påhitt?','Skolbytet kommer från boken. Att Erik håller hårt i väskan i vårt exempel är en påhittad detalj. Hans tankar får jag föreställa mig när de passar händelsen. Jag ändrar inte vad som hände i boken.']
 ], scenes:[
  ['När Erik säger nej','Leta efter ett tillfälle då en äldre elev ger Erik en order och Erik inte vill lyda. En möjlig jag-rad: ”Jag gjorde inte som han sa.” En möjlig tanke: ”Jag visste inte vad det skulle kosta att säga nej.”'],
  ['Simningen på Stjärnsberg','Leta efter ett tillfälle då Erik simmar. Kontrollera vad som händer i just den scenen. En möjlig tanke: ”För en gångs skull kunde jag visa vad jag kunde utan att slåss.”'],
  ['Vänskapen med Pierre','Leta efter ett samtal mellan Erik och Pierre. Skriv vad som faktiskt sägs eller händer med egna ord. En möjlig reaktion: ”Med Pierre behöver jag inte låtsas vara helt säker på allt.”']
 ], trial:{question:'Vilken rad kan jag kontrollera som ett bokfaktum?',choices:['Erik kommer till Stjärnsberg.','Erik tänker: Tänk om jag förstör min nya chans.'],correct:0,why:'Skolbytet går att hitta i boken. Tanken är en möjlig tolkning, inte ett bokcitat.'}},
 { title:'2. Planera på tre rader', lead:'Skriv bara stödord. Då slipper du hitta på hela inlägget medan du gör första meningen.', sections:[
  ['Början · Vad hände?','Mina stödord: ny skola · kommer till Stjärnsberg. Läsaren ska förstå vad som händer just den här dagen.'],
  ['Mitten · Vad händer inuti personen?','Mina stödord: nervös · vill verka lugn · rädd för hur jag själv ska reagera. Jag frågar: Vad är personen rädd att förlora eller hoppas få?'],
  ['Slutet · Vad sitter kvar i kväll?','Mina stödord: börja om · tänka efter innan jag svarar. Jag väljer en tanke som hör ihop med det jag började berätta.'],
  ['En minikarta','Börja i dagen → stanna upp och visa reaktionen → sluta i en tanke om samma händelse. Det är den röda tråden: läsaren kan följa vad som betyder något.']
 ], trial:{question:'Vilken slutnotis knyter tillbaka till att Erik börjat på en ny skola?',choices:['Vad blir det för väder i helgen?','Kan jag göra annorlunda här än på min förra skola?'],correct:1,why:'Den handlar fortfarande om skolbytet och vad Erik hoppas förändra.'}},
 { title:'3. Skriv första meningen', lead:'Skriv som om du själv är personen. Då säger du jag, min och mig i stället för personens namn.', sections:[
  ['En rad från boken i egna ord','Stödord: Erik kommer till Stjärnsberg. Gör om till en mening i jag-form: ”I dag kom jag till Stjärnsberg.” Läs meningen högt, som om du är Erik.'],
  ['Två olika starter','Rakt in i dagen: ”I dag kom jag till Stjärnsberg.” Börja med en tanke: ”Jag trodde att allt skulle bli enklare när jag kom till Stjärnsberg.” Båda säger vad som hände.'],
  ['Bygg meningen bit för bit','Vem? Jag. Gjorde vad? kom fram. Vart? till Stjärnsberg. När? i dag. Lägg ihop i en mening. Sätt punkt när tanken är klar.'],
  ['Så låter det som dagbok','”Erik var nervös” är någon annans beskrivning. ”Jag vet inte varför det känns så svårt att bara gå in” låter som något Erik tänker för sig själv.']
 ], trial:{question:'Vilken mening låter som Erik som skriver om sig själv?',choices:['Eriks händer skakade när han kom fram.','Mina händer skakade när jag kom fram.'],correct:1,why:'”Mina” och ”jag” hör till den som själv är med och skriver.'}},
 { title:'4. Skriv hur det kändes', lead:'Ge läsaren både ett tecken på känslan och en anledning till den. Du får beskriva en känsla med enkla ord.', sections:[
  ['Börja enkelt','”Jag var nervös.” Det fungerar. Bygg på med varför: ”Jag var nervös för att jag inte visste hur jag skulle reagera om någon retade mig.”'],
  ['Visa i stället för att bara säga','”Jag höll så hårt i remmen att den skar in i handen.” Det märks att jag är spänd. Remmen är en skrivdetalj vi hittat på; den är inte något vi hämtat ur romanen.'],
  ['Välj ordet du menar','Nervös: jag är spänd inför mötet. Orolig: jag tänker att något kan gå fel. Lättad: oron släpper. Kluven: jag vill två saker som krockar.'],
  ['Två känslor kan finnas samtidigt','”Jag ville verka lugn, men jag var orolig för hur jag själv skulle reagera.” Eller: ”En del av mig ville visa att jag inte var rädd. Samtidigt ville jag inte få problem igen.”']
 ], trial:{question:'Vilken variant beskriver en reaktion utan att använda ordet nervös?',choices:['Jag var väldigt nervös.','Jag höll så hårt i väskan att fingrarna började värka.'],correct:1,why:'Läsaren ser vad kroppen gör och kan själv känna hur spänt det är.'}},
 { title:'5. Få meningarna att hänga ihop', lead:'Fråga vad nästa mening gör: förklarar den, säger den emot eller visar den vad som hände sedan?', sections:[
  ['Förklara med för att eller eftersom','”Jag höll tyst för att jag ville tänka.” Du kan också skriva: ”Jag höll tyst eftersom jag ville tänka.” Båda orden leder till en förklaring av varför du höll tyst.'],
  ['Visa en krock med men eller ändå','”Jag ville säga ifrån, men jag ville inte bråka.” Eller dela: ”Jag var rädd. Ändå gick jag dit.” I den första meningen gör kommat före men att de två hela satserna är lätta att läsa.'],
  ['Visa följd med därför, ordning med sedan','”Jag behövde tänka efter. Därför gick jag undan.” Det är en följd. ”Jag ställde ner väskan. Sedan gick jag in.” Det visar i vilken ordning det hände.'],
  ['När kommat inte räcker','”Jag behövde tänka, jag gick undan” har två hela satser efter varandra. Välj punkt: ”Jag behövde tänka. Därför gick jag undan.” I en lista går det bra med komma: ”Jag var arg, rädd och lättad.”']
 ], trial:{question:'Vilken variant visar tydligast varför jag gick undan?',choices:['Jag behövde tänka. Sedan gick jag undan.','Jag behövde tänka. Därför gick jag undan.'],correct:1,why:'”Därför” visar att behovet av att tänka är anledningen. ”Sedan” säger bara vad som hände efteråt.'}},
 { title:'6. Ordna styckena och avsluta', lead:'Börja nytt stycke när fokus byter plats: från vad som hände till hur det kändes, eller till tanken efteråt.', sections:[
  ['Om raderna hamnar i oordning','Tänk tre papperslappar: ”Jag vill göra annorlunda i morgon” (tanken efteråt), ”Jag kom till Stjärnsberg” (händelsen), ”Jag höll hårt i väskan” (reaktionen). Flytta händelsen först, reaktionen i mitten, och tanken sist.'],
  ['Byt en upprepning','”Jag kom fram. Jag var spänd. Jag höll hårt i väskan.” Kan bli: ”När jag kom fram var jag spänd. Jag höll hårt i väskan.” Variera hur en mening börjar i stället för att kasta bort jag-formen.'],
  ['Sluta med en tanke, ett hopp eller en fråga','Tanke: ”Jag behöver inte svara på allt direkt.” Hopp: ”I morgon ska jag försöka tänka efter innan jag svarar.” Fråga: ”Går det verkligen att börja om på en ny skola?”'],
  ['Läs sista raden igen','Knyt gärna tillbaka till något som hände eller som personen tänkte tidigare. Du behöver inte skriva ”Slut” eller ”Det var allt”.']
 ], trial:{question:'Vilken ordning kan läsaren följa?',choices:['Kommer fram → blir nervös → undrar om det går att börja om.','Undrar om i morgon → blir nervös → kommer fram.'],correct:0,why:'Först får vi veta vad som hände. Sedan märks reaktionen. Sist läser vi tanken efteråt.'}},
 { title:'7. Läs en hel dagbok', lead:'Nu är samma exempel skrivet från början till slut. Läs styckena som en hel text och se vad varje del gör.', model:true }
];

const writer = [
 {title:'Början · Berätta vad som hände',goal:'Välj en verklig händelse ur boken. Skriv en första mening med jag. Lägg till något personen märkte eller förväntade sig, om det hjälper läsaren.',
   example:'”I dag kom jag till Stjärnsberg. Jag hade tänkt att det skulle kännas som en ny början.”',
   help:[['Starta rakt','”I dag …” Säg vad som hände.'],['Starta i stunden','”När jag kom fram …” Säg vad du gjorde eller såg.'],['Starta i tanken','”Jag trodde att …” Berätta sedan vad som hände.']],
   placeholder:'Skriv vad som hände i din scen …'},
 {title:'Mitten · Visa känslan och orsaken',goal:'Skriv vad personen tänkte eller kände och varför. Visa gärna en liten detalj i kroppen, rösten eller vad personen gjorde.',
   example:'”Jag ville se lugn ut, men jag höll så hårt i remmen att den skar in i handen.”',
   help:[['Säg det rakt','”Jag blev … för att …” Berätta känslan och anledningen.'],['Visa det','”Jag höll …” eller ”Min röst …” Beskriv vad någon hade kunnat se eller höra.'],['Två tankar krockar','”En del av mig ville … Samtidigt …” Säg vad som drar åt två håll.']],
   placeholder:'Skriv hur det kändes och varför …'},
 {title:'Slutet · Skriv tanken efteråt',goal:'Vad sitter kvar när personen tänker på dagen? Återvänd till något du började med. Avsluta med en tanke, fråga eller något personen vill försöka göra.',
   example:'”Nu i kväll undrar jag om en ny skola räcker för att börja om. I morgon ska jag försöka tänka efter innan jag svarar.”',
   help:[['En eftertanke','”Nu när jag tänker på det …” Välj något från dagen.'],['En fråga','”Tänk om …?” Skriv vad personen inte har svaret på än.'],['Ett nästa steg','”I morgon vill jag försöka …” Välj ett litet steg som passar händelsen.']],
   placeholder:'Skriv vad personen tänker efter dagen …'}
];
const checks=[
 ['Innehåll','Finns en händelse som du kan hitta i boken? Finns både en känsla och en tanke som passar personen?','Stryk under händelsen. Ringa in det du föreställt dig. Hittar du ingen känsla? Lägg till en kort reaktion.'],
 ['Textstruktur','Har du ett datum, en början, en reaktion och en avslutande tanke som hör ihop?','Läs första och sista meningen. Om slutet handlar om något helt annat, knyt tillbaka till början.'],
 ['Språk och stil','Skriver du som personen själv, med jag, mig och min? Går meningarna lätt att läsa?','Läs två meningar högt. Börjar båda likadant? Variera en. Är en mening för lång? Dela med punkt.'],
 ['Helhet','Skulle texten kunna vara personens privata dagbok i just den här situationen?','Ta bort en rad som bara förklarar boken för andra. Lägg hellre till vad personen inte hade vågat säga högt.']
];
window.DiaryGuide=Object.freeze({MODEL,MODEL_LABELS,lessons,writer,checks});
})();
