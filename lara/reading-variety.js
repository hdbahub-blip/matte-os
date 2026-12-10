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
// Approved vocabulary anchors for passages where glossaries are empty or use forms
// that do not occur exactly in the source. Never invent characters or reading facts.
const SOURCE_WORDS={
  sv:{
   cykelnyckeln:[['bromsarna','delarna som får cykeln att sakta in eller stanna','hjulen','däcken'],['reservdelsskåpet','skåpet för extra cykeldelar','verktygsbänken','förrådet']],
   arkivlampan:[['strömbrytaren','knappen som slår på och av elen till lampan','dörrhandtaget','låset'],['larmsystem','utrustning som varnar om något har hänt','belysningssystem','nyckelsystem']],
   lekplatskartan:[['skärmbild','en bild av det som visas på en skärm','karta','inbjudan'],['slutligt','något som har blivit fastställt och inte längre bara är preliminärt','tidigt','tillfälligt']],
   havsarkivet:[['tryckkammaren','ett slutet rum där trycket går att styra','verkstaden','arkivrummet'],['sedimentet','material som har samlats på havsbottnen','röret','utrustningen']],
   somn:[['dygnsrytm','kroppens inre schema för när vi är pigga eller trötta','sovmorgon','klocksignal'],['melatonin','ett hormon som kroppen börjar producera när det blir mörkt','sömnbrist','dygnsrytm']],
   simhall:[['ventilationen','systemet som byter ut luften i en byggnad','belysningen','bassängen'],['ursprunget','den plats eller person något kommer från','innehållet','slutet']],
   skolstart:[['dygnsrytm','kroppens inre schema för vakenhet och sömn','vilotid','skolrytm'],['invändning','ett skäl mot ett förslag','försök','slutsats']],
   osagt:[['repetitioner','övningstillfällen innan ett framträdande','uppspelningar','tävlingar'],['flyttkartonger','lådor där man packar saker när man ska flytta','gitarrfodral','verktygslådor']],
   foreningsbrev:[['anslagstavlan','tavlan där föreningen sätter upp information','entrédörren','ytterväggen'],['vattenflaska','en flaska för vatten som deltagarna ska ta med','termos','ryggsäck']],
   bokbussen:[['invånare','människor som bor i området','besökare','reporter'],['tillgängligt','möjligt för människor att faktiskt nå eller använda','populärt','lönsamt']],
   skolansval:[['inflytande','möjlighet att påverka ett beslut','ansvar','utrymme'],['andrahandsval','alternativet man prioriterat efter sitt första val','förstahandsval','slutbesked']],
   zonnoll:[['projektplanen','dokumentet som visar hur arbetet planerats','anslagstavlan','tidningsartikeln'],['riskbedömningen','granskningen som uppskattar faror och hur de kan förebyggas','beskrivningen','tidsplanen']],
   klockan0813:[['fönsterblecket','den nedre kanten utanför ett fönster','dörrhandtaget','tavelramen'],['strömavbrott','ett tillfälle när elen försvinner','åskväder','tidsbyte']]
  },
  en:{
   marketmap:[['stalls','small stands where traders sell things','shops','benches'],['receipt','a piece of paper or message showing what someone paid','leaflet','ticket']],
   gamereview:[['rating','a score that shows how good someone thinks something is','headline','price'],['accessibility','how easily different people, including disabled people, can use a place or service','availability','popularity']],
   streak:[['on purpose','intentionally, not by accident','in a hurry','by mistake'],['subtitles','written lines showing what people say in a film','trailers','credits']],
   schoolgarden:[['caretaker','the person who looks after the school building and grounds','teacher','gardener'],['entrance','a place where people go in','shelter','exit'],['rota','a list showing when different people do a job','queue','report']],
   borrowedtomorrow:[['repayment','the act of giving back what was borrowed','payment','permission'],['consent','permission given by the person affected','concern','attention']]
  }
};
const fold=x=>String(x??'').normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ');
function phrasePlaces(sentence,term){
 const s=sentence.toLowerCase(),w=term.toLowerCase();if(!w)return [];
 const out=[];
 for(let i=s.indexOf(w);i>=0;i=s.indexOf(w,i+w.length)){
  if(!/[\p{L}\p{N}]/u.test(s[i-1]||'')&&!/[\p{L}\p{N}]/u.test(s[i+w.length]||''))out.push(i);
 }
 return out;
}
const EN_DEFINITIONS={
 platform:'the place beside the railway tracks where people wait for a train',
 brand:'the name of a company or product',
 due:'expected to be finished or handed in by a particular time',
 reception:'the front desk where visitors ask for help or check in',
 valuables:'things you own that are especially valuable',
 unlabelled:'without a name or label showing who it belongs to',
 wave:'a movement that carries energy from one place to another',
 pressure:'force pressing on part of a surface or area',
 eardrum:'the thin part inside the ear that moves when sound reaches it',
 interference:'a change caused by waves meeting and affecting one another',
 flood:'a time when water covers land that is usually dry',
 fin:'a flat part of a fish used for swimming or steering',
 'reverse image search':'a search that starts with an image rather than words',
 bar:'a group of beats in a piece of music',
 audition:'a short performance used to choose someone for a role or group',
 smudged:'blurred or rubbed so the marks are no longer clear',
 viola:'a string instrument like a violin, but larger and lower in sound',
 refund:'money returned to someone after a purchase',
 review:'a written opinion about how good or useful something is',
 pocket:'a small cloth pouch sewn into clothing or a bag',
 counter:'the long raised surface where people are served',
 survey:'a set of questions used to learn what people think or do',
 exception:'a case in which the usual rule does not apply'
};
function clozeQuestions(t,split){
 if(typeof split!=='function'||!['sv','en'].includes(t?.lang))return [];
 const source=t.paragraphs.flatMap((p,index)=>split(p).map(str=>({str:str.trim(),index})));
 const glossary=Array.isArray(t.glossary)?t.glossary:[];
 const baseCloze=t.tasks.filter(k=>k.type==='cloze');
 const knownAnswers=new Set(baseCloze.flatMap(k=>k.accept||[]).map(fold));
 const seenGaps=new Set(baseCloze.map(k=>fold(k.sentence)));
 const anchors=(SOURCE_WORDS[t.lang]?.[t.id]||[]).concat(glossary.map(g=>[g.term,(t.lang==='en'&&EN_DEFINITIONS[fold(g.term)])||g.explain]));
 const seenWords=new Set(),out=[];
 for(const a of anchors){
  const [term,definition,...explicit]=a;
  if(!term||!definition||knownAnswers.has(fold(term))||seenWords.has(fold(term)))continue;
  const match=source.find(({str})=>str.length>=24&&str.length<=200&&phrasePlaces(str,term).length===1);
  if(!match)continue;
  const {str,index}=match,at=phrasePlaces(str,term)[0],answer=str.slice(at,at+term.length);
  const sentence=str.slice(0,at)+'___'+str.slice(at+term.length);
  if(seenGaps.has(fold(sentence)))continue;
  const distractors=[...explicit,...glossary.map(g=>g.term),...baseCloze.flatMap(k=>k.options||[])].filter(x=>x&&fold(x)!==fold(answer)&&!phrasePlaces(str,x).length);
  const distinct=new Map(distractors.map(x=>[fold(x),x]));
  if(distinct.size<2)continue;
  seenWords.add(fold(term));seenGaps.add(fold(sentence));
  const place=(t.lang==='sv'?'stycke ':'paragraph ')+(index+1);
  out.push({id:'extra-cloze-'+fold(term).replace(/[^\p{L}\p{N}]+/gu,'-'),type:'cloze',skill:'ord',sentence,accept:[answer],
    options:[answer,...Array.from(distinct.values()).slice(0,2)],sourceParagraph:index,
    context:t.lang==='sv'?'Skriv ordet som används i texten.':'Write the word used in the text.',
    hint:definition+' ('+place+')',
    why:t.lang==='sv'?'I '+place+' står ”'+answer+'”. Det betyder: '+definition+'.':'In '+place+', the original word is “'+answer+'”. It means: '+definition+'.'});
 }
 return out;
}
return Object.freeze({questions,clozeQuestions});
});
