# Matte OS — oberoende produkt-, pedagogik- och systemrevision
**Datum:** 2026-12-02
**Status:** isolerad PR-kandidat, INTE releasegodkänd.

## Ledningsbeslut
Rekommendation: Förenkla elevens väg in till en synlig nästa handling. Ge stöd där det behövs, låt stegskrivning vara frivillig, rikta korta nya övningar mot observerad svårighet och mät behärskning över skilda frågor och dagar. Låt backend vara djupare än frontend.

## Faktisk nulägesobservation
Källor: aktuell GitHub main och kodfilernas faktiska innehåll; read-only Supabase-schemakontroll och aggregerat elevunderlag; offentliga jämförelsekällor listade nederst. Ingen produktion ändrad i granskningen.

En befintlig mentor är via study_links redan kopplad till exakt en elev i åk 8 och exakt en i åk 9. RLS är aktiverat för elevprofiler, events, snapshots, invitations och kopplingar. Mentorvyn gör RLS-bunden förändringskontroll var cirka 20:e sekund och på focus. Detta är nära realtid, INTE garanterat omedelbar leverans. Behåll fungerande kopplingar, auth, offline-kö och möjlighet till säker återställning.

Elevresultat från 2 december åk 8: 36 registrerade inskickningar på 12 olika frågor; 18 rätt och 18 fel som inskickningar; alla 12 frågorna avslutades till slut med ett rätt svar. Detta är inte 50 % kunskapsnivå, eftersom samma fråga kunde lämnas in flera gånger. Endast sex unika frågors första inlämning var korrekt. Ingen registrerad apphjälp bevisar INTE att eleven saknade stöd från vuxen. Exempel på osäkra områden: 6x−2x+5−3, rektangelomkrets med x och x+3, x/3+4=10, 2(x+3)=16.

## P0 — matematiskt korrekta och rättvisa bedömningar
Tidigare nivålogik har kunnat förstärkas av upprepade korrekta försök på samma fråga/samma dag. Kandidatändring kräver korrekta första försök på skilda frågenycklar och separat tidsutsträckning innan nivån Säker används. Eleven får inte etiketteras svag, smart eller mogen baserat på ett poängtal. Samma inskickning fem gånger är inte fem självständiga kunskapsobservationer.

Stegdiagnostik måste skilja verifierad matematiskt icke-likvärdig omskrivning från hypotes om orsak. Kandidaten använder en begränsad lokal regelparser för linjär algebra; vid okänd syntax avstår den från säker felklassning. Att skriva stegen är frivilligt. Den ska inte använda fri AI för att hitta på svar eller orsaker.

Kvarstår: bråk, uttryck med potenser, textuppgifter, flera variabler, alternativa korrekta lösningssätt, enhetssvar och grundlig ämnesexpertsgranskning. Matematikbedömning som påstår fel när eleven har rätt är releaseblockerande.

## P0 — integritet, offline, synk och driftsäkerhet
Behåll de två nuvarande kopplade elevkontona. Ingen ny invite, delning, registrering eller manuell uppladdning för dem. Det finns redan ett framtida mentor-invite/learner-redeem-flöde. Inga nya roller och inga elevdata till annan plattform.

Nya frivilliga mellanled tillhör elevens privata svar och lagras av den existerande RLS-skyddade study_events-källan inom context. Ingen ny tabell eller schemaändring. Bounded max 3 x 140 tecken; inga osparade utkast, keystroke-telemetri eller patient-/elevetiketter. Mentor får bara läsa kopplade konton. Visa när data väntar offline, när synk bekräftats och senaste mottagen tid. Synk måste klara återanslutning, multi-device recovery och revoke utan överläsning.

Stagingtest med enbart syntetiska konton krävs innan release; ingen testning genom att öppna andra elevers riktiga uppgifter. Saknad RLS-kontroll, dataläckage, fel identitet eller reset är P0 HOLD.

## P1 — navigations- och uppmärksamhetsskuld
Befintlig hemsida har ackumulerat många CSS-lager, separata underappar och sekundära val. Fel användarupplevelse uppstår när eleven inte vet var den var eller hur man kommer hem, inte bara av ful färg. Ett enda huvudsakligt nästa steg måste stå överst. Matteknappen ska leda till matteöversikten, inte starta en oväntad femfrågeomgång. Start, Matte, Svenska, Engelska, Spel, Minne, Prov, Studier och mentorsidan ska ha genomtänkt, gemensam tillbaka-/hemstruktur och återkomst till påbörjad aktivitet.

Designmodellen för 15–17 år: modern studie-studio snarare än barnspel. Stark typografi, lugn rytm, snabb respons, kristallklar aktiv uppgift, sammanhängande ämnesaccent, marinblå i åk 8 och burgundy i åk 9, god kontrast, dag/natt, mobil först men desktop med hög finish. Lägg fördjupning bakom diskreta detaljer. Inga falska tidsfrister, skambeläggande streaks, ändlöst flöde, tjat eller avledande konfetti.

Kvarstår: en full, konsoliderad komponent- och tokensystemauditering för samtliga undersidor; många äldre CSS-lager behöver föras ihop först efter visuell regression. Skriv inte om hela kodbasen enbart för estetik.

## P1 — kort, praktisk undervisning
Standardväg: en fråga → ett svar → en knapp → begriplig feedback → nästa. En normal tvåminutersuppgift får inte bli fem minuter enbart på grund av appens administration.

Vid behov eller på elevens initiativ: öppna max två frivilliga mellanled; kontrollera första verifierbara avvikelsen; ge en kort ledtråd; öva en eller två nya varianter med korrekt facit; prova oberoende på en annan dag. Eleven kan även skriva på papper utan att mata in allt i appen.

Elevfeedback: en liten fokusruta med en konkret handling, inte ett stort dashboard. Mentorn ser underlag: unika frågor, rätt vid första inlämning, senaste svar, eventuella frivilliga mellanled, och separata pedagogiska hypoteser. Mentors råa svar och elevens mer lättsmälta sammanfattning är inte samma vy.

Kandidaten innehåller fyra kontrollerade generatorfamiljer: minustecken, omkrets, division, parentes. Dessa skapar två nya frågor i kort repetitionsläge och rättas med befintliga matematikmotorn. Kandidaten är INTE en generell AI-tutor och täcker ännu inte alla kursplanens ämnen.

## Extern benchmarking — vad lånas och vad väljs bort
- Khan Academy Mastery Challenges: tidsfördelad, kompetensbaserad repetition. Använd idén om distinkta problem och sent återtest.
- Brilliant/Koji: aktiv problemlösning, visuellt intuitiva steg utan att omedelbart avslöja allt.
- Photomath: synlig metod och alternativa mellanled snarare än endast facit.
- Duolingo Practice: riktad repetitionsväg för tidigare fel, med korta pass.
- Pew Research 2026 om tonåringars upplevelser av TikTok/Instagram/Snapchat: använd låg navigationsfriktion och snabb orientering; kopiera INTE evigt flöde eller uppmärksamhetsfällor.
- CAST UDL och WCAG 2.2: valfrihet, begriplig hjälp, tillgängliga touchmål, keyboard, reduced motion och begripligt fokus.

Offentliga produktbeskrivningar är inte bevis för att Matte OS kommer att ge samma effekt. Överför principer, inte hela deras gränssnitt eller varumärkeskänsla.

## Genomförd isolerad kodkandidat
- js/learning-insights.js: elev- och mentoranalys utan nya skrivbehörigheter.
- js/step-coach.js: deterministisk linjär mellanledskontroll; UNKNOWN utanför stödd grammatik.
- js/targeted-practice.js: fyra nya frågefamiljer, kort tvåfrågepass.
- js/app.js: elevens nästa handling överst, matteknapp till matteområdet, frivilliga mellanled, kort nytt övningspass.
- foralder/mentor-hub.js: första vs sista svar per skild fråga, två konkreta förbättringspunkter och sparade frivilliga mellanled.
- js/engine.js + foralder/model.js: skydd mot uppblåst mastery från dubbletter.
- study/cloud.js: bounded frivilliga mellanled i existerande autentiserade events.
- css/learner-feedback-20261202.css: lugn och responsiv återkopplingsyta.
- tests/learning-insights-qa.js + CI: korrekthetstester och regressionsskydd.

Ingen DB-migration, inget datarensningskommando, inget authbyte eller write till produktionsdata. Ursprunglig main är tills vidare orörd.

## Acceptans: vad vi måste falsifiera
1. Matematik: uppgifter och facit korrekta även med andra sätt att skriva uttryck; felaktig parserbedömning leder till UNKNOWN i stället för falskt fel.
2. Kunskap: samma fråga får inte ge fem första-försök; Säker kräver nya tal och retention en annan dag.
3. Effektivitet: jämför antal tryck och median tid per representativ uppgift mot baslinje; extra steg aldrig obligatoriska.
4. Mobil UX: test på riktiga eller emulerade iPhone SE, iPhone 13 och Android, tangentbord, back, paus, zoom och rotation; särskilt svenska/engelska/spel/prov.
5. Mentor + data: kontrollerad syntetisk inlämning, offline-kö, återanslutning, två separat länkade syntetiska elevkonton, RLS-gräns och revoke.
6. Åtkomst: tangentbordsflöde, skärmläsarbeskrivning, kontrast, reduced motion och WCAG 2.2 AA som riktlinje.
7. Kontinuitet: inget tappat gammalt innehåll, inga regressionsfel i lärande-/provappar, och varje löst problem har en tydlig tillbaka-väg.

CI och maskintest är nödvändiga men inte tillräckliga för att godkänna tonåringsupplevelse, säkerhet eller utbildningseffekt. Röd grind => HOLD. Release görs separat efter kontrollerad preview, explicita QA-kvittenser, godkännande och rollbackväg.

## Verifieringsstatus
Verifierat: källkod faktiskt granskad; databasens RLS-status och två länkar lästa; 36 events/12 unika åk 8-frågor; nio riktade linjära parserfall och 800 syntetiska varianta facit/avsiktligt felaktiga svar testade via isolerad V8-körning; kod ändrad på separat branch.

Ej verifierat: fullständigt CI-grönt på branch, läsbarhet/attraktion hos verkliga tonåringar, all undersidesnavigation, en färdig design som överträffar ledande appar, live publicering eller realtids-E2E. Ingen garanterad pedagogisk förbättring hävdas.

## Offentliga referenser
Khan Academy: https://support.khanacademy.org/hc/en-us/articles/360037127892-What-are-Mastery-Challenges-in-course-Mastery
Brilliant: https://brilliant.org/faq/
Photomath: https://support.google.com/photomath/answer/14328660?hl=en
Duolingo: https://blog.duolingo.com/guide-to-duolingo-practice-hub/
Pew 2026: https://www.pewresearch.org/internet/2026/04/15/teens-experiences-on-tiktok-instagram-and-snapchat/
W3C: https://www.w3.org/TR/wcag/
CAST UDL: https://udlguidelines.cast.org/
