/* Matte OS · pedagogical learner note from the logged-in pupil's own compact local records.
 * No cloud reads, no mentor impersonation, no grades, diagnosis, alerts or raw-text uploads.
 * Standalone to avoid loading every curriculum bank on the lightweight sign-in page. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.MO_LEARNER_FEEDBACK=api;})(typeof window!=='undefined'?window:globalThis,function(){
'use strict';
const arr=x=>Array.isArray(x)?x:[];
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const asTime=x=>{const n=typeof x==='string'?Date.parse(x):Number(x);return Number.isFinite(n)&&n>1600000000000?n:0;};
const result=(state,title,tip,href,basis)=>({state,title,tip,href,basis});
function assess(report,now=Date.now()){
 const sec=obj(report?.sections),math=obj(sec.math),reading=obj(sec.reading),vocab=obj(sec.vocab),learning=obj(sec.learning),exam=obj(sec.exam);
 const ms=arr(math.attempts).filter(a=>a&&a.s&&asTime(a.t)).sort((a,b)=>a.t-b.t);
 const lang=arr(learning.attempts).filter(a=>a?.lesson&&asTime(a.at)).sort((a,b)=>a.at-b.at);
 const rs=Object.entries(obj(reading.tasks)).filter(([,a])=>a&&asTime(a.at)).map(([key,a])=>({...a,sourceLang:a.lang==='en'||key.startsWith('en:')?'en':'sv'}));
 const vs=Object.entries(obj(vocab.attempts)).filter(([,a])=>a&&((Number(a.n)||0)>0||asTime(a.at))).map(([key,a])=>({...a,sourceLang:a.lang==='en'||key.startsWith('en:')?'en':'sv'}));
 const es=arr(exam.attempts).filter(a=>a&&asTime(a.finishedAt)).sort((a,b)=>a.finishedAt-b.finishedAt);
 const readingTitles=Object.values(obj(reading.texts)).filter(Boolean);
 const latest=Math.max(0,...ms.map(a=>a.t),...lang.map(a=>a.at),...rs.map(a=>a.at),...vs.map(a=>a.at),...es.map(a=>a.finishedAt),...readingTitles.flatMap(x=>[asTime(x.done),asTime(x.started)]));
 const otherProgress=Object.values(obj(math.lessons)).some(x=>x?.done===true||Number(x?.step)>0)||arr(math.tests).length>0||arr(math.tables?.sessions).length>0||
  Number(vocab.rounds?.sv)>0||Number(vocab.rounds?.en)>0||Object.keys(obj(learning.baseline)).length>0;
 const touched=ms.length||lang.length||rs.length||vs.length||es.length||readingTitles.length||otherProgress;
 const cutoff=now-14*86400000;
 if(!touched)return result('empty','Välj något att utforska','Inga sparade försök finns ännu i din kontokopplade arbetsyta. Välj ett kort ämne och börja där du vill.','../study/','Inget registrerat underlag');
 // Never turn a long-inactive local record into a claim about a learner's current performance.
 if(latest&&now-latest>14*86400000)return result('stale','Börja med ett nytt övningspass','Dina senaste sparade försök är äldre. Testa ett kort nytt pass så att nästa övningstips kan bygga på färskare arbete.','../#/trana','Äldre sparade försök');
 // A single ranked queue across ALL subjects. Math must not always outrank a
 // newer reading, vocabulary, language or exam need just because it is checked first.
 // Only evidence-backed, unresolved practice candidates enter this queue.
 const needs=[];
 const offer=(at,title,tip,href,basis)=>{const t=asTime(at);if(t>=cutoff&&t<=now+86400000)needs.push({at:t,note:result('practice',title,tip,href,basis)});};
 const grouped=new Map();
 for(const a of ms){if(asTime(a.t)<cutoff)continue;const ls=grouped.get(a.s)||[];ls.push(a);grouped.set(a.s,ls);}
 for(const rows of grouped.values()){
  const batch=rows.slice(-4);
  if(batch.length>=2&&batch.at(-1)?.ok===false&&batch.filter(a=>a.ok===false).length>=2)
   offer(batch.at(-1).t,'Öva ett mattemoment en gång till','Några sparade försök inom samma moment blev inte rätt. Titta på ett exempel och prova på nya tal, utan ledtråd.','../#/trana','Upprepade registrerade matteförsök');
 }
 for(const a of rs){
  if(a.lastOk===false&&(Number(a.n)||0)>=2)
   offer(a.at,'Hitta stöd i lästexten','En sparad läsuppgift behövde flera försök. Läs frågan igen och hitta en mening som stödjer ditt svar.','../lara/#/texter/'+a.sourceLang,'Upprepade registrerade läsförsök');
 }
 for(const a of vs){
  if(Number(a.wrong)>0&&a.last===false)
   offer(a.at,'Repetera några ord','Några ord behövde ett nytt försök. Träna ordens betydelse och använd dem i egna meningar.','../lara/#/ord/'+a.sourceLang,'Sparade ordsvar');
 }
 const lastLang=lang.filter(a=>asTime(a.at)>=cutoff).slice(-8);
 const byLesson=new Map();for(const a of lastLang)byLesson.set(a.lesson,a);
 const languageNeed=[...byLesson.values()].filter(a=>a.ok===false);
 if(languageNeed.length>=2){const newest=Math.max(...languageNeed.map(a=>asTime(a.at)));
  const newestNeed=languageNeed.reduce((a,b)=>asTime(a.at)>=asTime(b.at)?a:b);
  const targetLang=newestNeed.subject==='en'||/^en[-_:]/.test(newestNeed.lesson)?'en':'sv';
  offer(newest,'Prova att förklara med egna ord','Minst två olika sparade språklektioner behöver följas upp. Läs exemplen och formulera nya självständiga svar.','../lara/#/studio/'+targetLang,'Senaste registrerade språkförsöken');}
 const lastExam=es.filter(a=>asTime(a.finishedAt)>=cutoff).at(-1);
 if(lastExam?.total>=5&&Number(lastExam.correct)/lastExam.total<0.6)
  offer(lastExam.finishedAt,'Träna på stegen före nästa prov','Det senaste sparade övningsprovet visar uppgifter att repetera. Välj ett område och prova utan tidspress.','../#/trana','Senaste sparade provförsöket');
 if(needs.length){needs.sort((a,b)=>b.at-a.at);return needs[0].note;}
 // Three clicks on one pre-learned question are not three independent wins.
 // Unknown old keys cannot support a claim about independence.
 const recentMath=ms.filter(a=>asTime(a.t)>=cutoff).slice(-6);
 const firsts=new Map();
 for(const a of recentMath){if(typeof a.x==='string'&&a.x&&!firsts.has(a.s+':'+a.x))firsts.set(a.s+':'+a.x,a);}
 const independent=[...firsts.values()].filter(a=>a.ok===true&&a.first===true&&!(Number(a.h)>0)&&a.sol!==true);
 if(independent.length>=3)return result('positive','Du har löst flera olika uppgifter','Tre olika registrerade förstaförsök blev rätt utan appledtrådar. Testa ett nytt problem och förklara metoden.','../#/trana','Skilda registrerade matteuppgifter');
 if(rs.length||readingTitles.length){const latestRead=rs.slice().sort((a,b)=>asTime(b.at)-asTime(a.at))[0];return result('continue','Fortsätt bygga läsförståelsen','Välj en text och visa var du hittar stöd för svaret. Träna också på att dra en rimlig slutsats.','../lara/#/texter/'+(latestRead?.sourceLang||'sv'),'Sparade läsuppgifter');}
 if(lang.length){const l=lang.at(-1),code=l.subject==='en'||/^en[-_:]/.test(l.lesson)?'en':'sv';return result('continue','Fortsätt din språkträning','Välj en kort språklektion och förklara det du lärde dig utan att läsa från exemplet.','../lara/#/studio/'+code,'Sparade språkförsök');}
 if(vs.length){const v=vs.slice().sort((a,b)=>asTime(b.at)-asTime(a.at))[0];return result('continue','Bygg vidare på ordkunskapen','Välj tio ord, förklara deras betydelse och använd några av dem i egna meningar.','../lara/#/ord/'+(v?.sourceLang||'sv'),'Sparade ordövningar');}
 return result('continue','Fortsätt träna i din takt','Välj ett kort område och prova ett nytt försök. Efter fler sparade uppgifter blir tipsen mer specifika.','../#/trana','Sparat arbete');
}
return {assess};
});
