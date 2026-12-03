# Matte OS · Full-platform releasegrind och återställning

**Uppdrag:** Skyddad utrullning av PR #71, båda befintliga årskurserna, utan nya konton eller produktionsdataskrivningar under QA.
**Underlag:** Versionerat källkodspaket från GitHub Actions på exakt PR-SHA, syntetiska browser/SQL-tester, granskade skärmbilder och read-only Supabase-metadata.
**Releasebeslut:** HOLD tills samtliga punkter nedan är verifierade på **en och samma commit-SHA**.

## Säkerhetsfakta och gränser

- Driftkontroll 2026-12-03: existerande Study Cloud har redan profiler, mentorskopplingar och privata studieposter. **Återskapa, nollställ eller migrera inte befintliga elever** för att testa appen.
- Alla åtta `public.study_*`-tabeller har RLS, explicita policies och saknar anonym direkt-SELECT; PostgreSQL-katalogdata verifierade i läsläge. Detta är inte i sig ett fullständigt test av autentiserad RLS/revoke.
- Studiehändelser, korta mellanled och elevbackuper tillhör respektive elev. Mentoråtkomst styrs av serverns RLS och en uttryckligt existerande koppling; UI-kontroller är inte säkerhetsgränsen.
- För öppna språksvar gäller **okänt/ej automatiskt rättat**. Självbedömning kan inte ge objektivt kunskapsintyg.
- Sparat på enhet och bekräftat i molnet är olika tillstånd. Outbox för svar och framsteg får aldrig tömmas på ett misslyckat försök eller vid tillfälligt saknat innehåll.
- Supabases säkerhetsgranskare visar varningar för avsiktligt offentliga Cup-RPC:er (tillgång via kortlivade spelhemligheter) och avstängt läckt-lösenordsskydd. Anon-RPC:er är inte samma sak som anonym åtkomst till elevdata; verifiera hemlighets-, kapacitets-, replay- och rate-limit-tester separat. Ingen auth-konfigurationsändring ingår i denna PR.

## Exakt teknisk releasegrind

1. **Kod och innehåll:** Samma head-SHA; samtliga enhetstester godkända, inklusive 63 matemoment, riktad algebra, 800 syntetiska genererade fall, språk/läsning/ord, prov, Cup och mentorisolering. Alla 15 HTML-ingångar och statiska lokala beroenden måste finnas.
2. **Mobil och interaktion:** Chromium och WebKit samt desktop; 320/390/980/1280 px där tillämpligt. Välj profil, Start, Matte, Svenska, Engelska, Spela, prov, studieteknik, mentor, paus, fortsätt, tillbaka, fel/rätt, svarsform, mellanled, fråga-bortval och samspel. Synkstatus får inte förstöra ett oskickat utkast.
3. **Visuell kvalitet:** Jämför faktisk uppdaterad skärmbild av ljus/mörk och marinblå/burgundy, varje huvudämne, kort/text, tangentbordsfokus, kontrast, 200 % zoom, reducerad rörelse, safe-area och scrollposition. En tidigare bild är inte bevis för aktuellt SHA.
4. **Backend:** Godkända throwaway-Postgres-testjobb för Cup och Together. Verifiera aktiva elev-/mentorrättigheter, nekad tredje part, anonym SELECT, återkallad länk, offline→online, retries och synkfel med syntetiska konton **utan att ändra befintlig privat data**.
5. **Drift/acceptans:** Dokumentera PR-head, base, utfall och läsbara testartefakter. Inga öppna P0-regressioner. Efter godkänd merge: kontrollera publicerad GitHub Pages-version och baskritiska navigationslänkar på samma build samt att service worker bytt cache. Verifiera *bara med harmlösa uppgifter* och rätt befintliga konto att synk och mentorvyn fungerar; om någon kontroll saknas är produktion inte fullt accepterad.

## Återställning / rollback

**Kod:** Håll den tidigare `main`-SHA dokumenterad före varje release. Om kritiskt fel efter merge: pausa nya övningar, återställ föregående distribuerade källkod via en granskad GitHub-revert och verifiera att GitHub Pages verkligen visar återställd version. En grön CI i en PR är inte bevis på genomförd release.

**Data:** Denna PR innehåller inga nya databasmigreringar. **Radera aldrig konton, study_events, study_snapshots, outbox, localStorage eller befintliga länkar som rollback.** Studerande kan fortsätta lokalt om uppkopplingen saknas. Kontrollera sparade väntande ändringar och exportera en säkerhetskopia före enhetsbyte.

**PWA:** Uppdaterad cacheversion ska aktiveras utan att bryta pågående träning. Enhetsominstallation/rensad webbplatsdata är inte en tillåten standardlösning: på iOS kan skilda Home Screen-installationer ha isolerad lagring.

**Beslutsägare:** GitHub-repoägare beslutar om merge och rollback; befintlig kontoinnehavare verifierar återkomst/synk på rätt elevkonto. Ingen ytterligare elevroll, produktdimension eller databasmigrering tillkommer automatiskt.

## Acceptansmatris

| Dimension | Bevis | Klart-kriterium |
|---|---|---|
| Matematik och feedback | unit/facit/step-coach + elev-E2E | Inga felaktiga facit eller påhittad mellanledsbedömning |
| Svenska/engelska/ord | innehållstest + språk-E2E | Rätt språk, riktad repetition, öppna svar = självbedömning |
| Cup/Together/prov | isolerad SQL och flera mobiler | Rätt hemlighet, faser, avbrott och resultat |
| Privata konton | RLS-katalog + syntetisk inloggning | Inga sammanblandade elevsvar eller nya obehöriga läsare |
| Offline/återkomst | utbox-test + browser + cache | Svar finns kvar och status speglar faktiskt kvitto |
| Design, färg, a11y | aktuella screenshots + WCAG-kontroll | Ljust/mörkt, grade8/9, fokus, touch och inga overflow |
| Release/rollback | SHA, Actions, deploy, revert-plan | Samma verifierade SHA i produktion, reversibelt utan dataförlust |

**VERIFIERAT:** Källkod och QA-grindar är implementerade som isolerad PR; read-only databas- och kodrevision som separat evidence. Se faktiska GitHub Actions-resultat för head-SHA.

**UTTRYCKLIGEN BEGRÄNSAT:** Ett genomfört end-to-end användartest, en produktionsmerge och en publicerad release måste framgå av separata faktiska kvittenser. Dokumentet är inte en sådan kvittens.
