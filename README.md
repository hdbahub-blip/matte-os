# Matte OS

Matte för åk 8 och åk 9 – en sak i taget. Statisk, offline-först PWA utan externa beroenden.

Live: https://hdbahub-blip.github.io/matte-os/

## Struktur
| Fil | Innehåll |
|---|---|
| `index.html` | skal |
| `css/app.css` | design (åk 9 vinröd, åk 8 marinblå + vinröd) |
| `js/math.js` | formelrendering + svarskontroll (tal, bråk, enheter, algebra-ekvivalens, grundpotensform) |
| `js/visuals.js` | 45 diagramtyper (SVG), styrs av uppgiftens data |
| `js/core.js` | skolplan HT-26, kapitel, restprov |
| `js/content9.js`, `js/content8.js` | 63 moment (Åk 9: 27, Åk 8: 36): förklaring, formelkort, exempel, guidad uppgift, övningar A–F, fällor |
| `js/engine.js` | lokal lagring, nivåer, rekommendation, sök, säkerhetskopia |
| `js/app.js` | gränssnitt |
| `sw.js` | service worker (offline, versionerad cache) |

## Tester
```
node tests/qa.js                         # matematik/innehåll – måste vara 0 fel
python3 -m http.server 8765 &            # lokal server
node tests/e2e.js http://localhost:8765/ # mobil end-to-end (kräver playwright)
```

## Ny version
Höj `VERSION` i `sw.js` och `?v=` i `index.html`/`sw.js` så hämtar installerade appar den nya versionen.

## Integritet
Ingen elevdata finns i källkoden. Framsteg, namn och restprovsdatum sparas lokalt. Study Cloud är frivillig per användare: inloggade elevkonton säkerhetskopierar grad-isolerad progression och inlämnade svar i en Supabase-databas med RLS; en mentor kan bara läsa efter aktiv privat elevkoppling. Oinloggade elever lagrar endast lokalt.

Granskningsrapport: `docs/AUDIT_V5.md`.

## Matte OS · Lärande (utbyggnad 5.5.5)

Gemensam undervisning i svenska, engelska och studieteknik, med individuella elevframsteg och frivillig ordduell/samarbete. Starta via kortet på hemsidan eller [öppna lärandedelen](./lara/). Matematik, Tabellarenan, Cup och Matte Prov har egna befintliga flöden.

Lärandedelen har 30 korta originallektioner, 24 duellkort och 8 frivilliga startkollsfrågor. Den är stödmaterial, inte ett komplett läromedel för hela årskurs 8–9 eller en officiell bedömning. Utkast, mikrofonljud och ljudinspelningar sparas inte. **Inskickade skrivna elevsvar** kan däremot sparas i det redan anslutna, RLS-skyddade Study Cloud och bli tillgängliga för en uttryckligen kopplad mentor. Framsteg sparas först på respektive elevs enhet; kontrollera synkstatus och använd säkerhetskopia vid enhetsbyte.

Tester: `node tests/larande-qa.js` och `node tests/larande-live-e2e.js http://127.0.0.1:8765/`. Se även [drift och rollback](docs/LEARNING_HUB_V1_RELEASE.md).

### Study Cloud – synk mellan elev och mentor (2026-11-11)

Apparna `/study/`, `/studera/` och Marble Green `/foralder/` finns publicerade. Databasmigreringen `study/supabase/0001_study_cloud_secure.sql` är installerad i det separata Matte OS-Supabaseprojektet. RLS-test (elev, mentor, utomstående, återkallelse, dold facit, engångsinbjudan) genomfördes med syntetiska användare i rollback-transaktioner. PR #32 passerade CI och GitHub Pages.

**Aktuella befintliga konton (driftkontroll 2026-12-03):** Den dedikerade Study Cloud-miljön innehåller redan elev-/mentorprofiler, aktiva privata kopplingar och studieposter. **Återskapa inte konton, välj inte en annan elevs profil och generera inte nya mentorskopplingar som felsökningsmetod.** Roll och årskurs är knutna till respektive autentiserade konto, och endast redan auktoriserade kopplingar används. Den tidigare installationsanvisningen om att skapa konton var historisk och gäller inte som en aktuell instruktion. Om framtida nya konton uttryckligen beslutas ska autentisering, e-postleverans och rättigheter prövas separat utan att ändra befintliga konton.

**Verifieringsgräns:** Read-only SQL 2026-12-03 bekräftar befintliga profiler, privata kopplingar, studieposter, RLS på alla åtta `public.study_*`-tabeller och nekad anonym tabell-SELECT. Det bevisar **inte** att verklig elevmobil, offline→online, enhetsbyte, synk eller återställning är slutgodkänd. Utför sådana acceptanstester först med syntetiska/harmlösa uppgifter och med rätt befintliga konton, efter bevarad säkerhetskopia. Ingen produktionselevhistoria ska nollställas eller ersättas för ett test.

#### iPhone och tidigare lokala data

På iPhone/iPadOS har varje separat installerad Home Screen-webbapp isolerad lagring; den delar inte automatiskt elevens gamla localStorage med Safari eller med en annan separat installation. Använd därför **en enda installerad Matte OS-huvudapp**, som har scope `./`, och navigera därifrån till matte, språk, prov och `/study/`. En registrerad och kopplad profil kan därefter synkronisera data inom den installationen. Om eleven redan har använt separata installerade Språk-/Prov-appar eller Safari: **exportera säkerhetskopior från respektive befintlig app innan de stängs/raderas**. Återställ i den nya huvudappen, öppna varje modul och synkronisera. Verifiera varje årskurs och modul på mentorsvyn innan äldre installationer tas bort. Detta är en hård enhetsgräns på iOS, inte ett fel som kan lösas genom att läsa andra appars privata lagring.

#### Säkerhetshärdning 6.3.2 (2026-11-11)

- `study/supabase/0002_study_unlink_answer_guard.sql` kräver **aktiv mentorskoppling vid varje skrivning** i ett gemensamt studiepass. Ett bortkopplat konto kan inte fortsätta skicka nya svar till en tidigare session. Kontrollerat i Supabase med återställd SQL-transaktion (tillåtet före bortkoppling, nekat efter, historiken läses inte efter).
- `study/supabase/0003_private_answers_no_realtime.sql` avpublicerar **privata elevsvar, elevbackuper och gemensamma svar** från Postgres Changes. Detta undviker kvarvarande Realtime-åtkomst under JWT-/kanalcache. Marble Green uppdateras fortsatt automatiskt genom ny behörighetskontroll ungefär var 20:e sekund när sidan visas; gemensamma aktiva pass kontrolleras ungefär var 7:e sekund. Sessionernas uppgifter (inte råa svar) använder fortfarande Realtime.
- Uppdaterade Service Worker-versioner för huvudappen, mentorvyn och studiepasset gör ändringarna tillgängliga på installerade iPhones efter normal PWA-uppdatering. Redan sparade lokala elevresultat raderas inte.
- **Historisk status upphävd 2026-12-03:** Påståendet från 2026-11-11 om noll konton och noll privat studiehistorik är inaktuellt. Det befintliga Supabase-projektet har nu anslutna profiler, kopplingar och elevposter. Källkodstester använder fortfarande endast syntetiska identiteter och får aldrig radera eller ändra befintlig privat data. Ingen ny databas, betalnivå, elevroll eller kontomigrering ingår i denna release.
