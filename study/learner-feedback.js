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
 const rs=Object.values(obj(reading.tasks)).filter(a=>a&&asTime(a.at));
 const vs=Object.values(obj(vocab.attempts)).filter(a=>a&&((Number(a.n)||0)>0||asTime(a.at)));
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
 const grouped=new Map();
 for(const a of ms){if(asTime(a.t)<cutoff)continue;const ls=grouped.get(a.s)||[];ls.push(a);grouped.set(a.s,ls);}
 const mathNeed=[...grouped.values()].filter(v=>v.length>=2).map(v=>v.slice(-4)).find(v=>v.at(-1)?.ok!==true&&v.filter(a=>a.ok===false).length>=2);
 if(mathNeed)return result('practice','Öva ett mattemoment en gång till','Några sparade försök inom samma mattemoment blev inte rätt. Titta på ett exempel och prova sedan själv utan ledtråd.','../#/trana','Upprepade registrerade matteförsök');
 const readingNeed=rs.filter(a=>asTime(a.at)>=cutoff&&a.lastOk===false&&(Number(a.n)||0)>=2);
 if(readingNeed.length)return result('practice','Hitta stöd i lästexten','Några återförsök i läsningen behöver mer träning. Läs frågan igen, hitta en mening som stödjer svaret och förklara med egna ord.','../lara/#/studio/sv','Upprepade registrerade läsförsök');
 const wordNeed=vs.filter(a=>asTime(a.at)>=cutoff&&Number(a.wrong)>0&&a.last===false);
 if(wordNeed.length)return result('practice','Repetera några ord','Ordhistoriken visar ord som ännu inte satt sig i de sparade försöken. Gör en ny ordomgång och skriv en egen mening.','../lara/#/spel','Sparade ordsvar');
 const lastLang=lang.filter(a=>asTime(a.at)>=cutoff).slice(-5),languageNeed=lastLang.length>=3&&lastLang.filter(a=>a.ok===false).length>=2;
 if(languageNeed)return result('practice','Prova att förklara med egna ord','Flera av de senaste kortlektionernas svar behöver ett nytt försök. Läs exemplet och beskriv själv hur du tänkte.','../lara/#/studio/sv','Senaste registrerade språkförsöken');
 const lastExam=es.filter(a=>asTime(a.finishedAt)>=cutoff).at(-1);
 if(lastExam?.total>=5&&Number(lastExam.correct)/lastExam.total<0.6)
  return result('practice','Träna på stegen före nästa prov','Det senaste sparade övningsprovet visar uppgifter att repetera. Välj ett område och prova utan tidspress.','../#/trana','Senaste sparade provförsöket');
 const recentMath=ms.filter(a=>asTime(a.t)>=cutoff).slice(-4),unassisted=recentMath.length>=3&&recentMath.every(a=>a.ok===true&&!(Number(a.h)>0)&&a.sol!==true);
 if(unassisted)return result('positive','Du har gjort flera självständiga försök','De senaste sparade matteförsöken blev rätt utan registrerade ledtrådar. Prova gärna ett nytt problem och förklara din lösning.','../#/trana','Senaste sparade matematikförsök');
 if(rs.length||readingTitles.length)return result('continue','Fortsätt bygga läsförståelsen','Välj en text och visa var du hittar stöd för svaret. Träna också på att dra en rimlig slutsats.','../lara/#/studio/sv','Sparade läsuppgifter');
 if(lang.length)return result('continue','Fortsätt din språkträning','Välj en kort språklektion och förklara det du lärde dig utan att läsa från exemplet.','../lara/#/studio/sv','Sparade språkförsök');
 if(vs.length)return result('continue','Bygg vidare på ordkunskapen','Välj tio ord, förklara deras betydelse och använd några av dem i egna meningar.','../lara/#/spel','Sparade ordövningar');
 return result('continue','Fortsätt träna i din takt','Välj ett kort område och prova ett nytt försök. Efter fler sparade uppgifter blir tipsen mer specifika.','../#/trana','Sparat arbete');
}
return {assess};
});
