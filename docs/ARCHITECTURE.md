# Architettura

## 1. Panoramica

Noxa è composta da tre blocchi:

1. **App client**: un solo codice Next.js + TypeScript + Tailwind compilato come **export
   statico**, distribuito come PWA sul web e come app iOS e Android tramite Capacitor
   (ADR-0001).
2. **Backend Supabase** (regione UE, ADR-0002, ADR-0012): Postgres + PostGIS con Row Level
   Security come unico punto di autorizzazione, Auth, Storage, Realtime, Edge Functions e
   `pg_cron`. Badge e riepiloghi annuali sono calcolati da funzioni SQL nel database, così i
   dati del tracker non escono mai da Postgres.
3. **Worker** Python (FastAPI + Playwright, in Docker) per raccolta eventi, analisi dei flyer
   e deduplicazione (ADR-0003).

Non esiste un backend applicativo proprio tra app e database: l'app parla direttamente con
Supabase usando la chiave pubblica `anon` e il JWT dell'utente; ogni accesso è filtrato
dalla RLS. La logica che non può stare in una policy si trova in funzioni SQL (RPC), in
Edge Functions (per i segreti di terze parti) o nel worker (per i lavori lunghi).

## 2. Diagramma di contesto

```mermaid
flowchart LR
    subgraph Utenti
        U[Utente 14-25<br/>iOS · Android · PWA]
        M[Moderatore<br/>web + 2FA]
    end

    subgraph Client["App Noxa (Next.js export statico)"]
        PWA[PWA + service worker]
        CAP[Capacitor iOS / Android<br/>plugin nativi]
    end

    subgraph Supabase["Supabase (UE)"]
        AUTH[Auth]
        PG[(Postgres + PostGIS<br/>RLS)]
        ST[Storage]
        RT[Realtime]
        EF[Edge Functions]
        CRON[pg_cron]
    end

    subgraph Worker["Worker Python (GitHub Actions, ADR-0021)"]
        RUN[Esecutore job]
        API[FastAPI<br/>salute e admin]
    end

    subgraph Esterni["Servizi esterni"]
        SITI[Siti dei locali]
        IG[Instagram Graph API]
        CL[Claude API]
        PUSH[FCM / APNs / Web Push]
        SEN[Sentry UE]
    end

    U --> PWA
    U --> CAP
    M --> PWA
    PWA & CAP -->|JWT utente| AUTH
    PWA & CAP -->|PostgREST + RLS| PG
    PWA & CAP --> ST
    PWA & CAP <-->|WebSocket| RT
    PWA & CAP --> EF
    CRON --> PG
    PG -->|webhook su notifiche| EF
    EF --> PUSH
    RUN -->|ruolo noxa_worker| PG
    RUN --> ST
    RUN --> SITI
    RUN --> IG
    RUN --> CL
    PWA & CAP & RUN --> SEN
```

## 3. Componenti

### 3.1 App client (`apps/web`)

| Aspetto | Scelta |
|---|---|
| Framework | Next.js (App Router) con `output: 'export'`: niente rendering lato server, Route Handlers o Server Actions (ADR-0001). |
| Routing | Route statiche; i dettagli usano parametri di query (`/evento?id=…`, `/gruppo?id=…`) perché l'export statico non genera pagine per identificativi dinamici. Il service worker ignora i parametri quando cerca una pagina nella cache. Le aree richiedono un account: senza sessione l'app porta al Benvenuto (R-07). Eccezione sul sito (non nell'app installata, `Capacitor.isNativePlatform()`): `/scopri/` senza sessione mostra l'elenco pubblico (`ScopriPubblico`, RPC `cerca_eventi_pubblici` con la sola chiave `anon`) e un ascoltatore dei clic porta ogni link interno all'iscrizione, ricordando la pagina scelta (ADR-0036). |
| Dati | `@supabase/supabase-js` con tipi generati (`src/lib/database.types.ts`); TanStack Query per cache, retry e stato offline; validazione dei dati in ingresso e uscita con Zod. |
| Stile | Tailwind con design token generati da Claude Design (ADR-0011, [DESIGN.md](DESIGN.md)). |
| Mappe | MapLibre GL JS con la basemap Protomaps (stili `dark` e `light` personalizzati con i design token) in un file PMTiles servito, insieme a font e icone, dal bucket `mappe` in locale e da Cloudflare R2 in staging e produzione: nessuna richiesta a servizi di mappe esterni (ADR-0016, ADR-0021). |
| Nativo | Capacitor: geolocalizzazione in background (`@capacitor-community/background-geolocation`, ADR-0027), notifiche push, fotocamera, condivisione, preferenze sicure per l'area di arrivo (R-32). |
| PWA | Manifest e service worker (Workbox): cache dell'app shell e dei dati in sola lettura (PRD §5 Offline). |
| Organizzazione | `src/features/<area>/` (scopri, organizza, vivi, ricorda, account, moderazione) con componenti, hook, query e test della funzionalità; `src/components/ui` per i componenti del design system. |

### 3.2 Supabase

| Servizio | Uso |
|---|---|
| Postgres + PostGIS | Tutte le tabelle di [DATA_MODEL.md](DATA_MODEL.md) e le RPC elencate in DATA_MODEL.md §5.10 (ricerca eventi e utenti, codici invito, moderazione, metriche). |
| Auth | Email e password (almeno 10 caratteri) con verifica, CAPTCHA (Cloudflare Turnstile, ADR-0020), protezione dalle password compromesse, MFA TOTP obbligatoria per i moderatori (R-06); hook "before user created" per il controllo dell'età (§4.1); modelli delle email in italiano. |
| Storage | Bucket `avatar`, `flyer-caricati`, `flyer-pubblicati`, `immagini-locali` (foto dei locali, ADR-0018), `mappe` (DATA_MODEL.md §6). |
| Realtime | Postgres Changes per le notifiche; Broadcast privato con avvisi senza dati per gruppi, serate, Vivi e ritorno sicuro (ADR-0024, ADR-0028). |
| Edge Functions (Deno) | `invia-push` (ADR-0026: Web Push VAPID con contenuto cifrato e testi di sistema, chiamata dal webhook `private.invia_push` con `pg_net` e un segreto condiviso; FCM HTTP v1 per l'app Android con l'account di servizio nel segreto `FCM_ACCOUNT_SERVIZIO` (ADR-0027; senza il segreto i dispositivi Android si saltano) e APNs per iOS se D-13 si chiude), `elimina-account` (ADR-0025: chiama `elimina_mio_account` con il JWT dell'utente e usa `service_role` solo per cancellare i file della foto profilo). L'esportazione dei dati è la RPC `esporta_miei_dati`. |
| `pg_cron` | Job di DATA_MODEL.md §8, compresi il calcolo dei badge e dei riepiloghi annuali con funzioni SQL. |

### 3.3 Worker (`services/worker`)

| Modulo | Responsabilità |
|---|---|
| `coda` | Prelievo dei job con `select … for update skip locked`, lease (`bloccato_fino`, 10 minuti), recupero dei job con lease scaduto, retry con backoff esponenziale (massimo 5 tentativi), idempotenza per `tipo` + chiave del payload. L'esecutore (`EsecutoreCoda`) accede alla tabella tramite il protocollo `ArchivioJob`, verificabile senza database e sostituibile se la coda dovesse uscire da Postgres. Il worker non pianifica nulla: l'unico scheduler è `pg_cron` (ADR-0003). |
| `coda_postgres` | `ArchivioJob` su `coda_job`: prelievo con `for update skip locked`, un solo job in esecuzione per dominio (`chiave_concorrenza`, con indice unico), completamento, rinvio e fallimento. |
| `fonti` | `ClientHttpConforme` (`fonti/http.py`: user agent, robots.txt, intervallo per dominio, limite di pagine, cache condizionale, 5 MB per risposta; l'unico modulo che usa httpx, verificato da `test_architettura.py`); adattatori `sito_jsonld` e `instagram_business_discovery` nel registro `fonti/registro.py` (EVENT_INGESTION.md §4); strumenti `bootstrap_locali`, `prova` e `salva_fixture`. |
| `flyer` | Prompt, schema Pydantic ed estrazione con Claude API (ADR-0007). |
| `normalizzazione` | Modello Pydantic dello schema evento v1 (verificato in CI contro `packages/schemas/evento.schema.json`), date nel fuso di Milano, età minima, riferimenti all'alcol, generi, regole di validazione e impronta dei grezzi. |
| `dedup` | Normalizzazione dei titoli, confronto fuzzy con rapidfuzz, decisione e fusione (ADR-0009), golden set in `tests/dati/dedup_golden.jsonl`. |
| `raccolta` | Gestori dei job `esegui_fonte` e `deduplica_grezzo` (`pipeline.py`) dietro il protocollo `ArchivioRaccolta`, con l'implementazione Postgres in `postgres.py`; una transazione per ogni evento raccolto. |
| `api` | FastAPI con i soli endpoint interni `GET /salute` (liveness) e `GET /pronto` (readiness: database raggiungibile), usati dal healthcheck di `docker compose` in locale; il worker non è raggiungibile da internet. I comandi di amministrazione (per esempio "esegui ora una fonte") passano da RPC che inseriscono job in `coda_job`. Nel lifespan dell'applicazione avvia `CODA_CONCORRENZA` esecutori della coda (in locale). In staging e produzione il workflow `worker.yml` di GitHub Actions avvia la stessa immagine in modalità a esaurimento: svuota la coda, al massimo per 10 minuti, e termina (ADR-0021); se all'avvio il database non risponde riprova dopo 1, 3 e 9 secondi, poi esce con errore. Lo avvia `pg_cron` ogni 15 minuti con `workflow_dispatch` quando ci sono job pronti (`private.sveglia_worker()`, ADR-0031); lo `schedule` di GitHub resta come riserva. |
| `osservabilita` | Log JSON strutturati (structlog), Sentry, metriche per job. |

Il worker accede a Postgres con il ruolo `noxa_worker` (permessi limitati, senza
`BYPASSRLS`) e usa la chiave `service_role` **solo** nel client Storage per leggere
`flyer-caricati` e scrivere in `flyer-pubblicati` (ADR-0003).

## 4. Flussi dei dati

### 4.1 Registrazione con età

```mermaid
sequenceDiagram
    autonumber
    actor U as Utente
    participant A as App
    participant AU as Supabase Auth
    participant DB as Postgres
    U->>A: data di nascita, email, password, username, nome, consensi
    A->>A: validazione (età >= 14, formato), solo per l'esperienza d'uso
    A->>AU: signUp(data = {username, nome_visualizzato, data_nascita, consensi}) + token Turnstile
    AU->>DB: hook private.prima_della_creazione_utente: età >= 14 (R-01), username, versioni dei consensi
    alt dati non validi
        DB-->>AU: errore NX0nn
        AU-->>A: 400 con il codice
        A-->>U: schermata dell'età o errore sul campo
    else valido
        AU->>DB: insert auth.users
        DB->>DB: trigger gestisci_nuovo_utente: ripete la verifica, crea profili, profili_privati e consensi, toglie i dati dai metadati (R-05)
        AU-->>U: email con il link /accesso/conferma/?token_hash=…
        U->>A: apre il link (anche su un altro dispositivo)
        A->>AU: verifyOtp(token_hash) → sessione
        A->>DB: rpc mio_account → onboarding di sicurezza
    end
```

- Il codice di errore dell'hook (`NX001`…`NX006`) arriva all'app nel messaggio della risposta
  e diventa un errore di dominio (`src/lib/errori.ts`). Il trigger ripete la verifica per gli
  utenti creati con `service_role` o se l'hook non fosse configurato.
- Un'email già registrata riceve la stessa risposta di una registrazione riuscita ("Controlla la
  posta") e nessun secondo account viene creato: come il recupero della password, la
  registrazione non rivela chi ha un account.
- Lo username si verifica all'invio, non mentre si scrive: senza account non esiste un modo
  per interrogare i profili (R-07, R-10). Se è già in uso, l'app torna al passo 3 con una
  proposta.
- Le email usano modelli in italiano (`supabase/templates/`) con il link alla pagina dell'app
  che verifica il `token_hash`: la sessione nasce sul dispositivo che apre il link.
- Gli account mai confermati sono eliminati dopo 24 ore (`private.elimina_account_non_confermati`,
  DATA_MODEL.md §8), così lo username torna libero.
- Accesso, recupero e reinvio dell'email passano dallo stesso Turnstile (ADR-0020); dopo il
  recupero della password l'app chiude le sessioni sugli altri dispositivi.
- Il cambio della password richiede un accesso recente (`secure_password_change`): una
  sessione rubata da tempo non basta per cambiarla. Il recupero via email apre una sessione
  nuova, quindi non è toccato.
- `elimina-account` risponde solo alle origini di `NOXA_ORIGINI_APP` (il sito e le app
  native); senza la variabile valgono solo le origini di sviluppo locale.

### 4.2 Ricerca eventi

```mermaid
sequenceDiagram
    autonumber
    participant U as Utente
    participant A as App
    participant DB as Postgres
    participant S as Storage
    U->>A: Stasera / Domani / Weekend, filtri
    opt "Usa la mia posizione" (tocco esplicito)
        A->>A: posizione del telefono arrotondata a ~100 m, solo in memoria
    end
    A->>DB: rpc cerca_eventi(lat, lon, raggio_km, dal, al, generi, eta_minima_max, solo_amici)
    Note over DB: security invoker: la policy di eventi<br/>applica R-20, R-21 e R-23 con eta_di(auth.uid());<br/>la RLS di partecipazioni_evento lascia solo gli amici (R-67)
    DB-->>A: al massimo 300 eventi con distanza, copertina, amici e propria scelta
    A->>S: createSignedUrls (immagini-locali, flyer-pubblicati)
    Note over S: le policy dello storage seguono<br/>la visibilità di locali ed eventi
    S-->>A: link firmati per 1 ora
    Note over A,DB: lat/lon non vengono salvate né registrate (R-33);<br/>un comune scelto usa il suo centro
```

Il dettaglio (`/evento?id=`) usa la RPC `dettaglio_evento`, anch'essa `security invoker`:
un evento non visibile restituisce zero righe e l'app mostra lo stesso testo per un evento
tolto e per uno non adatto all'età. "Mi interessa" e "Partecipo" sono inserimenti, modifiche
e cancellazioni dirette su `partecipazioni_evento` (aggiornamento ottimistico, "Annulla" nel
toast); la mappa raggruppa per locale gli stessi risultati dell'elenco (MapLibre con
raggruppamento della sorgente GeoJSON e segnaposto HTML con un nome accessibile).

Dall'iterazione 13 la personalizzazione resta divisa tra server e telefono:

- **sul server**, in `profili_privati` (solo il titolare, R-05): i generi preferiti, scelti
  dopo l'onboarding (`/preferenze/`) o in Profilo › Preferenze, e la notifica del weekend;
- **sul telefono** (`localStorage`): il comune di partenza, che diventa il filtro «comune» di
  una scheda nuova senza raggio, e la data dell'ultima visita a Scopri (R-33).

L'app ordina i risultati di `cerca_eventi` mettendo prima, dentro ogni serata, gli eventi dei
generi preferiti, e mostra «Nuova» quando `pubblicato_il` è successiva alla visita
precedente; «Sorprendimi» sceglie a caso tra i risultati già filtrati. La pagina
`/scopri/weekend/` chiama `cerca_eventi` sul weekend e sceglie sul telefono fino a 8 serate
(generi preferiti, poi amici, al massimo due per locale). Il job `notifica-weekend` (§5.4)
non sceglie serate: verifica solo che ce ne sia almeno una visibile. «Aggiungi al calendario»
genera il file `.ics` sul telefono (`src/lib/calendario.ts`) e lo passa al foglio di
condivisione o allo scaricamento, senza servizi esterni.

### 4.3 Serata di gruppo in tempo reale

```mermaid
sequenceDiagram
    autonumber
    actor S as Sara (admin)
    actor L as Luca (membro)
    participant DB as Postgres
    participant RT as Realtime
    S->>DB: insert serate_gruppo(evento_id)
    DB->>DB: policy: evento_adatto_al_gruppo (R-24)
    DB->>DB: trigger: notifiche nuova_serata ai membri
    S->>RT: ingresso nel canale privato serata:<id> (policy su realtime.messages)
    L->>DB: upsert partecipazioni_serata(risposta = si, trasporto_andata = passaggio, passaggio_da = Sara)
    DB->>DB: trigger verifica_trasporto
    DB-->>RT: trigger avvisa_cambio_serata: avviso "cambio" senza dati
    RT-->>S: avviso
    S->>DB: dettaglio_serata(id) (RLS)
    DB-->>S: "Luca: sì, passaggio da Sara"
```

### 4.4 Ritorno sicuro

Dettagli e motivi in ADR-0006, ADR-0027 e ADR-0028. Le coordinate non passano da Realtime: il
telefono le scrive con una RPC e chi guarda riceve solo un avviso senza dati, poi rilegge
l'ultima posizione con la RLS. Area di arrivo e tratta restano sul telefono (R-32).

```mermaid
sequenceDiagram
    autonumber
    actor U as Utente
    participant N as App (Android nativa o PWA)
    participant DB as Postgres
    participant RT as Realtime Broadcast
    participant C as pg_cron
    participant EF as Edge Function invia-push
    actor F as Amici destinatari
    U->>N: avvia ritorno (arrivo previsto, amici, area solo sul telefono)
    N->>N: spiegazione, poi permesso della posizione
    N->>DB: avvia_ritorno(arrivo_previsto, destinatari)
    DB->>EF: notifiche ritorno_avviato
    EF-->>F: push "Un amico ha avviato il ritorno sicuro"
    loop al massimo ogni 30 s finché la sessione è attiva (Android anche con lo schermo bloccato)
        N->>DB: invia_posizione_ritorno (client HTTP nativo su Android)
        DB-->>RT: avviso "cambio" senza dati su ritorno:<id> (privato)
        RT-->>F: avviso
        F->>DB: ritorni_vivi() (RLS: solo l'ultima posizione, solo a ritorno attivo)
    end
    alt l'utente conferma l'arrivo
        U->>N: "Sono arrivato" (oppure ingresso nell'area salvata sul telefono, dopo un minuto)
        N->>DB: update stato = arrivato
        DB->>EF: notifiche ritorno_arrivato
    else arrivo previsto superato
        C->>DB: verifica_ritorni_scaduti() ogni minuto
        DB->>EF: notifiche ritorno_allerta (solo identificativi)
        EF-->>F: push di allerta (urgenza alta)
        C->>DB: 2 ore dopo l'arrivo previsto: stato = scaduto
    end
    C->>DB: applica_conservazione(): ritorno e posizioni eliminati dopo 24 h (R-31)
```

Nell'app Android il plugin `@capacitor-community/background-geolocation` avvia un servizio in
primo piano di tipo `location` con la notifica fissa "Ritorno sicuro attivo" (R-31); basta il
permesso "Mentre usi l'app". Nella PWA `watchPosition` si ferma quando Noxa non è in primo
piano: il ritorno funziona a tempo (ultima posizione al blocco dello schermo, aggiornata quando
si riapre Noxa) e l'allerta parte comunque dal server; la barra e il foglio di avvio lo dicono
solo nel browser del telefono, mai nell'app installata né da computer (ADR-0006). La posizione si condivide solo dal telefono che ha avviato il ritorno.

### 4.5 Raccolta eventi e flyer

Il dettaglio è in [EVENT_INGESTION.md](EVENT_INGESTION.md).

```mermaid
flowchart TD
    CRON[pg_cron: accoda_fonti_da_eseguire] --> Q[(coda_job)]
    UP[Utente carica flyer] --> STG[Storage flyer-caricati]
    UP --> CF[(caricamenti_flyer)]
    CF -->|trigger| Q
    Q --> W[Worker: esecutore]
    W -->|esegui_fonte| AD[Adattatore fonte<br/>robots.txt, limiti]
    W -->|analizza_flyer| FL[Estrattore flyer<br/>Claude API]
    AD --> NOR[Normalizzazione<br/>schema evento]
    FL --> NOR
    NOR --> RAW[(eventi_grezzi)]
    RAW --> DED{Deduplicazione}
    DED -->|nuovo da fonte verificata| PUB[(eventi: pubblicato)]
    DED -->|nuovo da flyer| REV[(eventi: in_revisione)]
    DED -->|stesso evento| MERGE[Fusione campi + eventi_fonti]
    DED -->|incerto| MOD[Coda duplicati moderazione]
    REV --> MODF[Coda flyer moderazione]
    MODF -->|approva| PUB
```

### 4.6 Segnalazioni, decisioni e reclami

```mermaid
sequenceDiagram
    participant U as Utente
    participant DB as Postgres
    participant M as Moderatore (aal2)
    U->>DB: insert segnalazioni
    DB->>DB: prepara_segnalazione: priorità R-53
    DB->>DB: occulta_in_attesa: immagine nascosta (solo rischio minore, ADR-0023)
    M->>DB: coda_segnalazioni (senza contenuto né segnalante)
    M->>DB: dettaglio_segnalazione (accesso registrato, R-69)
    M->>DB: decidi_segnalazione con motivazione
    DB->>DB: chiude le segnalazioni sullo stesso oggetto, toglie o conferma l'occultamento
    DB-->>U: notifiche esito_moderazione (Realtime)
    U->>DB: presenta_reclamo entro 6 mesi
    M->>DB: decidi_reclamo (moderatore diverso, DSA art. 20)
```

Le immagini segnalate si mostrano al moderatore con URL firmati e sfocate fino a «Mostra»;
nessuna funzione le scarica o le inoltra. L'escalation (R-55) sospende l'account, conserva
l'immagine come prova e non notifica l'account coinvolto.

## 5. Dettagli trasversali

### 5.1 Autorizzazione

- Tutta l'autorizzazione è nella RLS e nelle funzioni `private.*` (DATA_MODEL.md §4).
- Le RPC che devono vedere più dati di quelli permessi all'utente (per esempio
  `cerca_utenti`) sono `security definer` in `public`, con filtri espliciti e test dedicati.
- Le Edge Functions verificano il JWT dell'utente e usano `service_role` solo per le
  operazioni documentate (eliminazione dell'account, invio delle notifiche).

### 5.2 Gestione degli errori

- App: ogni chiamata passa da un client tipizzato che converte gli errori di Supabase in
  errori di dominio (`ErroreRete`, `ErroreAutorizzazione`, `ErroreValidazione`,
  `ErroreLimite`, `ErroreSconosciuto`), mostrati con messaggi in italiano e un'azione
  possibile. Error boundary per ogni area. Retry automatico solo per le letture idempotenti.
- Database: le eccezioni dei trigger usano codici `SQLSTATE` personalizzati (`NX001`…) mappati
  in `apps/web/src/lib/errori.ts` e documentati nella migrazione che li introduce.
- Worker: eccezioni tipizzate (`ErroreFonte`, `ErroreConformita`, `ErroreEstrazione`,
  `ErroreValidazione`); ogni job registra l'esito e un errore non recuperabile non viene
  ritentato.

### 5.3 Realtime

- Postgres Changes solo su tabelle con RLS, con filtri per l'identificativo dell'oggetto, e
  solo se la chiave primaria non rivela relazioni tra persone: la RLS non vale per gli
  eventi `DELETE`, che arrivano a ogni sessione con la chiave (oggi solo `notifiche`).
- Gruppi, serate e check-in usano avvisi senza dati su canali Broadcast privati
  (`serata:<id>`, `gruppi:<utente_id>`, `vivi:<utente_id>`) autorizzati dalla policy di `realtime.messages`; l'app ricarica con
  le RPC (DATA_MODEL.md §7).
- Il ritorno sicuro usa lo stesso schema: avvisi senza dati sul canale privato `ritorno:<id>`
  a ogni posizione (al massimo ogni 30 secondi), proroga e fine; le coordinate non viaggiano mai
  su Realtime e si rileggono con la RLS (ADR-0028).

### 5.4 Notifiche

Le notifiche sono righe in `notifiche` create da trigger e funzioni. Nell'app la campanella
delle aree si iscrive alle `INSERT` su `notifiche` dell'utente (Postgres Changes, filtrate
dalla RLS) e aggiorna il numero delle non lette; l'elenco `/notifiche/` le segna come lette.

Dall'iterazione 9 le notifiche arrivano anche sul telefono con il Web Push della PWA
(ADR-0026):

```mermaid
sequenceDiagram
    autonumber
    actor U as Utente
    participant A as App (PWA)
    participant SW as Service worker
    participant DB as Postgres
    participant EF as Edge Function invia-push
    participant P as Servizio push del browser
    U->>A: "Attiva" nel foglio di Noxa
    A->>A: permesso del sistema, iscrizione con la chiave VAPID pubblica
    A->>DB: registra_dispositivo_push (endpoint, chiavi, etichetta generica)
    Note over DB: trigger, RPC o job creano una riga in notifiche
    DB->>EF: pg_net: notifica_id + segreto (indirizzo e segreto nel Vault)
    EF->>DB: rilegge notifica e dispositivi (service_role)
    EF->>P: contenuto cifrato aes128gcm + JWT VAPID
    P-->>SW: push
    SW-->>U: testo di sistema, senza nomi né username
    U->>SW: tocco
    SW->>A: /notifiche/?apri=<id>: schermata giusta o "Non è più disponibile"
```

- Il testo dipende solo dal tipo e, per la moderazione, dall'esito
  (`supabase/functions/_shared/testi_push.ts`): mai nomi, username, nomi dei gruppi, locali o
  testi di altre persone sulla schermata di blocco.
- Il permesso del sistema si chiede solo dopo il tocco su "Attiva"; su iPhone il Web Push
  funziona solo con Noxa aggiunta alla schermata Home, e l'app mostra i due passi.
- Dall'iterazione 13 il job `notifica-weekend` di `pg_cron` (giovedì, 16 e 17 UTC) crea
  `weekend_pronto` alle 18 di Roma per chi l'ha attivata e ha almeno una serata del weekend
  visibile, al massimo una ogni 6 giorni (R-43); la notifica porta a `/scopri/weekend/`.
- I dispositivi scaduti (404, 410 dal servizio push) si tolgono all'invio; all'uscita
  dall'account l'app toglie il proprio; quelli non usati da 90 giorni li cancella
  `applica_conservazione`.
- In sviluppo il service worker di Workbox non c'è: l'app registra solo `public/sw-push.js`,
  che in produzione Workbox importa con `importScripts`.

### 5.5 Offline

Il service worker conserva l'app shell. Dall'iterazione 4 gli eventi già visti restano nella
cache in memoria di TanStack Query finché l'app è aperta, con la striscia "Sei offline" e le
azioni spente; dall'iterazione 8 TanStack Query salva in IndexedDB le query in sola lettura
(eventi già visti, serate di gruppo proprie, tracker). Le scritture del tracker sono
messe in coda e inviate al ritorno della connessione; le altre scritture richiedono la rete
e lo comunicano all'utente.

Aggiornamenti della PWA: il service worker è generato con `skipWaiting: false`
(`scripts/genera-sw.mjs`), quindi una versione nuova si installa e resta in attesa senza
togliere i file a una pagina aperta. L'app controlla gli aggiornamenti quando torna in primo
piano e una volta all'ora (`lib/aggiornamento.ts`) e, se c'è una versione in attesa, mostra
l'avviso «È disponibile una nuova versione di Noxa» con «Ricarica»: la scelta invia
`SKIP_WAITING` al service worker e ricarica la pagina quando prende il controllo. L'avviso si
può chiudere. Se resta senza risposta, la versione nuova si applica da sola quando l'app passa
in secondo piano (cambio di app o telefono bloccato), tranne mentre un campo di testo è attivo:
una PWA installata non chiude quasi mai tutte le sue finestre e altrimenti resterebbe per
giorni sulla versione vecchia (dal 2026-11-17). Nelle app native l'aggiornamento passa dagli
store.

## 6. Deployment

```mermaid
flowchart LR
    GH[GitHub<br/>main + PR] -->|CI: lint, typecheck, test, pgTAP, e2e| CI[GitHub Actions]
    CI -->|supabase db push| SBP[(Supabase prod<br/>Francoforte)]
    CI -->|supabase functions deploy| SBP
    CI -->|next build export| CFP[Cloudflare Pages<br/>PWA statica]
    CI -->|pmtiles + assets| R2[Cloudflare R2<br/>mappa]
    SBP -->|pg_cron: workflow_dispatch<br/>se ci sono job, ADR-0031| CRONGH[GitHub Actions<br/>worker.yml]
    CRONGH -->|worker a esaurimento| SBP
    CI -->|cap sync + fastlane<br/>dall'iterazione 17| STORE[Google Play<br/>ADR-0027]
    SBS[(Supabase staging)] -.stesse migrazioni.-> SBP
```

- Ambienti: `locale` (Supabase CLI + docker-compose), `staging`, `produzione`, ognuno con un
  progetto Supabase separato.
- Le migrazioni si applicano prima a staging, poi a produzione, solo dalla CI: il workflow
  `pubblica.yml` parte dopo ogni CI verde su `main` e, per ogni ambiente della variabile
  `AMBIENTI_SERVIZI`, esegue `supabase db push`, pubblica le Edge Functions e carica l'export
  statico su Cloudflare Pages. Worker, backup e mappa girano sugli stessi ambienti; ognuno ha
  un *environment* di GitHub limitato a `main` con i propri segreti. La configurazione
  iniziale di un ambiente è `scripts/configura_ambiente.sh` (GUIDA_OPERATIVA.md §9).
- I segreti stanno nel gestore dei segreti di ciascun fornitore; `.env.example` elenca i nomi.
- Piano Supabase Free in staging e produzione finché non si apre la beta (ADR-0021).
- Backup: il workflow `backup.yml` esporta ogni notte i dati con `pg_dump`, li cifra con
  `age` e li carica su Cloudflare R2, dove restano 30 giorni; la chiave privata è fuori da
  GitHub e il ripristino usa `scripts/ripristina_backup.sh` (ADR-0025).

## 7. Scalabilità

| Area | Strategia |
|---|---|
| Letture degli eventi | Indici su `data_serata` e GiST su `locali.posizione`; RPC con limite di pagina; cache lato client. Le funzioni `private.*` sono `stable` e chiamate con `(select …)` nelle policy per sfruttare la cache dei piani. |
| Policy RLS | Funzioni sugli indici (`amicizie` con indice sulla coppia, `membri_gruppo` sulla PK); test di carico sulle query principali con 100.000 utenti sintetici prima della Fase 2. |
| Worker | Più istanze dell'esecutore in parallelo grazie a `skip locked`; la pianificazione resta in `pg_cron`, quindi aggiungere istanze non duplica i job; limite di concorrenza per dominio condiviso tramite la tabella `coda_job` (un solo job `esegui_fonte` in esecuzione per dominio). |
| Realtime | Canali per oggetto; Broadcast per le posizioni. |
| Costi del modello | Una sola chiamata per flyer; deduplicazione tramite hash dell'immagine prima della chiamata; budget giornaliero configurabile (`FLYER_BUDGET_GIORNALIERO_EUR`) oltre il quale i job restano in coda. |
| Nuove aree | `locali.provincia` e il bootstrap dei locali sono parametrizzati (F-46). |

## 8. Osservabilità

- Sentry (regione UE) per app e worker, con `beforeSend` che rimuove email, coordinate e testi
  liberi (R-62).
- Log JSON del worker con `job_id`, `tipo`, `fonte_id`, durata ed esito; mai payload
  personali o coordinate.
- Le RPC non registrano i parametri di posizione (R-33); i log di PostgREST in produzione
  sono configurati per non includere il corpo delle richieste.
- Metriche di prodotto: viste SQL aggregate (`metriche_settimanali`) lette dalla dashboard di
  amministrazione, senza strumenti di tracciamento di terze parti (ADR-0014).
- Allarmi: errori del worker oltre una soglia, fonte disattivata automaticamente, coda della
  moderazione oltre i tempi di R-53, budget dei flyer esaurito.

## 9. Sicurezza applicativa

- Content Security Policy rigorosa per la PWA e le app native: dopo la build
  `scripts/applica-csp.mjs` inserisce in ogni pagina un `<meta http-equiv>` con gli hash
  SHA-256 degli script inline (niente `'unsafe-inline'` né `'unsafe-eval'` per gli script);
  le connessioni sono ammesse solo verso l'app e Supabase, script e iframe esterni solo da
  Cloudflare Turnstile (ADR-0020). Gli attributi `style` di React richiedono
  `'unsafe-inline'` negli stili. `apps/web/public/_headers` di Cloudflare Pages aggiunge gli
  header che un meta non può esprimere (`frame-ancestors`, HSTS, `X-Content-Type-Options`,
  `Permissions-Policy`; ADR-0021). Sentry (ADR-0014) è ammesso nelle connessioni solo quando
  `NEXT_PUBLIC_SENTRY_DSN` è configurato.
- Dipendenze controllate con Dependabot e `pnpm audit` / `pip-audit` in CI.
- Le chiavi pubbliche (`anon`) sono le uniche nel client; tutto il resto sta solo nel worker e
  nelle Edge Functions.
- Penetration test esterno e DPIA prima della Fase 2 (ROADMAP.md).

## 10. Copertura delle funzionalità

Componenti e flussi coinvolti da ogni funzionalità del [PRD](PRD.md). Le tabelle sono in
[DATA_MODEL.md](DATA_MODEL.md), dove ogni tabella indica le funzionalità che la usano.

| Funzionalità | Componenti | Flusso o sezione |
|---|---|---|
| F-01 Elenco eventi con filtri | App (`features/scopri`, `features/preferenze`), RPC `cerca_eventi`; generi preferiti in `profili_privati`, comune di partenza e ultima visita sul telefono | §4.2 |
| F-02 Mappa | App (MapLibre + Protomaps), bucket `mappe` | §3.1, §4.2, ADR-0016 |
| F-03 Dettaglio evento | App (`/evento?id=`), RPC `dettaglio_evento`, Storage (`immagini-locali`, `flyer-pubblicati`); file `.ics` generato sul telefono | §3.1, §4.2 |
| F-04 Amici che partecipano | RPC `cerca_eventi` e `dettaglio_evento` (amici visibili per la RLS) | §4.2 |
| F-05 Interessato / Partecipo | App, PostgREST su `partecipazioni_evento` | §3.2, §4.2 |
| F-06 Caricamento flyer | App (fotocamera Capacitor), Storage, worker `flyer`, Claude API | §4.5, EVENT_INGESTION.md §5 |
| F-07 Aggregatori | Worker `fonti` (nuovi adattatori) | §4.5, ADR-0008 |
| F-10 Registrazione e profilo | App, Supabase Auth (CAPTCHA), trigger di registrazione | §4.1 |
| F-11 Amicizie | App, RPC `cerca_utenti`, `crea_codice_invito`, `usa_codice_invito` | §3.2, §5.1 |
| F-12 Blocco e segnalazione | App, area di moderazione, RPC `mie_segnalazioni` e `presenta_reclamo` | §3.2, §4.6 |
| F-13 Gruppi | App, policy con `private.puo_entrare_nel_gruppo` | §5.1 |
| F-14 Serata di gruppo | App, Realtime Postgres Changes | §4.3 |
| F-15 Prevendite e liste | App (link esterni) | §4.3 |
| F-16 Trasporto | App, trigger `verifica_trasporto` | §4.3 |
| F-17 Accesso con Apple e Google | Supabase Auth (provider OAuth) | §3.2 |
| F-20 Check-in | App, RPC `fai_checkin` e `suggerimenti_checkin`, avvisi su `vivi:<utente>` | §5.3 |
| F-21 Ritorno sicuro | App nativa (servizio in primo piano), Realtime Broadcast con avvisi senza dati, `pg_cron`, `invia-push` (Web Push e FCM) | §4.4, ADR-0006, ADR-0027, ADR-0028 |
| F-23 Non hai un passaggio? | App: elenco letto dalla tabella `servizi_trasporto` (RLS con l'età), link `tel:` e link esterni; nessun servizio di terze parti nell'app | ADR-0034 |
| F-22 Notifiche push | Nella Fase 1 campanella e `/notifiche/` con Realtime; dall'iterazione 9 Web Push con l'Edge Function `invia-push` (FCM con l'app Android, ADR-0027; APNs con iOS, D-13); dall'iterazione 13 la pagina `/scopri/weekend/` e il job `notifica-weekend` | §4.2, §5.4, ADR-0026 |
| F-30 Tracker | App (offline con coda di scritture); mappa dei tuoi locali con la RPC `miei_locali_diario` | §5.5 |
| F-31 Statistiche | RPC `mie_statistiche` (security invoker, RLS del diario), cache sul dispositivo per l'offline | §3.2 |
| F-32 Badge | Funzione SQL `private.assegna_badge()` con `pg_cron` | §3.2 |
| F-33 Wrapped | Funzione SQL `private.genera_riepiloghi()` con `pg_cron`, RPC `rigenera_mio_riepilogo`, App: schede disegnate su canvas (lo stesso disegno per lo schermo e per l'immagine 1080 × 1920), condivise con il foglio di sistema o scaricate; nessun caricamento sul server; dall'iterazione 13 il dominio `noxanight.it` come testo (R-42) | §3.2 |
| F-40 Moderazione | App (area `/moderazione/` con navigazione propria, attivazione e codice TOTP, accesso di 8 ore; `src/features/moderazione/`), RPC di moderazione con registro delle azioni; code di flyer, segnalazioni e reclami con avviso delle urgenti | §4.5, §4.6, §5.1, SAFETY_PRIVACY.md §11, DATA_MODEL.md §5.10 |
| F-41 Diritti privacy | RPC `esporta_miei_dati`, `elimina_mio_account`; Edge Function `elimina-account` | §3.2 |
| F-42 Impostazioni di privacy | App | §3.1 |
| F-43 App installabile | Export statico, service worker, Capacitor, store | §3.1, §6, ADR-0001 |
| F-44 Raccolta eventi | Worker (`coda`, `coda_postgres`, `fonti`, `normalizzazione`, `dedup`, `raccolta`), `pg_cron` (`accoda_fonti_da_eseguire`) | §4.5, EVENT_INGESTION.md |
| F-45 Accessibilità | App, CI (axe) | DESIGN.md §4 |
| F-46 Nuove aree | Worker (bootstrap dei locali), migrazione su `locali.provincia` | §7 |

