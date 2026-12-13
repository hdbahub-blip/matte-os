# Matte OS: slutrevision 13 december 2026

Utgångspunkt: [PR #82](https://github.com/hdbahub-blip/matte-os/pull/82) på `df44e1a4a34b57ffd964f478e29f2f9b69717526`. För den versionen används befintliga godkända prov: [publicering](https://github.com/hdbahub-blip/matte-os/actions/runs/49131183897), [kvalitetsgrindar](https://github.com/hdbahub-blip/matte-os/actions/runs/49131184792), [bytekontroll i produktion](https://github.com/hdbahub-blip/matte-os/actions/runs/49131184768) och [privata flöden/offline](https://github.com/hdbahub-blip/matte-os/actions/runs/49131184853).

## Åtgärder och riktad verifiering

| Område | Vad som ändrats eller bevarats | Bevis |
| --- | --- | --- |
| Matematik | En lärledd övning återupptas på samma fråga på samma enhet. Giltig elevprofil/årskurs skiljs åt. Sparade svar fortsätter ligga i ordinarie historik, inte i en extra kopia i återupptagningspunkten. Stegrubriker tar tangentbordsfokus. | `tests/lesson-resume-e2e.js` |
| Mentor | Aktivitetsdiagram och dagbaserad repetition använder lokalt kalenderdygn, även vid tidsomställning. Fokus flyttas till den valda årskursens rubrik i den lokala rapportvyn. | `tests/parent-model-qa.js`, `tests/final-acceptance-delta-e2e.js` |
| Svenska | Talövningen skiljer frivilligt lån från en gemensam regel. Sju nya stödkort, befintliga källor och rätt invändning/duell från det obligatoriska spåret. Inget redan godkänt källkort eller modellmaterial ersätts. | `tests/final-acceptance-delta-e2e.js` |
| Mobil och offline | Marinblått för åk 8, burgundy för åk 9. Kontosidan som del av den installerade huvudappen fungerar som ett lokalt skal med återväg till övningar när internet saknas. Inloggning och skilda telefoners samspel kräver nät. Svenska och engelska behöver öppnas en gång online för den egna offlinecachen. | Riktad webbläsarprovning och `tests/study-login-only-qa.js` |
| Variation | Befintlig evidens omfattar 63 matemoment med 145 prover per moment, inga identiska första 100 frågetexter inom respektive moment, och rotation för språk, läsning och ord. Begränsade frågebanker är inte oändliga. | Testerna i den godkända grundversionens kvalitetsgrindar |
| Supabase-staging | [PR #84](https://github.com/hdbahub-blip/matte-os/pull/84) ersatte det äldre jobbet med en tillfällig Supabase-stack. Testet körs mot riktig lokal Auth och PostgREST med syntetiska konton. | [Stagingkörning](https://github.com/hdbahub-blip/matte-os/actions/runs/49138284170) och [körinstruktioner](MATTE_OS_SUPABASE_STAGING.md) |

## Drift och återställning

Kontrollera exakta GitHub Actions-resultat på den nya SHA:n och att de berörda HTML-, JS- och service worker-filerna matchar det som serveras från ordinarie GitHub Pages. Säker återställning är att återföra ändringscommitten via Git, inklusive dess cacheversioner, inte att rensa enheternas data. Tidigare accepterad kod finns på `df44e1a4a34b57ffd964f478e29f2f9b69717526`. Ingen migration, ny behörighet eller ändring av befintliga elevkonton ingår. Fysisk iPhone samt omtest med separata riktiga elev- och mentorkonton ingår inte i evidensen.
