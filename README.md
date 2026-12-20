# Matplanlegger

En liten installerbar webapp (PWA) for å planlegge middager uke for uke, lage handleliste automatisk og holde oversikt over kjøleskap, skap og fryser.

- Ren HTML/CSS/JS uten byggesteg. Hostes på GitHub Pages.
- Data synkes mellom telefonene via Supabase (tabell `app_state`, én JSON-rad med versjonsnummer). Bare e-poster i tabellen `members` har tilgang (RLS).
- Uten Supabase-oppsett i `config.js` lagrer appen bare lokalt på telefonen.

På iPhone: åpne siden i Safari, trykk Del og velg «Legg til på Hjem-skjerm».

## Priser fra Kassalapp

`supabase/functions/kassal/index.ts` er en Edge Function som henter priser fra Kassalapp sitt API. API-nøkkelen ligger som hemmeligheten `KASSAL_API_KEY` i Supabase og er aldri i appen. Bare innloggede medlemmer kan bruke funksjonen.

## Varsel når handlelisten endres

Når den ene legger til eller fjerner noe på handlelisten, får den andre et push-varsel. Endringer samles: varselet sendes 1,5 minutt etter siste endring, eller med en gang appen lukkes. Et varsel som ikke er lest ennå slås sammen med det neste.

- `supabase/functions/varsle/index.ts`: Edge Function som lagrer abonnementer og sender Web Push. VAPID-nøklene lages automatisk første gang og ligger i tabellen `push_config`, så det trengs ingen hemmeligheter.
- `supabase/push-oppsett.sql`: tabellene `push_subs` og `push_config`.
- Hver telefon slår på varsler selv nederst på Handle-fanen. På iPhone må appen være lagt til på Hjem-skjermen og åpnet derfra (iOS 16.4 eller nyere).
