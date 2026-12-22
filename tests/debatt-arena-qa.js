'use strict';
/* Debattarenan: varje kort ska gå att debattera från två håll, även i svåra samhällsfrågor.
 * Bara kort om spelarens egen tro, sjal eller bakgrund är samtal utan motståndare. Kör sidans egen kod utan webbläsare. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'..','lara','debatt-arena.html'),'utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const nothing=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':nothing(),apply:()=>nothing(),set:()=>true});
const settings={category:{value:'all'},twists:{checked:true}};
const document=new Proxy({},{get:(t,k)=>k==='getElementById'?id=>settings[id]||nothing():nothing()});
const context=vm.createContext({window:{},document,navigator:{},location:{protocol:'file:'},localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:true})});
vm.runInContext(source,context);const run=code=>vm.runInContext(code,context);
let n=0;const ok=(value,message)=>{n++;assert(value,message)};
const cards=run('unique(Object.values(BANK).flat())').length,topics=run("Object.entries(BANK).flatMap(([k,a])=>a.map(t=>({k,t})))");
ok(cards>=600,'at least 600 topics: '+cards);ok(cards===topics.length,'no topic appears twice');
for(const {t} of topics)ok(/[.?]$/.test(t)&&t.length>=20&&t.length<=180&&!/\s\s|\bAi\b/.test(t),'text form: '+t);
const gentle=t=>run('gentle('+JSON.stringify(t)+')');
const kind=(t,round,mode)=>run('r='+round+';mode='+JSON.stringify(mode)+';actualKind('+JSON.stringify(t)+')');
// Kort som måste vara samtal, och kort som måste förbli riktiga dueller.
const talk=['En sjal kan vara en viktig del av vem man känner sig som.','Den som bär sjal ska kunna gilla mode utan att behöva förklara sig.','Det är okej att inte vilja svara på frågor om sin tro från varje person man träffar.',
 'Andras kommentarer om sjalen kan påverka hur man känner sig mer än man själv märker.'];
const duel=['Läxor borde förbjudas.','Ärlighet är viktigare än lojalitet.','Skolan borde börja klockan 10.','Ananas hör hemma på pizza.','Skins i spel är aldrig värda riktiga pengar.','Snapstreaks är mer stress än vänskap.','Föräldraledighet borde delas lika mellan föräldrar när båda kan ta ledigt.'];
// Svåra frågor: riktiga dueller, aldrig med skämtuppdrag, och med en rad om vad man är oense om.
const hard=['Anonyma jobbansökningar borde vara standard för att minska diskriminering.','Skolans reaktion på diskriminering borde börja med utbildning snarare än bestraffning.','Skolan borde prata mer om vardagsrasism än om historisk rasism.',
 'Det borde vara lika okej att ifrågasätta en religion som en politisk åsikt.','Bara den som själv tror kan förklara en religion rättvist.'];
for(const text of talk){const topic=topics.find(x=>x.t===text);ok(topic,'topic still in the deck: '+text);ok(gentle(topic),'conversation card: '+text);
 for(const mode of ['royale','arcade'])for(let round=1;round<=10;round++)ok(kind(topic,round,mode)==='real','never a duel, secret or final: '+text);
 run('topic='+JSON.stringify(topic)+';kind="real"');ok(run('labelsFor().join()')==='OFTAST JA,INTE ALLTID','nobody is AGAINST: '+text);ok(run('cardHTML()').includes('Inget personligt måste berättas.'),'privacy line on the card')}
for(const text of duel)ok(!gentle({k:'youth',t:text}),'stays a duel: '+text);
for(const text of hard){const topic=topics.find(x=>x.t===text);ok(topic&&!gentle(topic),'a real debate: '+text);
 for(const mode of ['royale','arcade'])for(let round=1;round<=20;round++)ok(kind(topic,round,mode)!=='secret','no joke mission: '+text);
 run('topic='+JSON.stringify(topic)+';kind="hot"');ok(run('labelsFor().join()')==='FÖR / JA,EMOT / NEJ','two sides: '+text);ok(run('cardHTML()').includes('aldrig om någons värde'),'line about ideas, not people: '+text)}
// Ett duellkort får inte vara en självklarhet som ingen kan säga emot.
for(const topic of topics)if(!gentle(topic)&&!['fun','imagine','choices'].includes(topic.k))ok(!/(kan (vara|kännas|göra|få|säga|bli|känna|ändra|påverka)|behöver inte|betyder inte|inte alltid|inte automatiskt|möjligt att)/i.test(topic.t),'can be argued both ways: '+topic.t);
ok(!gentle({k:'own',t:'Religion borde diskuteras mer.'}),'own topics are left as the players wrote them');
const soft=topics.filter(gentle).length;ok(soft===run('TALK.size')&&soft<=20,'conversation cards are the exception and all are in the deck: '+soft+' of '+topics.length);
// Finalen ger dubbla poäng och ska därför alltid gå att vinna med argument.
run("limit=3;r=3;mode='royale';seen=new Set()");for(let i=0;i<400;i++)ok(!gentle(run('pickTopic()')),'the final is always a real duel');
console.log('DEBATT ARENA QA PASS — '+n+' checks, '+topics.length+' topics, '+soft+' conversation cards');
