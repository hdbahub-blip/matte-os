# Matte OS · HELPLATTFORMSREVISION OCH ACCEPTANS · FULLSPEC
Datum 2026-12-02. Status: isolerad draft-PR, INTE releasegodkänt.

## Ägarens korrigerade uppdrag
Matematik var bara ett diagnostiskt exempel. Hela Matte OS måste omfattas: samtliga befintliga ämnen, underfunktioner, skärmar, konton, spel, prov, lärstöd, design, synk och data. Upptäck väsentliga blinda fläckar själv. En lätt och attraktiv frontend för 15–17-åringar; pedagogiskt avancerad men verifierbart korrekt och skyddad backend. Extra elevarbete (exempelvis mellanled) är frivilligt. Ingen ny roll-, produkt- eller authorityaxel utan separat verkligt behov.

## KÄNT: Inventering
Källa: repo hdbahub-blip/matte-os, aktuell isolerad PR #71. Vid granskningen fanns 321 versionsstyrda filer, 15 HTML-ingångar och 24 namngivna browsermål i tests/platform-ux-e2e.js. Den sviten besöker 320/390/980-pixel-layouter, men verifierar inte varje interaktivt tillstånd.

| Ingång | Faktiskt funktionsområde | Acceptans utan undantag |
|---|---|---|
| index.html | Huvudstart, matte, minne, tabeller, Cup | Förstagång/återkomst, påbörjat pass, hjälp, back, tydlig nästa handling |
| lara/index.html | Svenska, English, språkstudio, läs-/ordspel | Läs/skriv/tala/lyssna, rätt språk i varje deep-link, retur |
| lara/speaking-lab.html | Speak Quest engelsk muntlig träning | Kort guide, fyra steg/friare tal, tillbaka till English, inga påhittade betyg |
| lara/debatt.html | Svenskt och engelskt debattspel | Solo/duo, argument, bemötanden, språk, avslut/återkomst |
| lara/np-muntligt.html | Muntliga NP-övningar | Tydlig väg från uppgift till övning, inget tvivelaktigt bedömningspåstående |
| prov/index.html | Matematikprov/diagnoser | Åk/kapitel, fram/bak, autosparad påbörjad provsession, rättning/utkast |
| smart/index.html | Plugga smart, fokus, minnesteknik | Kort format, kontroll över timer, avbryt, touch/keyboard |
| studera/index.html | Studera tillsammans med mentor | Behörighet och rätt fas för frågor/svar, exit/restore |
| study/index.html | Inloggning, koppling och personliga tips | Existerande elever kopplade automatiskt, inga extra steg, korrekt synkstatus |
| foralder/index.html | Mentorinsyn | Separata elever, separata ämnen, skyddade svar, inga dubbletter som falsk mastery |
| tabell/index.html | Tabellarenans dedikerade ingång | Deep-link, tabellval, feedback, back |
| tillsammans/index.html | Gemensamt spel på samma enhet | Deltagare, val, omgångar, avbrott och återkomst |
| tillsammans/live.html | Skyddat Together Live-test | Syntetisk auth/RLS, tillstånd/faser, förseningar, revoke |
| affischer/index.html | Formler, tabeller, utskrift | Åk, läsbarhet, print, offline, start |
| uppdatera.html | Uppdaterare/PWA | Byt bara cache, aldrig elevkonto eller sparade framsteg; nätfel hanteras |

## Tvärgående pedagogiska regler för ALLA ämnen
1. Förklara → prova själv → konkret, källbunden återkoppling → nytt exempel → senare repetition. Skilj registrerat svar från förståelse; återinlämning av samma fråga är inte en ny observation.
2. Matte: mellanled endast när elev vill eller behöver. Automatiska regler endast på uttryck som faktiskt stöds. Alternativa korrekta vägar tillåts. Annars okänd, inte fel.
3. Svenska: läsfrågor ska pröva textstöd, slutsats, tolkning; skrivna och muntliga svar får kriteriebaserad vägledning, inte falsk exakt bedömning.
4. Engelska: korrekt språk genom varje skärm, övergång mellan reading, writing, listening, speaking, word games, Speak Quest och debate. Tala utan krav på inspelning.
5. Ordförråd: ord i andra sammanhang och egna meningar; repetera senare. Det går inte att bevisa behärskning enbart från ett igenkänt flervalsord.
6. Prov: separat från övning, tydlig granskning, paus/återkomst och förklaringar efter inlämning. Prova likvärdiga nya uppgifter, inte gamla svar utantill.
7. Spel: mål, regler, turordning och resultat måste vara tydliga och pålitliga. Inga manipulationer med streak eller uttröttande oändliga flöden.
8. Mentor: information per faktisk kopplad elev, per ämne, med källa/försök/tid/osäkerhet. Skrivskyddad observation skild från feedback som verkligen nått eleven.

## P0 som redan identifierats och korrigerats på PR-gren
- Matematikens nivå kunde övervärdera repetitioner; kräver skilda första försök och tidsmässigt åtskild stark evidens.
- Elevfeedback på kontosidan prioriterade matematik först oavsett när läs-/ord-/språkbehov uppkommit. Nu rankas faktiska kvalificerade behov mellan ämnen.
- Mentorens detaljinsyn såg endast matematik i nya evidence-panelen. Nu summeras rättbedömda svar för matematik, läsning, ord, språk, minne och prov separat. Öppna svar utan objektivt rätt/fel är inte automatiskt bedömda.
- Samma fråga-ID i olika ämnen kunde bli ett. Nu används både ämne och fråga som unik nyckel.
- Flera framtida elever i samma årskurs riskerade blandade mentorsammanställningar. Nu begränsas de till en kopplad elev i taget.
- Offline-cacher pekade på gamla skript. Root/mentor-cacheversioner och förhandslagrade filer är uppdaterade.

## P1 som ännu inte är ett färdigt resultat
- Appen har många historiska CSS-lager och separata underappar. Gemensamma designprinciper finns redan men måste harmoniseras utan ytterligare kaskadkonflikter eller duplicerade menyer.
- Design för 15–17 år ska vara snabb, egen, modern och trygg: en viktig CTA, skarpa typsnitt, luft, välbyggda kort, tydliga nivåer, marinblå åk 8 och burgundy åk 9, mörkt/ljust. Inte barnslig gamification.
- Alla undersidor ska ha självklar tillbaka-/hemväg, browser back, keyboard och touchscreen. Vissa har redan egen navigation; en extra global nav ska inte skapas utan verifierad lucka.
- Eleven måste kunna lösa en 2-minutersuppgift på cirka 2 minuter utan administrativt arbete. Valfri fördjupning kan ta längre tid.
- Skriftliga och muntliga kvalitativa svar har annan bevisstyrka än flerval/matematik. Automatiserad feedback får inte framstå som objektivt rättad uppsats.

## FULLSPEC – releasekvalitetsmatris
| Område | Obligatorisk provning |
|---|---|
| Navigation | 15 ingångar + relevanta dynamiska rutter, deep-link, home/back, flikstängning, paus/återkomst |
| Rättning | Rätt/fel/tomt/ovanligt, alternativ lösning, mellanled, unikt första försök, oberoende retest |
| Formulär | Skrivfält, tangentbord, val, validering, lång text, byte av språk/årskurs |
| Språk | Svensk/engelsk chrome och innehåll, läs-/ord-/muntligt-/skriftligt stöd och begriplig ämnesterminologi |
| Visuellt | 320, 390, 980, 1280 px, iOS/Android/desktop, dag/natt, årskursaccent, reduced motion |
| Tillgänglighet | WCAG 2.2 AA som riktlinje, fokusordning, kontrast, skärmläsarbeskrivning, 200–400 % zoom |
| Data | Lokal sparning, återanslutning, multi-device restore, uppdatering, korrekt version, inga tysta förluster |
| Integritet | Isolering per elev, grade, mentor, synklänk/revoke, inga nya nycklar eller service_role i browser |
| Spel | Rätt poäng och tid, korrekta turer, dubbla klick, sen inlämning, offline/reconnect |
| Säkerhet | Auth/RLS, fail-closed, utan riktiga elevuppgifter i test, inga otillåtna datadelningar |
| Effekt | Mät antal tryck, tid och avbrott i centrala resor; ungdomstest jämfört med gamla utgåvan |
| Release | CI helt grön på exakt SHA + skyddad preview + återställningsplan, annars HOLD |

## Utfört verifieringsstöd
- tests/omnisurface-coverage-qa.js binder alla 15 faktiska HTML-dokument till den gemensamma browsermatrisen och upptäcker tillagda otestade ingångssidor.
- tests/platform-ux-e2e.js ger 24 basrutter på tre viewportstorlekar.
- Ämnesövergripande elevtips och mentorsammanställning testas med syntetiska konflikter mellan matematikhistorik och nyare läs-/ord-/språk-/provresultat.
- Övriga befintliga domäntester behöver fortsatt köras på samma aktuella SHA.

## Tre drag och klart-kriterier
1. Stäng verifierad kod-/matematik-/språk-/dataregression. Klart när alla CI-jobb på samma SHA gröna och alla nya evidensregler testade.
2. Granska faktiskt A–Ö-interaktioner, design, språk, rättning, pauser, touch/keyboard genom alla undersidor – inte bara ingångs-smoke. Klart med dokumenterat device- och visuellt kontrollbevis.
3. Kör isolerad auth/RLS/offline/mentor-integrationsacceptans, kontrollerad preview och versionslåst rollback. Klart först med gröna kritiska grindar och uttryckligt releasebeslut.

## Verifierat kontra begränsat
Verifierat: repository-inventering (321 filer, 15 HTML), 24 deklarerade browsermål, lästa källmoduler och faktiska ändringar i isolerad GitHub-PR. Nya syntetiska testsäkringar skapade.
Uttryckligen begränsat: 24 rutter är inte 100 % av deras knappar och tillstånd. Alla visuella undersidor har inte fått en ny färdig design, alla interaktioner har inte körts i riktig browser och inget ungdomstest av förbättrad effekt har utförts. Ingen produktionsmerge/deploy eller databasförändring bekräftas.
