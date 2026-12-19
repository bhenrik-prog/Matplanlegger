# Matplanlegger

En liten installerbar webapp (PWA) for å planlegge middager uke for uke, lage handleliste automatisk og holde oversikt over kjøleskap, skap og fryser.

- Ren HTML/CSS/JS uten byggesteg. Hostes på GitHub Pages.
- Data synkes mellom telefonene via Supabase (tabell `app_state`, én JSON-rad med versjonsnummer). Bare e-poster i tabellen `members` har tilgang (RLS).
- Uten Supabase-oppsett i `config.js` lagrer appen bare lokalt på telefonen.

På iPhone: åpne siden i Safari, trykk Del og velg «Legg til på Hjem-skjerm».

## Priser fra Kassalapp

`supabase/functions/kassal/index.ts` er en Edge Function som henter priser fra Kassalapp sitt API. API-nøkkelen ligger som hemmeligheten `KASSAL_API_KEY` i Supabase og er aldri i appen. Bare innloggede medlemmer kan bruke funksjonen.
