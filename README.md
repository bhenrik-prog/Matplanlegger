# Matplanlegger

En liten installerbar webapp (PWA) for å planlegge middager uke for uke, lage handleliste automatisk og holde oversikt over kjøleskap, skap og fryser.

- Ren HTML/CSS/JS uten byggesteg. Hostes på GitHub Pages.
- Data synkes mellom telefonene via Supabase (tabell `app_state`, én JSON-rad med versjonsnummer). Bare e-poster i tabellen `members` har tilgang (RLS).
- Uten Supabase-oppsett i `config.js` lagrer appen bare lokalt på telefonen.

På iPhone: åpne siden i Safari, trykk Del og velg «Legg til på Hjem-skjerm».
