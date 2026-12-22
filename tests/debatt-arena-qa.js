'use strict';
/* Debattarenan: varje kort ska gå att spela. Ingen elev ska lottas att argumentera mot någons tro,
 * sjal eller bakgrund, eller mot något som ingen kan säga nej till. Kör sidans egen kod utan webbläsare. */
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
const talk=['En sjal kan vara en viktig del av vem man känner sig som.','Den som bär sjal ska kunna gilla mode utan att behöva förklara sig.','En människa ska inte behöva representera alla som har samma religion.',
 'Skämt om någons accent kan vara lika sårande som andra elaka kommentarer.','Man kan vara populär och ändå känna sig ensam.','Man kan bli bättre på något utan att vara bäst.','Det är lättare att prata om sin tro när ens vänner har samma tro.'];
const duel=['Läxor borde förbjudas.','Ärlighet är viktigare än lojalitet.','Skolan borde börja klockan 10.','Ananas hör hemma på pizza.','Skins i spel är aldrig värda riktiga pengar.','Snapstreaks är mer stress än vänskap.','Det är roligare att streama än att gå på bio. Det tror jag.'];
for(const text of talk){const topic=topics.find(x=>x.t===text);ok(topic,'topic still in the deck: '+text);ok(gentle(topic),'conversation card: '+text);
 for(const mode of ['royale','arcade'])for(let round=1;round<=10;round++)ok(kind(topic,round,mode)==='real','never a duel, secret or final: '+text);
 run('topic='+JSON.stringify(topic)+';kind="real"');ok(run('labelsFor().join()')==='OFTAST JA,INTE ALLTID','nobody is AGAINST: '+text);ok(run('cardHTML()').includes('Inget personligt måste berättas.'),'privacy line on the card')}
for(const text of duel)ok(!gentle({k:'youth',t:text}),'stays a duel: '+text);
ok(!gentle({k:'own',t:'Religion borde diskuteras mer.'}),'own topics are left as the players wrote them');
const soft=topics.filter(gentle).length;ok(soft>120&&soft<topics.length*.4,'most cards are still duels: '+soft+' of '+topics.length);
// Finalen ger dubbla poäng och ska därför alltid gå att vinna med argument.
run("limit=3;r=3;mode='royale';seen=new Set()");for(let i=0;i<400;i++)ok(!gentle(run('pickTopic()')),'the final is always a real duel');
console.log('DEBATT ARENA QA PASS — '+n+' checks, '+topics.length+' topics, '+soft+' conversation cards');
