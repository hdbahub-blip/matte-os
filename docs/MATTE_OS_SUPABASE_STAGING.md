# Isolerad Supabase-staging för Matte OS

GitHub Actions-jobbet **Matte OS isolated Supabase staging** startar en ny lokal Supabase-stack i en tillfällig GitHub-runner. Den ersätter det gamla jobbet som endast kördes från en historisk Cup-gren och som felaktigt pekade på samma projekt som drift. Det här är verklig Supabase Auth och PostgREST i test, inte en REST-ersättning och inte ett permanent Supabase-molnprojekt.

## Körning

Öppna **Actions → Matte OS isolated Supabase staging → Run workflow** och välj grenen. Relevanta ändringar i PR kör samma kontroll automatiskt. Ingen tidsstyrning, extra prenumeration, hemlighet i GitHub eller anslutning till ett driftprojekt behövs. Jobbet verkar endast på egna loopbackportar och avbryter om de redan används. Ingen data importeras från någon annan miljö.

Kör lokalt med Docker, Node 22, den i arbetsflödet låsta Supabase CLI-versionen och Chromium för Playwright:

```sh
npm install --no-audit --no-fund
npx playwright install chromium
bash tests/supabase-staging-runner.sh
```

Skriptet skapar en ny arbetsmapp, läser endast testnycklar från den nya lokala stacken, återanvänder numrerade Cup- och Study Cloud-migreringar och stänger av stacken utan backup efter körning. Det kör inte schemalagd retention, privata NP-källor eller något driftkommando. Den lokala adminnyckeln går aldrig till en webbläsare eller en artefakt.

## Vad ett godkänt jobb bevisar

- Cup: en värd och tio syntetiska deltagare tränar genom riktiga lokala PostgREST-anrop.
- Study Cloud: riktiga Supabase-testinloggningar för två elever och en mentor. En uppgift sparas offline, kommer fram efter återanslutning och blir synlig från en annan webbläsare utan dubblett. En länkad mentor kan läsa testresultatet; en annan elev kan inte läsa det. När testkopplingen avslutas kan mentorn inte längre läsa resultatet.
- Produktionens publicerade konfiguration och data förblir oförändrade. Jobbet verifierar inte riktiga användarkonton, fysisk iPhone eller någon permanent molnstaging.
