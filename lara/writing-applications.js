/* Worked short responses for writing inside listening, reading and other
   Language Studio units. The long genres live in writing-sv/en. */
(function(root,factory){const v=factory();if(typeof module==='object'&&module.exports)module.exports=v;root.MOL_WRITING_APPLICATIONS=v;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const src={
 'sv-las-hitta':[
 ['Kort text','Biblioteket öppnar klockan 13 på lördag. Dörren på baksidan är stängd.','I texten finns ett tydligt svar som läsaren kan peka på.','Skriv två meningar där en exakt uppgift finns.','På lördag …'],
 ['Fråga och belägg','När öppnar biblioteket på lördag? Det öppnar klockan 13. Orden ”öppnar klockan 13 på lördag” visar det.','Vi ser både svaret och var det står.','Skriv en fråga och peka på orden som svarar.','Svaret är … Jag ser det där det står …']],
 'sv-las-mellan':[
 ['Visa, säg inte','När samlingen började gick Mila till sin plats längst bak. Hon höll hårt i pappret och läste första raden en gång till.','Handlingarna ger ledtrådar. Känslan nämns inte.','Skriv vad personen gör eller säger. Undvik att skriva känslans namn.','När … började, …'],
 ['Dra en försiktig slutsats','Mila verkar nervös inför något hon ska säga. Det märks på att hon håller hårt i pappret och läser första raden igen.','Verkar visar att vi tolkar, inte vet säkert.','Säg vad det kan betyda och nämn två detaljer.','Personen verkar … eftersom …']],
 'sv-las-tema':[
 ['Tema','En berättelse handlar om två vänner som undviker att prata efter ett bråk. Ett tema är vänskap.','Tema är det större ämnet, inte en sammanfattning av slutet.','Vilket stort ämne kommer tillbaka i berättelsen?','Ett tema är …'],
 ['Budskap och exempel','Ett möjligt budskap är att vänskap ibland behöver ett ärligt samtal. När båda vågar säga vad som hände kan de börja umgås igen.','Budskapet är en hel tanke och har stöd i en konkret händelse.','Vad kan berättelsen säga om temat? Visa med en scen.','Ett möjligt budskap är … Det syns när …']],
 'sv-las-form':[
 ['Jagform','Jag hörde ett fniss bakom mig och trodde att de skrattade åt mig. Jag gick ut innan någon hann fråga hur det gick.','Vi får berättarens egen tolkning, men vet inget om de andra.','Visa händelsen inifrån en persons tankar.','Jag hörde … och tänkte …'],
 ['Ett annat perspektiv','Från dörren såg Amir att hans vän gick ut. Han undrade om skämtet om den trasiga stolen hade låtit som något annat.','Samma händelse kan få en ny betydelse när någon annan berättar.','Byt berättare och lägg till bara det den nya personen kan se eller veta.','Från … såg hon/han …']],
 'sv-las-genrer':[
 ['Dikt','Korridoren tystnar.\nEtt kvarglömt skratt\nhänger kvar\nvid dörren.','Radbrytningar och en bild bär dikten.','Välj ett ögonblick och ge det fyra korta rader.','När … blir tyst …'],
 ['Scen','[Dörren stängs. Två elever är kvar.]\nMIRA: Vem skrattade?\nAMIR: Jag. Inte åt dig. Åt min egen kommentar.','Repliker + en scenanvisning gör det spelbart.','Skriv två repliker och vad publiken kan se eller höra.','[En dörr …]\nPERSON 1: …']],
 'sv-las-bildsprak':[
 ['Liknelse','Simhallen var tyst som en tom kyrka.','Som gör jämförelsen tydlig och förstärker tystnaden.','Skriv en mening som jämför med hjälp av som.','Det var … som …'],
 ['Metafor','När tävlingen började blev simhallen en bikupa.','Miljön blir bildligt en plats full av ljud och rörelse.','Skriv en bild utan som. Vad får den läsaren att känna eller förstå?','Platsen blev en …']],
 'sv-sprak-grammatik':[
 ['Vad gör orden?','Den gröna bussen väntar. Bussen är ett substantiv, gröna ett adjektiv, och väntar ett verb.','Orden kan undersökas utifrån vad de gör i meningen.','Skriv en mening och ringa in något du kan namnge, något som beskriver och något som händer.','Den [egenskap] [sak] [gör något].'],
 ['Huvudsats','Bussen väntar, eftersom dörren är öppen. Huvudsatsen är ”Bussen väntar”. Den kan stå som en egen mening.','Att något kan stå själv är ett första praktiskt test.','Bygg ut meningen och markera vad som kan stå själv.','… eftersom …']],
 'sv-sprak-samband':[
 ['Orsak','Planen var hal, eftersom det hade regnat.','Eftersom visar varför det blev så.','Berätta varför något hände.','… eftersom …'],
 ['Kontrast och följd','Vi ville ändå öva. Därför gick vi in i hallen.','Ändå visar kontrast; därför knyter följden till det som kom före.','Vad var oväntat? Vad blev följden?','Vi ville ändå … Därför …']],
 'sv-tala-samtal':[
 ['Visa att du har lyssnat','Du sa att rasten känns kort när hallspelet tar slut precis när ni kommit igång.','Du återger en konkret punkt utan att påstå att alla tycker likadant.','Återge en tanke utan att värdera den.','Du sa att …'],
 ['Fråga vidare','När märker du det mest? Vad skulle göra rasten bättre?','När och vad bjuder in till mer än ett ja eller nej.','Skriv en fråga som ber om en situation eller ett förslag.','När märker du …? Vad skulle …?']],
 'sv-tala-lyssna':[
 ['Stödord','Onsdag · idrottshallen · ta med vatten.','Tre ord eller fraser fångar tid, plats och det man ska göra.','Välj bara uppgifter du behöver komma ihåg.','Tid: … Plats: … Gör så här: …'],
 ['Sammanfatta','Samlingen är på onsdag i idrottshallen. Deltagarna behöver ta med vatten.','Stödorden blir två meningar utan överflödiga detaljer.','Gör dina stödord till högst två hela meningar.','Samlingen är … Ta med …']],
 'sv-kallkritik':[
 ['Skriv det exakta påståendet','Inlägget påstår att alla bussar är gratis på lördag. Jag behöver ta reda på vilken stad och vilka linjer det gäller.','Alla kan vara en överdrift. Först avgränsar vi vad som går att kontrollera.','Skriv exakt vad källan säger, var och när det skulle gälla.','Källan påstår att …'],
 ['Plan för kontroll','Jag jämför med trafikbolagets information och kontrollerar datumet. Om de bara nämner en linje kan jag inte säga att alla bussar är gratis.','Du jämför med en relevant källa och visar vad du fortfarande inte vet.','Vilken oberoende eller ursprunglig källa kan ge bäst svar?','Jag skulle kontrollera …']],
 'sv-kallor-citat':[
 ['Referat i egna ord','I den påhittade skolnotisen ”Ett nytt bokbord” (Skolbladet, 10 december) står att eleverna får lämna och byta böcker i biblioteket på fredagar.','Källan och det du återger är tydliga. Titeln och uppgifterna är påhittade för övningen.','Ange titel, avsändare och datum där de finns. Återge huvudtanken i egna ord.','I … skriver … att …'],
 ['Egen kommentar','Jag tror att skyltar med tydliga regler skulle göra bytet lättare för nya elever. Det är mitt förslag, inte något notisen säger.','Jag tror visar var din egen tanke börjar.','Skriv en egen tanke utan att tillskriva den källan.','Min kommentar är …']],
 'sv-sprak-sverige':[
 ['Jämför uttryck','”Ge mig pennan” och ”Kan jag låna pennan?” kan användas för samma sak. Den andra frågan låter mer som en förfrågan.','Du jämför situation och ton utan att säga att ett sätt alltid är bättre.','Skriv två sätt att säga samma sak och beskriv skillnaden.','Båda betyder ungefär … men …'],
 ['Undersök en ändring','För att ta reda på när ett ord började användas på ett visst sätt skulle jag kolla i en historisk ordbok. Innan dess påstår jag inget om ursprunget.','Skilj en idé från en uppgift som behöver ett belägg.','Välj ett ord. Vilken källa kan styrka din idé om ordets historia?','Jag skulle undersöka … i …']],
 'sv-digitalt':[
 ['Till en kompis','Hej! Jag blir tio minuter sen. Kan du vänta vid entrén?','Kort och vardagligt, men tid och plats är tydliga.','Skriv samma budskap som du faktiskt skulle skriva till en kompis.','Hej! Jag … Kan vi …?'],
 ['Till en vuxen i skolan','Hej! Jag blir ungefär tio minuter sen till mötet. Går det bra om jag kommer direkt till entrén när jag är framme? Tack!','Anledningen till meddelandet är densamma. Tilltalet är lite mer formellt.','Ändra ton och tilltal, men behåll de viktiga uppgifterna.','Hej! Jag hör av mig eftersom …']],
 'en-read-gist':[
 ['Main point','The fictional article explains why a school started a book swap: pupils wanted to share books they had already read.','It gives the main idea in new words.','State what the text is mainly about.','The article explains …'],
 ['Useful detail','In the trial, pupils could bring a book to the library on Friday and take a different book home.','One clear detail supports the main idea.','Keep a supporting detail. Cut the rest.','One detail that matters is …']],
 'en-read-infer':[
 ['Text clue','Lee checked the empty bench, then read the same message twice.','Start with what the reader can actually see in the text.','Pick a line or an action that can support an inference.','The text says that …'],
 ['Careful inference','Lee may be waiting for someone who is late. We do not know why the bench is empty.','May separates a reasonable guess from a fact.','State one possible interpretation and what you still cannot know.','This may suggest … We cannot tell …']],
 'en-read-genre':[
 ['Story opening','Nora heard the rain against the classroom windows and pushed her bike helmet deeper into her bag.','A story can start in a scene with one person’s experience.','Put a character inside the event. What can they see or hear?','… heard … as …'],
 ['News opening','The Year 9 cycling trip was moved indoors on Friday after heavy rain.','A news lead moves straight to the event, timing and reason.','Write the same event as news. Which facts belong first?','The … was … on … after …']],
 'en-listen-gist':[
 ['Message','“Quick update: the book club is moving to the library because the hall is being painted.”','Find what is changing. You do not need to repeat every word.','Write down the two ideas that help you understand the message.','Club: … Change: …'],
 ['Main idea','The book club will meet in the library instead of the hall.','It says the change in one sentence, with a clear subject.','Write one plain sentence a friend could act on.','The … will … instead of …']],
 'en-listen-detail':[
 ['Announcement','“We were going to meet at four, but the library closes early. Let’s meet at three, by the front door.”','But warns the listener that an earlier detail will change.','Write a short announcement with one changed time or place.','We were going to …, but now …'],
 ['Final information','The final time is three. The meeting point is the front door.','Separate the final information from what was cancelled.','Ask a listener for the final detail. Which words helped them find it?','What is the final …?']],
 'en-talk-turns':[
 ['Show you heard','You said you started skating last summer.','Repeating one detail links your turn to theirs.','Pick one detail from what your partner actually said.','You said that …'],
 ['Ask a follow-up','What made you try it? Which part took the longest to learn?','What and which invite them to explain or give an example.','Ask about a reason, detail or experience.','What made you …?']],
 'en-talk-opinion':[
 ['Opinion and two reasons','I would like a quiet table at lunch. It could give pupils a break from noise, and the school could try it using one table we already have.','There is one position and two different reasons.','Give a position and two reasons. Do the reasons say different things?','I think … One reason is … Another is …'],
 ['Fair counterpoint','Some pupils may want to keep every table for groups of friends. Keeping most tables as they are would leave space for both choices.','You name the strongest reasonable concern and respond to it.','What would another pupil say? Give your answer without putting them down.','Some people may say … I would …']],
 'en-grammar-tense':[
 ['A finished event','Yesterday, we borrowed a book from the library.','Yesterday and borrowed place the action in the past.','Describe a finished action and add a time word.','Yesterday, …'],
 ['Now or later','Now I am reading the first chapter. Tomorrow I will talk about it in class.','Am reading is happening now; will talk points forward.','Connect two sentences to the same event: what is happening now and what will happen later?','Now … Tomorrow I will …']],
 'en-grammar-link':[
 ['Contrast','The book was short. However, the last chapter was hard to follow.','However shows a surprise or change in direction.','Write one idea and then a contrasting point.','… However, …'],
 ['Example and result','For example, the last scene switches between two days without a date. So I reread it before discussing the ending.','The example explains the problem, then so shows what happened as a result.','Give a detail that shows your point. What happened because of it?','For example, … So …']],
 'en-grammar-modals':[
 ['Advice or possibility','You should bring a notebook. It might help you remember the clues.','Should gives advice; might shows you are not certain.','Write one suggestion and something that may happen.','You should … It might …'],
 ['Necessity','You must return the keys before the building closes.','Must fits a firm requirement, not just a helpful suggestion.','Write a real rule in a specific situation.','You must … before …']],
 'en-words-nuance':[
 ['Choose a precise word','I felt relieved when my friend found the bag.','Relieved means that a worry has lifted, not simply that you feel happy.','Choose a feeling word and name the event that caused it.','I felt … when …'],
 ['Compare with a nearby word','I was disappointed when the game was cancelled. I was annoyed when nobody told me.','Disappointed concerns a lost hope; annoyed shows irritation.','Use two nearby feeling words in different situations.','I was … when …']],
 'en-words-pronunciation':[
 ['Mark the key words','I LEFT the NOTEBOOK by the WINDOW.','The capitalised words are where the main information sits. There is more than one natural way to say it.','Pick a short sentence. Mark the words the listener needs to hear.','I … the … by the …'],
 ['Change the focus','I left the notebook by the window, not by the door.','In this reply, you can stress window because it corrects the place.','Say the sentence twice. Stress a different word and notice how it changes the focus.','I meant …, not …']],
 'en-sources':[
 ['State the claim','A fictional poster says the library is open every Sunday. It does not show a date.','Start with what was claimed and what the source supplies.','State the claim and identify the author, date or missing information.','The source claims … but …'],
 ['Verify and limit','I would check the library’s official opening hours for this month. One Sunday event would not prove it opens every Sunday.','The check fits the claim and explains what would not be enough.','Choose a good source and show the limit of one piece of evidence.','I would check … One example would not prove …']],
 'en-culture':[
 ['One perspective','In one family, people take their shoes off at the door to keep the hall clean.','One family avoids claiming everybody in a country does the same thing.','Describe one group’s practice without generalising.','In one household, …'],
 ['Similarities and differences','Another family keeps shoes on during visits, but puts a mat by the door. Both care about keeping the hall clean; they use different habits.','Compare reasons or aims, not who is “right”.','Give a second specific view. What is similar and what is different?','Another example is … Both …, but …']],
 'en-digital-media':[
 ['Neutral headline','School moves Friday lunch club to the library.','It says what happened without instructing the reader how to feel.','Write the main event without a judgement word.','School … on …'],
 ['Dramatic headline and effect','“Lunch club forced out!” The word forced makes the move sound like a conflict. The fictional event only changed rooms.','Compare what the second headline implies with what the facts support.','Change one or two words. Which feeling do they invite, and is it supported?','The word … suggests … The facts only show …']]
};
function get(u){
 const row=u&&src[u.id];if(!row)return null;
 const parts=row.map(([label,text,why,ask,starter])=>({label,text,why,ask,starter}));
 const sv=u.lang==='sv';
 return {title:u.title,purpose:u.write,modelTitle:sv?'Så kan ett kort svar se ut':'What a short answer can look like',parts,topics:[],checks:sv?['Jag gjorde båda delarna i uppgiften.','Jag använde ett konkret exempel.']:['I covered both parts of the task.','I used a concrete example.'],challenge:sv?'Byt exempel men behåll samma sätt att tänka.':'Try another example with the same reasoning.'};
}
return Object.freeze({get,ids:Object.keys(src)});
});
