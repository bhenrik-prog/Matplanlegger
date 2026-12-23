# Matplanlegger

En liten installerbar webapp (PWA) for å planlegge middager uke for uke, lage handleliste automatisk og holde oversikt over kjøleskap, skap og fryser.

- Ren HTML/CSS/JS uten byggesteg. Hostes på GitHub Pages.
- Data synkes mellom telefonene via Supabase (tabell `app_state`, én JSON-rad per husholdning med versjonsnummer). En bruker ser bare raden til sin egen husholdning (RLS).
- Uten Supabase-oppsett i `config.js` lagrer appen bare lokalt på telefonen.

På iPhone: åpne siden i Safari, trykk Del og velg «Legg til på Hjem-skjerm».

## Husholdninger

Flere husholdninger deler app og database, men ikke data. `supabase/husholdninger.sql` setter det opp og flytter dagens medlemmer til husholdningen `hjem`, uten å røre listene.

- **Inviter til husholdningen:** kode for én person, gjelder i 7 dager. Den som bruker den, deler alle listene.
- **Inviter venner:** kode for å starte en egen husholdning, gjelder i 30 dager for opptil 10 husholdninger. Bare husholdninger med `can_invite` kan lage den, så fremmede som finner siden, kommer ikke inn.
- Kjør SQL-en før de nye versjonene av `varsle` og `kassal` legges ut. Gamle versjoner av funksjonene og appen virker fortsatt for `hjem`, men avviser andre husholdninger.
- Supabase sin innebygde e-post sender bare til medlemmer av Supabase-organisasjonen. For at andre skal kunne lage bruker, må enten «Confirm email» være av eller en egen SMTP-tjeneste være satt opp. Slå den først av etter at SQL-en er kjørt, for før det gir e-postadressen i `members` tilgang.
- Den som eier Supabase-prosjektet, kan se alle data i dashbordet.

## Priser fra Kassalapp

`supabase/functions/kassal/index.ts` er en Edge Function som henter priser fra Kassalapp sitt API. API-nøkkelen ligger som hemmeligheten `KASSAL_API_KEY` i Supabase og er aldri i appen. Bare innloggede brukere med en husholdning kan bruke funksjonen.

## Varsel når handlelisten endres

Når den ene legger til eller fjerner noe på handlelisten, får de andre i samme husholdning et push-varsel. Endringer samles: varselet sendes 1,5 minutt etter siste endring, eller med en gang appen lukkes. Et varsel som ikke er lest ennå slås sammen med det neste.

- `supabase/functions/varsle/index.ts`: Edge Function som lagrer abonnementer og sender Web Push. VAPID-nøklene lages automatisk første gang og ligger i tabellen `push_config`, så det trengs ingen hemmeligheter.
- `supabase/push-oppsett.sql`: tabellene `push_subs` og `push_config`.
- Hver telefon slår på varsler selv nederst på Handle-fanen. På iPhone må appen være lagt til på Hjem-skjermen og åpnet derfra (iOS 16.4 eller nyere).
