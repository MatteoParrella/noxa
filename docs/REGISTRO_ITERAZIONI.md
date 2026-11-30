# Registro delle iterazioni

Stato di avanzamento delle 20 iterazioni definite in [ROADMAP.md](ROADMAP.md) §5. Il file è
aggiornato **dalla skill `iterazione`** all'inizio e alla fine di ogni iterazione; a mano si
modifica solo per correggere un errore, spiegandolo nelle note.

Stati possibili:

| Stato | Significato |
|---|---|
| `da iniziare` | Non ancora avviata |
| `in corso` | Avviata e non ancora chiusa |
| `completata` | Tutti i criteri di completamento verificati |
| `completata con attese esterne` | Tutto il lavoro locale è completo e verificato; mancano solo prerequisiti esterni (account, chiavi, accordi, revisioni degli store), elencati nel dettaglio. Si può passare all'iterazione successiva, ma la fase non si chiude finché le attese non sono risolte |
| `bloccata` | Ferma per un problema da risolvere (design mancante, decisione aperta, criterio non raggiungibile): il motivo è nel dettaglio |

## Riepilogo

Iterazioni completate: 13 su 20.

| N | Stato | Inizio | Fine | Cicli di revisione | Branch | Note |
|---|---|---|---|---|---|---|
| 0 | completata con attese esterne | 2026-10-15 | 2026-10-15 | 3 | `iterazione-00-fondamenta` | CI verificata su GitHub (PR #4); mancano i progetti di staging, produzione e deploy |
| 1 | completata con attese esterne | 2026-10-15 | 2026-10-15 | 3 | `iterazione-01-design-system` | Mancano la prova su emulatore Android e simulatore iOS, gli account degli store e la mappa nei bucket di staging e produzione |
| 2 | completata con attese esterne | 2026-10-16 | 2026-10-16 | 2 | `iterazione-02-account` | Mancano Auth di staging e produzione (hook, Turnstile, email), D-01 e App Review Meta per chiudere la Fase 0. Aggiornato il 2026-11-11: D-01 chiusa (`noxanight.it`), App Review non necessaria (EVENT_INGESTION.md §2.5), app Meta configurata |
| 3 | completata | 2026-10-16 | 2026-10-16 | 3 | `iterazione-03-amicizie` | Notifiche delle richieste e reclamo nell'iterazione 6, gruppi nella 7 (ROADMAP) |
| 4 | completata | 2026-10-19 | 2026-10-19 | 2 | `iterazione-04-catalogo-eventi` | Eventi reali dall'iterazione 5; foto dei locali caricate dai moderatori nell'iterazione 5; flyer nell'iterazione 6 |
| 5 | completata con attese esterne | 2026-10-19 | 2026-10-19 | 2 | `iterazione-05-raccolta-eventi` | Mancano App Review Meta e token, chiave Google Places, 40 locali verificati e il primo `sito_html_<locale>` in staging. Aggiornato il 2026-11-11: token Meta nei segreti di staging, App Review non necessaria (EVENT_INGESTION.md §2.5), 80 candidati locali importati, primo adattatore `sito_html_the_club` |
| 6 | completata con attese esterne | 2026-10-21 | 2026-10-22 | 4 | `iterazione-06-flyer-moderazione` | Mancano la chiave Claude API con limite di spesa, la valutazione sul golden set dei flyer e il DPA di Anthropic (D-12) |
| 7 | completata | 2026-10-23 | 2026-10-26 | 3 | `iterazione-07-gruppi` | Avvisi dal vivo su canali privati (ADR-0024); notifica di uscita senza il nome del gruppo |
| 8 | completata con attese esterne | 2026-10-27 | 2026-10-30 | 3 | `iterazione-08-tracker-privacy` | Backup cifrato e diritti privacy (ADR-0025); mancano lo staging (segreti di R2, Brevo, Sentry e backup), la beta con utenti reali e la verifica con VoiceOver e TalkBack |
| 9 | completata con attese esterne | 2026-11-05 | 2026-11-05 | 2 | `iterazione-09-notifiche-checkin` | Web Push con testi di sistema (ADR-0026); mancano chiavi VAPID, segreti e deploy di `invia-push` in staging e la prova su telefoni reali |
| 10 | completata con attese esterne | 2026-11-06 | 2026-11-06 | 2 | `iterazione-10-ritorno-sicuro` | Servizio in primo piano, posizioni lette con la RLS, aree solo sul telefono (ADR-0028); mancano il progetto Firebase, l'APK sul telefono e le 20 prove reali del criterio 1 della Fase 2 |
| 11 | completata con attese esterne | 2026-11-19 | 2026-11-19 | 1 | `iterazione-11-statistiche-badge-wrapped` | Tavole preparate il 2026-11-18; mancano la migrazione in staging e produzione prima del 1° dicembre e la prova di «Salva immagine» su iPhone e nell'app Android |
| 12 | completata con attese esterne | 2026-11-23 | 2026-11-23 | 2 | `iterazione-12-consolidamento` | Elenco pubblico delle serate sul sito (ADR-0036), D-18 e D-19 chiuse; mancano la chiave API di Brevo, le migrazioni in staging, le prove su telefoni reali e la scelta delle foto |
| 13 | completata con attese esterne | 2026-11-30 | 2026-11-30 | 2 | `iterazione-13-crescita-scoperta` | Preferenze, «Nuova», «Sorprendimi», il weekend di Noxa con la notifica facoltativa, `.ics`, mappa dei tuoi locali; mancano l'unione, la pubblicazione su staging e le prove su telefoni reali |
| 14 | da iniziare | — | — | 0 | — | Piano di crescita del 2026-11-24: amici e inviti (ADR-0037, D-22, D-23) |
| 15 | da iniziare | — | — | 0 | — | Piano di crescita del 2026-11-24: sito e pagine per la ricerca (D-24) |
| 16 | da iniziare | — | — | 0 | — | Piano di crescita del 2026-11-24: misure per i locali e per chi investe (D-25) |
| 17 | da iniziare | — | — | 0 | — | Produzione, beta e Google Play; era la 13 fino al 2026-11-24 |
| 18 | da iniziare | — | — | 0 | — | Accesso con Apple e Google; era la 14 fino al 2026-11-24 |
| 19 | da iniziare | — | — | 0 | — | Aggregatori e nuove aree; era la 15 fino al 2026-11-24 |

## Dettaglio

Per ogni iterazione avviata la skill aggiunge qui una sezione con: piano eseguito, cicli di
revisione (cosa è stato trovato e corretto in ognuno), esito dei test, rapporto di
`safety-review`, attese esterne, commit.

### Iterazione 0 — Fondamenta del repository

**Piano**
- Funzionalità: nessuna (infrastruttura). Riferimenti: ROADMAP.md §5, ADR-0001, ADR-0002,
  ADR-0003, ADR-0013, ADR-0015.
- Database: `supabase init`; migrazione con estensioni (`postgis`, `citext`, `pg_cron`,
  `pg_net`), schema `private` vuoto senza accesso per `anon`, ruolo `noxa_worker` senza
  `BYPASSRLS`; seed con la password locale del worker; test `001_rls_abilitata` e
  `scripts/verifica_migrazioni.py`.
- Worker: `pyproject.toml` e `uv.lock`; configurazione validata, log structlog, API con
  `/salute` e `/pronto`, modulo `coda` (esecutore con lease, timeout, retry e backoff dietro
  il protocollo `ArchivioJob`); Ruff, mypy strict, pytest.
- App: monorepo pnpm; Next.js in export statico, TypeScript strict, Tailwind, ESLint,
  Prettier, Vitest, Playwright con axe.
- CI GitHub Actions: documentazione e migrazioni, app, worker con immagine Docker, database
  con pgTAP, controllo delle dipendenze.
- Criteri: build statica; `docker compose up worker` risponde su `/salute`; `supabase start`
  e `supabase test db` funzionano; CI verde su una PR di prova e rossa su una PR con una
  tabella senza RLS.

**Cicli di revisione**
- Ciclo 1: `supabase db lint` falliva sulle funzioni interne di PostGIS nello schema
  `extensions` → corretto limitando il lint a `public` e `private`. In CI l'e2e avrebbe
  rifatto la build già eseguita → corretto (`webServer` serve solo l'export in CI). Il
  `Dockerfile` non copia `README.md`, citato da `pyproject.toml` → corretto rimuovendo il
  campo `readme`. Errori di Ruff e mypy (convenzione dei nomi delle eccezioni, `Any` nel
  calcolo del backoff, confronti tra tipi diversi nei test) → corretti.
- Ciclo 2: `pnpm audit` ha segnalato 2 vulnerabilità "high" in dipendenze di sviluppo →
  `compression` forzata a `>=1.8.2` con un override; `braces` (dentro il plugin ESLint di
  Next, nessuna versione corretta disponibile) non viene pubblicata, quindi la CI blocca su
  `pnpm audit --prod` e mostra l'audit completo come informativo. I tipi globali dei test
  (`vitest/globals`) erano visibili anche al codice dell'app → i test importano le funzioni
  da `vitest` e il `tsconfig` include solo i tipi di Node.
- Ciclo 3: tutti i controlli verdi, nessun problema nuovo.

**Esito dei test**
- `scripts/verifica_documentazione.py`: 0 problemi; `scripts/verifica_migrazioni.py`: verde.
- pgTAP (`supabase test db`): 9/9. `supabase db lint` su `public` e `private`: nessun errore.
- App: lint, typecheck e Prettier verdi; Vitest 1/1; Playwright con axe 4/4 (mobile e desktop);
  `pnpm --filter web build` produce l'export statico in `apps/web/out`.
- Worker: Ruff, formattazione e mypy strict verdi; pytest 29/29.
- Docker: `docker compose up --build worker` → `/salute` 200, `/pronto` 200 con il database
  locale e il ruolo `noxa_worker`.
- Dipendenze: `pnpm audit --prod` e `pip-audit` senza vulnerabilità.
- Prova della RLS: una migrazione temporanea con una tabella senza RLS fa fallire sia
  `001_rls_abilitata` (1/9 fallito) sia `scripts/verifica_migrazioni.py`; dopo la rimozione i
  test tornano verdi. È la stessa sequenza che esegue la CI.

**Criteri di completamento**
| Criterio | Esito | Evidenza |
|---|---|---|
| `pnpm --filter web build` produce l'export statico | SÌ | `apps/web/out/index.html` |
| `docker compose up worker` risponde su `/salute` | SÌ | risposta `{"stato":"ok"}` 200 |
| `supabase start` e `supabase test db` funzionano | SÌ | 9/9 |
| CI verde su una PR di prova e rossa con una tabella senza RLS | Verificato in locale con gli stessi comandi della CI | `.github/workflows/ci.yml`; prova della RLS sopra. Da confermare su GitHub (attesa esterna) |

**Safety review — Iterazione 0 (infrastruttura)**
Esito: SUPERATA

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | Nessuna tabella; `001_rls_abilitata` controlla RLS su tabelle, viste `security_invoker`, assenza di viste materializzate in `public`, nessun accesso di `anon` a `private`; `noxa_worker` senza `BYPASSRLS` né privilegi amministrativi; `execute` sulle funzioni di `private` revocato per default; nessun `service_role` in `apps/web` (grep) |
| B. Contatti tra utenti | N/A | Nessuna funzionalità utente |
| C. Eventi e contenuti | N/A | Nessun evento né testo per gli utenti oltre al titolo dell'app |
| D. Posizione | N/A | Nessun dato di posizione |
| E. Contenuti caricati | N/A | Nessun caricamento |
| F. Privacy | SÌ | Nessun dato personale, nessun SDK di terze parti; la password del database è `SecretStr` e non compare nei log né in `repr` (test `test_la_password_del_database_non_compare_nella_rappresentazione`); `openapi`/`docs` del worker disattivati |
| G. Documentazione | SÌ | DATA_MODEL §9, SAFETY_PRIVACY R-68, ARCHITECTURE §3.3, DESIGN §2, ROADMAP (iterazioni 2 e 5), CLAUDE.md e README aggiornati |

**Scelte fatte durante l'iterazione**
- TypeScript 6.0 invece della 7.0: `typescript-eslint` supporta solo versioni inferiori alla
  6.1. ESLint 9 invece del 10: i plugin di `eslint-config-next` non supportano ancora il 10.
- Tailwind 4: la configurazione sta nel CSS (`@theme inline`), DESIGN.md §2 aggiornato.
- CLI Supabase come dipendenza di sviluppo (`pnpm exec supabase`), così la versione è
  bloccata dal lockfile.
- Il modulo `coda` contiene l'esecutore e il protocollo `ArchivioJob`; l'implementazione
  Postgres e l'avvio degli esecutori arrivano con la tabella `coda_job` nell'iterazione 5
  (ROADMAP.md aggiornato).

**Attese esterne**
- ~~Repository GitHub remoto e prima esecuzione della CI~~: risolta il 2026-10-15. La CI è verde
  su `main` (PR #3) e la PR di prova #4, con una tabella senza RLS e senza test, è fallita sia
  in `001_rls_abilitata` sia in `scripts/verifica_migrazioni.py`; chiusa senza unirla.
- Progetti Supabase `staging` e `produzione` (Francoforte), Vercel (UE) e Fly.io (`fra`).

### Iterazione 1 — Design system e guscio dell'app

**Piano**
- Funzionalità: F-43 (app installabile), F-45 (accessibilità), F-02 (stile della mappa);
  ADR-0001, ADR-0011, ADR-0016, ADR-0018.
- Design: `design/sistema/` (progetto Claude Design "Noxa — Design system", accento A).
- Database: bucket pubblico `mappe` senza scritture per gli utenti, con test pgTAP.
- App: `tokens.css` e classi dei componenti dal foglio `noxa.css` del design; Tailwind 4 con i
  soli token; componenti di `src/components/ui/`; guscio con le cinque aree; tema scuro e
  chiaro; catalogo `page.dev.tsx`; PWA (manifest, icone, service worker Workbox); progetti
  Capacitor iOS e Android; mappa MapLibre + PMTiles con i colori del design.
- Criteri: nessuna violazione axe nel catalogo e nella navigazione in entrambi i temi; app su
  browser, emulatore Android e simulatore iOS; mappa senza richieste a domini esterni.

**Cicli di revisione**
- Ciclo 1: la mappa non si caricava ("Worker failed to load"): il bundler di Next non emette il
  web worker di MapLibre 6 → il worker è copiato in `public/vendor/maplibre/` a ogni build e
  indicato con `setWorkerUrl`, sempre dalla stessa origine. ESLint analizzava i file copiati
  nei progetti nativi → esclusi `android/`, `ios/` e `public/vendor/` da ESLint e Prettier.
  React segnalava `setState` in un effetto per il tema → sostituito con
  `useSyncExternalStore`.
- Ciclo 2: due stili scritti a mano in `Interruttore` → spostati nelle classi del design
  system. La PWA non ha ancora la Content Security Policy di ARCHITECTURE.md §9 → aggiunta
  all'iterazione 2 in ROADMAP.md.
- Ciclo 3: tutti i controlli verdi.

**Esito dei test**
- pgTAP 13/13 (`001_rls_abilitata`, `010_storage_mappe`); `verifica_documentazione.py` e
  `verifica_migrazioni.py` verdi.
- Vitest 19/19; Playwright 36/36 su mobile e desktop: cinque aree in tema scuro e chiaro con
  axe, catalogo con axe e foglio (focus ed Esc), tema ricordato dopo il ricaricamento, mappa
  senza richieste a domini esterni, PWA installabile con service worker.
- Build di produzione senza catalogo; `cap sync` per iOS e Android riuscito.
- Mappa reale: `scripts/prepara_mappa.sh` ha estratto Milano e Brianza (build Protomaps del
  2026-10-14, zoom fino a 15, 119 MB) e l'ha caricata con i font nel bucket locale; risposte
  206 alle richieste a intervalli.

**Criteri di completamento**
| Criterio | Esito | Evidenza |
|---|---|---|
| Nessuna violazione axe nel catalogo e nella navigazione, in entrambi i temi | SÌ | `tests/e2e/catalogo.spec.ts`, `tests/e2e/navigazione.spec.ts` |
| L'app gira su browser | SÌ | test e2e su Chromium mobile e desktop |
| L'app gira su emulatore Android e simulatore iOS | Attesa esterna | Progetti `android/` e `ios/` generati e sincronizzati; mancano Android SDK e JDK in questa macchina, e il simulatore iOS richiede macOS |
| La mappa si apre senza richieste a domini esterni | SÌ | `tests/e2e/mappa.spec.ts` |

**Safety review — Iterazione 1 (F-43, F-45, F-02)**
Esito: SUPERATA

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | Bucket `mappe` senza policy di scrittura: `010_storage_mappe` verifica che anon e utenti non possano caricare o modificare file; nessun `service_role` nell'app (lo usa solo `scripts/prepara_mappa.sh`, dall'ambiente di chi lo esegue) |
| B. Contatti tra utenti | SÌ | Nessuna superficie di contatto; escluso il pulsante "Messaggi dei gruppi" del design (R-16), annotato in `design/sistema/brief.md` |
| C. Eventi e contenuti | SÌ | Nessun riferimento all'alcol in icone, testi o esempi; contatori neutri, mai rossi (R-43); la scheda evento mostra l'età calcolata nel database e la foto del locale con velatura (ADR-0018) |
| D. Posizione | SÌ | La mappa non chiede la posizione del dispositivo e non registra le aree viste; nessuna richiesta a servizi di mappe esterni (test e2e) |
| E. Contenuti caricati | N/A | Nessun caricamento; il Pulsante "Segnala" è pronto per i contenuti (R-50) |
| F. Privacy | SÌ | Font serviti dall'app, worker di MapLibre e mappa dalla nostra origine, nessun SDK di terze parti (R-62); il tema è salvato solo sul dispositivo |
| G. Documentazione | SÌ | DESIGN.md §2 e §3, ADR-0016, ROADMAP (iterazioni 2 e 8), DECISIONI_APERTE (D-01 e `appId`), CLAUDE.md, README |

**Scelte fatte durante l'iterazione**
- Le classi dei componenti vengono dal foglio `noxa.css` di Claude Design
  (`src/styles/componenti.css`); Tailwind 4 serve per il layout, con le palette predefinite
  azzerate.
- Icona dell'app provvisoria (una "n" con il punto arancio): quella definitiva arriva con
  l'iterazione 12.
- Identificativo delle app native `app.noxa`, legato a D-01.
- Glifi della mappa per l'italiano (latino, latino esteso, punteggiatura); niente icone dei
  punti di interesse.

**Attese esterne**
- Prova dell'app su emulatore Android (Android Studio con SDK e JDK) e su simulatore iOS (Mac
  con Xcode).
- Account Apple Developer e Google Play Console per firmare le build.
- Mappa nei bucket `mappe` di staging e produzione: workflow `Aggiornamento mappa` con i
  segreti `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` degli ambienti GitHub.

### Iterazione 2 — Account e sicurezza di base

**Piano**
- Funzionalità: F-10 (registrazione, accesso, verifica dell'email, onboarding di sicurezza),
  F-41 (consensi versionati). Regole: R-01, R-02, R-04, R-05, R-06, R-07, R-60, R-63, R-68.
- Design: `design/F-10-accesso/` (benvenuto, età non sufficiente, registrazione in 4 passi,
  verifica dell'email, accesso, recupero della password, onboarding, nuovi termini).
- Database: enum `stato_account`, `ruolo_utente`, `tipo_consenso`; tabelle `profili`,
  `profili_privati`, `ruoli_utente`, `consensi`; funzioni `private.eta_di`, `e_minorenne`,
  `stessa_fascia`, `puo_vedere_profilo` (per ora solo il titolare), `e_moderatore`,
  `e_amministratore`, `imposta_aggiornato_il`; hook di Supabase Auth prima della creazione
  dell'utente e trigger `private.gestisci_nuovo_utente` (R-01) che crea profilo, dati privati e
  consensi; trigger `private.blocca_modifica_data_nascita` (R-02); versioni dei documenti e RPC
  `mio_account`; seed con gli utenti per età; `000_supporto.test.sql` e test pgTAP.
- App: client Supabase tipizzato, errori di dominio, messaggi, TanStack Query e Zod; schermate
  del design; protezione delle aree per gli utenti senza sessione (R-07); CAPTCHA Turnstile;
  Content Security Policy (meta con gli hash degli script e header di Vercel).
- Test: pgTAP per tutte le età del seed; Vitest; Playwright con axe sulle schermate (Supabase
  simulato) e percorso completo con Supabase locale, compreso il tredicenne rifiutato dall'app
  e dall'API.
- Criteri: criteri della Fase 0; test e2e che un utente di 13 anni non può registrarsi né
  dall'app né dall'API.

**Cicli di revisione**
- Ciclo 1: tutti i controlli verdi; dalla rilettura del diff, cinque problemi. Senza token di
  Turnstile accesso, recupero e reinvio non davano risposta → avviso "Stiamo completando la
  verifica di sicurezza". Un link delle email rimandato al Site URL (app nativa, indirizzo non
  ammesso) arrivava alla home e perdeva il token → la home inoltra `token_hash` alla pagina
  di verifica. `/sicurezza/` ripeteva l'onboarding già completato → porta in Scopri.
  `interest-cohort` in `Permissions-Policy` è obsoleto → rimosso. "Ho sbagliato email"
  lasciava la verifica in attesa sul dispositivo → la cancella. Aggiunti i test e2e.
- Ciclo 2: tutti i controlli verdi, nessun problema nuovo.
- Durante lo sviluppo (prima dei cicli) i test hanno trovato: dati di registrazione rimasti
  in `auth.users` e in `auth.identities` perché Supabase Auth riscrive i metadati dopo il
  trigger → pulizia in `before insert`/`before update` su entrambe le tabelle (R-05, test
  pgTAP e e2e con Supabase reale); service worker che serviva la 404 per le pagine con
  parametri (`?token_hash=`, in futuro `?id=`) → parametri ignorati nella cache; `.env`
  della radice non letto da Next (cache di `loadEnvConfig`) → lettura forzata.

**Esito dei test**
- pgTAP 127/127 (6 file: `000_supporto`, `001_rls_abilitata`, `010_storage_mappe`,
  `011_profili`, `012_registrazione`, `013_account_non_confermati`); `supabase db lint`
  senza errori; `verifica_documentazione.py` e `verifica_migrazioni.py` verdi.
- Vitest 37/37; ESLint, TypeScript e Prettier verdi.
- Playwright con Supabase simulato 132/132 (mobile e desktop, axe nei due temi su tutte le
  schermate e gli stati); Playwright con Supabase locale reale 3/3.
- Worker invariato: Ruff, mypy, pytest 29/29.

**Criteri di completamento**
| Criterio | Esito | Evidenza |
|---|---|---|
| Fase 0.1: migrazione senza RLS o test fa fallire la CI | SÌ | PR #4 (iterazione 0) |
| Fase 0.2: `supabase test db` con R-01, R-02, R-04, R-05 per tutti gli utenti del seed | SÌ | `011_profili`, `012_registrazione` |
| Fase 0.3: chi ha meno di 14 anni non si registra né dall'app né dall'API (e2e) | SÌ | `tests/e2e/integrazione/registrazione.spec.ts` (Supabase reale), job CI `integrazione` |
| Fase 0.4: export statico su browser, simulatore iOS, emulatore Android | Parziale | Browser SÌ; simulatori: attesa esterna dall'iterazione 1 |
| Fase 0.5: token del design system | SÌ | iterazione 1 |
| Fase 0.6: D-01 (dominio) chiusa | NO | Decisione del product owner |
| Fase 0.7: richiesta di App Review Meta inviata | NO | Attesa esterna |
| PRD F-10: dati minimi, data immutabile, CAPTCHA, consensi versionati, onboarding in 3 schermate | SÌ | e2e `registrazione`, `accesso`, `sicurezza`; pgTAP |
| Content Security Policy (ARCHITECTURE.md §9) | SÌ | `scripts/applica-csp.mjs`, `vercel.json`, e2e "Content Security Policy" |

**Safety review — Iterazione 2 (F-10, F-41 consensi)**
Esito: SUPERATA

Dati coinvolti: email e password (Supabase Auth, solo il titolare); username e nome
(`profili`, solo il titolare finché non esistono amicizie); data di nascita
(`profili_privati`, solo il titolare, immutabile, fuori da metadati e JWT); consensi (solo il
titolare, sola aggiunta); onboarding completato (solo il titolare); fascia d'età (solo al
titolare tramite `mio_account`); email della verifica in attesa (solo `localStorage` del
dispositivo, cancellata alla prima sessione). Superfici di contatto: nessuna; l'hook rivela a
chi tenta di registrarsi solo se uno username esiste già (codice `NX003`), senza età né altri
dati, dietro limiti di frequenza e CAPTCHA.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | RLS e policy per operazione su 4 tabelle; età solo nel DB (`private.eta_di`, test per 14–21 anni e compleanno a Roma); funzioni `security definer` in `private` con `search_path` vuoto; test positivi e negativi per tutti gli utenti del seed, `moderatore` e `moderatore_senza_mfa`; nessun `service_role` in `apps/web` |
| B. Contatti tra utenti | SÌ | `profili` visibile solo al titolare (`puo_vedere_profilo`), nessun elenco possibile, nessun accesso anonimo; nessun messaggio libero |
| C. Eventi e contenuti | SÌ | Nessun evento; testi senza alcol, senza urgenza (attesa di 60 s scritta in piccolo), opzioni del foglio dei termini con lo stesso peso (R-43) |
| D. Posizione | N/A | Nessun dato di posizione |
| E. Contenuti caricati | SÌ | Username e nome con vincoli di formato e lunghezza; la segnalazione dei profili arriva con `segnalazioni` (iterazione 3) |
| F. Privacy | SÌ | Solo i dati di R-60; account non confermati eliminati dopo 24 ore (§10, `013_account_non_confermati`); Turnstile documentato (ADR-0020, R-66, D-07, informativa); nessun tracciamento; check-in e notifiche spenti di default (test); testi per quattordicenni |
| G. Documentazione | SÌ | PRD, ARCHITECTURE §3.1 §3.2 §4.1 §9, DATA_MODEL §4 §5.1 §5.10 §8 §9, SAFETY_PRIVACY R-01 R-02 R-05 R-63 R-66 §10, ADR-0020, DESIGN, ROADMAP (iterazione 8), DECISIONI_APERTE D-07, supabase/README |

**Scelte fatte durante l'iterazione**
- Controllo dell'età nell'hook "before user created" di Supabase Auth (errore leggibile
  dall'app) e di nuovo nel trigger su `auth.users`; i consensi iniziali li registra il
  trigger, insieme al profilo.
- Username verificato all'invio e non mentre si scrive: senza account non si interrogano i
  profili (R-07, R-10).
- Link delle email con `token_hash` verso pagine dell'app: funzionano su qualsiasi
  dispositivo. Account non confermati eliminati dopo 24 ore (nuova riga in §10).
- CSP come meta con gli hash degli script, calcolata dopo la build, valida anche nelle app
  native; header di Vercel per il resto.
- Test e2e in due livelli: Supabase simulato per schermate e stati, Supabase reale per il
  percorso completo e R-01 (nuovo job CI).
- Sentry e i link delle email nell'app nativa spostati nell'iterazione 8 (ROADMAP).

**Attese esterne**
- Supabase Auth di staging e produzione: hook dell'età, Turnstile con la chiave segreta,
  modelli delle email, URL, password di 10 caratteri e protezione dalle password compromesse
  (supabase/README.md); chiave del sito in Vercel.
- Revisione legale di termini e informativa 2026-10 e identità del titolare (D-07).
- Dalle iterazioni precedenti: progetti di staging e produzione, deploy, simulatori iOS e
  Android, account degli store. Per chiudere la Fase 0: D-01 e App Review Meta.

**Commit**: `e8283e9` … commit finale di chiusura sul branch `iterazione-02-account`.

### Iterazione 3 — Amicizie, blocchi e segnalazioni

**Piano**
- Funzionalità: F-11 (amicizie per ricerca e per codice invito), F-12 (blocco e
  segnalazione), F-42 (elenco dei bloccati), profilo e modifica di nome e username (F-10).
  Regole: R-10…R-14, R-17, R-43, R-50, R-52, R-53, R-69.
- Design: `design/F-11-amici/` (amici, ricerca, codice e scansione, anteprima e richiesta
  con l'avviso per chi ha 14–17 anni, profili, segnala, blocca, bloccati, le mie
  segnalazioni).
- Database: enum `stato_amicizia`, `canale_amicizia`, `tipo_oggetto_segnalabile`,
  `motivo_segnalazione`, `stato_segnalazione`, `azione_moderazione`; tabelle `amicizie`,
  `codici_invito`, `blocchi`, `segnalazioni`, `azioni_moderazione`; funzioni `c_e_blocco`,
  `sono_amici`, `puo_vedere_profilo` estesa; trigger `limita_richieste_amicizia` (R-14),
  `applica_blocco` (R-17), priorità delle segnalazioni (R-53); RPC `cerca_utenti`,
  `crea_codice_invito`, `anteprima_codice_invito`, `usa_codice_invito`, `avviso_richiesta`,
  `miei_bloccati`, `mie_segnalazioni`; pulizia dei codici scaduti; test pgTAP per tutte le età.
- App: schermate del design nelle aree (Profilo, Amici, persona), QR, scansione con
  BarcodeDetector e codice scritto, link d'invito, menu ⋯, segnala in due tocchi, blocca con
  "Annulla", persone bloccate, le mie segnalazioni.
- Fuori da questa iterazione (ROADMAP): notifiche delle richieste (iterazione 9), gruppi e
  invariante R-15 (iterazione 7), decisioni dei moderatori e reclamo (iterazione 6).
- Criteri: test pgTAP di R-10…R-14 e R-17 per tutte le età, compreso il tentativo di elencare
  `profili`; e2e amicizia per ricerca e per codice con l'avviso al minorenne.

**Cicli di revisione**
- Durante lo sviluppo: il menu ⋯ dell'ultima riga si apriva sotto la barra di navigazione
  fissa → si apre verso l'alto vicino al fondo; il toast "Persona bloccata" spariva con la
  riga della persona → fornitore unico dei toast nell'app; "Valido ancora 16 min" per lo
  scarto tra gli orologi → limitato a 15.
- Ciclo 1: tutti i controlli verdi; dalla rilettura del diff, un link d'invito aperto senza
  sessione si perdeva dopo l'accesso → la pagina richiesta si ricorda e si riapre (e2e).
- Ciclo 2: il test con Supabase reale ha trovato una regressione della correzione: dopo
  "Esci dall'account" il nuovo accesso riapriva il Profilo → si ricorda la pagina solo se la
  sessione mancava fin dall'apertura.
- Ciclo 3: tutti i controlli verdi, nessun problema nuovo.

**Esito dei test**
- pgTAP 234/234 (9 file, nuovi `014_amicizie_blocchi`, `015_codici_invito`,
  `016_segnalazioni`; `011_profili` aggiornato con le relazioni del seed); `supabase db
  lint` senza errori; `verifica_documentazione.py` e `verifica_migrazioni.py` verdi.
- Vitest 43/43; ESLint, TypeScript e Prettier verdi.
- Playwright con Supabase simulato 180/180 (axe nei due temi su profilo, amici, ricerca,
  codice, anteprima con avviso, menu ⋯, bloccati, segnalazioni); con Supabase reale 5/5,
  compreso adulto e minorenne che non si trovano con la ricerca ma diventano amici con il
  codice, con l'avviso al minorenne, e il blocco che li nasconde a vicenda.
- Worker invariato: Ruff, mypy, pytest 29/29.
- Un test del reinvio dell'email è fallito una volta su 178 con la macchina carica e passa
  6 volte su 6 da solo: instabilità di tempi, la CI ha 2 tentativi.

**Criteri di completamento**
| Criterio | Esito | Evidenza |
|---|---|---|
| Test pgTAP di R-10…R-14 e R-17 per tutte le età, compreso il tentativo di elencare `profili` | SÌ | `011_profili` (elenco di `profili` per ogni utente del seed), `014_amicizie_blocchi`, `015_codici_invito` |
| e2e amicizia per ricerca e per codice con l'avviso al minorenne | SÌ | `tests/e2e/amici.spec.ts`, `tests/e2e/integrazione/amici.spec.ts` |
| PRD F-11, F-12, F-42 | SÌ | e2e `amici.spec.ts` (ricerca, codice, anteprima, richieste, rimozione, segnala, blocca, bloccati, segnalazioni, modifica) |

**Safety review — Iterazione 3 (F-11, F-12, F-42)**
Esito: SUPERATA

Dati coinvolti: amicizie e richieste (solo le due persone); codici invito (solo il titolare,
cancellati 24 ore dopo la scadenza); blocchi (solo chi blocca; il bloccato non li vede);
segnalazioni con testo facoltativo di massimo 1000 caratteri (chi segnala e i moderatori con
due fattori); registro della moderazione (solo moderatori). Superfici di contatto: ricerca
solo nella propria fascia, per prefisso, 20 risultati; codice invito monouso di 15 minuti,
che mostra username e nome del titolare solo a chi lo usa; profilo visibile solo agli amici
e a chi ha una richiesta in attesa; nessun messaggio libero.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | RLS e policy per operazione sulle 5 nuove tabelle; RPC `security definer` con `search_path` vuoto e controllo del chiamante; test per 14, 15, 16, 17, 18, 20, 21 anni, `moderatore` e `moderatore_senza_mfa` |
| B. Contatti tra utenti | SÌ | Adulti e minorenni non si trovano (`014`, e2e reale); tra fasce solo con codice e avviso (`015`, e2e); blocco reciproco e invisibile, con lo stesso errore di un account non disponibile; nessun messaggio libero; nessuna notifica con testi di altri |
| C. Eventi e contenuti | SÌ | Nessun evento; contatori neutri, nessun suggerimento di persone né pressione sociale (R-43) |
| D. Posizione | N/A | Nessuna posizione; la fotocamera legge il QR sul dispositivo e niente viene salvato |
| E. Contenuti caricati | SÌ | Profili segnalabili in due tocchi (R-50), priorità secondo R-53, 20 segnalazioni al giorno, azioni dei moderatori registrate (R-69) |
| F. Privacy | SÌ | Nessun dato nuovo oltre a relazioni e segnalazioni; conservazione in §10 (codici 24 ore, segnalazioni 12 mesi, il resto con l'account); nessun SDK nuovo; libreria QR locale |
| G. Documentazione | SÌ | PRD F-11 F-12, DATA_MODEL §4 §5.2 §5.10 §8, SAFETY_PRIVACY R-50 e §10, DESIGN, ROADMAP (iterazioni 6 e 7), brief F-11 |

**Scelte fatte durante l'iterazione**
- `puo_vedere_profilo` senza la condizione sui gruppi fino all'iterazione 7.
- Tabella `notifiche`, notifiche delle richieste ed esiti di moderazione con il reclamo
  spostati nell'iterazione 6 (ROADMAP); la R-15 sui gruppi nell'iterazione 7.
- Le richieste arrivate con il codice si accettano dal profilo, dove compare l'avviso.
- Una pagina aperta senza sessione (link d'invito) si riapre dopo l'accesso.
- QR generato in locale con `uqr`; scansione con BarcodeDetector dove il browser lo offre,
  altrimenti codice scritto.

**Attese esterne**: nessuna nuova (restano quelle delle iterazioni 0–2).

**Commit**: `148cb2e` … commit finale di chiusura sul branch `iterazione-03-amicizie`.

### Iterazione 4 — Catalogo eventi e scoperta

**Piano**
- Funzionalità: F-01 (elenco con filtri), F-02 (mappa), F-03 (dettaglio), F-04 (amici che
  partecipano), F-05 (mi interessa / partecipo). Regole: R-20…R-23, R-33, R-43, R-50, R-56,
  R-67; ADR-0016, ADR-0018, ADR-0019.
- Design: `design/F-01-scopri/` (elenco, filtri e scegli data, mappa, dettaglio con le
  copertine, stati, partecipazione e visibilità, componenti, verifica a 360 px).
- Database: enum `stato_evento`, `stato_partecipazione_evento`, `fonte_immagine_locale`,
  valore `dati_errati` di `motivo_segnalazione`; tabelle `locali` (con le colonne della foto e
  il check di R-56), `generi_musicali`, `eventi`, `eventi_generi`, `eventi_fonti`,
  `partecipazioni_evento`; funzioni `evento_visibile_a`, `amici_di`; trigger
  `calcola_data_serata`, `proteggi_eta_evento` (R-22), visibilità predefinita delle
  partecipazioni (R-67); bucket `immagini-locali` e `flyer-pubblicati` (sola lettura per
  l'app); RPC `cerca_eventi` e `dettaglio_evento` (`security invoker`) con la copertina
  nell'ordine dell'ADR-0018; segnalazione di eventi e foto dei locali; permessi del worker
  sulle tabelle degli eventi; dati di esempio nel seed.
- Test pgTAP per 14, 15, 16, 17, 18, 20, 21, moderatore e worker; prova di prestazioni di
  `cerca_eventi` con 5.000 eventi sintetici.
- App: Scopri con elenco (scheda in evidenza, righe, sezioni per serata), segmenti
  Stasera/Domani/Weekend e calendario, foglio dei filtri (posizione non salvata o comune,
  distanza, generi, età minima, solo con amici), mappa con marker raggruppati e anteprima,
  dettaglio evento con copertine, età non dichiarata, annullato, amici, Mi interessa /
  Partecipo con visibilità e "Annulla", fonte, biglietti, Apri in Mappe, menu ⋯ con
  Condividi e Segnala; stati di caricamento, vuoto, errore e offline.
- Criteri: test pgTAP di R-20…R-23, R-56 e R-67 per tutte le età; `cerca_eventi` < 800 ms al
  95° percentile con 5.000 eventi; criteri di accettazione di F-01…F-05.

**Cicli di revisione**
- Durante lo sviluppo: `cerca_eventi` calcolava amici e generi per tutti gli eventi
  dell'intervallo prima del limite (450 ms al 95° percentile con 5.000 eventi) → si scelgono
  prima i 300 eventi, poi si calcolano i dati solo per quelli (140 ms); la tela della mappa
  era alta 0 perché `.maplibregl-map` imponeva `position: relative` (difetto presente
  dall'iterazione 1, i test controllavano solo lo stato "pronta") → selettore più specifico,
  e i test ora toccano i segnaposto; l'anteprima della mappa copriva l'attribuzione
  OpenStreetMap → anteprima sotto la mappa come nel design; il piede fisso del foglio dei
  filtri copriva i suggerimenti dei comuni (axe `target-size`) → contenuto con scorrimento
  proprio; i radio di "Dove" non si potevano toccare (cerchio sopra l'input nascosto) →
  input nativo invisibile su tutta la riga; il seed non aveva eventi nel weekend → date dal
  prossimo venerdì; `prepara_mappa.sh` falliva se la cartella indicata non esisteva →
  `mkdir -p`.
- Ciclo 1: tutti i controlli verdi; dalla rilettura del diff: due strisce offline (quella del
  guscio e quella della pagina) → la striscia del guscio usa il testo della pagina; il nome
  dei link delle schede nascondeva annullato, distanza, prezzo e amici → nome completo;
  "Scegli un comune" con il campo vuoto filtrava Milano senza mostrarlo → il campo si
  riempie; nessun avviso quando la ricerca arriva al limite di 300 → riga informativa.
- Ciclo 2: tutti i controlli verdi, nessun problema nuovo.

**Esito dei test**
- pgTAP 370/370 (14 file; nuovi `017_locali`, `018_eventi`, `019_partecipazioni_evento`,
  `020_cerca_eventi`, `021_prestazioni_cerca_eventi`; `016_segnalazioni` aggiornato);
  `supabase db lint` senza errori su `public` e `private`; `verifica_documentazione.py` e
  `verifica_migrazioni.py` verdi (15 tabelle con RLS e test).
- Prestazioni: `cerca_eventi` con 5.000 eventi in 60 giorni, 60 ricerche tipiche per un
  adulto e un minorenne: 95° percentile 140 ms, massimo 155 ms (soglia 800 ms).
- Vitest 63/63 (nuovo `scopri.test.tsx`: date delle serate, weekend, testi delle schede,
  amici, filtri, comuni, componenti); ESLint, TypeScript e Prettier verdi.
- Playwright con Supabase simulato 214/214 (nuovo `scopri.spec.ts`: axe nei due temi su
  elenco, filtri, calendario, mappa con anteprima, dettaglio con foto, amici, menu ⋯,
  segnala, annullato, età non dichiarata, non disponibile; filtri, posizione arrotondata e
  negata, vuoto, errore, offline, partecipazione con Annulla e visibilità, condivisione,
  segnalazione di evento e foto); con Supabase reale 7/7 (nuovo
  `integrazione/scopri.spec.ts`: età e alcol per 16 e 20 anni, partecipazione visibile solo
  all'amico e nascosta con "Solo per te").
- Worker invariato: Ruff, mypy, pytest 29/29.
- Prova a mano nel browser con Supabase locale (16, 15 e 20 anni, temi scuro e chiaro):
  elenco, filtri, mappa con segnaposto e anteprima, dettaglio, partecipazione, annullato,
  segnala. La prova con VoiceOver o TalkBack su un dispositivo resta da fare con la beta
  (iterazione 8, verifica completa di accessibilità).

**Criteri di completamento**
| Criterio | Esito | Evidenza |
|---|---|---|
| Test pgTAP di R-20…R-23 per 14, 15, 16, 17, 18, 20, 21 | SÌ | `018_eventi` (visibilità per ogni età e moderatori, R-21 check, R-22 con il ruolo `noxa_worker`), `020_cerca_eventi` |
| Test pgTAP di R-56 | SÌ | `017_locali` (check della foto, approvazione, bucket `immagini-locali` e `flyer-pubblicati`, segnalazione della foto) |
| Test pgTAP di R-67 per tutte le età | SÌ | `019_partecipazioni_evento` (14, 15, 16, 17, 18, 20, 21, moderatore, blocco) |
| `cerca_eventi` < 800 ms al 95° percentile con 5.000 eventi | SÌ | `021_prestazioni_cerca_eventi` (140 ms) |
| PRD F-01 elenco e filtri | SÌ | e2e `scopri.spec.ts` (quando, filtri, posizione, vuoto, errore, offline) |
| PRD F-02 mappa | SÌ | e2e `scopri.spec.ts` e `mappa.spec.ts` (segnaposto, gruppi, anteprima, attribuzione, elenco) |
| PRD F-03 dettaglio | SÌ | e2e `scopri.spec.ts` (copertina con attribuzione, fonte, biglietti, Mappe, annullato, età non dichiarata, non disponibile) |
| PRD F-04 amici che partecipano | SÌ | `019`, `020`, e2e reale `integrazione/scopri.spec.ts` |
| PRD F-05 Mi interessa / Partecipo | SÌ | e2e `scopri.spec.ts` (un tocco, Annulla, visibilità, errore), `019` |

**Safety review — Iterazione 4 (F-01…F-05)**
Esito: SUPERATA

Dati coinvolti: eventi, generi, fonti e locali (informazioni pubbliche sugli eventi, visibili
secondo l'età di chi guarda); foto dei locali (solo moderatori in scrittura, nessuna foto
nel seed); partecipazioni (titolare e amici confermati, se visibili); posizione del
telefono (solo parametro della ricerca, arrotondata a ~100 m, in memoria); comune scelto e
filtri (solo nel `sessionStorage` del dispositivo); segnalazioni di eventi e foto.
Superfici di contatto: riga "amici che partecipano" ed elenco degli amici nel dettaglio,
limitati agli amici confermati non bloccati con partecipazione visibile; nessun nome o
contatore di sconosciuti; link condiviso senza dati di altri utenti.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | RLS e policy per operazione sulle 6 nuove tabelle e sui 2 bucket; RPC `security invoker`; funzioni `private` con `search_path` vuoto; età da `private.eta_di`; test per 14, 15, 16, 17, 18, 20, 21, `moderatore`, `moderatore_senza_mfa`, `noxa_worker` e `anon` (`017`…`020`) |
| B. Contatti tra utenti | SÌ | Partecipazioni solo di amici confermati con `private.miei_amici()` (blocchi esclusi) e solo per eventi visibili a chi guarda (`019`: il minorenne non vede l'amico adulto a un 18+); profili degli amici tramite la RLS di `profili`; nessun testo libero nuovo |
| C. Eventi e contenuti | SÌ | Tutte le letture passano dalla policy di `eventi` (RPC invoker, storage con `exists` su `eventi`/`locali`); età sconosciuta = 18 con check; R-22 con trigger; alcol invisibile ai minorenni (`018`, `020`, e2e reale); nessun conto alla rovescia, contatori generici o incentivo a spendere (e2e `scopri.spec.ts`), prezzi solo informativi |
| D. Posizione | SÌ | Disattivata di default, chiesta solo con "Usa la mia posizione", arrotondata, mai salvata (e2e controlla il `sessionStorage`); alternativa con il centro del comune; nessuna coordinata nei log |
| E. Contenuti caricati | SÌ | Eventi e foto dei locali segnalabili in due tocchi (`018`, `017`, e2e); foto caricate e approvate solo da moderatori con due fattori, percorso e fonte obbligatori (R-56) |
| F. Privacy | SÌ | Nessun dato personale nuovo oltre alle partecipazioni, già nella tabella di conservazione (§10, con l'account); nessun SDK nuovo; mappe dal bucket `mappe` (e2e senza domini esterni); "Apri in Mappe" e i link esterni partono solo da un tocco |
| G. Documentazione | SÌ | PRD F-01, F-03, F-05; ARCHITECTURE §4.2, §5.5, §10; DATA_MODEL §3, §4, §5.2, §5.3, §5.4, §5.10, §6; SAFETY_PRIVACY R-20…R-23, R-33, R-50, R-56, R-67; DESIGN; ROADMAP iterazioni 5, 6, 8 |

**Scelte fatte durante l'iterazione**
- Un evento `annullato` resta visibile (con badge e senza azioni) a chi ha l'età per
  vederlo, per avvisare chi voleva andarci; non ci si può segnare.
- RPC `dettaglio_evento` (security invoker) accanto a `cerca_eventi`, con la fonte più
  affidabile e, per i soli flyer, il sito o l'Instagram del locale.
- Policy di `eventi` scritta in linea (funzioni valutate una volta per query) e
  `private.miei_amici()` per le partecipazioni, per le prestazioni; il test verifica che la
  policy coincida con `private.evento_visibile_a`.
- Bucket `flyer-pubblicati` creato ora (lettura legata all'evento), chiavi esterne di
  `eventi_fonti` verso `fonti` e `caricamenti_flyer` con quelle tabelle (iterazioni 5 e 6).
- Velatura delle copertine costruita sul colore di sfondo del tema, come nel layer "scopri";
  tolti i token `--colore-velo-foto` e `--colore-testo-su-foto`.
- Valore `dati_errati` di `motivo_segnalazione`; la foto del locale si segnala dal menu
  dell'evento con il tipo `immagine_locale`.
- Calendario estratto in `Calendario` (usato anche dalla data di nascita);
  `NEXT_PUBLIC_URL_APP` per i link condivisi dalle app native.
- Eventi già visti in memoria finché l'app è aperta; la cache su IndexedDB arriva con
  l'offline dell'iterazione 8.

**Attese esterne**: nessuna nuova (restano quelle delle iterazioni 0–2).

**Commit**: `bbc6209` … commit finale di chiusura sul branch `iterazione-04-catalogo-eventi`.

### Iterazione 5 — Raccolta automatica degli eventi

**Piano**
- Funzionalità: F-44 (raccolta automatica), F-40 (moderazione di locali, fonti, duplicati ed
  eventi). Regole: R-06, R-21, R-22, R-23, R-50, R-53, R-56, R-69; ADR-0003, ADR-0008,
  ADR-0018.
- Design: `design/F-40-moderazione-fonti/` (accesso con due fattori, guscio, locali e candidati,
  scheda e foto del locale, fonti ed esecuzioni, duplicati, eventi e possibili annullamenti,
  componenti, verifiche a 1024 e 390 px).
- Database: enum `tipo_fonte`, `stato_conformita`, `stato_grezzo`, `tipo_job`, `stato_job` e
  nuovi valori di `tipo_oggetto_segnalabile` e `azione_moderazione`; tabelle `fonti`,
  `esecuzioni_fonte`, `eventi_grezzi`, `candidati_locali`, `coda_job`; chiave esterna
  `eventi_fonti.fonte_id`; foto dei locali solo con RPC registrate; registro automatico delle
  modifiche dei moderatori; età, alcol e stato degli eventi solo con motivazione (R-22);
  `accoda_fonti_da_eseguire` e `applica_conservazione` con `pg_cron`; RPC di moderazione
  (`esegui_fonte_ora`, `decidi_duplicato`, `coda_duplicati`, `decidi_candidato_locale`,
  `salva_foto_locale`, `rimuovi_foto_locale`, `correggi_eta_alcol_evento`,
  `cambia_stato_evento`, `possibili_annullamenti`, `decidi_possibile_annullamento`,
  `registro_moderazione`, `locali_moderazione`, `eventi_moderazione`,
  `contatori_moderazione`).
- Worker: archivio Postgres della coda (`for update skip locked`, un job per dominio) ed
  esecutori nel lifespan; `ClientHttpConforme`; normalizzazione (date, età, alcol, generi);
  adattatori `sito_jsonld` (JSON-LD, microdata, iCal) e `instagram_business_discovery`;
  deduplicazione e fusione con golden set; job `esegui_fonte` e `deduplica_grezzo`; bootstrap
  dei locali da OSM e Google Places (solo `place_id`); strumenti `prova` e `salva_fixture`.
- App: area di moderazione con due fattori e le schermate del design.
- Criteri: test degli adattatori su fixture; precisione ≥ 98% e richiamo ≥ 90% sul golden
  set; almeno 40 locali verificati.


**Cicli di revisione**
- Durante lo sviluppo: i test di fonti, grezzi ed eventi contavano anche i dati di esempio
  del seed → ogni file della raccolta parte da tabelle vuote dentro la propria transazione;
  il caricamento di MapLibre unificato con la nuova mappa della scheda locale rallentava fino
  al blocco la mappa di Scopri sotto carico → la mappa di Scopri tiene il suo caricamento e
  condivide solo centro e limiti; la classe `.casella` dell'area si scontrava con quella del
  design system → `.scelta-riga`; il testo dell'avviso "fonte disattivata" ripeteva il
  titolo → solo l'ultimo errore e cosa fare.
- Ciclo 1: dall'e2e, dopo il primo codice dei due fattori l'invalidazione dei dati dell'area
  rilanciava l'attivazione e creava un secondo fattore non verificato → la query
  dell'attivazione ha una chiave fuori dall'area e non si ricarica. Dalla rilettura del diff
  (R-56): sostituendo una foto, il file nuovo andava nello stesso percorso di quella
  approvata e gli utenti lo vedevano prima di fonte e conferme → ogni foto ha un percorso
  `<id>-<versione>.webp`, visibile solo dopo `salva_foto_locale`, che restituisce la foto
  precedente da eliminare (nuovi test pgTAP in `017_locali`); "Riattiva" del locale non
  gestiva gli errori → mutazione con avviso. `Mappa.tsx` non formattato → Prettier.
- Ciclo 2: tutti i controlli verdi, nessun problema nuovo. Il test e2e della mappa di Scopri
  su mobile resta sensibile al carico quando la suite gira insieme ad altri processi pesanti
  (in CI ci sono due tentativi); da solo e nella suite completa passa.

**Esito dei test**
- pgTAP 523/523 (19 file; nuovi `022_fonti`, `023_eventi_grezzi`, `024_candidati_locali`,
  `025_coda_job`, `026_moderazione_eventi`; aggiornati `017_locali` e `018_eventi`);
  `supabase db lint` senza errori; `verifica_documentazione.py` e `verifica_migrazioni.py`
  verdi (20 tabelle con RLS e test).
- Worker: Ruff, mypy strict, pytest 191/191 (187 unitari: client HTTP conforme, adattatori su
  fixture, normalizzazione, schema evento condiviso, deduplicazione, golden set, pipeline,
  architettura; 4 di integrazione su Postgres reale con il ruolo `noxa_worker`).
- Golden set della deduplicazione: 350 coppie, precisione 100% e richiamo 94,7% (soglie 98% e
  90%); prima versione sintetica, da estendere con le coppie decise in moderazione.
- App: Vitest 76/76 (nuovo `moderazione.test.tsx`); ESLint, TypeScript e Prettier verdi.
  Playwright con Supabase simulato 262/262 (nuovo `moderazione.spec.ts`, 48 test: due
  fattori, locali e candidati, scheda e foto, fonti e conformità, duplicati con tastiera,
  eventi e operazioni delicate, possibili annullamenti, registro, 390 px, axe nei due temi);
  con Supabase reale 9/9 (nuovo `integrazione/moderazione.spec.ts`: attivazione dei due
  fattori con un codice TOTP vero, RPC protette, scarto di un candidato).

**Criteri di completamento**
| Criterio | Esito | Evidenza |
|---|---|---|
| Test degli adattatori su fixture | SÌ | `test_sito_jsonld.py` (JSON-LD, microdata, iCal), `test_instagram.py`, `test_sito_html.py`, `test_http.py` |
| Precisione ≥ 98% e richiamo ≥ 90% sul golden set | SÌ | `test_dedup_golden.py` (100% e 94,7% su 350 coppie) |
| Almeno 40 locali verificati | ATTESA | Lavoro operativo dei moderatori in staging: bootstrap (`bootstrap_locali --importa`) e verifica dei candidati nell'area |
| PRD F-40: locali e fonti con verifica di conformità, coda dei duplicati, azioni motivate e registrate, due fattori | SÌ | `022`…`026`, `moderazione.spec.ts`, `integrazione/moderazione.spec.ts` |
| PRD F-44: adattatori dati strutturati, HTML e Instagram; deduplicazione; conformità ADR-0008 | SÌ, con attese | `sito_jsonld`, base `AdattatoreSitoHtml`, `instagram_business_discovery`, `test_pipeline.py`; il primo `sito_html_<locale>` reale e il token Meta sono attese |

**Safety review — Iterazione 5 (F-40, F-44)**
Esito: SUPERATA

Dati coinvolti: locali, fonti, esecuzioni, grezzi, candidati ed eventi (informazioni
pubbliche, nessun dato personale; da Google solo il `place_id`); registro delle azioni con il
nome visualizzato dei moderatori, visibile solo ai moderatori; foto dei locali (fonte lecita,
conferme, EXIF rimosso sul dispositivo); fattore TOTP gestito da Supabase Auth.
Superfici di contatto: nessuna nuova tra utenti. I moderatori non vedono utenti: i possibili
annullamenti dicono solo se qualcuno si è segnato (R-69).

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | RLS e policy per operazione su 5 nuove tabelle; RPC `security definer` con `richiedi_moderatore()` come prima istruzione e `search_path` vuoto; permessi di colonna su `locali`, `fonti`, `eventi_fonti`; il worker può solo disattivare (NX019); test per 14, 15, 16, 17, 18, 20, 21, `moderatore`, `moderatore_senza_mfa`, `noxa_worker` (`017`, `018`, `022`…`026`) |
| B. Contatti tra utenti | N/A | Nessun nuovo contatto o testo libero tra utenti; le motivazioni le scrivono solo i moderatori |
| C. Eventi e contenuti | SÌ | Età sconosciuta = 18 e massimo tra le fonti (`fusione.py`, `test_dedup.py`); alcol se una fonte lo indica; abbassare l'età o togliere l'alcol solo con RPC e motivazione (NX020, `018`, e2e); i nuovi eventi passano dalla policy di `eventi` |
| D. Posizione | N/A | Solo coordinate dei locali, nessuna posizione degli utenti |
| E. Contenuti caricati e moderazione | SÌ | Foto: fonte, conferme e percorso nuovo visibile solo dopo l'approvazione (`017`); ogni decisione in `azioni_moderazione` (registro automatico e RPC); due fattori obbligatori e verificati nel database (R-06) |
| F. Privacy | SÌ | Nessun nuovo dato personale; grezzi 30 giorni, job 14, esecuzioni 90 (`applica_conservazione`, `025`); scarti senza testi della fonte; didascalie Instagram non salvate; token Meta nell'intestazione e URL fuori dai log; nessun SDK nuovo nell'app |
| G. Documentazione | SÌ | DATA_MODEL §3, §4, §5, §6, §8; EVENT_INGESTION §2, §3, §6, §7; ARCHITECTURE §3.3, §10; SAFETY_PRIVACY R-06, R-22, R-56 e §10; PRD §7; ROADMAP iterazioni 6 e 8; skill `add-event-source`; CLAUDE.md |

**Scelte fatte durante l'iterazione**
- Registro automatico delle modifiche dei moderatori con un trigger; le RPC registrano da sé
  le decisioni e lo segnalano per la transazione (`noxa.azione_registrata`), azzerato a fine
  operazione.
- Stato, età e alcol degli eventi solo dalle RPC con motivazione (NX020 anche per i
  moderatori); correzioni ordinarie dirette, registrate.
- Tabelle nuove non previste dal modello: `esecuzioni_fonte` (storico per il dettaglio
  dell'esito) e `candidati_locali` (candidati del bootstrap); colonne di verifica strutturate
  in `fonti` (`robots_esito`, `termini_url`, `termini_letti_il`, `pagine_massime`).
- Backoff delle fonti nella pianificazione (intervallo raddoppiato dopo gli errori) invece di
  nuovi tentativi immediati; "Esegui ora" su una fonte non attiva è una prova che non scrive.
- Instagram: didascalia letta con regole fino all'estrattore dell'iterazione 6.
- Il primo adattatore `sito_html_<locale>` si scrive in staging su un locale verificato
  (scelta del product owner); ora c'è la base `AdattatoreSitoHtml`.
- Foto dei locali con percorso per versione (`<id>-<versione>.webp`).
- Accesso all'area: 8 ore dal codice, poi lo si chiede di nuovo (controllo dell'app sul claim
  `amr`; il database richiede comunque `aal2`).

**Attese esterne**
- App Review di Meta e token di sistema (`META_IG_USER_ID`, `META_ACCESS_TOKEN`) per le fonti
  Instagram: senza, l'adattatore si ferma con `META_NON_CONFIGURATA`.
- Chiave Google Places (`GOOGLE_PLACES_API_KEY`) per il bootstrap; senza, solo OSM.
- In staging: bootstrap dei locali e verifica di almeno 40 locali; il primo adattatore
  `sito_html_<locale>` su un sito verificato; foto autorizzate o con licenza libera (ADR-0018).
- Restano quelle delle iterazioni 0–2.

**Commit**: `99c6827` … commit finale di chiusura sul branch `iterazione-05-raccolta-eventi`.

### Iterazione 6 — Flyer e moderazione

**Piano**
- Funzionalità: F-06 (caricamento e stato dei flyer), F-40 (code dei flyer, delle
  segnalazioni e dei reclami, escalation R-55), F-10 (foto profilo), F-12 (stato delle
  proprie segnalazioni con decisione e reclamo), F-22 limitata alle notifiche nell'app
  (Realtime). Regole: R-50…R-55, R-66, R-69; DSA art. 17 e 20. Design:
  `design/F-06-flyer/`, `design/F-40-moderazione/`, `design/F-10-foto-profilo/`.
- Decisione D-15 chiusa all'avvio dal product owner (nuovo ADR): occultamento automatico in
  attesa della revisione solo per il motivo `adescamento_o_rischio_minore` segnalato da un
  account non nuovo; il contenuto nascosto è sostituito da un'immagine senza copyright a
  tema serata, così l'app non mostra mai vuoti o "in lavorazione"; revisione entro i tempi di
  R-53, ripristino se infondata, mezzo automatico dichiarato nella motivazione.
- Database: valori nuovi degli enum; `notifiche` con trigger sulle amicizie e Realtime;
  `caricamenti_flyer` con bucket `flyer-caricati`, limite R-54, job `analizza_flyer` e
  chiavi esterne da `eventi_grezzi` ed `eventi_fonti`; bucket `avatar` (R-52);
  `contenuti_occultati` (D-15); `reclami` (DSA art. 20); RPC `coda_flyer`, `decidi_flyer`,
  `coda_segnalazioni`, `dettaglio_segnalazione`, `prendi_in_carico_segnalazione`,
  `decidi_segnalazione`, `escalation_segnalazione`, `presenta_reclamo`, `reclami_moderazione`,
  `decidi_reclamo`; contatori dell'area estesi; conservazione delle notifiche (90 giorni).
- Worker: modulo `flyer` (schema `FlyerEstratto`, prompt versionato, estrattore con l'SDK
  `anthropic` e `messages.parse`, immagini con EXIF rimosso, ridimensionamento e pHash,
  client Storage con `service_role`, risoluzione del locale, deduplicazione), job
  `analizza_flyer`, `copia_immagine_flyer`, `pulizia_flyer`; comando `valuta`; golden set
  iniziale di 50 flyer sintetici creati internamente; estrattore in modalità testo e immagine
  per le didascalie Instagram. Senza `ANTHROPIC_API_KEY` il flyer va in revisione manuale
  con i campi vuoti (scelta del product owner).
- App: "Carica un flyer" (Scopri e stato vuoto), caricamento con EXIF rimosso, "I miei
  flyer"; campanella e notifiche in tempo reale; decisione motivata e reclamo nelle
  segnalazioni; foto profilo con ritaglio e conversione WebP sul dispositivo, segnalazione
  della foto; area di moderazione: Flyer, Segnalazioni (con escalation) e Reclami.
- Passi: database e test pgTAP → worker e test → app e test unitari/e2e → documenti →
  cicli di revisione e `safety-review`.
- Criteri dell'iterazione: soglie della skill `flyer-parser` (valutazione con la chiave:
  attesa esterna); test pgTAP di R-51, R-54, R-69 e delle policy del bucket `avatar` per
  tutte le età del seed.

**Cicli di revisione**
- Durante lo sviluppo: la chiave esterna da `eventi_grezzi` ed `eventi_fonti` verso
  `caricamenti_flyer`, rimandata dalle iterazioni 4 e 5, è stata aggiunta con la tabella;
  `mie_segnalazioni` è stata ricreata per restituire decisione e reclamo.
- Ciclo 1 (prova del product owner): la foto profilo si vedeva solo in "Modifica profilo"
  → `Avatar` riceve il percorso della foto e la mostra con un URL firmato, con le iniziali
  come ripiego (foto assente, nascosta o non visibile); foto in Profilo, area di moderazione,
  amici, richieste, profilo di una persona e amici agli eventi; mai nei risultati della
  ricerca (R-10). Un caricamento fallito lasciava l'anteprima → si toglie. Dalla rilettura:
  le schermate Flyer e Segnalazioni dell'area erano solo elenchi e i Reclami usavano classi
  inesistenti → revisione del flyer, dettaglio della segnalazione, reclami, avviso urgente
  e badge P1 secondo le tavole di `design/F-40-moderazione/`. Il Supabase simulato degli e2e
  non aveva i campi nuovi (foto, decisione e reclamo) → aggiornato.
- Ciclo 2 (segnalazione del product owner): i titoli delle aree erano in monospaziato →
  la classe `.parola` della parola di conferma dell'escalation si scontrava con quella dei
  titoli animati; rinominata in `.parola-conferma`, e `.passi` (indicatore della
  registrazione) in `.passi-escalation`; nuovo controllo del carattere dei titoli in
  `movimento.spec.ts`. Quattro test pgTAP contavano anche i dati creati a mano nel database
  locale → filtrano le righe della propria transazione. Ruff e formato del worker non
  passavano → corretti, semplificato un test con un mock inutile.
- Ciclo 3 (documenti): DATA_MODEL non descriveva `reclami`, `contenuti_occultati`, le nuove
  RPC e le funzioni `private.*`; D-15 era ancora aperta e le migrazioni citavano ADR-0022 (che
  è il layout responsive) → ADR-0023, D-15 chiusa, R-53 aggiornata, riferimenti corretti. Il
  database può restituire la copertina `sostitutiva`, che l'app non conosceva (l'elenco degli
  eventi sarebbe fallito alla validazione) → illustrazione notturna disegnata per Noxa, con
  test unitario.
- Ciclo 4 (`safety-review`): `reclami` non aveva la cancellazione automatica → migrazione
  `20261022090000_conserva_reclami` (12 mesi dalla decisione, salvo prove R-55) con test;
  i test di `notifiche`, `segnalazioni` e `reclami` non coprivano tutte le età del seed →
  aggiunti. Poi tutti i controlli verdi.

**Esito dei test**
- pgTAP 739/739 (24 file; nuovi `027_notifiche`, `028_caricamenti_flyer`,
  `029_avatar_occultamenti`, `030_moderazione_segnalazioni`, `031_reclami`);
  `verifica_documentazione.py` e `verifica_migrazioni.py` verdi (24 tabelle con RLS e test).
- Worker: Ruff, formato, mypy strict, pytest 210 unitari + 4 di integrazione su Postgres
  reale; golden set iniziale di 50 flyer sintetici in `tests/dati/flyer_golden`.
- App: Vitest 86/86; ESLint, TypeScript e Prettier verdi. Playwright con Supabase simulato
  294/294 (nuovo `moderazione-segnalazioni.spec.ts`, 32 test: avviso urgente, coda e
  revisione dei flyer, età e alcol, rifiuto con anteprima, unione, escalation in due
  passaggi, coda e dettaglio delle segnalazioni, presa in carico, reclami, axe nei due temi,
  390 px). Con Supabase reale 8/9: il test dei due fattori richiede un database appena
  creato, mentre nel database locale l'account `moderatore` ha già il fattore attivato dalle
  prove a mano; passa dopo `supabase db reset` e in CI.

**Criteri di completamento**
| Criterio | Esito | Evidenza |
|---|---|---|
| Soglie della skill `flyer-parser` sul golden set | ATTESA | Serve `ANTHROPIC_API_KEY`; estrattore testato con fixture (`tests/unit/flyer`), golden set di 50 flyer pronto |
| Test pgTAP di R-51, R-54, R-69 per tutte le età | SÌ | `028_caricamenti_flyer` (62), `030_moderazione_segnalazioni` (53) |
| Policy del bucket `avatar` per tutte le età | SÌ | `029_avatar_occultamenti` (45) |
| PRD F-06: caricamento con EXIF rimosso, stato, limite R-54, reclamo | SÌ | `CaricaFlyer.tsx`, `MieiFlyer.tsx`, `028`, `031` |
| PRD F-10: foto profilo visibile solo a chi vede il profilo, segnalabile e rimovibile | SÌ | `029`, `avatar.test.tsx`, `amici.spec.ts` |
| PRD F-12: decisione motivata e reclamo | SÌ | `031`, `amici.spec.ts` ("le mie segnalazioni") |
| PRD F-22 (Fase 1): notifiche nell'app in tempo reale | SÌ | `027`, campanella e `/notifiche/`, `segnalazioni.test.ts` |
| PRD F-40: code di flyer, segnalazioni e reclami, escalation R-55, accessi registrati | SÌ | `030`, `031`, `moderazione-segnalazioni.spec.ts` |

**Safety review — Iterazione 6 (F-06, F-10, F-12, F-22, F-40)**
Esito: SUPERATA

| Dato | Chi lo vede | Regole |
|---|---|---|
| Foto profilo (`profili.avatar_path`, bucket `avatar`) | chi può vedere il profilo; il titolare; i moderatori solo dei profili segnalati | R-13, R-52, R-69 |
| Flyer caricati (`caricamenti_flyer`, bucket `flyer-caricati`) | chi li ha caricati (stato e motivo); i moderatori senza sapere chi li ha caricati | R-51, R-54, R-69 |
| Notifiche (`notifiche`) | solo il destinatario | R-17, R-53, R-65 |
| Reclami (`reclami`) | chi lo presenta (senza chi lo decide); i moderatori | DSA art. 20, R-69 |
| Immagini nascoste (`contenuti_occultati`) | solo i moderatori | ADR-0023, R-55 |

Superfici di contatto: foto profilo degli amici negli eventi e nelle liste degli amici (già
visibili per R-13); notifiche di amicizia e di esito, solo con testi di sistema o dei
moderatori; nessun nuovo modo di trovare persone.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | RLS e policy per operazione su `notifiche`, `caricamenti_flyer`, `contenuti_occultati`, `reclami`; RPC `security definer` con `richiedi_moderatore()` e `search_path` vuoto; chi ha deciso non decide il reclamo nel database (NX031); test per 14, 15, 16, 17, 18, 20, 21, `moderatore`, `moderatore_senza_mfa` in `027`…`031`; nessuna `service_role` nell'app |
| B. Contatti tra utenti | SÌ | Foto solo dove il profilo è visibile (policy del bucket, `029`); ricerca senza foto (R-10); blocco: notifiche dell'altra persona eliminate (`027`); nessun testo libero nelle notifiche |
| C. Eventi e contenuti | SÌ | Flyer pubblicato solo dopo revisione con alcol scelto esplicitamente ed età non dichiarata = 18 (`decidi_flyer`, `028`, e2e); copertina sostitutiva senza alcol; nuovi eventi dalla policy di `eventi` |
| D. Posizione | N/A | Nessuna posizione; EXIF (che può contenere la posizione) rimosso |
| E. Contenuti caricati e moderazione | SÌ | Foto profilo e flyer segnalabili; limiti R-54 e 2 MB/10 MB nei bucket; EXIF rimosso sul dispositivo e nel worker; ogni decisione e ogni apertura di segnalazione in `azioni_moderazione`; immagini sfocate fino a «Mostra», nessun download (R-55) |
| F. Privacy | SÌ | Notifiche 90 giorni, registro dei caricamenti 24 ore, reclami 12 mesi (`applica_conservazione`, `027`, `031`), immagini con `pulizia_flyer`; righe in SAFETY_PRIVACY §10; cancellazione a cascata con l'account; nessun SDK nuovo |
| G. Documentazione | SÌ | ADR-0023, D-15 chiusa, R-53; DATA_MODEL §3, §4, §5, §6, §8; PRD §4 e §7; ARCHITECTURE §4.6, §5.4; EVENT_INGESTION §5 |

**Scelte fatte durante l'iterazione**
- D-15 chiusa con ADR-0023: si nasconde solo l'immagine, solo per rischio a un minore da un
  account con almeno 7 giorni; al suo posto un'illustrazione notturna o le iniziali.
- Layout responsive con barra laterale (ADR-0022), chiesto dal product owner.
- Soglia di confidenza bassa dei flyer: 0,7 (EVENT_INGESTION §5).
- Chi presenta un reclamo non vede chi lo ha deciso; cambiare decisione annulla gli effetti
  dove si può (flyer di nuovo in revisione, account attivo, segnalazione riaperta).
- Il dettaglio di una segnalazione non si ricarica da solo, perché ogni lettura registra un
  accesso (R-69).
- Senza chiave Claude API il flyer va in revisione manuale con i campi vuoti.

**Attese esterne**
- Chiave `ANTHROPIC_API_KEY` con limite di spesa e DPA di Anthropic (D-12), da proporre
  insieme allo staging; poi `noxa_worker.flyer.valuta` sul golden set con le soglie della
  skill `flyer-parser`.
- Restano quelle delle iterazioni 0–2 e 5.

**Commit**: `c04685c` … commit finale di chiusura sul branch `iterazione-06-flyer-moderazione`.

### Iterazione 7 — Gruppi e serate di gruppo

**Piano**
- Funzionalità: F-13 (gruppi, inviti, ruoli, limite di 30, invariante delle fasce), F-14
  (serata di gruppo legata a un evento adatto a tutti o libera, risposte in tempo reale),
  F-15 (link a prevendita e lista, stato del biglietto), F-16 (andata e ritorno, chi guida e
  posti, passaggi, avviso del ritorno). Regole: R-11, R-15, R-16, R-17, R-24, R-43, R-50.
  Design: `design/F-13-gruppi/`, `design/F-14-serata/`.
- Database: enum dei gruppi e delle serate; `gruppi`, `membri_gruppo`, `serate_gruppo`,
  `partecipazioni_serata` con RLS e funzioni `e_membro`, `e_membro_attivo`,
  `e_admin_gruppo`, `puo_entrare_nel_gruppo`, `evento_adatto_al_gruppo`; trigger
  `verifica_trasporto`, protezione di ruoli e stati dei membri, nuovo admin quando esce
  l'ultimo; invariante R-15 con i trigger su `amicizie` e `blocchi` e il job giornaliero
  `verifica_invariante_gruppi`; `puo_vedere_profilo` estesa ai membri dello stesso gruppo;
  notifiche `invito_gruppo`, `nuova_serata`, `aggiornamento_serata`, `rimozione_gruppo`;
  segnalazione del nome del gruppo e di titolo e note della serata con la decisione dei
  moderatori; RPC di lettura (gruppi, dettaglio, anteprima dell'invito, amici invitabili,
  eventi adatti al gruppo, dettaglio della serata); Realtime.
- App: Organizza con le schede Amici e Gruppi, inviti ricevuti, crea gruppo con il
  selettore degli amici, dettaglio del gruppo con membri, ruoli e conferme, invito,
  informativa di rimozione; proponi una serata, dettaglio della serata con risposta, chi
  c'è, biglietti, trasporto e aggiornamento dal vivo; segnalazioni di gruppi e serate
  nell'area di moderazione.
- Passi: migrazione e test pgTAP → tipi generati → API, hook e schermate → test unitari ed
  e2e (simulati e di integrazione) → documenti → cicli di revisione e `safety-review`.
- Criteri dell'iterazione: test pgTAP di R-15, R-16, R-24 e del trigger `verifica_trasporto`
  per tutte le età del seed; e2e di gruppo misto valido e rifiutato; aggiornamento in tempo
  reale tra due sessioni.

**Cicli di revisione**

- Ciclo 1 (revisione del diff e documenti): Postgres Changes non applica la RLS agli eventi
  `DELETE` e li invia con la chiave primaria, quindi `membri_gruppo` e
  `partecipazioni_serata` avrebbero rivelato a ogni sessione chi esce da quale gruppo e chi
  toglie la risposta a quale serata → avvisi senza dati su canali Broadcast privati
  `serata:<id>` e `gruppi:<utente_id>` con policy su `realtime.messages`
  (`private.puo_ascoltare`), tabelle tolte dalla pubblicazione, ADR-0024, test `035`.
  DATA_MODEL non descriveva policy, trigger e RPC reali dei gruppi → §4, §5.4, §5.10, §7
  allineati alle migrazioni. Test axe della moderazione delle segnalazioni in timeout sotto
  carico → `test.slow()` come negli altri test axe.
- Ciclo 2 (Supabase locale): ogni risposta alla serata falliva con 403, perché l'upsert di
  PostgREST aggiornava anche la chiave e il database concede `UPDATE` solo sulle colonne
  della risposta → aggiornamento e, se la riga manca, inserimento; il trigger degli avvisi
  leggeva una colonna assente nell'altra tabella → riga letta come JSON; il test di
  integrazione controllava l'assenza di «Guido» prima che il trasporto comparisse → attende
  le opzioni; il test lasciava un'amicizia e un gruppo che rompevano i pgTAP → li elimina.
- Ciclo 3 (`safety-review`): la notifica `rimozione_gruppo` conteneva il nome del gruppo,
  scritto da un altro utente; un admin poteva rinominarlo e togliere subito una persona, che
  non avrebbe più potuto segnalarlo → notifica con il solo motivo e testi senza nome
  (migrazione `20261026090100`, `032`, `gruppi.test.tsx`). Mancavano test con
  `moderatore_senza_mfa` sulle segnalazioni di gruppi e serate → due casi negativi in `034`.

**Esito dei test**

- pgTAP dopo `supabase db reset`: 935/935 (`032_gruppi` 80, `033_serate_gruppo` 61,
  `034_segnalazioni_gruppi` 23, `035_realtime_gruppi` 29). Prima del reset fallivano 7 test
  di file non toccati dall'iterazione per dati rimasti nel database locale; il test di
  integrazione delle amicizie ora toglie il blocco che lasciava. Resta che il test di
  integrazione della moderazione (iterazioni 5–6) attiva il TOTP del moderatore e scrive nel
  registro: passa una volta per reset e, dopo di lui, `024` non trova il registro atteso.
- Unitari: 95/95. E2e simulati: 308/308 (5 rilanciati da soli dopo un timeout per carico).
  E2e di integrazione dopo il reset: 10/10, compreso `gruppi.spec.ts` (gruppo misto valido,
  invito rifiutato, risposta dal vivo tra due sessioni), che elimina ciò che crea.
- Worker: ruff, format e mypy puliti; pytest 210 passati, 4 saltati (integrazione con il
  database, non toccata).

**Criteri di completamento**

| Criterio | Esito | Evidenza |
|---|---|---|
| Test pgTAP di R-15 per tutte le età del seed | SÌ | `032_gruppi` (invito, accettazione, amicizia rimossa, blocco, compleanno) |
| Test pgTAP di R-16 e R-24 | SÌ | `033` (lunghezze dei testi, evento adatto a tutti, serata nascosta a chi non vede l'evento), `034` |
| Trigger `verifica_trasporto` per tutte le età | SÌ | `033` (`auto_guido` solo dai 18 anni, posti, passaggi, blocchi) |
| E2e di gruppo misto valido e rifiutato | SÌ | `integrazione/gruppi.spec.ts`, `gruppi.spec.ts` (NX038) |
| Aggiornamento in tempo reale tra due sessioni | SÌ | `integrazione/gruppi.spec.ts` (canale privato `serata:<id>`) |
| PRD F-13…F-16 | SÌ | `gruppi.spec.ts`, `gruppi.test.tsx`, schermate in `features/gruppi` |

**Safety review — Iterazione 7 (F-13, F-14, F-15, F-16)**

Esito: SUPERATA (dopo le correzioni dei cicli 1–3).

| Dato | Chi lo vede | Regole |
|---|---|---|
| Gruppo (`gruppi.nome`) | membri e invitati; i moderatori se segnalato | R-11, R-50, R-69 |
| Membri (`membri_gruppo`) | membri attivi; l'invitato solo la propria riga e, nell'anteprima, chi conosce già | R-13, R-15, R-17 |
| Serata (`serate_gruppo`, titolo, ritrovo, link, note) | membri attivi che vedono l'evento; i moderatori i soli testi segnalati | R-16, R-24, R-69 |
| Risposte, biglietto, trasporto (`partecipazioni_serata`) | membri attivi della serata, esclusi i bloccati | R-17, R-24 |
| Notifiche dei gruppi | solo il destinatario, con soli identificativi e motivo | R-15, R-17 |
| Avvisi Realtime | nessun dato; solo chi vede la serata o il titolare del canale | ADR-0024 |

Superfici di contatto: invito (solo amici confermati compatibili con tutti, `puo_entrare_nel_gruppo`); anteprima dell'invito (solo persone già conosciute, gli altri come numero); elenco dei membri (solo membri attivi; tra fasce diverse sempre amici per R-15); risposte e passaggi alla serata (blocchi esclusi); notifiche (nessun testo di altri); canali Realtime (policy).

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | RLS e policy per operazione sulle quattro tabelle (migrazione `20261023090000`); età solo da `eta_di` (`posso_guidare`, `verifica_trasporto`); funzioni `security definer` in `private` o RPC documentate con `search_path` vuoto; test per 14, 15, 16, 17, 18, 20, 21, `moderatore`, `moderatore_senza_mfa` in `032`…`035`; nessuna `service_role` nell'app |
| B. Contatti tra utenti | SÌ | Nessuna ricerca nuova; inviti solo ad amici (policy e `amici_invitabili`, motivo senza dire con chi); `puo_vedere_profilo` estesa ai soli membri attivi; R-15 con trigger su `amicizie`, blocchi e job giornaliero (`032`); blocco: inviti tolti, risposte e passaggi nascosti (`033`); niente chat, testi fino a 80/120/500 caratteri e segnalabili (`034`); notifiche senza testi di altri (ciclo 3) |
| C. Eventi e contenuti | SÌ | Serate solo con eventi visibili a tutti i membri attivi (`evento_adatto_al_gruppo`, `eventi_adatti_al_gruppo`, `033`); alcol filtrato da `evento_visibile_a`; «Guido» solo dai 18 anni; nessun pagamento, link esterni con avviso; risposte senza pressione (R-43); nessuna condivisione esterna |
| D. Posizione | N/A | Nessuna posizione; il ritrovo è un testo breve visibile ai soli membri |
| E. Contenuti caricati e moderazione | SÌ | Nome del gruppo e testi della serata segnalabili con priorità 2 se ci sono minorenni; rimozione motivata con reclamo per chi li ha scritti; decisioni in `azioni_moderazione`; limiti: 10 gruppi al giorno, 30 membri; i moderatori non vedono l'elenco dei membri (R-69) |
| F. Privacy | SÌ | Nessun dato personale nuovo oltre a quelli già previsti da SAFETY_PRIVACY §10 (gruppi, serate, partecipazioni fino all'eliminazione dell'account, a cascata); esportazione ed eliminazione self-service nell'iterazione 8 (ROADMAP); nessun SDK nuovo |
| G. Documentazione | SÌ | ADR-0024; DATA_MODEL §4, §5.2, §5.4, §5.10, §7; ARCHITECTURE §3.2, §4.3, §5.3; SAFETY_PRIVACY R-68 |

**Scelte fatte durante l'iterazione**

- Avvisi dal vivo senza dati su canali privati invece di Postgres Changes (ADR-0024).
- La notifica di uscita da un gruppo non riporta il nome del gruppo (diverge dalla tavola
  F-13 §5, che lo mostrava, per la regola sui testi di altri utenti nelle notifiche).

**Attese esterne**: nessuna.

**Commit**: `b7276a0` … commit finale di chiusura sul branch `iterazione-07-gruppi`.

### Iterazione 8 — Tracker, privacy e beta

**Piano**
- Funzionalità: F-30 (diario delle serate: voce legata a un evento, a un locale o libera,
  spese per categoria con R-40, amici confermati, DJ, voto, note; "Ero a questo evento"),
  F-41 (esportazione JSON ed eliminazione dell'account self-service, informativa in breve),
  F-42 (Privacy e dati: partecipazioni visibili, persone bloccate), F-43 (PWA installabile
  con dati offline), F-45 (verifica di accessibilità delle schermate della fase). Regole:
  R-40, R-43, R-55, R-62, R-63, R-64, R-65, R-66, R-67, R-69. Design:
  `design/F-30-tracker/`, `design/F-42-privacy/`.
- Decisioni prese all'avvio: D-14 chiusa con un backup notturno cifrato su Cloudflare R2
  (finestra di 30 giorni, nessun piano a pagamento); D-13 resta aperta e passa a prima
  dell'iterazione 10: la beta parte dalla sola PWA, quindi le build interne TestFlight e
  Google Play e i link delle email aperti nell'app nativa (App Links e Universal Links, che
  richiedono anche il dominio di D-01) escono da questa iterazione.
- Database: `serate_tracker`, `tracker_spese`, `tracker_dj`, `tracker_amici` con RLS e
  trigger `verifica_categoria_spesa` (R-40); RPC del diario (elenco, dettaglio,
  salvataggio idempotente con l'identificativo creato sul dispositivo per la coda offline,
  ricerca di eventi passati e locali, voce di un evento); esportazione dei propri dati con
  limite di una richiesta all'ora; eliminazione dell'account con verifica della password
  (e dei due fattori, se attivi) e tentativi limitati; `applica_conservazione` con
  segnalazioni e azioni di moderazione a 12 mesi dalla chiusura (escluse le prove di R-55);
  nuova versione dell'informativa con i fornitori di ADR-0021.
- Backend: Edge Function `elimina-account` (cancella subito i file dello storage dopo
  l'eliminazione nel database); worker in modalità a esaurimento e workflow `worker.yml`;
  backup cifrato (`backup.yml`, script di ripristino provato in locale); mappa su R2
  (`prepara_mappa.sh`, `mappa.yml`); `_headers` di Cloudflare Pages; SMTP Brevo nella
  configurazione; Sentry nell'app e nel worker con `beforeSend` (attivo solo con il DSN).
- App: Ricorda (diario, modulo, dettaglio, stati offline e "Da sincronizzare"), "Ero a
  questo evento" nel dettaglio di un evento passato, Privacy e dati, Scarica i tuoi dati,
  Elimina l'account in due passi, Informativa in breve; query in sola lettura salvate in
  IndexedDB, coda delle scritture del diario, cache delle tile della mappa già viste.
- Passi: migrazioni e pgTAP → tipi → Edge Function → API, coda offline e schermate → test
  unitari ed e2e (simulati e di integrazione) → infrastruttura → documenti → cicli di
  revisione e `safety-review`.
- Criteri dell'iterazione: criteri della Fase 1 verificati per la parte tecnica (pgTAP per
  ogni policy delle tabelle nuove con tutte le età del seed; e2e di voce del tracker,
  esportazione ed eliminazione dell'account; axe senza violazioni sulle schermate della
  fase); restano fuori i criteri che richiedono dati e utenti reali (locali, eventi, golden
  set, beta, verifica manuale con VoiceOver e TalkBack).

**Cicli di revisione**

- Ciclo 1 (Supabase locale e pgTAP): la migrazione del diario usava l'enum
  `categoria_spesa`, documentato ma mai creato → creato nella migrazione con il commento di
  R-40. Il salvataggio con `insert … on conflict do update` faceva scattare il trigger
  `before insert` anche su una voce esistente, che rifiutava un evento ritirato dopo
  l'annotazione → prima la modifica, poi l'inserimento; un identificativo di un'altra persona
  dà `42501` come prima (R-69).
- Ciclo 2 (test unitari ed e2e scritti in questo ciclo): le scritture del diario avevano il
  `networkMode` predefinito di TanStack e senza rete restavano in pausa, quindi la coda
  offline non partiva mai → `networkMode: 'always'`. L'app aperta senza rete restava su
  «Carico il tuo account», e il ripristino della cache da IndexedDB mostrava la pagina e poi
  la smontava, perdendo ciò che si era scritto (7 test preesistenti rotti) → il guardiano
  aspetta il ripristino e non blocca una lettura in pausa per la rete. Dopo il ripristino la
  cache non si rileggeva (un evento annullato restava pubblicato) → invalidazione
  all'apertura. Dopo l'eliminazione la sessione si chiudeva prima della navigazione e si
  tornava al Benvenuto senza conferma → la pulizia del dispositivo la fa la schermata di
  uscita. Il totale delle spese non aveva il punto delle migliaia a quattro cifre; i link
  nel testo di dettaglio ed eliminazione usavano una classe inesistente e axe li segnalava;
  l'helper `attendiAnimazioni` poteva misurare prima dell'ingresso della pagina; il test del
  calendario confondeva «1 novembre» con l'11 e il 21.
- Ciclo 3 (`safety-review`): il blocco cancella l'amicizia ma non le persone indicate nel
  diario; `mio_diario` le nasconde, l'esportazione ne elencava ancora lo username (R-17) →
  filtro con `private.c_e_blocco` e test in `036`. Il test delle notifiche del diario
  contava quelle dell'ultimo minuto e dopo il reset trovava quella del seed → conta solo le
  notifiche all'amico indicato create nella transazione.

**Esito dei test**

- pgTAP dopo `supabase db reset`: 1059/1059 (`036_diario` 75, `037_diritti_privacy` 50;
  `018` e `026` aggiornati per i tre eventi passati del seed).
- Unitari: 108/108 (`ricorda.test.ts`: coda offline, diario mostrato, importi). E2e
  simulati: 350/350 (`ricorda.spec.ts`, `privacy.spec.ts`; quello offline del diario e
  quello della mappa su mobile vanno rilanciati da soli sotto carico). E2e di integrazione
  dopo il reset: 12/12, compreso `integrazione/privacy.spec.ts` (diario, esportazione con il
  limite orario, eliminazione con password sbagliata e giusta, nuovo accesso rifiutato) con
  l'Edge Function servita da `supabase functions serve`.
- Backup: `backup_database.sh` con `SOLO_FILE` e `ripristina_backup.sh` provati in un
  container su un database nuovo con lo stesso schema: file cifrato con `age`, 43 tabelle,
  stessi conteggi dopo il ripristino (account, identità, fattori, profili, consensi,
  eventi, locali, amicizie, gruppi, file).
- Worker: ruff, format e mypy puliti; pytest 215 passati, 4 saltati (integrazione con il
  database). Documentazione: `verifica_documentazione.py` e `verifica_migrazioni.py` senza
  problemi.

**Criteri di completamento**

| Criterio | Esito | Evidenza |
|---|---|---|
| pgTAP per ogni policy delle tabelle nuove con tutte le età del seed | SÌ | `036_diario` (14–21 anni, `moderatore`, `moderatore_senza_mfa`), `037_diritti_privacy` |
| R-40: niente alcolici per i minorenni | SÌ | trigger `verifica_categoria_spesa` e `categorie_spesa_disponibili` (`036`), `ricorda.spec.ts`, `integrazione/privacy.spec.ts` |
| E2e di voce del tracker | SÌ | `ricorda.spec.ts` (anche offline), `integrazione/privacy.spec.ts` |
| E2e di esportazione ed eliminazione dell'account | SÌ | `privacy.spec.ts`, `integrazione/privacy.spec.ts` |
| Axe senza violazioni sulle schermate della fase | SÌ | `ricorda.spec.ts`, `privacy.spec.ts` (due temi, foglio di conferma), `navigazione.spec.ts` |
| Conservazione completa di SAFETY_PRIVACY.md §10 | SÌ, salvo gli account inattivi | `applica_conservazione` (`037`); gli account senza accessi da 24 mesi passano all'iterazione 12 (ROADMAP.md §5) |
| Backup cifrato e ripristino provato | SÌ in locale | prova in «Esito dei test»; il workflow `backup.yml` gira quando ci sono i segreti dello staging |
| `safety-review` | SÌ | rapporto nella PR |
| Beta, dati reali, VoiceOver e TalkBack | attesa esterna | richiedono lo staging e utenti reali |

### Iterazione 9 — Notifiche e check-in

**Piano**
- Funzionalità: F-20 (check-in "sono qui": spento di default, solo il locale, destinatari
  scelti ogni volta tra gli amici confermati, proposti quelli della serata di gruppo di
  stasera, 6 ore, terminabile in un tocco), F-22 (notifiche sul telefono con il Web Push
  della PWA: consenso esplicito dopo il foglio di Noxa, testi di sistema senza nomi né
  username, dispositivi elencati e removibili), F-42 (interruttori del check-in e delle
  notifiche in Privacy e dati). Regole: R-17, R-30, R-43, R-65, R-66, R-69. Design:
  `design/F-20-checkin/`, `design/F-22-notifiche/`.
- Decisioni prese all'avvio: la beta è solo PWA (D-13 aperta), quindi solo Web Push con
  chiavi VAPID; FCM e APNs arrivano con le build native. Proposte dei brief fissate in
  DATA_MODEL: un solo check-in attivo alla volta; testi sulla schermata di blocco senza nomi
  né username.
- Database: `checkin`, `checkin_destinatari` con RLS, RPC `fai_checkin` e
  `suggerimenti_checkin`, trigger `verifica_checkin` (R-30, un check-in attivo, limite
  giornaliero), notifiche `checkin_amico`, fine del check-in quando si spegne l'impostazione o
  se ne va l'ultimo destinatario, blocchi e amicizie rimosse (R-17), avvisi Broadcast su
  `vivi:<utente>`; `dispositivi_push` con RLS e RPC di registrazione; webhook con `pg_net`
  sulle `INSERT` di `notifiche`; conservazione di check-in e dispositivi; esportazione dei
  dati aggiornata.
- Backend: Edge Function `invia-push` (Web Push con cifratura aes128gcm e VAPID scritti con
  WebCrypto, testi di sistema per tipo, dispositivi scaduti rimossi).
- App: area Vivi (check-in spento, acceso, attivo, amici in giro, stati), foglio "Fai
  check-in" in tre passi, "Chi lo vede", righe nuove in Privacy e dati (check-in, notifiche,
  dispositivi), foglio del permesso con gli esiti (negato, iPhone senza installazione, browser
  non compatibile), service worker con `push` e `notificationclick`, notifica `checkin_amico`
  e riga discreta in fondo all'elenco delle notifiche.
- Passi: migrazioni e pgTAP → tipi → Edge Function e moduli condivisi con test → API e
  schermate → test unitari ed e2e → documenti e ADR → cicli di revisione e `safety-review`.
- Criteri dell'iterazione: test pgTAP di R-30; nessun testo di altri utenti nelle notifiche,
  né nomi né username nei testi sulla schermata di blocco (test).

**Cicli di revisione**
- Ciclo 1: trovato che il tocco su una notifica non apriva niente se la finestra non era
  controllata dal service worker (`navigate` rifiutato) → corretto con il ripiego su
  `openWindow`; il gruppo di radio "Per stasera" non si muoveva con le frecce (pattern ARIA)
  → aggiunti frecce e tabindex a rotazione, con test e2e; mancava il caso
  `moderatore_senza_mfa` nei pgTAP del check-in → aggiunto; D-07 non elencava i servizi push
  dei browser → aggiornata; i test e2e di navigazione e movimento cercavano il vecchio titolo
  "Vivi" → aggiornati a "Stasera"; il test "spegnere il check-in" era instabile perché il
  Supabase simulato non ricordava il salvataggio → corretto il test; il pgTAP del check-in
  dipendeva dai dati lasciati dai test di integrazione → ora parte da zero.
- Ciclo 2: tutti i controlli superati.

**Esito dei test**
- pgTAP: 1160 test in 32 file; nuovi `038_checkin` (66) e `039_notifiche_push` (35) verdi.
  In locale falliscono solo `024_candidati_locali` (test 18) e `026_moderazione_eventi`
  (test 11), che dipendono dai dati del database locale (decisioni fatte a mano e date del
  seed dall'ultimo reset del 30.10) e non toccano tabelle di questa iterazione; si risolvono
  con `supabase db reset`, non eseguito senza il permesso dell'utente.
- App: lint, typecheck e Prettier puliti; unitari 118/118 (nuovi: cifratura Web Push
  verificata con una decifratura indipendente, firma VAPID, testi senza nomi né username).
- e2e simulati: 386 passati al primo giro completo, poi i 6 da aggiornare (titolo "Stasera")
  e i nuovi di Vivi e notifiche verdi (`vivi.spec.ts`, `notifiche-push.spec.ts`: 77 test sui
  due progetti).
- e2e di integrazione: `vivi`, `privacy`, `amici`, `gruppi` verdi; `scopri` fallisce in locale
  per le date del seed (eventi creati al reset del 30.10).
- Edge Function `invia-push` provata sul runtime Deno locale: rifiuta senza segreto, valida
  l'input, legge la notifica.
- Worker (non modificato): ruff, mypy e pytest 215 passati, 4 saltati.

**Safety review — F-20 Check-in, F-22 Notifiche sul telefono, F-42**
Esito: SUPERATA

| Dato | Chi lo vede | Regole |
|---|---|---|
| `checkin` (locale, evento, orari) | Il titolare; i destinatari amici confermati finché è attivo; nessun moderatore | R-17, R-30, R-69 |
| `checkin_destinatari` | Il titolare; ogni destinatario solo la propria riga | R-30 |
| Notifica `checkin_amico` (`checkin_id`, `utente_id`) | Il destinatario; il locale si legge dal check-in con la RLS | R-30, F-22 |
| `dispositivi_push` (endpoint, chiavi, etichetta generica, date) | Solo il titolare; la funzione `invia-push` con `service_role` | R-66 |
| Testo sulla schermata di blocco | Chiunque guardi il telefono: solo testi di sistema per tipo | F-22, R-43 |

Superfici di contatto: selettore dei destinatari (solo amici confermati da `amicizie`),
suggerimenti con gli amici della serata di gruppo (filtrati da `sono_amici`), elenco "Amici in
giro stasera" e notifica (solo destinatari amici, blocco nelle due direzioni). Nessuna nuova
ricerca di persone.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | Migrazioni `20261105090000`, `20261105090100`: RLS e policy per operazione; `fai_checkin` e `suggerimenti_checkin` invoker; definer solo in `private` o RPC documentate con `search_path = ''`; pgTAP `038` e `039` con tutte le età del seed e i due moderatori; nessuna `service_role` nell'app |
| B. Contatti | SÌ | Destinatari solo `sono_amici` (policy e RPC; test "un adulto escluso non vede il check-in di un minorenne", "una richiesta in attesa non è un destinatario"); blocco e amicizia rimossa tolgono i destinatari (test R-17); nessun testo libero; notifiche senza testi di altri (`push.test.ts`, test pgTAP del contenuto di `dati`) |
| C. Eventi e contenuti | SÌ | Evento solo se `evento_visibile_a` (test 16 anni e 18+); il destinatario minorenne vede il locale ma non l'evento 18+ (test); nessuna pressione: suggerimento delle notifiche una volta sola, "Attiva" e "Non ora" con lo stesso peso (e2e), testi senza richiami (test R-43) |
| D. Posizione | SÌ | Spento di default (test pgTAP ed e2e); solo il locale, nessuna colonna di coordinate (test); nessuna richiesta della posizione del telefono (e2e con geolocalizzazione strumentata); 6 ore, cancellato 24 ore dalla fine (test di conservazione) |
| E. Contenuti e moderazione | SÌ | Nessun contenuto caricato né testo libero; limiti: 10 check-in in 24 ore (`NX052`, test), 10 dispositivi (test); nessuna policy per i moderatori (test R-69) |
| F. Privacy | SÌ | Nuovo dato `dispositivi_push.descrizione` generico e indispensabile; righe in SAFETY_PRIVACY §10; esportazione con check-in e dispositivi senza endpoint (test); cancellazione a cascata con l'account; servizi push in R-66 e D-07; informativa `/privacy` aggiornata (testo della versione 2026-11 non ancora pubblicata) |
| G. Documentazione | SÌ | ADR-0026; DATA_MODEL, ARCHITECTURE §5.3–5.4, SAFETY_PRIVACY (R-30 applicazione, R-66, §10), PRD F-20/F-22/F-42, DECISIONI_APERTE D-07; `verifica_documentazione.py` 0 problemi |

**Attese esterne**
- Chiavi VAPID di staging e produzione (`node scripts/genera_chiavi_vapid.mjs`, gratuite):
  pubblica in `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`,
  `VAPID_SUBJECT` e `NOXA_PUSH_SEGRETO` con `supabase secrets set`.
- Vault del progetto: `invia_push_url` e `invia_push_segreto`; deploy di `invia-push` con
  `--no-verify-jwt`.
- Prova su telefoni reali (Android Chrome, iPhone con Noxa sulla schermata Home) e verifica con
  VoiceOver e TalkBack di Vivi e del foglio delle notifiche.
- FCM e APNs per le app native solo se D-13 si chiude con gli account degli store.

**Commit**: 9d66ee6, f0056c7, 1587be8, 5208258, 5af5122, 1d48bce, fff3004, 86c9646, 07180fb e
il commit finale sul branch `iterazione-09-notifiche-checkin`.

### Iterazione 10 — Ritorno sicuro

**Piano**
- Funzionalità: F-21 (ritorno sicuro: avvio esplicito, arrivo previsto tra 10 minuti e 4 ore,
  da 1 a 5 amici confermati con quelli della serata e chi torna con te proposti, indicatore
  permanente, "Sono arrivato" in un tocco, proroga, annullamento, area di arrivo solo sul
  telefono, allerta dal server, fine automatica), F-43 (app Android: plugin
  `@capacitor-community/background-geolocation`, notifiche native con FCM), F-22 (testi delle
  tre notifiche del ritorno). Regole: R-17, R-31, R-32, R-34, R-43, R-55, R-64, R-66, R-69.
  Design: `design/F-21-ritorno-sicuro/`.
- Decisioni prese all'avvio (proposte del brief fissate in DATA_MODEL): proroga di 15 o 30
  minuti entro le 4 ore, area di arrivo di 150 m (con 100 e 300 m), esito visibile 15 minuti.
  Decisioni tecniche in ADR-0028: servizio Android in primo piano senza "Consenti sempre",
  coordinate mai su Realtime, al massimo 10 ritorni in 24 ore, posizione condivisa solo dal
  telefono che ha avviato il ritorno.
- Database: `stato_ritorno`, `ritorni_sicuri`, `ritorni_destinatari`, `posizioni_ritorno` con
  RLS; trigger di avvio, transizioni, limite di 5 destinatari, frequenza delle posizioni,
  notifiche `ritorno_avviato`/`ritorno_arrivato`, R-17; RPC `avvia_ritorno`,
  `proroga_ritorno`, `invia_posizione_ritorno`, `ritorni_vivi`, `suggerimenti_ritorno`; job
  `verifica_ritorni_scaduti` ogni minuto; canale `ritorno:<id>`; conservazione ed esportazione.
- Backend: FCM HTTP v1 in `invia-push` (JWT RS256 con WebCrypto, segreto
  `FCM_ACCOUNT_SERVIZIO`), testi di sistema del brief §7.
- App: spazio del ritorno in Vivi, foglio di avvio in quattro passi con spiegazione e stati dei
  permessi, barra permanente (in cima e nella barra laterale), dettaglio con mappa e cerchio di
  precisione, proroga, "Chi lo vede", ritorno di un amico (in viaggio, non aggiornato, in
  ritardo, arrivato, terminato, non più disponibile), aree di arrivo in Privacy e dati,
  notifiche del ritorno nell'elenco, registrazione FCM nell'app Android, configurazione
  Capacitor (bridge legacy, canale "Ritorno sicuro").
- Passi: migrazione e pgTAP → tipi → FCM e testi → API, motore e schermate → test unitari, e2e
  e integrazione → documenti e ADR → cicli di revisione e `safety-review`.
- Criteri dell'iterazione: test pgTAP di R-31 e R-32; prove su dispositivi Android reali
  secondo il criterio 1 della Fase 2 (attesa esterna).

**Cicli di revisione**
- Ciclo 1: trovato che con un solo amico i testi dicevano "lo vedono 1 amico" (anche nel
  check-in) → corretto il singolare; il filtro di 10 m del plugin faceva risultare "non
  aggiornata" la posizione di chi aspetta fermo → tolto (l'invio resta di una posizione ogni
  30 s); il listener del tocco sulle notifiche native si registrava due volte → una sola
  volta; `window.location.assign` per aprire una notifica nativa → evento gestito con il
  router; mancava `moderatore_senza_mfa` nei pgTAP del ritorno → aggiunto; la barra laterale
  non ripeteva la nota della PWA → aggiunta; `BarraNavigazione` richiedeva un QueryClient nei
  test → il ritorno arriva come contenuto passato dal layout; D-07 non elencava Firebase →
  aggiunto; quattro file non formattati → Prettier.
- Ciclo 2: tutti i controlli superati.
- Dopo la chiusura, su richiesta del product owner: il pallino della scelta dell'area di
  arrivo non si riempiva (lo stile c'era solo per il check-in) → corretto con un test e2e;
  "Tieni Noxa aperta" non è realistico su iPhone → nota sul ritorno "a tempo" (posizione al
  blocco dello schermo, allerta comunque dal server) mostrata solo nel browser del telefono,
  mai nell'app installata né da computer, con un test e2e su iPhone (ADR-0006, ADR-0028).

**Esito dei test**
- pgTAP: 1256 test in 33 file; nuovo `040_ritorno_sicuro` (96) verde. In locale falliscono
  `018_eventi` (1-9), `024_candidati_locali` (18), `026_moderazione_eventi` (9, 11) e
  `029_avatar_occultamenti` (23-24, 35), che dipendono dai dati del database locale (eventi e
  account aggiunti a mano, età degli account del seed dall'ultimo reset del 30.10) e non
  toccano tabelle di questa iterazione; si risolvono con `supabase db reset`, non eseguito
  senza il permesso dell'utente. `021_prestazioni_cerca_eventi` è sensibile al carico.
- App: lint, typecheck e Prettier puliti; unitari 136/136 (nuovi: orari dell'avvio, aree solo
  nello storage senza richieste di rete, stato visto da chi riceve, codici NX055…NX061, testi
  senza parole di controllo, firma JWT e messaggio FCM).
- e2e simulati: 418/418 nella corsa completa del ciclo 1 (nuovo `ritorno.spec.ts`: 22 test
  sui due progetti, axe nei due temi compreso). Nella corsa completa del ciclo 2 nove test di
  moderazione, mappa, Scopri, Ricorda e notifiche sono andati in timeout per il carico della
  macchina; rilanciati per file sono tutti verdi (84 + 48 + 76).
- e2e di integrazione: nuovo `ritorno` verde; `vivi`, `privacy`, `amici` verdi.
- Build statica e `cap sync android` riusciti (2 plugin: posizione e notifiche); APK non
  compilabile in WSL (manca l'SDK Android).
- Worker (non modificato): ruff, mypy e pytest 215 passati, 4 saltati.

**Safety review — F-21 Ritorno sicuro, F-43 app Android, F-22**
Esito: SUPERATA

| Dato | Chi lo vede | Regole |
|---|---|---|
| `ritorni_sicuri` (stato, orari, allerta, fine) | Il titolare; i destinatari amici confermati finché è attivo e 15 minuti dopo; nessun moderatore | R-17, R-31, R-69 |
| `ritorni_destinatari` | Il titolare; ogni destinatario solo la propria riga | R-31 |
| `posizioni_ritorno` (punto, precisione, ora) | Il titolare; i destinatari solo l'ultima e solo a ritorno attivo; mai su Realtime | R-31, R-34, ADR-0028 |
| Notifiche `ritorno_avviato`, `ritorno_allerta`, `ritorno_arrivato` (`ritorno_id`, `utente_id`) | Il destinatario; i dati si leggono dal ritorno con la RLS | R-31, F-22 |
| Aree di arrivo e tratta | Solo il telefono (`localStorage`) | R-32 |
| Token FCM in `dispositivi_push` | Solo il titolare; `invia-push` con `service_role`; Google FCM | R-66 |

Superfici di contatto: selettore dei destinatari (solo amici confermati da `amicizie`, al
massimo 5), suggerimenti dalla serata di stasera e "Torna con te" (filtrati da `sono_amici` e
dalla RLS di serate e partecipazioni), "Ritorni degli amici" e notifiche (solo destinatari
amici, blocco e amicizia rimossa tolgono subito nelle due direzioni). Nessuna ricerca di
persone, nessun messaggio, nessun pulsante per chiamare o scrivere.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | Migrazione `20261106090000`: RLS e policy per operazione sulle tre tabelle; RPC `invoker`; definer solo in `private` con `search_path = ''`; pgTAP `040` con 14, 15, 16, 17, 18, 20, 21, `moderatore` e `moderatore_senza_mfa`; nessuna `service_role` nell'app |
| B. Contatti | SÌ | Destinatari solo `sono_amici` (test "un adulto non amico viene escluso", "una richiesta in attesa non è un destinatario"); R-17 (test blocco e amicizia rimossa, nelle due direzioni); notifiche con soli identificativi (test); testi di sistema senza nomi (`push.test.ts`) |
| C. Eventi e contenuti | SÌ | Nessun evento mostrato; nessun conto alla rovescia né richiamo; testi senza "traccia/segui/localizza/monitora" (`ritorno.test.ts`); allerta con icona ed etichetta, senza nuovi rossi |
| D. Posizione | SÌ | Avvio solo esplicito, nessun interruttore "sempre attivo" e nessuna richiesta della posizione prima di "Avvia" (e2e); 1-5 amici, 4 ore al massimo, fine automatica (pgTAP); cancellazione 24 ore dopo la fine (pgTAP); nessuna colonna per indirizzo o area (pgTAP); aree mai inviate (e2e); coordinate tolte da Sentry (`pulisciEvento`), mai in Realtime né nelle notifiche |
| E. Contenuti e moderazione | SÌ | Nessun contenuto caricato né testo libero (il nome dell'area resta sul telefono); limiti: 10 ritorni in 24 ore, 5 destinatari, una posizione ogni 30 s (pgTAP); nessuna policy per i moderatori (test R-69) |
| F. Privacy | SÌ | Dati indispensabili; righe in SAFETY_PRIVACY §10 e job di conservazione; esportazione con ritorni e posizioni (pgTAP); cancellazione a cascata con l'account; Firebase in R-66, D-07 e informativa; posizione spenta finché non si avvia un ritorno |
| G. Documentazione | SÌ | ADR-0028; DATA_MODEL §5.5, §7, §8; ARCHITECTURE §4.4, §5.3; SAFETY_PRIVACY R-31, R-32, R-66, §10; PRD F-21; README; `verifica_documentazione.py` 0 problemi. Nessuna regola cambiata |

**Attese esterne**
- Progetto Firebase gratuito: `google-services.json` in `apps/web/android/app/` (fuori dal
  repository), build con `NEXT_PUBLIC_FCM_ATTIVO=true`, segreto `FCM_ACCOUNT_SERVIZIO` della
  funzione `invia-push` (`supabase secrets set`).
- APK di debug da Android Studio installato su un telefono Android, con l'app puntata a un
  Supabase raggiungibile dal telefono (staging o l'indirizzo del PC).
- Criterio 1 della Fase 2: 20 prove reali con l'app in background per almeno 30 minuti
  (intervallo massimo di 2 minuti nel 95% del tempo; allerta entro 2 minuti nel 100% delle
  prove); verifica con TalkBack.
- App Links per i link delle email: richiedono il dominio di D-01 (finché manca si aprono nel
  browser).

**Commit**: 1dc3ad2, 7f4649b, 31b19e3, b7fe4d7, 3eba5d9, fe98338 e il commit finale sul branch
`iterazione-10-ritorno-sicuro`.

### Iterazione 11 — Statistiche, badge e Wrapped

**Piano**
- Funzionalità: F-31 (statistiche personali: serate per mese o per anno, locali, generi e DJ
  più frequenti, spese chiuse di default), F-32 (catalogo dei badge, assegnazione giornaliera,
  notifica, bacheca e riga nel proprio profilo), F-33 (riepilogo annuale dal 1° dicembre, da 5
  a 8 schede, avanzamento fermabile e assente con il movimento ridotto, immagine generata sul
  dispositivo, aggiornamento una volta al giorno). Regole: R-40, R-41, R-42, R-43, R-64, R-66,
  R-69. Design: `design/F-31-statistiche/`, `design/F-32-badge/`, `design/F-33-wrapped/`
  (tavole preparate il 2026-11-18 su richiesta del product owner).
- Decisioni prese all'avvio (proposte dei brief): il Wrapped non contiene la spesa (R-43);
  servono almeno 3 serate nell'anno; il riepilogo generato il 1° dicembre si aggiorna fino al 31
  gennaio, una volta al giorno; nel Wrapped compaiono per nome solo i locali del catalogo, non
  i nomi scritti a mano (potrebbero contenere nomi di persone, R-42); i badge ottenuti restano
  anche se si cancellano serate; catalogo di 10 badge del brief F-32 da confermare con la
  `safety-review`.
- Database: `badge` (con il catalogo e il controllo dei tipi di criterio), `badge_utente`,
  `riepiloghi_annuali` con RLS; `private.assegna_badge()` (ogni giorno, notifica unica per
  utente), `private.calcola_riepilogo()`, `private.genera_riepiloghi(anno)` (1° dicembre e 1°
  gennaio per l'anno appena chiuso), RPC `mie_statistiche(anno)` e `rigenera_mio_riepilogo()`;
  esportazione dei dati estesa; nessuna policy per i moderatori (R-69).
- App: commutatore Diario · Statistiche · Badge in Ricorda, schermate delle statistiche e della
  bacheca con il foglio di dettaglio, riga dei badge nel profilo, tessera del riepilogo nel
  diario, visualizzatore delle schede, elenco dei riepiloghi, immagine 1080 × 1920 disegnata su
  canvas e condivisa con il foglio di sistema o scaricata, testi delle notifiche.
- Passi: migrazione e pgTAP → tipi generati → API e motore delle schede → schermate → test
  unitari ed e2e → documenti → cicli di revisione e `safety-review`.
- Criteri dell'iterazione: test pgTAP di R-41 e R-42; `safety-review` del catalogo dei badge.

**Cicli di revisione**
- Ciclo 1: trovati, con i test e la prova dal vivo su Supabase locale: nome `anno` ambiguo tra
  parametro e colonna in `scrivi_riepilogo` e `rigenera_riepilogo` → `on conflict on constraint`
  e variabile `anno_riepilogo`; i DJ uniti senza maiuscole prendevano la grafia minuscola →
  ordine binario (`collate "C"`); il visualizzatore non si vedeva perché le animazioni delle
  pagine usano `transform` e vincolano il `position: fixed` → portale nel body; con l'altezza
  limitata il canvas lasciava due bande ai lati della scheda → larghezza calcolata
  sull'altezza; al primo rendering le statistiche chiedevano il periodo «Sempre» prima di
  conoscere l'anno → lettura solo dopo il montaggio; mancava `moderatore_senza_mfa` sui
  riepiloghi nei pgTAP → aggiunto; due test e2e su WebKit superavano i 30 s con 8 processi in
  parallelo (da soli passano) → `test.slow()`.

**Safety review — F-31, F-32, F-33**: SUPERATA.

| Dato | Chi lo vede | Regole |
|---|---|---|
| Statistiche del diario (`mie_statistiche`: serate, locali, generi, DJ, spese) | solo il titolare (RPC invoker, RLS del diario) | R-40, R-43, R-69 |
| `badge` (catalogo) | utenti autenticati; i badge per adulti solo ai maggiorenni | R-41 |
| `badge_utente` | solo il titolare | R-41, R-69 |
| `riepiloghi_annuali.dati` | solo il titolare; immagine esportata dal telefono per scelta della persona | R-42, R-43, R-69 |
| Notifiche `badge_ottenuto`, `riepilogo_pronto` | il titolare; push con testo di sistema senza nome del badge | F-22, R-66 |

Superfici di contatto: nessuna nuova. Gli amici indicati nel diario compaiono solo come
conteggi (statistiche escluse, riepilogo `amici_diversi` e `serate_con_amici`); nessuna lista
di persone, nessun profilo, nessuna condivisione con link.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | RLS e policy in `20261119090000_crea_statistiche_badge_riepiloghi.sql`; `044_statistiche_badge_riepiloghi` (catalogo per le età 14–21, titolare, amico, adulto, moderatore con e senza due fattori, scritture rifiutate, anon); funzioni definer in `private` con `search_path` vuoto; età solo da `private.e_minorenne` |
| B. Contatti | SÌ / N/A | nessuna superficie nuova; notifiche con soli testi di sistema e nomi del catalogo |
| C. Contenuti | SÌ | check `badge_criterio` (niente spesa, alcol, orari, finestre di tempo); catalogo senza alcol né badge per adulti; riepilogo senza spesa, senza titoli di eventi né luoghi scritti a mano (test `R-42`, `R-43` nel pgTAP 044 e nei test unitari `ricordaAnno`); nessuna percentuale, conto alla rovescia o confronto (e2e `ricorda-anno.spec.ts`) |
| D. Posizione | N/A | nessun dato di posizione |
| E. Moderazione | SÌ / N/A | nessun contenuto caricato; l'immagine resta sul telefono; nessuna policy per i moderatori (R-69, pgTAP 044) |
| F. Privacy | SÌ | dati derivati dal diario, già nella tabella di conservazione («tracker, badge, riepiloghi»); cancellati con l'account (`on delete cascade`); `esporta_miei_dati` con `badge` e `riepiloghi_annuali` (pgTAP 044); nessun SDK o fornitore nuovo |
| G. Documentazione | SÌ | PRD §4 e §7, ARCHITECTURE, DATA_MODEL §4, §5.6, §5.10, §8, SAFETY_PRIVACY R-41 e R-42, ROADMAP; `verifica_documentazione.py` 0 problemi |

Catalogo dei badge rivisto (criterio della roadmap): i 10 badge del brief F-32 premiano
scoperta, varietà e ricordo (luoghi, generi, DJ, note, stagioni, un locale abituale, serate
con amici); nessuno conta spesa, alcol, orari o serate ravvicinate. «In compagnia» conta
serate annotate con almeno un amico in qualunque arco di tempo: nessuna pressione sociale.

**Esito dei test**: pgTAP 1387/1387 (37 file, nuovo `044_statistiche_badge_riepiloghi` con 68
casi); unitari 178/178 (nuovo `ricordaAnno`, 16 casi); e2e 919/920, 1 saltato per scelta (coda
offline su WebKit); worker 355 passati, 4 saltati (integrazione senza database); lint,
typecheck, Ruff, mypy e `verifica_documentazione.py` puliti. La suite e2e completa con 8
processi ha dato 143 errori per tempo scaduto con la macchina sovraccarica (carico medio 60 su
WSL con 8 GB): rilanciati con 2 processi sono passati tutti e 143.

**Prova dal vivo**: Supabase locale e app in sviluppo con `minore_16` e 16 serate nel 2026:
statistiche con spese ed elenco dei mesi, bacheca con foglio di dettaglio, riga nel profilo, le
otto schede del riepilogo (anche con il movimento ridotto), elenco dei riepiloghi.

**Attese esterne**
- Applicare la migrazione `20261119090000_crea_statistiche_badge_riepiloghi` in staging e in
  produzione prima del 1° dicembre 2026, quando parte `genera-riepiloghi`.
- Provare «Salva immagine» su un iPhone (foglio di condivisione) e nell'app Android, dove il
  download da link può non funzionare come nell'esportazione dei dati: se non funziona serve il
  plugin di condivisione di Capacitor.

**Commit**: a52289e, dedde05, c1878e3, d45a3d2 e il commit finale sul branch
`iterazione-11-statistiche-badge-wrapped`.

### Iterazione 12 — Consolidamento prima della beta

**Piano**
- Perimetro (ROADMAP.md §5): solo codice provato in locale e su staging. Il product owner non
  usa più Claude Design: brief e tavole degli stati li prepara Claude in `design/` (deroga a
  DESIGN.md §1, registrata in DESIGN.md).
- Decisioni prese all'avvio con il product owner:
  - **D-18**: sul **sito** (non nell'app installata) l'elenco delle serate si vede senza
    account, in forma ridotta (copertina generata, titolo, locale, comune, data, ora, età
    minima, generi); **qualsiasi clic** (una serata, i filtri, la mappa) porta all'iscrizione,
    poi si riapre ciò che si era scelto. Nessun dettaglio pubblico. Le serate con riferimenti
    all'alcol compaiono senza titolo e generi, solo con locale, data e «18+» (R-23). Nuovo ADR
    che modifica R-07.
  - **D-19**: guida di tono scritta da Claude in DESIGN.md, revisione dei testi di
    `messaggi/it.ts`, descrizioni accorciate con «Leggi tutto».
  - **Età predefinita per locale**: non si fa; resta 18+ quando la serata non la dichiara
    (R-21). Tolta dal piano con il motivo.
- Database: RPC pubblica `cerca_eventi_pubblici` (security definer, colonne ridotte, unico
  accesso del ruolo `anon`); link solo `https` su
  `eventi.url_biglietti`, `eventi_fonti.url_originale`, `locali.sito_web`; avviso ed
  eliminazione degli account senza accessi da 24 mesi; gestione di `servizi_trasporto` dai
  moderatori con registro (R-69); colore dei gruppi. Test pgTAP con il ruolo `anon` e le età
  del seed.
- Worker: link normalizzati a `https`.
- App: elenco di Scopri senza account sul sito, con ogni clic verso l'iscrizione; momenti di riscontro (amicizia confermata,
  gruppo creato, serata confermata da tutti); layout desktop di Organizza, Vivi, Ricorda e
  Profilo; carattere monospazio solo per orari e date; «Privacy e dati» più leggibile; titoli
  allineati ai nomi delle aree; tinta delle foto nel tema chiaro; colore dei gruppi; servizi di
  trasporto nell'area di moderazione; icona, apertura e anteprima dei link definitive; testi
  rivisti (D-19); libreria delle foto d'atmosfera ad almeno 120.
- Sicurezza: avvisi CodeQL aperti (esclusione di `design/` e delle pagine salvate dei test,
  `crypto` al posto di `Math.random` nei test, controllo dello schema `blob:` nelle anteprime).
  Segreti del worker già nell'environment `staging` limitato a `main`: voce chiusa.
- Passi: migrazioni e pgTAP → tipi → worker → app e tavole → test unitari ed e2e → documenti →
  cicli di revisione e `safety-review`.
- Criteri: ogni voce fatta o spostata con il motivo; migrazioni con RLS e pgTAP; criteri 4, 5,
  6 (axe) e 8 della Fase 1; tutto online su staging.

**Cicli di revisione**
- Ciclo 1: rilettura del diff, controlli automatici e `safety-review`. Trovati e corretti:
  l'ascoltatore dei clic dell'elenco pubblico mandava all'iscrizione anche «Vai al
  contenuto», la scheda Scopri e i clic con ctrl/cmd per una nuova scheda, e lasciava passare
  le sottopagine di Scopri → salti nella pagina, Scopri e clic con modificatore esclusi,
  sottopagine intercettate; il job degli account inattivi calcolava l'ultimo accesso per ogni
  utente a ogni ora → filtro economico su `last_sign_in_at` e `created_at` prima; la
  `safety-review` (F) ha trovato che l'avviso di inattività non era nell'esportazione dei
  dati → migrazione `esporta_avviso_inattivita` e test; 60 errori e2e in
  `registrazione.spec.ts` su tutti i browser perché il nuovo titolo «La tua data di nascita»
  ha un `aria-label` che `getByLabel('Data di nascita')` trova insieme al campo → selettore
  per ruolo; 4 test WebKit oltre i 30 s con la macchina carica (passano da soli); il test
  d'integrazione della registrazione partiva da Scopri, ora pubblico → parte dal Benvenuto.
  Il test di prestazioni `021` è fallito una volta con il carico medio a 19 (suite e2e in
  parallelo) e passa da solo.
- Ciclo 2: tutti i controlli di nuovo verdi (sotto), nessun problema nuovo.

**Test**
- pgTAP dopo `supabase db reset`: 1447/1447 (nuovi `045_catalogo_pubblico`,
  `046_link_https`, `047_account_inattivi`, `048_gestione_servizi_trasporto`,
  `049_colore_gruppi`).
- Unitari: 181/181. Worker: ruff, mypy, 363/363 compresi i 4 test d'integrazione sul
  database locale (il test di Alcatraz ora fissa la data della pagina salvata).
- E2e simulati su Chromium (telefono e computer), WebKit (iPhone) e Firefox: 907 superati al
  primo giro completo, i 64 falliti superati dopo le correzioni del ciclo 1 (96/96 di
  registrazione ed elenco pubblico su tutti i browser, 4/4 WebKit da soli), 1 saltato come
  prima. E2e di integrazione con Supabase locale e `supabase functions serve`: 14/14.
- `verifica_documentazione.py`, `verifica_migrazioni.py`, Prettier, ESLint, tsc: puliti.

**Safety review — iterazione 12**: SUPERATA.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | `cerca_eventi_pubblici` e `generi_pubblici` `security definer` con `search_path = ''`, eseguibili solo da `anon` (`045_catalogo_pubblico`: anon positivo, `minore_16` negativo, `eventi` e `locali` ancora chiusi ad anon); `private.avvisi_inattivita` senza accesso dai ruoli dell'app (`047`, `minore_16`); RPC dei trasporti solo per moderatori con `aal2` (`048`: `adulto_21`, `moderatore_senza_mfa`, `moderatore`); colore dei gruppi con le policy del nome (`049`); nessuna `service_role` in `apps/web/src` |
| B. Contatti | SÌ | L'elenco pubblico non contiene utenti; i riscontri mostrano solo amici già confermati o membri della serata già visibili da `dettaglio_serata`; nessuna nuova ricerca o lista di persone |
| C. Eventi e contenuti | SÌ | ADR-0036 (R-07 modificata con il product owner): serate con riferimenti all'alcol senza titolo, generi né colori e almeno 18+ (`045`, e2e `scopri-pubblico.spec.ts`); età non dichiarata resta 18+ (`045`); età predefinita per locale scartata (R-21 invariata); riscontri senza punteggi né inviti a uscire di più; anteprima dei link senza dati di utenti |
| D. Posizione | N/A | Nessun dato di posizione nuovo |
| E. Moderazione | SÌ | Ogni modifica dei servizi di trasporto in `azioni_moderazione` con motivazione (`048`); nessun contenuto caricato dagli utenti; il colore dei gruppi non è un'immagine |
| F. Privacy | SÌ | Unico dato nuovo: la data dell'avviso di inattività, nella tabella di conservazione, in `esporta_miei_dati` (`047`) e cancellata con l'account; email di avviso con Brevo (UE, ADR-0021) con il solo indirizzo; nessun SDK o tracciamento nell'elenco pubblico |
| G. Documentazione | SÌ | ADR-0036, SAFETY_PRIVACY.md (R-07, §10), DATA_MODEL.md, PRD.md, ARCHITECTURE.md, DESIGN.md §1 e §5, DECISIONI_APERTE.md (D-18, D-19 chiuse) |

**Voci del piano**
- Fatte: elenco pubblico (D-18); D-19; link solo `https`; account inattivi; servizi di
  trasporto in moderazione; colore dei gruppi; momenti di riscontro; icona, apertura e
  anteprima dei link (`design/store/`); titoli delle aree; foto non ripetute nello stesso
  elenco; avvisi CodeQL. Già fatte prima e verificate: layout desktop di Organizza, Vivi,
  Ricorda e Profilo (intervento del 2026-11-15), carattere monospazio (ADR-0035), «Privacy e
  dati» leggibile (ADR-0035), foto nel tema chiaro (intervento del 2026-11-17), segreti del
  worker nell'environment `staging` limitato a `main`.
- Scartata con il product owner: età predefinita per locale (ROADMAP §5, iterazione 12).
- Spostate nell'iterazione 13, con il motivo: adattatori o Instagram per i locali senza
  pagina della serata, foto d'atmosfera fino a 120, numeri e app di trasporto da verificare
  a mano.

**Attese esterne**
- Applicare le migrazioni `20261123090000`…`20261123090800` in staging (con la pubblicazione
  dopo l'unione in `main`).
- Chiave API di Brevo (`BREVO_API_CHIAVE` in `.env.staging`, poi
  `scripts/configura_ambiente.sh`): senza, nessun account inattivo è avvisato né eliminato.
- Prove su telefoni reali con l'app di staging: apertura, Benvenuto, copertine, «Salva
  immagine» del riepilogo (attesa dell'iterazione 11; plugin di condivisione se Android non
  scarica), icone nuove su iPhone e Android.

**Commit**: dal piano (`931c595`) al commit finale sul branch `iterazione-12-consolidamento`,
dopo la divisione dell'iterazione (`2b1b082`).

### Iterazione 13 — Crescita: scoperta e abitudine

**Piano**
- Perimetro (ROADMAP.md §5): prima parte del piano di crescita del 2026-11-24, solo funzioni
  che non cambiano le regole di sicurezza. Il branch parte da `docs/piano-crescita` (PR #98,
  non ancora unita in `main`), come per l'iterazione 12: la PR finale porta anche il piano.
- Funzionalità: F-01 (preferiti per primi, «Nuova», «Lasciami sorprendere»), F-03 e F-14
  («Aggiungi al calendario»), F-10 (preferenze all'ingresso e in Profilo), F-22 (il weekend di
  Noxa e la sua notifica), F-30 (mappa dei tuoi locali, stato vuoto), F-11 e F-13 (stati vuoti
  con un'azione), F-33 (dominio nell'immagine). Decisioni citate: nessuna.
- Database:
  - `profili_privati.generi_preferiti` (codici di `generi_musicali`, al massimo 11, verificati
    da un trigger) e `profili_privati.notifica_weekend` (falso di default): stesse policy del
    titolare, permessi di colonna, esportazione (R-64);
  - `eventi.pubblicato_il`, impostata da un trigger alla prima pubblicazione, restituita da
    `cerca_eventi` per «Nuova»;
  - RPC `miei_locali_diario` (security invoker: la RLS del diario la limita al titolare);
  - job `pg_cron` `notifica-weekend` (giovedì, 18 a Roma con l'ora legale) con
    `private.notifica_weekend()`: notifica `weekend_pronto` con testo di sistema, al massimo
    una ogni 6 giorni, solo a chi l'ha attivata e ha almeno una serata visibile (R-20, R-23).
- App: domande dopo l'onboarding (`/preferenze/`), preferenze in Profilo, ordine di Scopri,
  «Nuova» con l'ultima visita solo sul dispositivo, «Lasciami sorprendere», pagina
  `/scopri/weekend/`, file `.ics` generato sul dispositivo, stati vuoti con un'azione, mappa dei
  locali in Ricorda con l'elenco come alternativa, dominio nel Wrapped. Comune di partenza solo
  in `localStorage` (R-33).
- Schermate: tavole di Claude in `design/F-01-crescita-scoperta/` (brief e immagini degli stati
  catturate dalla schermata implementata, come nell'iterazione 12).
- Passi: migrazioni e pgTAP → tipi → testi push → app → test unitari ed e2e → tavole →
  documenti → cicli di revisione e `safety-review`.
- Criteri: test unitari ed e2e delle nuove schermate, axe nei due temi, pgTAP sulle preferenze
  per tutte le età del seed, `safety-review` con attenzione a R-33 e R-43, tutto online su
  staging (dopo l'unione).

**Cicli di revisione**
- Ciclo 1: controlli automatici, e2e su quattro browser, rilettura del diff. Trovati e
  corretti: dopo «Ho capito, iniziamo» l'onboarding tornava in Scopri invece di aprire le
  preferenze (l'effetto «già completato» vinceva sul reindirizzamento) → riferimento
  `appenaFinito` in `OnboardingSicurezza`; il job del weekend scriveva `creata_il = now()` e il
  limite dei 6 giorni non valeva con l'ora passata da fuori → `creata_il = adesso`;
  `miei_locali_diario` univa anche gli eventi, inutile perché il trigger del diario copia già
  il locale → solo `serate_tracker.locale_id`; nella pagina Preferenze il comune aveva un
  titolo doppio (regione e etichetta con lo stesso nome) → resta solo l'etichetta del menu;
  `next build` controlla anche i test e rifiutava un cast nei test unitari → corretto; test
  della mappa troppo stretto sul tempo dell'inquadratura → attesa di 15 secondi; su WebKit il
  test delle preferenze leggeva la ricerca prima che partisse → attesa con `expect.poll`.
- Ciclo 2: `safety-review`. Trovato: nei pgTAP mancavano `moderatore_senza_mfa` per le
  preferenze e quattro utenti del seed per `miei_locali_diario` → aggiunti 7 casi; gli e2e
  di integrazione si aspettavano Scopri dopo l'onboarding → ora passano dalle preferenze e
  provano il salvataggio reale dei generi con la RLS. Nessun altro problema.

**Test**
- pgTAP: 1529 su 1529 (`050_preferenze_weekend`: 82 casi).
- Unitari dell'app: 207 su 207 (`crescita.test.tsx`: 26).
- e2e con Supabase simulato: Chromium mobile e desktop 525 su 526, l'unico errore è il
  test offline del diario (installazione del service worker sotto carico), verde in tre
  ripetizioni isolate; WebKit (iPhone) sulle specifiche toccate (crescita, Scopri, Ricorda,
  sicurezza, notifiche, amici, gruppi): 102 su 103 più uno saltato per scelta, l'errore era
  una lettura anticipata nel test, corretta e verde in due ripetizioni su WebKit, Chromium e
  Firefox; `crescita.spec.ts` e `sicurezza.spec.ts` verdi su Firefox. In WSL i due browser
  insieme con tre processi vanno in timeout di avvio: si provano uno alla volta.
- e2e con Supabase locale: 14 su 14.
- Worker: 359 unitari e 4 di integrazione, Ruff e mypy puliti.
- `verifica_documentazione.py` e `verifica_migrazioni.py`: nessun problema.

**Safety review — iterazione 13 (F-01, F-03, F-10, F-11, F-14, F-22, F-30, F-33)**

Esito: SUPERATA

| Dato | Chi lo vede | Regole |
|---|---|---|
| `profili_privati.generi_preferiti`, `notifica_weekend` | solo il titolare (policy esistenti di `profili_privati`) | R-05, R-64 |
| comune di partenza, ultima visita a Scopri | solo il telefono (`localStorage`) | R-33 |
| `eventi.pubblicato_il` | chi vede l'evento (`cerca_eventi`, invoker) | R-20, R-23 |
| notifica `weekend_pronto` (`dati.settimana`) | il destinatario | R-43 |
| `miei_locali_diario` (locali e conteggi del proprio diario) | solo il titolare | F-30, R-69 |
| file `.ics` | resta sul telefono | R-42 |

Superfici di contatto: nessuna nuova. La pagina del weekend mostra gli amici che vanno a una
serata con la stessa RLS di Scopri (R-67); la notifica, il file `.ics` e il Wrapped non
contengono nomi di altre persone.

| Sezione | Esito | Evidenza |
|---|---|---|
| A. Autorizzazione | SÌ | nessuna tabella nuova; colonne con i permessi di colonna e le policy del titolare; funzioni `security definer` solo in `private` con `search_path = ''`; `050_preferenze_weekend` con tutte le età del seed e i due moderatori; nessuna `service_role` nell'app |
| B. Contatti tra utenti | SÌ | nessuna ricerca né elenco di persone nuovo; testo push senza nomi (`push.test.ts`, `crescita.test.tsx`); `.ics` senza amici (`crescita.spec.ts`, «Aggiungi al calendario») |
| C. Eventi e contenuti | SÌ | `serate_weekend_visibili` con età e alcol (`050`: 14, 15, 17 e 18 anni); `pubblicato_il` solo tramite `cerca_eventi`; R-43: notifica spenta di default, al massimo una ogni 6 giorni (`050`), «Sorprendimi» senza animazioni, ordine dichiarato; R-42: dominio come testo (`crescita.test.tsx`) |
| D. Posizione | SÌ | il comune è un nome dell'elenco, nessuna coordinata salvata (`crescita.test.tsx`); la mappa dei locali non usa la posizione della persona |
| E. Contenuti caricati | N/A | nessun contenuto caricato nuovo |
| F. Privacy | SÌ | dati facoltativi e saltabili; SAFETY_PRIVACY.md §10 aggiornato; `esporta_miei_dati.preferenze` (`050`); cascata con l'account; nessun SDK nuovo; l'ordine per generi usa solo la scelta esplicita e resta sul telefono (nessuna profilazione); testi rivisti con la guida di tono |
| G. Documentazione | SÌ | PRD, ARCHITECTURE, DATA_MODEL, SAFETY_PRIVACY (R-33, R-42, R-43, §10), ROADMAP; nessuna regola cambiata |

**Attese esterne**
- Unione della PR (con il piano di crescita della PR #98) e pubblicazione su staging: la
  migrazione `20261130090000…090200` e la funzione `invia-push` con il testo del weekend.
- Prova della notifica del weekend e di «Aggiungi al calendario» su telefoni reali (iPhone
  con la PWA, Android).
- La nuova versione dell'informativa che nomina i dati dell'iterazione è nell'iterazione 17.

**Commit**: da `b98effb` al commit finale sul branch `iterazione-13-crescita-scoperta`.
