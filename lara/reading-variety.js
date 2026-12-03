/* Evidence-anchored reading follow-ups from original Swedish and English passages.
 * These are open, self-assessed prompts; no automatic grading or fabricated text facts.
 * ID derives from stable paragraph index so prior learner progress survives reload/import. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.MO_READING_VARIANTS=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const extract=(paragraph)=>{
 const first=String(paragraph||'').trim().match(/^.{1,190}?(?:[.!?](?=\s|$)|$)/u)?.[0]||String(paragraph||'').slice(0,145);
 return first.trim().slice(0,180);
};
function questions(text){
 const lang=text?.lang==='en'?'en':'sv';
 const paragraphs=Array.isArray(text?.paragraphs)?text.paragraphs.slice(0,10):[];
 const out=[];
 for(let i=0;i<paragraphs.length;i++){
  const paragraph=String(paragraphs[i]||'').trim();
  if(paragraph.length<45)continue;
  const n=i+1,clue=extract(paragraph);
  if(lang==='sv'){
   out.push({id:'extra-p'+i+'-main',type:'open',skill:'huvud',ask:'Läs stycke '+n+'. Sammanfatta den viktigaste tanken eller händelsen i två egna meningar. Ange en detalj från stycket som stöd.',
    criteria:['Sammanfattningen återger något som faktiskt finns i stycket','Minst en konkret detalj från stycket används som stöd','Egna antaganden skiljs från vad texten faktiskt säger'],
    model:'Ett möjligt textbelägg att utgå från: ”'+clue+'” Formulera huvudtanken med egna ord och visa varför belägget passar.'});
   out.push({id:'extra-p'+i+'-evidence',type:'open',skill:'hitta',ask:'Hitta ett påstående eller en viktig uppgift i stycke '+n+'. Förklara med ett kort citat hur du vet att uppgiften verkligen står där.',
    criteria:['Påståendet eller uppgiften kommer från stycket','Ett verkligt citat ur stycket har valts','Förklaringen visar kopplingen mellan citat och påstående'],
    model:'Exempel på något att kontrollera i stycket: ”'+clue+'” Peka på texten, inte på en gissning.'});
   out.push({id:'extra-p'+i+'-word',type:'open',skill:'ord',ask:'Välj ett viktigt ord eller uttryck i stycke '+n+'. Förklara med egna ord vad det betyder i just detta sammanhang och varför det spelar roll.',
    criteria:['Ordet eller uttrycket finns faktiskt i stycket','Förklaringen passar sammanhanget','Betydelsen kopplas till styckets innehåll'],
    model:'Det finns flera möjliga svar. Välj ett faktiskt ord ur stycket, läs meningen omkring och formulera betydelsen med egna ord. Texten börjar: ”'+clue+'”'});
  }else{
   out.push({id:'extra-p'+i+'-main',type:'open',skill:'huvud',ask:'Read paragraph '+n+'. Explain its main idea or event in two sentences of your own. Support your summary with one detail from the paragraph.',
    criteria:['The summary reflects something actually stated in the paragraph','At least one real detail from the paragraph is used as evidence','The response separates evidence from guesses'],
    model:'One possible starting point from the text is: “'+clue+'” Explain the main point in your own words and show why the detail supports it.'});
   out.push({id:'extra-p'+i+'-evidence',type:'open',skill:'hitta',ask:'Find one important factual detail or claim in paragraph '+n+'. Quote a short phrase that proves it is in the text, then explain the connection.',
    criteria:['The detail or claim is actually in the paragraph','A real quote from the paragraph is included','The explanation connects the quote to the claim'],
    model:'A phrase to investigate is: “'+clue+'” Support your answer with a passage, not a guess.'});
   out.push({id:'extra-p'+i+'-word',type:'open',skill:'ord',ask:'Choose a significant word or phrase from paragraph '+n+'. Explain its meaning in context and why it matters to the passage.',
    criteria:['The chosen word or phrase appears in the paragraph','The meaning fits this context','The explanation connects the word to the passage'],
    model:'Many answers can work. Pick a real word in the passage and read the words around it. The paragraph begins: “'+clue+'”'});
  }
 }
 return out;
}
return Object.freeze({questions});
});
