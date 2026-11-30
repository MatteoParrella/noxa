# Modello dati

Database: Postgres 15+ su Supabase con le estensioni `postgis`, `citext`, `pg_cron`,
`pg_net` e `pgtap` (solo per i test). Tutte le tabelle applicative sono nello schema
`public`, esposto dall'API di Supabase. Le funzioni di supporto alle policy sono nello schema
`private`, non esposto. Le regole citate (`R-xx`) sono definite in
[SAFETY_PRIVACY.md](SAFETY_PRIVACY.md).

## 1. Convenzioni

- Nomi di tabelle e colonne in italiano, `snake_case`, senza accenti (ADR-0010). Tabelle al
  plurale, colonne al singolare.
- Chiavi primarie `id uuid default gen_random_uuid()`, salvo le tabelle di relazione con
  chiave composta.
- Timestamp sempre `timestamptz`; colonne `creato_il`, `aggiornato_il` (trigger
  `private.imposta_aggiornato_il`).
- Importi in centesimi di euro (`integer`), mai `float`.
- Enum Postgres per gli insiemi chiusi (§3). Si aggiungono valori solo con una migrazione.
- **RLS abilitata su ogni tabella** (R-68). Una tabella senza policy per un'operazione nega
  quell'operazione. Il ruolo `anon` non ha policy (R-07).
- Ruoli Postgres:
  - `authenticated`: utenti dell'app, sempre soggetti a RLS.
  - `noxa_worker`: ruolo di login del worker, senza `BYPASSRLS`, con permessi (`GRANT`) solo
    sulle tabelle di ingestione e policy dedicate (ADR-0003). La migrazione lo crea senza
    password; in locale la password è impostata da `supabase/seed.sql`, in staging e
    produzione da un amministratore con `alter role` e conservata solo nei segreti dell'environment di GitHub Actions del worker (ADR-0021).
  - `service_role`: usato solo dalle Edge Functions lato server; non arriva mai al client.

## 2. Diagramma delle relazioni

```mermaid
erDiagram
    auth_users ||--|| profili : "1:1"
    profili ||--|| profili_privati : "1:1"
    profili ||--o{ ruoli_utente : ""
    profili ||--o{ consensi : ""
    profili ||--o{ amicizie : "richiedente/destinatario"
    profili ||--o{ codici_invito : ""
    profili ||--o{ blocchi : ""
    profili ||--o{ segnalazioni : ""
    profili ||--o{ dispositivi_push : ""
    profili ||--o{ notifiche : ""

    locali ||--o{ fonti : ""
    locali ||--o{ eventi : ""
    eventi ||--o{ eventi_generi : ""
    generi_musicali ||--o{ eventi_generi : ""
    eventi ||--o{ eventi_fonti : ""
    fonti ||--o{ eventi_grezzi : ""
    fonti ||--o{ esecuzioni_fonte : ""
    locali |o--o{ candidati_locali : "possibile doppione"
    caricamenti_flyer ||--o{ eventi_grezzi : ""
    eventi_grezzi }o--o| eventi : "unito in"
    profili ||--o{ caricamenti_flyer : ""

    profili ||--o{ partecipazioni_evento : ""
    eventi ||--o{ partecipazioni_evento : ""

    gruppi ||--o{ membri_gruppo : ""
    profili ||--o{ membri_gruppo : ""
    gruppi ||--o{ serate_gruppo : ""
    eventi |o--o{ serate_gruppo : ""
    serate_gruppo ||--o{ partecipazioni_serata : ""

    profili ||--o{ checkin : ""
    checkin ||--o{ checkin_destinatari : ""
    profili ||--o{ ritorni_sicuri : ""
    ritorni_sicuri ||--o{ ritorni_destinatari : ""
    ritorni_sicuri ||--o{ posizioni_ritorno : ""

    profili ||--o{ serate_tracker : ""
    serate_tracker ||--o{ tracker_spese : ""
    serate_tracker ||--o{ tracker_dj : ""
    serate_tracker ||--o{ tracker_amici : ""
    badge ||--o{ badge_utente : ""
    profili ||--o{ badge_utente : ""
    profili ||--o{ riepiloghi_annuali : ""
```

## 3. Enum

| Enum | Valori |
|---|---|
| `stato_account` | `attivo`, `sospeso` |
| `ruolo_utente` | `moderatore`, `amministratore` |
| `tipo_consenso` | `termini`, `privacy` |
| `stato_amicizia` | `in_attesa`, `accettata` |
| `canale_amicizia` | `ricerca`, `codice_invito` |
| `tipo_oggetto_segnalabile` | `profilo`, `evento`, `caricamento_flyer`, `gruppo`, `serata_gruppo`, `immagine_locale`; dall'iterazione 5 anche `locale`, `fonte`, `candidato_locale`, usati solo dal registro di `azioni_moderazione` (la policy INSERT di `segnalazioni` non li ammette); dall'iterazione 6 `foto_profilo` (segnalazione della sola foto, R-52) |
| `fonte_immagine_locale` | `autorizzazione_locale`, `noxa`, `licenza_libera` |
| `motivo_segnalazione` | `contenuto_inappropriato`, `molestie`, `adescamento_o_rischio_minore`, `spam`, `evento_falso`, `eta_errata`, `alcol_a_minori`, `altro`, `dati_errati` (orari, luogo o età sbagliati di un evento, dall'iterazione 4) |
| `stato_segnalazione` | `aperta`, `in_lavorazione`, `chiusa` |
| `azione_moderazione` | `nessuna_violazione`, `rimuovi_contenuto`, `modifica_evento`, `approva_flyer`, `rifiuta_flyer`, `sospendi_account`, `riattiva_account`, `correggi_data_nascita`, `escalation_autorita`, `accesso_segnalazione`; dall'iterazione 5 `crea_locale`, `modifica_locale`, `approva_immagine_locale`, `rimuovi_immagine_locale`, `crea_fonte`, `modifica_fonte`, `esegui_fonte`, `unisci_duplicato`, `separa_duplicato`, `pubblica_evento`, `annulla_evento`, `rifiuta_evento`, `correggi_eta_alcol`, `conferma_in_programma`, `verifica_candidato_locale`, `unisci_candidato_locale`, `scarta_candidato_locale`; dall'iterazione 6 `unisci_flyer`, `prendi_in_carico`, `occulta_contenuto`, `ripristina_contenuto`, `conferma_decisione`, `cambia_decisione` |
| `tipo_fonte` | `sito_locale`, `instagram`, `resident_advisor`, `xceed`, `dice` |
| `stato_conformita` | `da_verificare`, `consentita`, `vietata` |
| `stato_evento` | `in_revisione`, `pubblicato`, `rifiutato`, `annullato` |
| `stato_grezzo` | `nuovo`, `normalizzato`, `unito`, `in_revisione_dedup`, `scartato`, `errore` |
| `stato_caricamento` | `caricato`, `in_analisi`, `in_revisione`, `approvato`, `unito`, `rifiutato`, `errore` |
| `stato_partecipazione_evento` | `interessato`, `partecipo` |
| `stato_reclamo` | `inviato`, `in_esame`, `deciso` |
| `ruolo_gruppo` | `admin`, `membro` |
| `stato_membro` | `invitato`, `attivo` |
| `stato_serata` | `proposta`, `confermata`, `annullata` |
| `risposta_serata` | `si`, `forse`, `no` |
| `stato_biglietto` | `nessuno`, `prevendita`, `lista`, `alla_cassa` |
| `mezzo_trasporto` | `auto_guido`, `passaggio`, `mezzi_pubblici`, `taxi_ncc`, `a_piedi`, `altro` |
| `stato_ritorno` | `attivo`, `arrivato`, `annullato`, `scaduto` |
| `tipo_servizio_trasporto` | `mezzi_pubblici`, `taxi`, `app_trasporto` (F-23) |
| `categoria_spesa` | `ingresso`, `prevendita`, `trasporto`, `cibo`, `bevande_analcoliche`, `alcolici`, `guardaroba`, `altro` |
| `piattaforma` | `ios`, `android`, `web` |
| `tipo_job` | `esegui_fonte`, `analizza_flyer`, `deduplica_grezzo`, `copia_immagine_flyer`, `pulizia_flyer` |
| `stato_job` | `in_coda`, `in_esecuzione`, `completato`, `fallito` |

## 4. Funzioni di supporto alle policy (schema `private`)

Tutte sono `security definer`, `stable`, `set search_path = ''`. Ricevono identificativi
espliciti e usano `auth.uid()` solo dove indicato. Sono eseguibili dal ruolo `authenticated`
ma non sono esposte come RPC, perché lo schema `private` non è esposto.

| Funzione | Restituisce | Logica |
|---|---|---|
| `eta_di(utente uuid)` | `integer` | Anni compiuti a `(now() at time zone 'Europe/Rome')::date` da `profili_privati.data_nascita`. |
| `e_minorenne(utente uuid)` | `boolean` | `eta_di(utente) < 18`. |
| `stessa_fascia(a uuid, b uuid)` | `boolean` | `e_minorenne(a) = e_minorenne(b)`. |
| `c_e_blocco(a uuid, b uuid)` | `boolean` | Esiste una riga in `blocchi` in una delle due direzioni. |
| `sono_amici(a uuid, b uuid)` | `boolean` | Esiste una riga in `amicizie` con stato `accettata` tra `a` e `b` e `not c_e_blocco(a, b)`. |
| `c_e_richiesta(a uuid, b uuid)` | `boolean` | Esiste una richiesta `in_attesa` tra `a` e `b`, in una delle due direzioni. |
| `puo_vedere_profilo(target uuid)` | `boolean` | `target = auth.uid()` oppure (chi guarda e il profilo sono `attivi`, `not c_e_blocco(auth.uid(), target)` e (`sono_amici(auth.uid(), target)` oppure esiste una richiesta di amicizia `in_attesa` tra i due oppure, dall'iterazione 7, chi guarda è membro **attivo** di un gruppo in cui `target` è membro o invitato)). Un invitato non vede gli altri membri finché non accetta: l'anteprima dell'invito mostra solo chi conosce già (R-13). Non esiste visibilità per "stessa fascia": la tabella `profili` non è elencabile e la ricerca passa solo da `cerca_utenti`. Grazie all'invariante R-15, due membri dello stesso gruppo di fasce diverse sono sempre amici. Applica R-10, R-13, R-17. |
| `e_membro_attivo(gruppo uuid)` | `boolean` | `auth.uid()` è in `membri_gruppo` del gruppo con stato `attivo`. |
| `e_membro(gruppo uuid)` | `boolean` | Come sopra, con stato `invitato` oppure `attivo`. |
| `e_admin_gruppo(gruppo uuid)` | `boolean` | `auth.uid()` è membro attivo con ruolo `admin`. |
| `puo_entrare_nel_gruppo(gruppo uuid, utente uuid)` | `boolean` | `account_attivo(utente)`; per ogni membro `m` (invitato o attivo) diverso da `utente`: `not c_e_blocco(m, utente)` e (`stessa_fascia(m, utente)` oppure `sono_amici(m, utente)`); gli altri membri, invitati compresi, sono meno di 30. Applica R-15. |
| `conta_membri(gruppo uuid)` | `integer` | Membri del gruppo, invitati compresi, solo se chi chiama è membro o invitato (null altrimenti): l'invito mostra quante persone ci sono senza mostrare le righe. |
| `persona_json(p profili)` | `jsonb` | Identificativo, username, nome visualizzato e foto (null se nascosta, ADR-0023) per le RPC dei gruppi; non è `security definer`. |
| `applica_invariante_gruppi(persone uuid[], motivo text)` | `integer` | Per ogni coppia di membri (invitati o attivi) di fasce diverse che non sono amici confermati toglie il maggiorenne, con `motivo` (`fasce`, `compleanno` se ha appena compiuto 18 anni); `persone` limita il controllo alle coppie che le contengono, null = tutti. Restituisce le rimozioni (R-15). |
| `puo_ascoltare(argomento text)` | `boolean` | `security invoker`: `gruppi:<auth.uid()>`, `vivi:<auth.uid()>` (iterazione 9) oppure `serata:<id>` di una serata che chi chiama vede (sottoquery soggetta alla RLS di `serate_gruppo`); falso per ogni altro argomento. Usata dalla policy di `realtime.messages` (§7). |
| `garantisci_admin_gruppo(gruppo uuid)` | `void` | Un gruppo ha sempre un admin: se non ce n'è uno attivo diventa admin il membro attivo da più tempo; un gruppo senza membri attivi si elimina con inviti e serate. |
| `evento_visibile_a(evento uuid, utente uuid)` | `boolean` | L'evento è `pubblicato` o `annullato` (un annullamento resta visibile per avvisare chi voleva andarci), `eta_di(utente) >= eta_minima` e (`not riferimenti_alcol` oppure `not e_minorenne(utente)`). Applica R-20 e R-23. La policy `SELECT` di `eventi` scrive la stessa regola con le funzioni valutate una volta per query; il test `018_eventi` verifica che coincidano per tutte le età. |
| `evento_partecipabile(evento uuid)` | `boolean` | `evento_visibile_a(evento, auth.uid())` e l'evento è `pubblicato` (non ci si segna a un evento annullato o in revisione). F-05. |
| `miei_amici()` | `uuid[]` | Amici confermati di `auth.uid()` senza blocchi in nessuna direzione (stessa regola di `sono_amici`), calcolati una volta per query nella policy di `partecipazioni_evento` (R-17, R-67). |
| `evento_adatto_al_gruppo(evento uuid, gruppo uuid)` | `boolean` | `evento_visibile_a(evento, m)` per ogni membro attivo `m`. Applica R-24. |
| `versione_corrente(tipo tipo_consenso)` | `text` | Versione in vigore oggi di termini o informativa, da `private.versioni_documenti` (R-63). |
| `e_moderatore()` | `boolean` | `auth.uid()` ha ruolo `moderatore` o `amministratore` in `ruoli_utente` **e** il claim `aal` del JWT vale `aal2` (R-06). |
| `e_amministratore()` | `boolean` | Come sopra, solo con ruolo `amministratore`. |
| `richiedi_moderatore()` | `void` | Prima istruzione delle RPC di moderazione: errore `42501` se `e_moderatore()` è falso. |
| `richiedi_motivazione(motivazione text)` | `text` | Motivazione senza spazi ai lati; `NX021` se vuota, `22001` oltre 500 caratteri. Non è `security definer`. |
| `registra_azione(tipo, oggetto, azione, motivazione)` | `void` | Scrive la riga in `azioni_moderazione` per conto di `auth.uid()` e imposta per la transazione `noxa.azione_registrata`, così il registro automatico non la duplica. |
| `chiudi_operazione()` | `void` | Azzera `noxa.azione_registrata` e `noxa.operazione_moderazione` alla fine di ogni RPC, così il permesso non vale per le istruzioni successive della stessa transazione. |
| `e_possibile_annullamento(evento uuid)` | `boolean` | Evento `pubblicato` a più di 48 ore dall'inizio, con una sola riga in `eventi_fonti` e quella riga assente da almeno due esecuzioni (`assenze_consecutive >= 2`) (EVENT_INGESTION.md §7). |
| `normalizza_nome(testo text)` | `text` | Minuscole senza accenti né punteggiatura (`unaccent`), per `locali.nome_normalizzato` (EVENT_INGESTION.md §6.1); `immutable`, non `security definer`. |
| `account_attivo(utente uuid)` | `boolean` | Il profilo è `attivo`: un account sospeso non vede altri profili, non invia richieste né crea codici invito (R-55). |
| `e_occultato(tipo, oggetto uuid)` | `boolean` | Esiste una riga in `contenuti_occultati` per l'immagine (ADR-0023). Usata dalle policy dei bucket e dalle copertine. |
| `bersaglio_occultamento(tipo, oggetto uuid)` | `tipo_oggetto_segnalabile` | Immagine da nascondere per un oggetto segnalato: `foto_profilo` per profili e foto profilo con una foto, `evento` per un evento con copertina, `immagine_locale` per un locale con foto; null altrimenti (ADR-0023, R-55). |
| `scadenza_segnalazione(priorita, creata)` | `timestamptz` | Scadenza di R-53: priorità 1 entro 4 ore se ricevuta tra le 08:00 e le 02:00 (ora di Roma), entro le 10:00 se ricevuta di notte; priorità 2 entro 24 ore; priorità 3 entro 72. |
| `registra_decisione(tipo, oggetto, azione, motivazione, segnalazione)` | `uuid` | Come `registra_azione`, con la segnalazione collegata; restituisce la riga del registro, che diventa l'`azione_id` delle notifiche e dei reclami. |
| `crea_notifica(utente, tipo, dati)` | `void` | Unico punto che scrive in `notifiche`; ignora gli utenti eliminati. |
| `notifica_esito(utente, esito, dati)` | `void` | Notifica `esito_moderazione` con `dati.esito` (`segnalazione_decisa`, `contenuto_rimosso`, `contenuto_nascosto`, `contenuto_ripristinato`, `account_sospeso`, `flyer_pubblicato`, `flyer_unito`, `flyer_rifiutato`, `reclamo_deciso`) e la motivazione del moderatore o di sistema, mai testi di altri utenti (R-53, DSA art. 17). |
| `interessati_azione(azione uuid)` | `table (utente, ruolo)` | Chi ha diritto alla motivazione e al reclamo: chi ha segnalato (`segnalante`) e chi subisce la decisione (`coinvolto`, titolare del profilo o del flyer). Nessuno per un'escalation (R-55). |
| `descrivi_oggetto(tipo, oggetto uuid)` | `text` | Descrizione per chi conosceva già l'oggetto: `@username`, titolo dell'evento, nome del locale. |
| `reclamabile(azione uuid, utente uuid)` | `boolean` | La decisione si può reclamare: tra quelle previste, entro 6 mesi, dall'interessato, senza un reclamo già presentato (DSA art. 20). |
| `evento_json(evento uuid)` | `jsonb` | Dati di un evento per la revisione dei flyer e il dettaglio delle segnalazioni. |
| `copertina_evento(evento, locale, immagine_locale, immagine_evento, attribuzione)` | `table (tipo, percorso, attribuzione_copertina)` | Copertina di ADR-0018 (foto del locale, flyer, fondo tipografico) con `sostitutiva` quando l'immagine è nascosta e non c'è un'alternativa (ADR-0023). |
| `file_flyer_recenti(utente uuid)` | `integer` | File caricati nelle ultime 24 ore nella propria cartella di `flyer-caricati` (R-54 anche sullo storage). |
| `flyer_in_conservazione(percorso text)` | `boolean` | Il file appartiene a un caricamento con `conservazione_legale` e non si elimina (R-55). |
| `applica_escalation(tipo, oggetto, segnalazione, motivazione)` | `void` | Escalation di R-55: account sospeso, immagine inaccessibile e conservata (`contenuti_occultati` e righe del registro con `conservazione_legale`), segnalazioni chiuse con un testo generico per chi ha segnalato, nessuna notifica all'account coinvolto. |
| `immagini_da_eliminare()` | `table (bucket, percorso)` | File da eliminare per il job `pulizia_flyer` (SAFETY_PRIVACY.md §10): flyer caricati 30 giorni dopo la decisione, immagini pubblicate 12 mesi dopo la serata, foto profilo non più in uso; mai le immagini conservate come prova. |
| `e_titolare_serata_tracker(serata uuid)` | `boolean` | `auth.uid()` è il titolare della serata del diario; usata dalle policy di `tracker_spese`, `tracker_dj` e `tracker_amici` (R-69). |
| `e_titolare_checkin(checkin uuid)` | `boolean` | `auth.uid()` è l'autore del check-in. |
| `e_destinatario_checkin(checkin uuid)` | `boolean` | `auth.uid()` è in `checkin_destinatari` del check-in. |
| `avvisa_vivi(utente uuid)` | `void` | Avviso `cambio` senza dati sul canale privato `vivi:<utente>` (§7): un check-in ricevuto, terminato o da cui si è stati tolti. |
| `esporta_dati_base()` | `jsonb` | L'esportazione dell'iterazione 8, spostata in `private`: `public.esporta_miei_dati()` le aggiunge check-in, ritorni sicuri e dispositivi. Nessun permesso per `authenticated`. |
| `e_titolare_ritorno(ritorno uuid)` | `boolean` | `auth.uid()` è il titolare del ritorno sicuro. |
| `e_destinatario_ritorno(ritorno uuid)` | `boolean` | `auth.uid()` è in `ritorni_destinatari` del ritorno, il ritorno è `attivo` (oppure concluso da meno di 15 minuti, per mostrare l'esito) e `sono_amici(auth.uid(), titolare)`. |
| `ritorno_attivo(ritorno uuid)` | `boolean` | Il ritorno è `attivo`: le posizioni si mostrano ai destinatari solo in questo caso. |
| `avvisa_ritorno(ritorno uuid)` | `void` | Avviso `cambio` senza dati sul canale privato `ritorno:<id>` (§7): posizione nuova, proroga, fine. |
| `avvisa_persone_ritorno(ritorno uuid)` | `void` | `avvisa_ritorno` più l'avviso su `vivi:<utente>` del titolare e dei destinatari. |
| `esporta_dati_vivi()` | `jsonb` | L'esportazione dell'iterazione 10, spostata in `private` dall'iterazione 11: `public.esporta_miei_dati()` le aggiunge badge e riepiloghi annuali. Nessun permesso per `authenticated`. |
| `calcola_riepilogo(utente uuid, anno smallint)` | `jsonb` | Riepilogo di un anno solare dal diario della persona, o null con meno di 3 serate: solo le chiavi ammesse da `riepiloghi_annuali.dati`, locali del catalogo per nome e luoghi scritti a mano solo contati, amici solo contati, nessuna spesa (R-42, R-43). |
| `scrivi_riepilogo(utente uuid, anno smallint)` | `boolean` | Scrive il riepilogo (o lo toglie sotto le 3 serate); vero se la riga è nuova, per la notifica `riepilogo_pronto`. |
| `rigenera_riepilogo(utente uuid, oggi date)` | `jsonb` | Corpo di `rigenera_mio_riepilogo()` con la data passata da fuori (i test la scelgono): a dicembre l'anno in corso, a gennaio quello chiuso, altrimenti `NX062`; una volta al giorno (`NX063`). |
| `ultimo_accesso(utente uuid)` | `timestamptz` | Il più recente tra registrazione, ultimo accesso con la password e ultimo uso o rinnovo di una sessione (`auth.sessions`): chi usa l'app installata ogni giorno non rifà l'accesso ma rinnova la sessione. Solo per il job degli account inattivi. |
| `elimina_account(utente uuid)` | `void` | Elimina l'account (`auth.users`, cascata su tutti i dati) dopo aver copiato l'identità in `private.account_conservati` se c'è un'escalation (R-55). Usata da `elimina_mio_account` e dal job degli account inattivi; nessun ruolo dell'app la esegue. |
| `invia_avviso_inattivita(utente uuid)` | `bigint` | Email di avviso con l'API di Brevo (`pg_net`), con chiave, mittente e indirizzo dell'app dal Vault (`brevo_api_chiave`, `email_mittente`, `url_app`); nel corpo solo l'indirizzo del destinatario. Restituisce l'identificativo della richiesta, null se manca la configurazione. |
| `serate_weekend_visibili(utente uuid, giorno date)` | `integer` | Serate `pubblicato` tra venerdì e domenica del weekend che contiene `giorno` (o del successivo, da lunedì a giovedì) che la persona può vedere: età per entrare e niente alcol ai minorenni, come la RLS (R-20, R-23). Per il job del weekend. |
| `gestisci_account_inattivi()` | `void` | Job orario (§8): conferma gli avvisi accettati da Brevo (risposta 2xx in `net._http_response`), cancella quelli rifiutati o senza esito dopo 5 ore, toglie l'avviso a chi è rientrato, elimina con `elimina_account` gli account avvisati e confermati da più di 30 giorni senza accessi, avvisa al massimo 100 nuovi account al giorno senza accessi da 24 mesi (SAFETY_PRIVACY.md §10). Tabella `private.avvisi_inattivita` (`utente_id` PK → `auth.users` con cascata, `avvisato_il`, `richiesta_id`, `confermato`), senza accesso per i ruoli dell'app; la data dell'avviso è in `esporta_miei_dati` (`avviso_inattivita`). Test: `047_account_inattivi`. |

Le policy di due tabelle che si riferiscono l'una all'altra (`checkin` ↔ `checkin_destinatari`,
`ritorni_sicuri` ↔ `ritorni_destinatari`, `gruppi` ↔ `membri_gruppo`) usano **sempre** queste
funzioni `security definer` invece di sottoquery dirette: una sottoquery su una tabella con
RLS che a sua volta interroga la prima causerebbe l'errore "infinite recursion detected in
policy".

Le funzioni di tipo trigger e di manutenzione (`gestisci_nuovo_utente`,
`verifica_dati_registrazione`, `prima_della_creazione_utente`, `rimuovi_dati_registrazione`,
`rimuovi_dati_registrazione_identita`, `blocca_modifica_data_nascita`, `imposta_accettata_il`,
`prepara_segnalazione`, `registra_approvazione_immagine`, `imposta_visibilita_partecipazione`, `nuovo_codice_invito`, `normalizza_codice`, `limita_richieste_amicizia`, `applica_blocco`,
`verifica_trasporto`, `libera_passaggi`, `prepara_gruppo`, `aggiungi_creatore_gruppo`,
`verifica_invito_gruppo`, `proteggi_membri_gruppo`, `notifica_invito_gruppo`,
`dopo_accettazione_gruppo`, `dopo_uscita_gruppo`, `invariante_dopo_amicizia`,
`prepara_serata_gruppo`, `imposta_aggiornata_il`, `notifica_serata_gruppo`,
`rimuovi_notifiche_serata`, `avvisa_cambio_serata`, `avvisa_cambio_membri`, `verifica_categoria_spesa`,
`prepara_serata_tracker`, `registra_account_conservato`,
`limita_caricamenti_flyer`, `proteggi_eta_evento`, `verifica_checkin`, `proteggi_checkin`,
`dopo_fine_checkin`, `verifica_destinatario_checkin`, `notifica_checkin`,
`dopo_rimozione_destinatario`, `rimuovi_destinatari_checkin`, `dopo_disattivazione_checkin`,
`sincronizza_notifiche_push`, `invia_push`, `verifica_ritorno`, `proteggi_ritorno`,
`dopo_cambio_ritorno`, `verifica_destinatario_ritorno`, `notifica_ritorno`,
`dopo_rimozione_destinatario_ritorno`, `rimuovi_destinatari_ritorno`,
`verifica_posizione_ritorno`, `dopo_posizione_ritorno`, `calcola_data_serata`,
`imposta_aggiornato_il`, `imposta_nome_normalizzato`, `prepara_fonte`,
`registra_modifica_moderatore`, `notifica_amicizia`, `rimuovi_notifiche_amicizia`,
`verifica_codice_invito`, `accoda_analisi_flyer`, `proteggi_caricamento_flyer`,
`ritira_evento_del_flyer`, `esito_caricamento_flyer`, `sincronizza_avatar_nascosto`,
`occulta_in_attesa`, `verifica_generi_preferiti`, `togli_notifica_weekend`,
`imposta_pubblicato_il`) sono descritte insieme alle tabelle a cui si applicano; quelle
pianificate (`elimina_account_non_confermati`, `gestisci_account_inattivi`, `elimina_codici_invito_scaduti`, `verifica_invariante_gruppi`, `verifica_ritorni_scaduti`, `applica_conservazione`, `accoda_fonti_da_eseguire`, `sveglia_worker`,
`assegna_badge`, `genera_riepiloghi`, `accoda_pulizia_flyer`, `notifica_weekend`) nel §8.

## 5. Tabelle

Notazione delle policy: **S** = `SELECT`, **I** = `INSERT`, **U** = `UPDATE`, **D** =
`DELETE`. Dove non è indicata alcuna policy, l'operazione è negata a `authenticated`.

### 5.1 Identità e account

#### `profili`
*Funzionalità: F-10, F-11, F-13.*

Dati pubblici minimi dell'utente. Non contiene informazioni sull'età (R-05).

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK, FK → `auth.users(id)` `on delete cascade`, differita (il trigger di registrazione crea il profilo prima della riga di `auth.users`) |
| `username` | `citext` | unico, `^[a-z0-9_.]{3,20}$` (solo minuscole) |
| `nome_visualizzato` | `text` | 1–40 caratteri, senza spazi iniziali o finali |
| `avatar_path` | `text` | nullable, percorso nel bucket `avatar`: sempre `<id>/<uuid>.webp` (vincolo `profili_avatar_percorso`) |
| `avatar_nascosto` | `boolean` | default `false`; vero mentre la foto è in `contenuti_occultati` (trigger `private.sincronizza_avatar_nascosto`, ADR-0023): l'app mostra le iniziali |
| `stato_account` | `stato_account` | default `attivo` |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S**: `private.puo_vedere_profilo(id)`; moderatori tramite RPC (R-69).
- **I**: nessuna. Il trigger `private.gestisci_nuovo_utente` su `auth.users` crea il profilo.
- **U**: `id = auth.uid()`. Permessi di colonna: `GRANT UPDATE (username, nome_visualizzato, avatar_path)`. `stato_account` è modificabile solo dalla RPC di moderazione.
- Nessun privilegio per `anon` (R-07).
- **D**: nessuna. L'eliminazione avviene con l'Edge Function `elimina-account` (cascata da `auth.users`).
- Test: visibilità per tutte le combinazioni di fascia, con e senza amicizia, con blocco, con account sospeso.

#### `profili_privati`
*Funzionalità: F-01, F-10, F-20, F-22, F-42.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `utente_id` | `uuid` | PK, FK → `profili(id)` `on delete cascade` |
| `data_nascita` | `date` | not null; età ≥ 14 alla creazione |
| `checkin_abilitato` | `boolean` | default `false` (R-30) |
| `partecipazioni_visibili` | `boolean` | default `true` (R-67) |
| `notifiche_push_abilitate` | `boolean` | default `false`; vera se esiste almeno un dispositivo in `dispositivi_push`, scritta solo dal trigger `private.sincronizza_notifiche_push` (ADR-0026) |
| `onboarding_completato_il` | `timestamptz` | nullable; impostata alla fine dell'onboarding di sicurezza (F-10) |
| `generi_preferiti` | `text[]` | not null, default `'{}'`, check al massimo 11 elementi; codici di `generi_musicali` verificati dal trigger `private.verifica_generi_preferiti` (`NX064` per un codice sconosciuto), che toglie le ripetizioni e li ordina. Scopri mette prima le serate di questi generi (iterazione 13) |
| `notifica_weekend` | `boolean` | default `false`: notifica `weekend_pronto` del giovedì (F-22, R-43) |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S**: `utente_id = auth.uid()`.
- **U**: `utente_id = auth.uid()`; `GRANT UPDATE (checkin_abilitato, partecipazioni_visibili, onboarding_completato_il, generi_preferiti, notifica_weekend)` (`notifiche_push_abilitate` dall'iterazione 9 la scrive solo il database). Spegnere `notifica_weekend` toglie la notifica `weekend_pronto` non ancora letta (trigger `private.togli_notifica_weekend`). Il comune di partenza scelto con le preferenze non è qui: resta sul dispositivo (R-33). Spegnere `checkin_abilitato` termina il check-in attivo (trigger `private.dopo_disattivazione_checkin`, R-30). Il trigger `private.blocca_modifica_data_nascita` rifiuta qualsiasi modifica di `data_nascita` che non arrivi dalla RPC `public.correggi_data_nascita` (riservata agli amministratori e registrata in `azioni_moderazione`, che arriva con quella tabella): la RPC imposta per la propria transazione `noxa.correzione_data_nascita = 'consentita'`; ogni altra modifica fallisce con `NX007` (R-02).
- **I/D**: nessuna (creazione da trigger, eliminazione a cascata).
- Test delle preferenze: `050_preferenze_weekend` (ogni età del seed legge e cambia solo le proprie, generi sconosciuti rifiutati, data di nascita sempre bloccata, esportazione).
- Registrazione (ARCHITECTURE.md §4.1). `private.verifica_dati_registrazione(metadati)` controlla `username`, `nome_visualizzato`, `data_nascita` (età ≥ 14 a Roma, R-01) e `consensi` (versioni in vigore, R-63) e restituisce il primo codice d'errore (`NX001` età, `NX002` username non valido, `NX003` username in uso, `NX004` nome, `NX005` data, `NX006` consensi) o null. La usano:
  - l'hook di Supabase Auth `private.prima_della_creazione_utente(evento jsonb)` ("before user created", eseguito da `supabase_auth_admin`), che rifiuta la richiesta con `http_code 400` e il codice come messaggio;
  - il trigger `private.gestisci_nuovo_utente` (`before insert on auth.users`), che ripete la verifica (eccezione con il codice come SQLSTATE), crea `profili`, `profili_privati` e le due righe di `consensi`, poi toglie `data_nascita`, `username`, `nome_visualizzato` e `consensi` dai metadati.
- I trigger `private.rimuovi_dati_registrazione` (`before update of raw_user_meta_data on auth.users`) e `private.rimuovi_dati_registrazione_identita` (`before insert or update of identity_data on auth.identities`) tolgono gli stessi campi anche dalle copie che Supabase Auth scrive dopo la creazione: la data di nascita non arriva mai nel JWT (R-05).

#### `ruoli_utente`
*Funzionalità: F-40.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `ruolo` | `ruolo_utente` | PK (`utente_id`, `ruolo`) |
| `assegnato_il` | `timestamptz` | |

- **S**: `utente_id = auth.uid()` (l'app mostra il menu di moderazione).
- **I/U/D**: nessuna. Gestiti solo con `service_role` dalla console di amministrazione.

#### `consensi`
*Funzionalità: F-10, F-41.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `tipo` | `tipo_consenso` | |
| `versione` | `text` | es. `2026-10` |
| `accettato_il` | `timestamptz` | default `now()`, non scrivibile dal client |

Unico su (`utente_id`, `tipo`, `versione`).

- **S**: `utente_id = auth.uid()`.
- **I**: `utente_id = auth.uid()` e `versione = private.versione_corrente(tipo)`; `GRANT INSERT (utente_id, tipo, versione)`. Il primo consenso lo registra il trigger di registrazione.
- **U/D**: nessuna (registro di sola aggiunta, R-63).

**`private.versioni_documenti`** (schema non esposto, nessun permesso per `authenticated`): `tipo`, `versione` (`AAAA-MM`), `in_vigore_dal`, `novita text[]` (riassunto mostrato nel foglio "Nuova versione dei termini"). Una nuova versione si pubblica con una migrazione che inserisce una riga, insieme ai nuovi testi in `/termini` e `/privacy` e a `VERSIONI_DOCUMENTI` in `apps/web/src/features/account/documenti.ts`.

#### `dispositivi_push`
*Funzionalità: F-22.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `piattaforma` | `piattaforma` | |
| `token` | `text` | unico, al massimo 1000 caratteri; per `web` l'endpoint dell'iscrizione, solo verso i servizi push dei browser (`fcm.googleapis.com`, `updates.push.services.mozilla.com`, `web.push.apple.com`, `*.notify.windows.com`); per `android` il token FCM dell'app (iterazione 10, ADR-0027) |
| `chiave_p256dh`, `chiave_auth` | `text` | chiavi della cifratura del browser (base64url), obbligatorie per `web` |
| `descrizione` | `text` | al massimo 60 caratteri; etichetta generica scritta dall'app ("Android · Chrome", "Telefono · Noxa dalla Home", "Android · app Noxa"), senza modello né versione |
| `creato_il`, `ultimo_uso_il` | `timestamptz` | `ultimo_uso_il` rinnovato a ogni apertura dell'app sul dispositivo |

- **S/D**: `utente_id = auth.uid()`.
- **I/U**: nessuna diretta. RPC `public.registra_dispositivo_push(piattaforma, token, chiave_p256dh, chiave_auth, descrizione)` (`security definer`): registra o rinnova il dispositivo di chi chiama; se l'endpoint era di un altro account (stesso browser, altra persona) la sua riga si toglie; al massimo 10 dispositivi per persona, oltre si toglie il meno usato.
- Trigger `private.sincronizza_notifiche_push` (`after insert or delete`): aggiorna `profili_privati.notifiche_push_abilitate`.
- All'uscita dall'account l'app toglie il dispositivo; conservazione: 90 giorni dall'ultimo uso (§8, ADR-0026).

#### `notifiche`
*Funzionalità: F-11, F-13, F-14, F-21, F-22, F-32, F-33, F-40.* Dall'iterazione 13 anche `weekend_pronto` (job `notifica-weekend`, §8), con il solo campo `settimana` (`2026-W49`).

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `tipo` | `text` | check su un elenco: `richiesta_amicizia`, `amicizia_accettata`, `invito_gruppo`, `nuova_serata`, `aggiornamento_serata`, `checkin_amico`, `ritorno_avviato`, `ritorno_allerta`, `ritorno_arrivato`, `esito_moderazione`, `rimozione_gruppo`, `badge_ottenuto`, `riepilogo_pronto`, `weekend_pronto` (iterazione 13) |
| `dati` | `jsonb` | identificativi degli oggetti collegati, senza testi liberi di altri utenti |
| `letta_il` | `timestamptz` | nullable |
| `inviata_push_il` | `timestamptz` | nullable |
| `creata_il` | `timestamptz` | |

- **S**: `utente_id = auth.uid()`.
- **U**: `utente_id = auth.uid()`; `GRANT UPDATE (letta_il)`.
- **I**: nessuna per `authenticated`; le righe sono create solo da `private.crea_notifica`, chiamata dai trigger e dalle RPC. Dall'iterazione 6: `richiesta_amicizia` e `amicizia_accettata` (trigger `private.notifica_amicizia`, che `private.rimuovi_notifiche_amicizia` toglie se la richiesta viene rifiutata o annullata), `esito_moderazione` (`private.notifica_esito`). Dopo un blocco spariscono le notifiche che riguardano l'altra persona (R-17). Dall'iterazione 9: `checkin_amico` (trigger `private.notifica_checkin`, con i soli `checkin_id` e `utente_id`; tolta se il destinatario viene tolto) e il webhook `private.invia_push` (`after insert`), che per chi ha almeno un dispositivo chiama l'Edge Function `invia-push` con `pg_net`, il solo `notifica_id` e il segreto `x-noxa-segreto`; indirizzo e segreto stanno nel Vault (`invia_push_url`, `invia_push_segreto`) e senza di essi non parte nessuna richiesta (ADR-0026).
- Realtime: tabella nella pubblicazione `supabase_realtime` (§7).
- Conservazione: 90 giorni.

### 5.2 Relazioni tra utenti

#### `amicizie`
*Funzionalità: F-04, F-11.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `richiedente_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `destinatario_id` | `uuid` | FK → `profili(id)` `on delete cascade`; diverso da `richiedente_id` |
| `stato` | `stato_amicizia` | default `in_attesa` |
| `canale` | `canale_amicizia` | |
| `creata_il`, `accettata_il` | `timestamptz` | |

Indice unico su `(least(richiedente_id, destinatario_id), greatest(richiedente_id, destinatario_id))`.

- **S**: `auth.uid() in (richiedente_id, destinatario_id)`.
Vincolo: `accettata_il` è valorizzata se e solo se `stato = 'accettata'`.

- **S**: `auth.uid() in (richiedente_id, destinatario_id)`.
- **I**: `richiedente_id = auth.uid()` e `canale = 'ricerca'` e `stato = 'in_attesa'` e `private.stessa_fascia(richiedente_id, destinatario_id)` e `not private.c_e_blocco(...)` (R-10, R-11); `GRANT INSERT (richiedente_id, destinatario_id, canale)`. Il canale `codice_invito` si usa solo con la RPC `usa_codice_invito` (R-12).
- **U**: `destinatario_id = auth.uid()` e `stato = 'in_attesa'` (using), nuovo stato `accettata` (with check) (R-11); `GRANT UPDATE (stato)`.
- **D**: `auth.uid() in (richiedente_id, destinatario_id)` (rifiuto, annullamento, rimozione).
- Trigger: `private.limita_richieste_amicizia` (`before insert`): destinatario sospeso o bloccato `NX016`, coppia già in contatto `NX014`, 20 richieste in 24 ore `NX008`, 50 in attesa `NX009` (R-14); `private.imposta_accettata_il`. Dall'iterazione 7 un trigger `after delete` controlla l'invariante dei gruppi (R-15); dall'iterazione 6 si creano le notifiche `richiesta_amicizia` e `amicizia_accettata`.

#### `codici_invito`
*Funzionalità: F-11.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `codice` | `text` | PK, 10 caratteri da `gen_random_bytes` senza caratteri ambigui (`0 O 1 I L`) |
| `creato_da` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `creato_il` | `timestamptz` | |
| `scade_il` | `timestamptz` | `creato_il + interval '15 minutes'` |
| `usato_da` | `uuid` | nullable |
| `usato_il` | `timestamptz` | nullable |

- **S**: `creato_da = auth.uid()`.
- **I/U/D**: nessuna. RPC `public.crea_codice_invito()` (al massimo 10 ogni 24 ore, `NX010`) e `public.usa_codice_invito(codice)`. La seconda verifica: codice valido (`NX011`, anche per blocchi e account sospesi), nessuna amicizia o richiesta esistente (`NX014`), non usato (`NX013`), non scaduto (`NX012`); poi segna il codice come usato e crea un'amicizia `in_attesa` con canale `codice_invito`, con il **titolare del codice come destinatario**, che quindi deve accettarla (R-12). Il codice si accetta scritto a mano in minuscolo e con i trattini (`private.normalizza_codice`).
- Conservazione: `private.elimina_codici_invito_scaduti()` ogni ora, 24 ore dopo la scadenza.

#### `blocchi`
*Funzionalità: F-12, F-42.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `bloccante_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `bloccato_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `creato_il` | `timestamptz` | PK (`bloccante_id`, `bloccato_id`) |

- **S/I/D**: `bloccante_id = auth.uid()`. Il bloccato non vede il blocco (R-17).
- Trigger `private.applica_blocco` (`after insert`): elimina l'amicizia e le richieste tra i due; dall'iterazione 7 anche gli inviti a gruppi in attesa e l'invariante R-15.
- RPC `public.miei_bloccati()`: username e nome dei propri bloccati, il cui profilo non è più visibile dalla tabella (F-42).

#### `segnalazioni`
*Funzionalità: F-12, F-40.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `segnalante_id` | `uuid` | FK → `profili(id)` `on delete set null` |
| `tipo_oggetto` | `tipo_oggetto_segnalabile` | |
| `oggetto_id` | `uuid` | |
| `motivo` | `motivo_segnalazione` | |
| `dettagli` | `text` | al massimo 1000 caratteri |
| `priorita` | `smallint` | calcolata da trigger secondo R-53 (1 = massima) |
| `stato` | `stato_segnalazione` | default `aperta` |
| `gestita_da` | `uuid` | nullable |
| `conservazione_legale` | `boolean` | default `false` |
| `creata_il`, `chiusa_il` | `timestamptz` | |

- **S**: `segnalante_id = auth.uid()` (stato della propria segnalazione) oppure `private.e_moderatore()`.
- **I**: `segnalante_id = auth.uid()` e uno tra: `tipo_oggetto = 'profilo'` con un profilo diverso dal proprio che si può vedere o che si è bloccato; `tipo_oggetto = 'evento'` con un evento visibile (sottoquery soggetta alla RLS di `eventi`); `tipo_oggetto = 'immagine_locale'` con un locale visibile che ha una foto (`oggetto_id` = id del locale); dall'iterazione 6 `tipo_oggetto = 'foto_profilo'` con un profilo altrui visibile che ha una foto (R-52); dall'iterazione 7 `tipo_oggetto = 'gruppo'` per un gruppo di cui si è membri o invitati (il nome) e `tipo_oggetto = 'serata_gruppo'` per una serata visibile (titolo, luogo e note) (R-16, R-50). `GRANT INSERT (segnalante_id, tipo_oggetto, oggetto_id, motivo, dettagli)`. I flyer si segnalano dalla loro coda di revisione.
- **U**: `private.e_moderatore()`; `GRANT UPDATE (stato, gestita_da, conservazione_legale, chiusa_il)`.
- Trigger `private.prepara_segnalazione` (`before insert`): priorità 1 per `adescamento_o_rischio_minore`, 2 se il segnalante o il profilo segnalato è minorenne o, dall'iterazione 7, se il gruppo o la serata segnalati hanno membri minorenni, 3 per le altre (R-53); al massimo 20 segnalazioni ogni 24 ore per utente (`NX015`). Trigger `private.occulta_in_attesa` (`after insert`): per `adescamento_o_rischio_minore` da un account con almeno 7 giorni nasconde subito l'immagine segnalata (ADR-0023).
- RPC `public.mie_segnalazioni()`: le proprie segnalazioni con stato, oggetto (l'username per i profili, il titolo per gli eventi, il nome del locale per le foto) e l'ultima decisione motivata da `azioni_moderazione` (DSA art. 17); dall'iterazione 6 anche `azione_id`, se è reclamabile e lo stato e l'esito del reclamo. Di un'escalation chi ha segnalato riceve solo un testo generico (R-55).
- Moderazione: `coda_segnalazioni`, `dettaglio_segnalazione`, `prendi_in_carico_segnalazione`, `decidi_segnalazione`, `escalation_segnalazione` (§5.10). La decisione chiude tutte le segnalazioni aperte sullo stesso oggetto e le notifica.
- **D**: nessuna.

#### `azioni_moderazione`
*Funzionalità: F-40.*

Registro di sola aggiunta delle decisioni e degli accessi (DSA art. 17, R-53, R-69).

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `moderatore_id` | `uuid` | FK → `profili(id)` `on delete set null` |
| `segnalazione_id` | `uuid` | nullable, FK → `segnalazioni(id)` |
| `tipo_oggetto` | `tipo_oggetto_segnalabile` | |
| `oggetto_id` | `uuid` | |
| `azione` | `azione_moderazione` | |
| `motivazione` | `text` | obbligatoria tranne che per `accesso_segnalazione` |
| `conservazione_legale` | `boolean` | default `false` |
| `creata_il` | `timestamptz` | |

- **S**: `private.e_moderatore()`.
- **I**: `private.e_moderatore()` e `moderatore_id = auth.uid()`.
- **U/D**: nessuna.
- Dall'iterazione 5 il registro si riempie anche da solo: il trigger `private.registra_modifica_moderatore` registra le modifiche dei moderatori a locali, fonti ed eventi, e le RPC di moderazione registrano le loro decisioni con `private.registra_azione` (`tipo_oggetto` `locale`, `fonte`, `evento` o `candidato_locale`). Nessuna azione dell'area di moderazione è silenziosa. Dall'iterazione 6 le decisioni sulle segnalazioni, sui flyer e sui reclami passano da `private.registra_decisione`; l'occultamento automatico si registra con autore nullo ("Sistema").
- Dall'iterazione 8 un'`escalation_autorita` attiva il trigger `private.registra_account_conservato`, che annota l'account coinvolto (profilo, foto profilo, autore del flyer, del nome del gruppo o dei testi della serata) in `private.account_conservati` (`utente_id`, `azione_id`, `conservato_il`, `dati`, `eliminato_il`). Se l'account viene eliminato, `elimina_mio_account` copia lì email, username, nome, data di nascita e date di registrazione e ultimo accesso. Nessun ruolo dell'app legge la tabella; la riga si elimina a mano a procedimento concluso (R-55, ADR-0025).

#### `contenuti_occultati`
*Funzionalità: F-40. ADR-0023, R-55.*

Immagini nascoste in attesa della decisione di un moderatore o conservate come prova.

| Colonna | Tipo | Vincoli |
|---|---|---|
| `tipo_oggetto` | `tipo_oggetto_segnalabile` | solo `foto_profilo`, `evento`, `immagine_locale` |
| `oggetto_id` | `uuid` | PK (`tipo_oggetto`, `oggetto_id`) |
| `segnalazione_id` | `uuid` | nullable, FK → `segnalazioni(id)` `on delete set null` |
| `automatico` | `boolean` | `true` per l'occultamento automatico, `false` per l'escalation |
| `conservazione_legale` | `boolean` | default `false`; con `true` la riga non si toglie con una decisione |
| `creato_il` | `timestamptz` | |

- **S**: `private.e_moderatore()`. Gli utenti non leggono la tabella: l'effetto si vede nelle copertine (`sostitutiva`), in `profili.avatar_nascosto` e nelle policy dei bucket, che non consegnano l'immagine.
- **I/U/D**: nessuna; scrivono `private.occulta_in_attesa`, `private.applica_escalation` e `decidi_segnalazione` (che la toglie quando l'immagine è rimossa o quando non resta nessuna segnalazione aperta sull'oggetto).

#### `reclami`
*Funzionalità: F-06, F-12, F-40. DSA art. 20.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `azione_id` | `uuid` | FK → `azioni_moderazione(id)` `on delete cascade` |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `testo` | `text` | 1–1000 caratteri |
| `stato` | `stato_reclamo` | default `inviato` |
| `esito` | `text` | nullable, `confermata` o `cambiata` |
| `motivazione_esito` | `text` | nullable, al massimo 500 caratteri |
| `preso_da`, `deciso_da` | `uuid` | nullable, FK → `profili(id)` `on delete set null` |
| `creato_il`, `deciso_il` | `timestamptz` | |

Vincoli: unico su (`azione_id`, `utente_id`); `stato = 'deciso'` se e solo se esito, motivazione e data della decisione ci sono.

- **S**: `utente_id = auth.uid()`, con `GRANT SELECT` su tutte le colonne tranne `preso_da` e `deciso_da`: chi presenta il reclamo vede stato ed esito, non chi lo ha deciso.
- **I/U/D**: nessuna diretta. `presenta_reclamo(azione, testo)`: solo gli interessati (`private.interessati_azione`), entro 6 mesi (`NX028`), uno per decisione (`NX029`), decisioni previste (`NX030`). `esamina_reclamo` e `decidi_reclamo` per i moderatori; `decidi_reclamo` rifiuta chi ha preso la decisione contestata (`NX031`). Cambiare la decisione annulla l'effetto dove si può: il flyer rifiutato torna in revisione, l'account torna attivo, la segnalazione chiusa senza violazione si riapre.
- Conservazione: 12 mesi dalla decisione, salvo che la decisione contestata sia conservata come prova (`private.applica_conservazione`, SAFETY_PRIVACY.md §10).

### 5.3 Locali, fonti, eventi

#### `locali`
*Funzionalità: F-01, F-02, F-03, F-44, F-46.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `nome` | `text` | 1–120 caratteri |
| `nome_normalizzato` | `text` | per il matching (EVENT_INGESTION.md §6.1) |
| `indirizzo`, `comune` | `text` | not null |
| `provincia` | `text` | check `in ('MI', 'MB')` nella Fase 1; l'elenco si estende con una migrazione (Fase 3) |
| `posizione` | `geography(Point, 4326)` | indice GiST |
| `osm_id` | `text` | nullable, unico |
| `google_place_id` | `text` | nullable, unico (unico dato di Google conservato, ADR-0008) |
| `sito_web`, `instagram_username` | `text` | nullable; check sul formato (solo `https://…` dall'iterazione 12, username Instagram) |
| `immagine_path` | `text` | nullable; percorso nel bucket `immagini-locali`: `<id>.webp` o, dall'iterazione 5, `<id>-<versione>.webp` (ADR-0018). Ogni foto nuova ha un percorso suo, così resta invisibile agli utenti finché non è approvata |
| `immagine_fonte` | `fonte_immagine_locale` | nullable; obbligatoria se `immagine_path` non è null |
| `immagine_attribuzione` | `text` | nullable; obbligatoria con `licenza_libera`; mostrata nel dettaglio evento |
| `immagine_riferimento` | `text` | nullable; obbligatorio con `autorizzazione_locale` (riferimento al documento di autorizzazione) |
| `immagine_approvata_da` | `uuid` | nullable, FK → `profili(id)` `on delete set null`; moderatore che ha caricato e approvato la foto (R-56), impostato dal trigger |
| `immagine_approvata_il` | `timestamptz` | nullable; obbligatoria con la foto, impostata dal trigger |
| `attivo` | `boolean` | default `true` |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S**: `authenticated` con `attivo = true`; moderatori: tutti.
- **I/U**: `private.e_moderatore()`, con permessi di colonna: `GRANT INSERT/UPDATE (nome, indirizzo, comune, provincia, posizione, osm_id, google_place_id, sito_web, instagram_username, attivo)`. `nome_normalizzato` lo calcola il trigger `private.imposta_nome_normalizzato` con `private.normalizza_nome(nome)`. Le colonne `immagine_*` si cambiano solo con le RPC `public.salva_foto_locale(locale, percorso, fonte, senza_persone, senza_alcol, attribuzione, riferimento)` (percorso del locale, `22023` altrimenti; le due conferme del moderatore sono obbligatorie, `NX023`; il file deve essere nel bucket, `NX024`; restituisce il percorso della foto sostituita, che l'app elimina) e `public.rimuovi_foto_locale(locale, motivazione)` (motivazione obbligatoria, `NX021`; `NX025` senza foto; restituisce il percorso da eliminare), che registrano l'azione in `azioni_moderazione` (R-56). Il check `locali_immagine_coerente` impone percorso, fonte, approvazione e attribuzione (licenza libera) o riferimento (autorizzazione del locale) coerenti quando `immagine_path` è valorizzato, e nessun dato della foto quando manca. Il trigger `private.registra_approvazione_immagine` scrive `immagine_approvata_da` e `immagine_approvata_il` a ogni nuova foto o nuova fonte.
- Registro automatico: il trigger `private.registra_modifica_moderatore` (`after insert or update` su `locali`, `fonti` ed `eventi`) scrive in `azioni_moderazione` ogni modifica fatta da un moderatore con i campi cambiati, salvo quando la RPC che l'ha fatta ha già registrato l'azione (`noxa.azione_registrata`).
- RPC `public.locali_moderazione()` (elenco con fonti totali e attive, eventi dei prossimi 7 giorni e "da verificare" se ha fonti non verificate) e `public.locale_moderazione(locale)` (scheda con coordinate e nome di chi ha approvato la foto).
- Worker: `GRANT SELECT` a `noxa_worker`, policy `to noxa_worker using (true)`.

#### `fonti`
*Funzionalità: F-07, F-40, F-44.*

Una fonte è un punto da cui si raccolgono eventi: il sito di un locale, il suo account
Instagram, la sua pagina su un aggregatore.

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `locale_id` | `uuid` | FK → `locali(id)` |
| `tipo` | `tipo_fonte` | unico con `lower(url)` |
| `url` | `text` | URL della pagina (`https?://…`) o, per Instagram, l'username senza `@` |
| `adattatore` | `text` | nullable; nome registrato nel worker (es. `sito_jsonld`, `instagram_business_discovery`) |
| `frequenza_minuti` | `integer` | ≥ 360 per i siti, ≥ 720 per Instagram, ≤ 10080 |
| `pagine_massime` | `smallint` | 1–50, default 10 |
| `stato_conformita` | `stato_conformita` | default `da_verificare` |
| `robots_esito` | `text` | `consentito`, `vietato` o `non_applicabile` (API ufficiale) |
| `termini_url`, `termini_letti_il` | `text`, `date` | link ai termini d'uso e data della lettura |
| `note_conformita` | `text` | note sulla verifica, al massimo 2000 caratteri |
| `verificata_il`, `verificata_da` | `timestamptz`, `uuid` | impostati dal trigger a ogni cambio di conformità |
| `attiva` | `boolean` | default `false` |
| `ultima_esecuzione_il` | `timestamptz` | ultima esecuzione non di prova |
| `ultimo_esito` | `jsonb` | conteggi e codice d'errore dell'ultima esecuzione (anche di prova) |
| `errori_consecutivi`, `esecuzioni_senza_eventi` | `integer` | dopo 5 errori la fonte si disattiva; da 3 esecuzioni senza eventi l'allarme |
| `ultimo_errore`, `disattivata_automaticamente_il` | `text`, `timestamptz` | ultimo errore e momento della disattivazione automatica |
| `dominio` | `text` | generata: host dell'URL, `graph.facebook.com` per Instagram (chiave di concorrenza dei job) |

Vincoli (ADR-0008): `fonti_conformita_verificata`: `consentita` solo per siti e Instagram,
con `verificata_il`, termini con link e data e `robots_esito = 'consentito'` (siti) o
`'non_applicabile'` (Instagram); gli aggregatori non diventano consentiti senza accordo
(D-05). `fonti_attiva_consentita`: `attiva` solo se `consentita` e con un adattatore.

- **S/I/U**: `private.e_moderatore()`, con permessi di colonna sui campi della fonte e della verifica (non su quelli dell'esito).
- **D**: nessuna: le righe restano per `eventi_fonti` e per lo storico.
- Trigger `private.prepara_fonte` (`before insert or update`): per i moderatori imposta `verificata_il/da` a ogni cambio di conformità, spegne una fonte non consentita e azzera i contatori degli errori a ogni riattivazione; a `noxa_worker` vieta di attivare (`NX019`).
- Worker: `SELECT` e `UPDATE (ultima_esecuzione_il, ultimo_esito, errori_consecutivi, esecuzioni_senza_eventi, ultimo_errore, disattivata_automaticamente_il, attiva)`.
- RPC `public.esegui_fonte_ora(fonte uuid)`: accoda subito `esegui_fonte` per una fonte consentita con adattatore (`NX022` altrimenti), come prova se non è attiva; restituisce il job, nuovo o già in coda.

#### `esecuzioni_fonte`
*Funzionalità: F-40, F-44.*

Storico delle esecuzioni (EVENT_INGESTION.md §8): `id` (identity), `fonte_id` (FK `on delete
cascade`), `prova`, `iniziata_il`, `durata_ms`, `pagine_lette`, `eventi_letti`,
`eventi_nuovi`, `eventi_uniti`, `eventi_in_revisione`, `eventi_scartati`, `codice_errore`
(`^[A-Z0-9_]{2,40}$`), `messaggio_errore` (al massimo 500 caratteri). Nessun dato personale.

- **S**: `private.e_moderatore()`. Worker: `SELECT`, `INSERT`.
- Conservazione: 90 giorni (`private.applica_conservazione`).

#### `candidati_locali`
*Funzionalità: F-40, F-44.*

Locali trovati dal bootstrap (EVENT_INGESTION.md §2.1), da verificare a mano.

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `origine` | `text` | `osm` o `google` |
| `osm_id`, `google_place_id` | `text` | unici; uno dei due secondo l'origine |
| `nome`, `indirizzo`, `comune`, `provincia`, `posizione`, `sito_web` (solo `https://…`) | | solo per OSM: da Google si conserva **solo** il `place_id` (check `candidati_locali_identificativo`, ADR-0008) |
| `possibile_doppione_id` | `uuid` | FK → `locali(id)`: locale entro 200 m o con lo stesso nome normalizzato |
| `stato` | `text` | `da_verificare`, `creato`, `unito`, `scartato` |
| `locale_id`, `deciso_da`, `deciso_il` | | esito della verifica |

- **S**: `private.e_moderatore()`. **I/U/D**: nessuna per gli utenti; le decisioni passano dalla RPC `public.decidi_candidato_locale(candidato, esito, locale, motivazione)`: `creato` dopo aver creato il locale, `unito` a un locale esistente (motivazione obbligatoria), `scartato` (motivazione obbligatoria); l'identificativo OSM o Google passa al locale senza sovrascrivere altri dati; `NX025` se già deciso.
- Worker: `SELECT`, `INSERT` con `stato = 'da_verificare'` (comando `noxa_worker.fonti.bootstrap_locali --importa`).
- RPC `public.candidati_da_verificare()`: candidati aperti con coordinate e nome del possibile doppione.
- Conservazione: le righe decise restano, così un candidato scartato non torna nella coda.

#### `eventi`
*Funzionalità: F-01, F-02, F-03, F-06, F-44.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `locale_id` | `uuid` | FK → `locali(id)`, not null |
| `titolo` | `text` | 1–200 caratteri |
| `descrizione` | `text` | al massimo 500 caratteri, nullable |
| `inizio` | `timestamptz` | |
| `fine` | `timestamptz` | nullable, > `inizio` |
| `data_serata` | `date` | calcolata dal trigger `private.calcola_data_serata`: data di `inizio - 6 ore` nel fuso `Europe/Rome` |
| `eta_minima` | `smallint` | not null, default 18, check 14–30 (R-20, R-21) |
| `eta_minima_dichiarata` | `boolean` | `false` se il valore è quello predefinito; check `eta_minima_dichiarata or eta_minima = 18` (R-21) |
| `riferimenti_alcol` | `boolean` | default `false` (R-23) |
| `artisti` | `text[]` | al massimo 20 elementi |
| `prezzo_min_centesimi` | `integer` | nullable, ≥ 0 |
| `url_biglietti` | `text` | nullable, link esterno (PRD F-15), check `https://…` (dall'iterazione 12 nessun link in chiaro) |
| `immagine_path` | `text` | nullable, solo da flyer approvato, bucket `flyer-pubblicati`, sempre `eventi/<id>.webp` |
| `copertina_colori` | `jsonb` | nullable; tavolozza della copertina generata letta in memoria da un'immagine della fonte (ADR-0030): `{scuro: {fondo, 1, 2, bagliore}, chiaro: {…}, calcolata_il}`, colori `#RRGGBB` maiuscoli; check `private.copertina_colori_valida`, che usa `private.tavolozza_valida` per ogni tema (nessun altro campo, mai l'immagine). Scritta dal worker, una volta per serata (titolo + locale), ricalcolata dopo 30 giorni |
| `stato` | `stato_evento` | default `in_revisione` (R-51) |
| `pubblicato_il` | `timestamptz` | nullable; prima pubblicazione, scritta solo dal trigger `private.imposta_pubblicato_il` (`before insert or update`), che ignora il valore inviato da chi scrive e non la cambia più dopo la prima volta. Per «Nuova» in Scopri (iterazione 13); per gli eventi pubblicati prima vale `creato_il` |
| `ultima_verifica_il` | `timestamptz` | ultima volta in cui una fonte ha confermato l'evento |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

Indici: `(data_serata)`, `(locale_id, data_serata)`, GIN su `artisti`, indice trigram
(`pg_trgm`) su `titolo` per la deduplicazione.

- **S** (`authenticated`): stessa regola di `private.evento_visibile_a(id, auth.uid())`: `stato in ('pubblicato', 'annullato')`, `eta_minima <= eta_di(auth.uid())` e niente `riferimenti_alcol` per i minorenni (R-20, R-21, R-23). Moderatori con due fattori: tutti.
- **U**: `private.e_moderatore()` per le correzioni ordinarie (titolo, orari, locale, prezzo, biglietti), registrate in automatico. Stato, abbassamento dell'età dichiarata e rimozione dei riferimenti all'alcol passano solo dalle RPC `public.cambia_stato_evento(evento, stato, motivazione)` (pubblica da `in_revisione` o `annullato`; annulla da `pubblicato`; rifiuta da `in_revisione` o `pubblicato`; `NX026` per gli altri passaggi; motivazione obbligatoria per annullare e rifiutare) e `public.correggi_eta_alcol_evento(evento, eta_minima, eta_minima_dichiarata, riferimenti_alcol, motivazione)`; senza la RPC il trigger `private.proteggi_eta_evento` rifiuta con `NX020` (R-22, R-23). RPC `public.eventi_moderazione(testo, stati, dal, al, locale)`: ricerca dei moderatori, al massimo 200 eventi.
- **I/D**: nessuna per `authenticated`.
- Worker: `SELECT`, `INSERT`, `UPDATE` con policy `to noxa_worker`. Il trigger `private.proteggi_eta_evento` impedisce al worker di abbassare `eta_minima` o di rendere "non dichiarata" un'età quando `eta_minima_dichiarata = true` (`NX017`) e di impostare `riferimenti_alcol` da `true` a `false` (`NX018`) (R-22); solo un moderatore può farlo, con una riga in `azioni_moderazione`. Se invece l'età era quella predefinita (`eta_minima_dichiarata = false`), la prima età dichiarata da una fonte verificata la sostituisce, anche se più bassa di 18: diventa un dato noto e non più una supposizione (R-21).
- Trigger `private.calcola_data_serata`: `data_serata` = data di `inizio` nel fuso `Europe/Rome` meno 6 ore (un evento che inizia alle 02:30 appartiene alla serata precedente).
- RPC `public.cerca_eventi(lat double precision, lon double precision, raggio_km numeric, dal date, al date, generi text[], eta_minima_max smallint, solo_amici boolean)`, tutti i parametri facoltativi: `security invoker`, quindi soggetta alla policy. Senza date cerca la serata in corso; rifiuta con `22023` coordinate incomplete o fuori intervallo, distanze fuori da 1–100 km e intervalli di date invertiti o più lunghi di 62 giorni. Esclude gli eventi già finiti (`fine`, o `inizio` + 6 ore) e quelli di locali non attivi. `eta_minima_max` restringe soltanto tra gli eventi già visibili; `generi` vale se l'evento ha almeno uno dei generi; `solo_amici` tiene gli eventi con almeno un amico visibile. Sceglie prima al massimo 300 eventi in ordine di inizio, poi calcola per quelli: generi, coordinate del locale, distanza in metri dal punto (`ST_Distance` su `geography`, null senza punto), copertina (`copertina_tipo` `locale` → `flyer` → `tipografica`, `copertina_path`, `copertina_attribuzione`, ADR-0018; `copertina_colori` per la copertina generata, ADR-0030), numero di amici che partecipano e interessati, i primi tre amici (id, nome, stato), la propria scelta e, dall'iterazione 13, `pubblicato_il`. Gli amici passano dalla RLS di `partecipazioni_evento` e `profili` (R-67). Le coordinate non vengono salvate (R-33). Prova di prestazioni: `021_prestazioni_cerca_eventi` (5.000 eventi, 95° percentile < 800 ms).
- RPC `public.cerca_eventi_pubblici(dal date, al date)` (ADR-0036): `security definer`, eseguibile **solo** dal ruolo `anon` (né `authenticated` né altri), è l'unico accesso ai dati per chi non ha un account, usato dall'elenco pubblico del sito. Senza date la serata in corso; rifiuta con `22023` intervalli invertiti, più lunghi di 31 giorni, che iniziano prima di ieri o finiscono oltre 92 giorni da oggi. Stesse condizioni della policy per un adulto: eventi `pubblicato` o `annullato` di locali attivi, non ancora finiti; al massimo 300 in ordine di inizio. Restituisce `id`, `riservato` (= `riferimenti_alcol`), titolo, orari, `data_serata`, età minima e se è dichiarata, stato, generi, nome e comune del locale, `copertina_colori`. Per le serate con riferimenti all'alcol titolo, generi e colori sono null o vuoti e l'età minima è almeno 18 (R-23). Nessun dato degli utenti, nessuna posizione, nessuna immagine. `public.generi_pubblici()` (stessi permessi) restituisce codice e nome dei generi. Test: `045_catalogo_pubblico`.
- RPC `public.dettaglio_evento(evento uuid)`: `security invoker`; zero righe se l'evento non si vede. Restituisce i campi dell'evento, generi, locale con indirizzo e coordinate, copertina come sopra (con `copertina_colori`), la fonte più affidabile con un link (`sito_locale` → `instagram` → altre, poi la più recente; per i soli flyer il sito o l'Instagram del locale), gli amici visibili con username e stato, la propria scelta e la sua visibilità.

#### `generi_musicali`
*Funzionalità: F-01.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `codice` | `text` | PK, `^[a-z_]{2,30}$`: `techno`, `house`, `hip_hop`, `reggaeton`, `commerciale`, `latino`, `drum_and_bass`, `elettronica`, `indie`, `live`, `altro` (inseriti dalla migrazione) |
| `nome` | `text` | |

- **S**: `authenticated`. **I/U/D**: solo migrazioni.

#### `eventi_generi`
*Funzionalità: F-01, F-03.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `evento_id` | `uuid` | FK → `eventi(id)` `on delete cascade` |
| `genere_codice` | `text` | FK → `generi_musicali(codice)`; PK composta |

- **S**: `exists (select 1 from eventi e where e.id = evento_id)`. La sottoquery è soggetta alla RLS di `eventi`.
- **I/D**: `private.e_moderatore()` (correzione dei generi dalla scheda evento).
- Worker: `SELECT`, `INSERT`, `DELETE`.

#### `eventi_fonti`
*Funzionalità: F-03, F-06, F-44.*

Provenienza di ogni evento: tutte le fonti che lo hanno confermato.

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `evento_id` | `uuid` | FK → `eventi(id)` `on delete cascade` |
| `fonte_id` | `uuid` | nullable, FK → `fonti(id)` (iterazione 5) |
| `caricamento_flyer_id` | `uuid` | nullable, FK → `caricamenti_flyer(id)` `on delete set null` (aggiunta con la tabella `caricamenti_flyer`, iterazione 6) |
| `tipo_origine` | `text` | un valore di `tipo_fonte` oppure `flyer` (check) |
| `url_originale` | `text` | `https://…` (il worker porta `http://` a `https://`, `in_https`); obbligatorio tranne per i flyer (check `eventi_fonti_link`) |
| `id_esterno` | `text` | nullable |
| `raccolto_il` | `timestamptz` | |
| `ultima_conferma_il` | `timestamptz` | ultima esecuzione della fonte che ha trovato l'evento |
| `assenze_consecutive` | `smallint` | esecuzioni di fila in cui la fonte non l'ha più trovato (possibili annullamenti, EVENT_INGESTION.md §7) |

Vincolo: al massimo uno tra `fonte_id` e `caricamento_flyer_id` è valorizzato
(`num_nonnulls(...) <= 1`): nessuno dei due se il caricamento è stato eliminato o per i dati
di esempio del seed.

- **S**: come `eventi_generi`. `GRANT SELECT` escludendo `caricamento_flyer_id`, così chi ha caricato un flyer resta anonimo.
- Worker: `SELECT`, `INSERT`, `UPDATE (url_originale, id_esterno, raccolto_il, ultima_conferma_il, assenze_consecutive)`.
- RPC `public.possibili_annullamenti()` e `public.decidi_possibile_annullamento(evento, annullato, motivazione)`: l'elenco indica solo se qualcuno si è segnato, senza dire chi (R-69); "è ancora in programma" azzera le assenze, "conferma annullamento" passa da `cambia_stato_evento`.

#### `eventi_grezzi`
*Funzionalità: F-06, F-07, F-40, F-44.*

Area di transito della pipeline (EVENT_INGESTION.md §3).

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `fonte_id` | `uuid` | nullable, FK → `fonti(id)` |
| `caricamento_flyer_id` | `uuid` | nullable, FK → `caricamenti_flyer(id)` `on delete cascade` |
| `payload` | `jsonb` | conforme a `packages/schemas/evento.schema.json`; per gli scarti solo URL, identificativo, titolo e inizio |
| `hash_contenuto` | `text` | SHA-256 del payload normalizzato; unico per `fonte_id` |
| `stato` | `stato_grezzo` | |
| `evento_id` | `uuid` | nullable: evento creato o in cui il grezzo è stato unito |
| `evento_candidato_id` | `uuid` | nullable: possibile duplicato da revisionare |
| `punteggio_dedup` | `numeric(5,2)` | nullable |
| `nota_revisione` | `text` | nullable: motivo della revisione (es. "locale non riconosciuto", "modifica rilevante") |
| `errore` | `text` | nullable |
| `creato_il` | `timestamptz` | |

- Colonne aggiunte nell'iterazione 5: `decisione` (`stesso_evento` o `distinti`), `deciso_da`, `deciso_il`. Stati: `normalizzato` = ha creato un evento nuovo; `unito` = fuso in un evento esistente; `in_revisione_dedup` = nella coda dei duplicati; `scartato` = evento passato o troppo lontano; `errore` = dato non valido (con il codice in `errore`).
- **S**: `private.e_moderatore()`. **U**: nessuna diretta: la decisione passa dalla RPC `public.decidi_duplicato(grezzo, stesso_evento)`, che la registra, la annota sul grezzo (`NX025` se già decisa) e accoda il job `deduplica_grezzo`; il worker applica fusione o creazione con le regole del §7 di EVENT_INGESTION.md. RPC `public.coda_duplicati()`: grezzi in revisione non decisi con l'evento candidato (locale, generi, link) per il confronto affiancato.
- Worker: `SELECT`, `INSERT`, `UPDATE`.
- Conservazione: 30 giorni.

#### `caricamenti_flyer`
*Funzionalità: F-06, F-40.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete set null` |
| `storage_path` | `text` | `<utente_id>/<uuid>.<ext>` nel bucket `flyer-caricati` |
| `stato` | `stato_caricamento` | default `caricato` |
| `risultato_estrazione` | `jsonb` | output validato del modello |
| `modello` | `text` | id del modello usato |
| `versione_prompt` | `text` | |
| `confidenza` | `numeric(3,2)` | 0–1 |
| `phash` | `text` | hash percettivo dell'immagine (EVENT_INGESTION.md §3.2) |
| `evento_id` | `uuid` | nullable; resta null finché il locale non è risolto (EVENT_INGESTION.md §3.1, passo 5) |
| `motivo_rifiuto` | `text` | nullable, mostrato all'utente |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S**: `utente_id = auth.uid()` oppure `private.e_moderatore()`, con `GRANT SELECT (id, stato, evento_id, motivo_rifiuto, creato_il)` al ruolo `authenticated`: l'utente vede lo stato, non l'output grezzo del modello. I permessi di colonna valgono per tutto il ruolo `authenticated`, moderatori compresi: i moderatori leggono le altre colonne (`risultato_estrazione`, `confidenza`, `storage_path`) solo tramite la RPC `public.coda_flyer()`, che non restituisce `utente_id` (R-69).
- **I**: `utente_id = auth.uid()` e `stato = 'caricato'` e `storage_path like auth.uid()::text || '/%'`. Trigger `private.limita_caricamenti_flyer` (R-54) e accodamento del job `analizza_flyer`.
- **U**: nessuna diretta; le decisioni passano dalla RPC `public.decidi_flyer(caricamento uuid, esito text, dati jsonb, motivazione text, evento_esistente uuid)` (`approva`, `unisci`, `rifiuta`), che aggiorna caricamento ed evento e registra l'azione. Trigger `private.proteggi_caricamento_flyer`: il worker non approva mai e unisce solo a un evento già pubblicato (R-51); `private.esito_caricamento_flyer` notifica l'esito a chi ha caricato (mai dopo un'escalation) e registra le decisioni automatiche del worker; `private.ritira_evento_del_flyer` elimina l'evento in revisione nato solo da una richiesta cancellata.
- R-54: il limite di 10 caricamenti in 24 ore conta le righe di `private.registro_caricamenti_flyer` (24 ore di conservazione), che la cancellazione di una richiesta non svuota; `flyer_disponibili()` dice quanti ne restano e quando se ne libera uno.
- RPC `miei_flyer()`: i propri caricamenti con stato, motivo del rifiuto, ultima decisione e reclamo.
- **D**: `utente_id = auth.uid()`: elimina la richiesta e l'immagine, ma non l'evento già approvato.
- Worker: `SELECT`, `UPDATE (stato, risultato_estrazione, modello, versione_prompt, confidenza, phash, evento_id, motivo_rifiuto)`.

### 5.4 Partecipazione e gruppi

#### `partecipazioni_evento`
*Funzionalità: F-04, F-05.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade` |
| `evento_id` | `uuid` | FK → `eventi(id)` `on delete cascade`; PK composta |
| `stato` | `stato_partecipazione_evento` | |
| `visibile_agli_amici` | `boolean` | not null; se non indicato lo imposta il trigger `private.imposta_visibilita_partecipazione` da `profili_privati.partecipazioni_visibili` (R-67) |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S**: `utente_id = auth.uid()` oppure (`visibile_agli_amici` e `utente_id = any (private.miei_amici())` e l'evento è visibile, con una sottoquery soggetta alla RLS di `eventi`) (R-17, R-20, R-67). I moderatori non le vedono (R-69).
- **I**: `utente_id = auth.uid()` e `private.evento_partecipabile(evento_id)`; `GRANT INSERT (utente_id, evento_id, stato, visibile_agli_amici)`.
- **U**: `utente_id = auth.uid()` (using e with check) e `private.evento_partecipabile(evento_id)`; `GRANT UPDATE (stato, visibile_agli_amici)`.
- **D**: `utente_id = auth.uid()`.
- Indice `(evento_id)` per il conteggio degli amici in `cerca_eventi`.

#### `gruppi`
*Funzionalità: F-13.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `nome` | `text` | 1–40 caratteri, senza spazi ai lati |
| `creato_da` | `uuid` | FK → `profili(id)` `on delete set null` |
| `nome_scritto_da` | `uuid` | FK → `profili(id)` `on delete set null`; chi ha scritto il nome attuale, riceve la decisione se un moderatore lo rimuove (R-52) |
| `colore` | `text` | predefinito `ciano`; check `gruppi_colore`: `ciano`, `blu`, `viola`, `rosa`, `rosso`, `arancione`, `giallo`, `verde` (token `--colore-gruppo-*`, iterazione 12) |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S**: `private.e_membro(id)`: membri e invitati, nessun elenco di gruppi altrui (R-11).
- **I**: `creato_da = auth.uid()` e `private.account_attivo(auth.uid())` (R-55); `GRANT INSERT (id, nome, creato_da, colore)`. Il trigger `private.aggiungi_creatore_gruppo` (`after insert`) inserisce il creatore come `admin` attivo.
- **U**: `private.e_admin_gruppo(id)` (using e with check); `GRANT UPDATE (nome, colore)`. Test del colore: `049_colore_gruppi`.
- **D**: `private.e_admin_gruppo(id)`; inviti, serate e risposte si eliminano a cascata.
- Trigger `private.prepara_gruppo` (`before insert or update of nome`): al massimo 10 gruppi creati ogni 24 ore per utente (`NX045`, come R-14); imposta `nome_scritto_da`, che una rimozione dei moderatori conserva.
- La rimozione del nome con `decidi_segnalazione` lo sostituisce con «Gruppo».

#### `membri_gruppo`
*Funzionalità: F-13.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `gruppo_id` | `uuid` | FK → `gruppi(id)` `on delete cascade` |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade`; PK composta |
| `ruolo` | `ruolo_gruppo` | default `membro`; `admin` solo con stato `attivo` |
| `stato` | `stato_membro` | default `invitato` |
| `invitato_da` | `uuid` | FK → `profili(id)` `on delete set null` |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S**: la propria riga oppure `private.e_membro_attivo(gruppo_id)`: un invitato non vede gli altri membri finché non accetta (R-13).
- **I**: `invitato_da = auth.uid()` e `stato = 'invitato'` e `ruolo = 'membro'` e `private.e_membro_attivo(gruppo_id)` e `private.account_attivo(auth.uid())` e `private.sono_amici(auth.uid(), utente_id)` e `private.puo_entrare_nel_gruppo(gruppo_id, utente_id)` (R-11, R-15). Il trigger `private.verifica_invito_gruppo` ripete i controlli con codici precisi per l'app: `NX037` gruppo pieno, `NX038` persona già nel gruppo o non invitabile.
- **U**: due policy: l'invitato porta il proprio `stato` da `invitato` ad `attivo`; un admin cambia il `ruolo` di un membro attivo. `GRANT UPDATE (stato, ruolo)`. Il trigger `private.proteggi_membri_gruppo` rifiuta ogni altro cambio (`NX044`) e ricontrolla R-15 all'accettazione (`NX038`); solo le operazioni di sistema (`noxa.operazione_gruppi = 'sistema'`, nuovo admin) lo saltano.
- **D**: `utente_id = auth.uid()` (uscita o rifiuto dell'invito) oppure `private.e_admin_gruppo(gruppo_id)`.
- Trigger `after`: `private.notifica_invito_gruppo` (notifica `invito_gruppo` con i soli identificativi); `private.dopo_accettazione_gruppo` (toglie la notifica dell'invito accettato, garantisce un admin quando un admin torna membro); `private.dopo_uscita_gruppo` (toglie la notifica dell'invito, le risposte alle serate del gruppo e i passaggi offerti; notifica `rimozione_gruppo` con il solo motivo (`tolto`, `fasce` o `compleanno`), senza il nome del gruppo, scritto da altri, mai dopo un blocco né all'eliminazione del gruppo; poi `private.garantisci_admin_gruppo`).
- Invariante R-15: `private.applica_invariante_gruppi` dopo la cancellazione di un'amicizia accettata (`private.invariante_dopo_amicizia`) e dopo un blocco (`private.applica_blocco`, che toglie prima senza notifica gli inviti in attesa nei gruppi dell'altra persona, R-17); il job giornaliero `private.verifica_invariante_gruppi()` la applica dopo i compleanni (§8).

#### `serate_gruppo`
*Funzionalità: F-14, F-15.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `gruppo_id` | `uuid` | FK → `gruppi(id)` `on delete cascade` |
| `evento_id` | `uuid` | nullable, FK → `eventi(id)` `on delete set null` |
| `titolo` | `text` | 1–80 caratteri; obbligatorio se `evento_id` è null |
| `data_serata` | `date` | not null; con un evento la copia il trigger dall'evento |
| `ora_ritrovo` | `time` | nullable |
| `luogo_ritrovo` | `text` | al massimo 120 caratteri |
| `url_prevendita`, `url_lista` | `text` | nullable, solo `https://`, al massimo 500 caratteri |
| `note` | `text` | al massimo 500 caratteri (R-16) |
| `stato` | `stato_serata` | default `proposta` |
| `creata_da` | `uuid` | FK → `profili(id)` `on delete set null` |
| `testi_scritti_da` | `uuid` | FK → `profili(id)` `on delete set null`; chi ha scritto gli ultimi titolo, luogo e note (R-52) |
| `creata_il`, `aggiornata_il` | `timestamptz` | |

- **S**: `private.e_membro_attivo(gruppo_id)` e (`evento_id is null` oppure `private.evento_visibile_a(evento_id, auth.uid())`) (R-24).
- **I**: `creata_da = auth.uid()` e `private.e_membro_attivo(gruppo_id)` e `private.account_attivo(auth.uid())` e (`evento_id is null` oppure `private.evento_adatto_al_gruppo(evento_id, gruppo_id)`).
- **U**: (`creata_da = auth.uid()` oppure `private.e_admin_gruppo(gruppo_id)`) con l'evento visibile a chi modifica; with check con `private.account_attivo(auth.uid())`. `GRANT UPDATE` di evento, titolo, data, ritrovo, link, note e stato.
- **D**: come **U**, senza with check.
- Trigger `private.prepara_serata_gruppo` (`before insert or update`): con un evento `pubblicato` copia la data e, se manca, il link ai biglietti dell'evento (`NX043` se l'evento non è disponibile o non è adatto al gruppo); niente date passate (`NX042`); stati `proposta → confermata`, `proposta | confermata → annullata`, una serata annullata o passata è in sola lettura (`NX026`); imposta `testi_scritti_da`. Una rimozione dei moderatori passa anche su una serata conclusa e sostituisce il titolo di una serata libera con «Serata di gruppo».
- Trigger `private.notifica_serata_gruppo` (`after`): `nuova_serata` ai membri attivi che possono vedere l'evento, `aggiornamento_serata` con `cambio` (`confermata`, `annullata`, `modificata` per data, ritrovo o evento) a tutti tranne chi modifica; nessuna notifica per le rimozioni dei moderatori. `private.rimuovi_notifiche_serata` (`after delete`) toglie le notifiche della serata.

#### `partecipazioni_serata`
*Funzionalità: F-14, F-15, F-16.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `serata_id` | `uuid` | FK → `serate_gruppo(id)` `on delete cascade` |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade`; PK composta |
| `risposta` | `risposta_serata` | not null |
| `biglietto` | `stato_biglietto` | default `nessuno` |
| `trasporto_andata` | `mezzo_trasporto` | nullable |
| `trasporto_ritorno` | `mezzo_trasporto` | nullable |
| `posti_liberi` | `smallint` | 0–8, solo con `auto_guido` |
| `passaggio_da` | `uuid` | nullable, FK → `profili(id)` `on delete set null`; solo con `passaggio`, mai sé stessi |
| `aggiornato_il` | `timestamptz` | |

- **S**: la serata è visibile (sottoquery soggetta alla RLS di `serate_gruppo`, R-24) e (`utente_id = auth.uid()` oppure `not c_e_blocco(auth.uid(), utente_id)`) (R-17).
- **I/U**: `utente_id = auth.uid()` e `private.account_attivo(auth.uid())` e la serata è visibile.
- **D**: `utente_id = auth.uid()`.
- Trigger `private.verifica_trasporto` (`before insert or update`): serata non annullata né passata (`NX026`); `auto_guido` solo per i maggiorenni, età legale per la patente B (`NX040`); posti non inferiori ai passaggi già scelti (`NX041`); `passaggio_da` indica un membro della stessa serata che guida, non ha risposto `no`, non ha blocchi con chi chiede (R-17, `NX039`) e ha ancora posto (`NX041`). Trigger `private.libera_passaggi` (`after update or delete`): chi non guida più, risponde `no` o toglie la risposta libera i passaggi che offriva.
- Realtime: i trigger `private.avvisa_cambio_serata` (su `serate_gruppo` e `partecipazioni_serata`) e `private.avvisa_cambio_membri` (su `membri_gruppo`) inviano un avviso senza dati su un canale Broadcast privato; le tabelle **non** sono in Postgres Changes, che non applica la RLS agli eventi `DELETE` (§7, ARCHITECTURE.md §5.3).

### 5.5 Vivi: check-in, ritorno sicuro e trasporti

#### `checkin`
*Funzionalità: F-20.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade`; default `auth.uid()` |
| `locale_id` | `uuid` | FK → `locali(id)` `on delete cascade` (nessuna coordinata, R-30) |
| `evento_id` | `uuid` | nullable, FK → `eventi(id)` `on delete set null`; evento dello stesso locale |
| `creato_il` | `timestamptz` | scritta dal database |
| `scade_il` | `timestamptz` | `creato_il + interval '6 hours'` (vincolo) |
| `terminato_il` | `timestamptz` | nullable; "Sono andato via" |

- **S**: `utente_id = auth.uid()` oppure (`scade_il > now()` e `terminato_il is null` e `private.e_destinatario_checkin(id)` e `private.sono_amici(auth.uid(), utente_id)` e `private.account_attivo(auth.uid())`). I moderatori non hanno policy (R-69).
- **I**: `utente_id = auth.uid()` e `private.account_attivo(auth.uid())` e (`evento_id is null` oppure `private.evento_visibile_a(evento_id, auth.uid())`); `GRANT INSERT (locale_id, evento_id)`. Il trigger `private.verifica_checkin` (`before insert`) controlla `profili_privati.checkin_abilitato = true` (`NX049`, R-30), **un solo check-in attivo alla volta** (`NX050`), al massimo 10 check-in in 24 ore (`NX052`), locale attivo ed evento dello stesso locale (`NX053`), e scrive `creato_il` e `scade_il`.
- **U**: `utente_id = auth.uid()`; `GRANT UPDATE (terminato_il)`. Il trigger `private.proteggi_checkin` registra la fine una volta sola con l'ora del database; `private.dopo_fine_checkin` avvisa i destinatari.
- **D**: `utente_id = auth.uid()`.
- RPC `public.fai_checkin(locale, evento, destinatari uuid[])` (`security invoker`): crea il check-in con i destinatari in un'unica transazione; chi non è un amico confermato viene escluso e restituito in `esclusi`; senza nessun amico valido `NX051`. RPC `public.suggerimenti_checkin()` (`security invoker`): eventi a cui partecipi nella serata in corso e serate di gruppo della serata in corso a cui non hai risposto "no", con il locale e gli amici confermati del gruppo da proporre.
- Conservazione: 24 ore dalla fine (scadenza o "Sono andato via"), §8.

#### `checkin_destinatari`
*Funzionalità: F-20.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `checkin_id` | `uuid` | FK → `checkin(id)` `on delete cascade` |
| `amico_id` | `uuid` | FK → `profili(id)` `on delete cascade`; PK composta |

- **S**: `private.e_titolare_checkin(checkin_id)` oppure `amico_id = auth.uid()`.
- **I**: `private.e_titolare_checkin(checkin_id)` e `private.sono_amici(auth.uid(), amico_id)`. Il trigger `private.verifica_destinatario_checkin` accetta solo un check-in attivo e un destinatario diverso dal titolare (`NX054`); `private.notifica_checkin` crea la notifica `checkin_amico` e l'avviso su `vivi:<amico>`.
- **D**: `private.e_titolare_checkin(checkin_id)`. Il trigger `private.dopo_rimozione_destinatario` toglie la notifica del destinatario e, se era l'ultimo, termina il check-in.
- R-17: un blocco (`after insert on blocchi`) o un'amicizia rimossa (`after delete on amicizie`) tolgono la persona dai check-in dell'altra nelle due direzioni (`private.rimuovi_destinatari_checkin`).

#### `ritorni_sicuri`
*Funzionalità: F-21.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade`; default `auth.uid()` |
| `stato` | `stato_ritorno` | default `attivo` |
| `avviato_il` | `timestamptz` | scritta dal database |
| `arrivo_previsto` | `timestamptz` | tra 10 minuti e 4 ore dopo `avviato_il` (vincolo); prorogabile di 15 o 30 minuti entro le 4 ore |
| `allerta_inviata_il` | `timestamptz` | nullable; torna null con una proroga |
| `concluso_il` | `timestamptz` | nullable; non null se e solo se `stato <> 'attivo'` (vincolo) |
| `ultima_posizione_il` | `timestamptz` | nullable; scritta dal trigger delle posizioni |

Indice unico parziale: al massimo un ritorno `attivo` per utente. Nessuna colonna per
l'indirizzo, la destinazione o l'area di arrivo (R-32, ADR-0028).

- **S**: `utente_id = auth.uid()` oppure (`private.e_destinatario_ritorno(id)` e `private.account_attivo(auth.uid())`). I moderatori non hanno policy (R-69).
- **I**: `utente_id = auth.uid()`, `stato = 'attivo'` e `private.account_attivo(auth.uid())`; `GRANT INSERT (arrivo_previsto)`. Il trigger `private.verifica_ritorno` (`before insert`) serializza gli avvii con il lock su `profili_privati`, controlla un solo ritorno attivo (`NX055`), al massimo 10 ritorni in 24 ore (`NX061`), l'arrivo previsto tra 10 minuti e 4 ore (`NX058`) e scrive `avviato_il`.
- **U**: `utente_id = auth.uid()`; `GRANT UPDATE (stato, arrivo_previsto)`. Il trigger `private.proteggi_ritorno` ammette solo `attivo → arrivato | annullato` dal telefono (`scaduto` solo dal job), un ritorno concluso non cambia più (`NX059`), la proroga solo in avanti, nel futuro ed entro 4 ore dall'avvio (`NX058`; dopo un'allerta la azzera), e scrive `concluso_il`. `private.dopo_cambio_ritorno` crea le notifiche `ritorno_arrivato` per "Sono arrivato" e avvisa titolare e destinatari.
- **D**: nessuna (pulizia con il job di conservazione).
- RPC `public.avvia_ritorno(arrivo_previsto, destinatari uuid[])` (`security invoker`): crea il ritorno con i destinatari in un'unica transazione; chi non è un amico confermato è escluso e restituito in `esclusi`; senza amici validi `NX056`, con più di 5 `NX057`. RPC `public.proroga_ritorno(ritorno, minuti)` (`security invoker`, 15 o 30): dall'arrivo previsto o da adesso, se è già passato. RPC `public.ritorni_vivi()` (`security invoker`): il proprio ritorno attivo con i destinatari e i ritorni ricevuti (attivi o conclusi da meno di 15 minuti) con il profilo e l'ultima posizione, che la RLS mostra solo a ritorno attivo. RPC `public.suggerimenti_ritorno()` (`security invoker`): il locale del check-in attivo e le serate di gruppo della serata in corso con gli amici confermati del gruppo e chi torna con te (stesso passaggio al ritorno, F-16).
- `private.verifica_ritorni_scaduti()` (ogni minuto, `pg_cron`): se `now() > arrivo_previsto` e `allerta_inviata_il is null`, imposta `allerta_inviata_il` e crea notifiche `ritorno_allerta` (solo identificativi) per i destinatari ancora amici; se `now() > arrivo_previsto + 2 ore`, imposta `stato = 'scaduto'` (R-31).
- Conservazione: il ritorno, con destinatari e posizioni, si cancella 24 ore dopo `concluso_il` (§8).

#### `ritorni_destinatari`
*Funzionalità: F-21.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `ritorno_id` | `uuid` | FK → `ritorni_sicuri(id)` `on delete cascade` |
| `amico_id` | `uuid` | FK → `profili(id)` `on delete cascade`; PK composta |

- **S**: `private.e_titolare_ritorno(ritorno_id)` oppure `amico_id = auth.uid()`.
- **I**: `private.e_titolare_ritorno(ritorno_id)` e `private.sono_amici(auth.uid(), amico_id)`. Il trigger `private.verifica_destinatario_ritorno` accetta solo un ritorno attivo e un destinatario diverso dal titolare (`NX059`) e al massimo 5 righe per ritorno (`NX057`, R-31); `private.notifica_ritorno` crea la notifica `ritorno_avviato` e l'avviso su `vivi:<amico>`.
- **D**: `private.e_titolare_ritorno(ritorno_id)`. Il trigger `private.dopo_rimozione_destinatario_ritorno` toglie le notifiche del ritorno al destinatario e, se era l'ultimo, annulla il ritorno.
- R-17: un blocco (`after insert on blocchi`) o un'amicizia rimossa (`after delete on amicizie`) tolgono la persona dai ritorni dell'altra nelle due direzioni (`private.rimuovi_destinatari_ritorno`).

#### `posizioni_ritorno`
*Funzionalità: F-21.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `bigint` | PK, identity |
| `ritorno_id` | `uuid` | FK → `ritorni_sicuri(id)` `on delete cascade` |
| `posizione` | `geography(Point, 4326)` | |
| `precisione_m` | `real` | tra 0 (escluso) e 10.000 |
| `registrata_il` | `timestamptz` | scritta dal database |

- **S**: `private.e_titolare_ritorno(ritorno_id)` oppure (`private.e_destinatario_ritorno(ritorno_id)` e `private.ritorno_attivo(ritorno_id)` e `private.account_attivo(auth.uid())`): con l'esito la posizione non si vede più.
- **I**: `private.e_titolare_ritorno(ritorno_id)` e `private.ritorno_attivo(ritorno_id)`; `GRANT INSERT (ritorno_id, posizione, precisione_m)`. Il trigger `private.verifica_posizione_ritorno` ammette al massimo una posizione ogni 30 secondi (`NX060`), scrive `registrata_il` e `ultima_posizione_il`; `private.dopo_posizione_ritorno` invia l'avviso senza dati su `ritorno:<id>`. L'app usa la RPC `public.invia_posizione_ritorno(ritorno, latitudine, longitudine, precisione_m)` (`security invoker`).
- **U/D**: nessuna.
- Nessuna coordinata passa da Realtime: chi guarda riceve l'avviso sul canale privato `ritorno:<id>` e rilegge l'ultima posizione con `ritorni_vivi` (§7, ADR-0028). La tabella non è mai letta come percorso: le RPC restituiscono solo l'ultima posizione.
- Conservazione: con il ritorno, 24 ore dopo la fine (R-31).

#### `servizi_trasporto`
*Funzionalità: F-23 (ADR-0034).* Elenco curato di mezzi notturni, radiotaxi e app di trasporto
per chi non ha un passaggio. Non contiene dati personali.

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `tipo` | `tipo_servizio_trasporto` | |
| `nome` | `text` | da 2 a 60 caratteri; unico insieme a `zona` |
| `zona` | `text` | `milano`, `brianza` o `tutte` |
| `telefono` | `text` | `+39` seguito da 6–11 cifre; obbligatorio per i `taxi`, assente per gli altri tipi |
| `url` | `text` | solo `https`; obbligatorio per mezzi pubblici e app |
| `nota` | `text` | al massimo 140 caratteri |
| `eta_minima` | `smallint` | tra 14 e 18, predefinita 14; 18 per le app che lo richiedono nei loro termini |
| `ordine` | `smallint` | ordine fisso di presentazione: mezzi pubblici, taxi, app (R-61) |
| `fonte_url` | `text` | pagina ufficiale da cui viene il dato, solo `https` |
| `verificato_il` | `date` | ultima verifica sulla fonte |
| `attivo` | `boolean` | predefinito `true` |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S** (`authenticated`): `attivo` e `private.eta_di(auth.uid()) >= eta_minima` (R-04): un
  minorenne non riceve le app di trasporto che richiedono 18 anni. Nessuna policy per `anon`
  (R-07).
- **I/U/D**: nessuna policy: dall'iterazione 12 i moderatori con due fattori leggono tutte le
  voci con `public.servizi_trasporto_moderazione()` e le creano o modificano (compresi
  `attivo` e `verificato_il`) con `public.salva_servizio_trasporto(servizio, tipo, nome, zona,
  telefono, url, nota, eta_minima, ordine, fonte_url, verificato_il, attivo, motivazione)`
  (`servizio` null = nuova voce; motivazione obbligatoria, `NX021`; data di verifica tra due
  anni fa e oggi, `22023`; i vincoli della tabella restano). Ogni cambio è registrato in
  `azioni_moderazione` (`crea_servizio_trasporto`, `modifica_servizio_trasporto`, tipo
  `servizio_trasporto`, non segnalabile dagli utenti) e si legge con `registro_moderazione`
  (R-69).
- Voci iniziali (2026-11-15): Rete notturna ATM, Radiotaxi 02 4040 e 02 8585 (Milano),
  Radiotaxi Monza 039 36379, Uber (18 anni, link universale con la sola partenza «dove sei»).
- Test: `043_servizi_trasporto` (lettura per 14, 15, 16, 17, 18, 20, 21 anni e moderatori,
  nessuna scrittura dall'app, vincoli), `048_gestione_servizi_trasporto` (RPC dei moderatori,
  registro, R-04 dopo una modifica).

### 5.6 Ricorda: tracker, badge, riepilogo

#### `serate_tracker`
*Funzionalità: F-30, F-31.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK; creato sul dispositivo, così la coda offline non crea doppioni |
| `utente_id` | `uuid` | FK → `profili(id)` `on delete cascade`, predefinito `auth.uid()` |
| `data_serata` | `date` | dal 2000 a oggi (ora di Roma), `NX046` se nel futuro |
| `evento_id` | `uuid` | nullable, FK → `eventi(id)` `on delete set null` |
| `locale_id` | `uuid` | nullable, FK → `locali(id)` `on delete set null` |
| `nome_locale_libero` | `text` | nullable, per locali non presenti in catalogo; al massimo 80 caratteri; mai insieme a `locale_id` |
| `voto` | `smallint` | nullable, 1–5 |
| `note` | `text` | al massimo 1000 caratteri, private |
| `creato_il`, `aggiornato_il` | `timestamptz` | |

- **S/U/D**: `utente_id = auth.uid()`.
- **I**: `utente_id = auth.uid()` e (`evento_id is null` oppure `private.evento_visibile_a(evento_id, auth.uid())`).
- Il trigger `private.prepara_serata_tracker` con un evento copia data e locale dell'evento;
  un evento o un locale nuovo deve essere visibile a chi scrive, mentre in modifica si può
  tenere quello già annotato anche se nel frattempo è stato ritirato (R-20, R-23).
- Il tracker è privato: nessun altro utente lo vede, nemmeno i moderatori (R-69). Si scrive
  con `salva_serata_diario` (§5.10).

#### `tracker_spese`
*Funzionalità: F-30, F-31.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `uuid` | PK |
| `serata_tracker_id` | `uuid` | FK → `serate_tracker(id)` `on delete cascade` |
| `categoria` | `categoria_spesa` | trigger `private.verifica_categoria_spesa`: `alcolici` rifiutata se il titolare è minorenne (R-40) |
| `importo_centesimi` | `integer` | 1–100000; una sola riga per categoria e serata |

- **S/I/U/D**: titolare della serata (`private.e_titolare_serata_tracker`); in modifica cambia solo `importo_centesimi`.

#### `tracker_dj`
*Funzionalità: F-30, F-31.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `serata_tracker_id` | `uuid` | FK `on delete cascade` |
| `nome_dj` | `text` | 1–80 caratteri; PK composta |

- **S/I/D**: titolare della serata.

#### `tracker_amici`
*Funzionalità: F-30.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `serata_tracker_id` | `uuid` | FK `on delete cascade` |
| `amico_id` | `uuid` | FK → `profili(id)` `on delete cascade`; PK composta |

- **S/D**: titolare della serata.
- **I**: titolare della serata e `private.sono_amici(auth.uid(), amico_id)`.
- L'amico indicato non riceve notifiche e non vede la voce: il tracker è un diario privato.

#### `badge`
*Funzionalità: F-32.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `codice` | `text` | PK |
| `nome`, `descrizione` | `text` | |
| `criterio` | `jsonb` | regola valutata da `private.assegna_badge()` (es. `{"tipo": "locali_diversi", "soglia": 10}`); check `badge_criterio`: solo le chiavi `tipo` e `soglia` (1–1000), tipo tra `serate`, `locali_diversi`, `generi_diversi`, `dj_diversi`, `serate_con_note`, `quattro_stagioni`, `stesso_locale`, `serate_con_amici`. Nessun tipo sulla spesa, sull'alcol o sugli orari e nessuna finestra di tempo, quindi nessun criterio può premiare molte serate in poco tempo (R-41) |
| `solo_maggiorenni` | `boolean` | default `false` |
| `ordine` | `smallint` | ordine nella bacheca; il badge con l'ordine più alto dà il nome alla notifica |

- **S**: `authenticated` e (`not solo_maggiorenni` oppure `not private.e_minorenne(auth.uid())`) (R-41).
- **I/U/D**: solo migrazioni, revisionate con `safety-review`. Catalogo dell'iterazione 11 (10
  badge, nessuno per soli maggiorenni): Prima pagina (1 serata), Esploratore I, II, III (5, 10,
  25 luoghi diversi, del catalogo o scritti a mano), Orecchio curioso (5 generi), Cacciatore di
  DJ (10 DJ diversi, senza distinguere le maiuscole), Cronista (10 serate con le note), Quattro
  stagioni (una serata per stagione nello stesso anno solare), Di casa (5 serate nello stesso
  luogo), In compagnia (10 serate con almeno un amico).

#### `badge_utente`
*Funzionalità: F-32.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `utente_id` | `uuid` | FK `on delete cascade` |
| `badge_codice` | `text` | FK → `badge(codice)`; PK composta |
| `ottenuto_il` | `timestamptz` | |

- **S**: `utente_id = auth.uid()`.
- **I/U/D**: nessuna per `authenticated`. Le righe sono create da `private.assegna_badge()` (`pg_cron`, ogni giorno), che valuta i criteri sui dati del tracker **dentro il database** e non assegna badge `solo_maggiorenni` ai minorenni (R-41). Il tracker non esce mai dal database: il worker non vi ha accesso (ADR-0003).
- Un giro crea al massimo una notifica `badge_ottenuto` per persona, con `dati` `{badge_codice, nome, quanti}` (il badge nuovo con l'ordine più alto e il numero dei nuovi); il testo push resta generico (F-22). I badge ottenuti restano anche se poi si cancellano serate.

#### `riepiloghi_annuali`
*Funzionalità: F-33.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `utente_id` | `uuid` | FK `on delete cascade` |
| `anno` | `smallint` | PK composta |
| `dati` | `jsonb` | conteggi e classifiche personali, senza riferimenti ad altri utenti (R-42); check `riepiloghi_annuali_formato`: solo le chiavi `anno`, `serate`, `per_mese`, `mese_top`, `locali_diversi`, `locali_top` (3, solo locali del catalogo), `genere_top`, `dj_top` (3), `serate_con_amici`, `amici_diversi`, `badge` (codici ottenuti nell'anno), `voto_top` (data, locale del catalogo, voto). Nessuna spesa (R-43), nessun titolo di evento, nessuna nota |
| `generato_il` | `timestamptz` | |

- **S**: `utente_id = auth.uid()`.
- **I/U/D**: nessuna per `authenticated`. Le righe sono create da `private.genera_riepiloghi(anno smallint)` (`pg_cron`, 1° dicembre per l'anno in corso e 1° gennaio per quello appena chiuso), che elabora le persone con serate nell'anno a blocchi di 1.000 in ordine di identificativo, scrive solo chi ha almeno 3 serate, toglie i riepiloghi scesi sotto la soglia e notifica `riepilogo_pronto` (`dati` `{anno}`) solo per i riepiloghi nuovi. Una persona può aggiornare il proprio con la RPC `public.rigenera_mio_riepilogo()` dal 1° dicembre al 31 gennaio, una volta al giorno.
- La condivisione avviene esportando un'immagine generata sul dispositivo; non esiste un link pubblico.

### 5.7 Infrastruttura

#### `coda_job`
*Funzionalità: F-06, F-44.*

| Colonna | Tipo | Vincoli |
|---|---|---|
| `id` | `bigint` | PK, identity |
| `tipo` | `tipo_job` | |
| `payload` | `jsonb` | |
| `chiave_idempotenza` | `text` | unica tra i job non completati (es. `esegui_fonte:<fonte_id>`) |
| `chiave_concorrenza` | `text` | nullable; al massimo un job `in_esecuzione` per valore (es. `dominio:<host>`), garantito dall'indice unico parziale `coda_job_concorrenza_idx` |
| `stato` | `stato_job` | default `in_coda` |
| `tentativi` | `smallint` | default 0, massimo 5 |
| `esegui_dopo` | `timestamptz` | default `now()`; backoff esponenziale |
| `bloccato_fino` | `timestamptz` | nullable: lease del worker |
| `errore` | `text` | nullable |
| `creato_il`, `completato_il` | `timestamptz` | |

- `authenticated`: nessun accesso.
- Worker: `SELECT`, `INSERT`, `UPDATE` (nessun `DELETE`). Il prelievo (`noxa_worker.coda_postgres`) usa `for update skip locked`, recupera i job con il lease scaduto e salta quelli di un dominio già in esecuzione (ADR-0003). `chiave_idempotenza` è unica tra i job `in_coda` e `in_esecuzione`.
- Conservazione: 14 giorni per i job completati.

### 5.8 Viste

| Vista | Tipo | Accesso | Contenuto |
|---|---|---|---|
| `metriche_settimanali` (F-40, PRD §2) | vista materializzata nello schema `private`, aggiornata ogni giorno da `pg_cron` | RPC `public.leggi_metriche()` riservata agli amministratori (`private.e_amministratore()`) | solo aggregati senza identificativi: utenti attivi, eventi pubblicati, serate di gruppo, segnalazioni e tempi di gestione (PRD §2, ADR-0014) |

### 5.9 Funzionalità senza tabelle dedicate

| Funzionalità | Dove sono i dati |
|---|---|
| F-17 Accesso con Apple e Google (Fase 3) | Provider di Supabase Auth. Il trigger `private.gestisci_nuovo_utente` oggi richiede la data di nascita alla registrazione: l'ADR di F-17 dovrà introdurre un profilo "da completare" senza accesso ai dati finché la data di nascita non è inserita. |
| F-41 Diritti privacy | Tutte le tabelle personali, lette da `esporta_miei_dati` e cancellate da `elimina_mio_account` (cascata da `auth.users`); limiti in `private.esportazioni_dati` e `private.tentativi_eliminazione`, identità conservate per R-55 in `private.account_conservati` (ADR-0025). |
| F-43 App installabile | Nessun dato: riguarda la distribuzione dell'app. |
| F-45 Accessibilità | Nessun dato. |
| F-46 Nuove aree geografiche | `locali.provincia` (vincolo esteso con una migrazione). |

### 5.10 RPC esposte

| RPC | Sicurezza | Chi | Scopo |
|---|---|---|---|
| `mio_account()` | definer | utenti | Stato dell'account del chiamante: username, nome, `stato_account`, `minorenne` (solo per i testi dell'onboarding, R-05), `onboarding_completato`, documenti in vigore non ancora accettati con le novità (R-63); nessuna data di nascita |
| `cerca_eventi(...)` | invoker | utenti | Ricerca degli eventi (F-01, F-02, F-04), §5.3 `eventi` |
| `cerca_eventi_pubblici(dal, al)`, `generi_pubblici()` | definer | solo `anon` | Elenco ridotto delle serate per il sito senza account (ADR-0036), §5.3 `eventi` |
| `dettaglio_evento(evento uuid)` | invoker | utenti | Dettaglio di un evento visibile con fonte, amici e propria scelta (F-03, F-04, F-05), §5.3 `eventi` |
| `cerca_utenti(testo text)` | definer | utenti | Ricerca per prefisso di username (almeno 3 caratteri, la `@` iniziale si ignora, nessun carattere jolly) nella propria fascia, esclusi sé stessi, bloccati e sospesi; al massimo 20 risultati con identificativo (per la richiesta), username, nome visualizzato e rapporto (`nessuna`, `amici`, `inviata`, `ricevuta`), senza avatar (R-10) |
| `crea_codice_invito()` | definer | utenti | Codice monouso di 15 minuti (R-12, R-14) |
| `anteprima_codice_invito(codice text)` | definer | utenti | Stato del codice (`valido`, `scaduto`, `usato`, `non_valido`, `gia_amici`, `in_attesa`); identificativo, username e nome del titolare solo se il codice è utilizzabile o se siete già in contatto; blocchi, account sospesi e il proprio codice danno `non_valido`; `avviso_fasce = true` solo se chi chiama è minorenne e il titolare è maggiorenne |
| `miei_bloccati()` | definer | utenti | Persone bloccate da chi chiama (F-42) |
| `mie_segnalazioni()` | definer | utenti | Proprie segnalazioni (profili, foto profilo, eventi, foto dei locali) con stato, decisione motivata e reclamo |
| `presenta_reclamo(azione uuid, testo text)` | definer | interessati della decisione | Reclamo su una decisione di moderazione entro 6 mesi (DSA art. 20), §5.2 `reclami` |
| `flyer_disponibili()` | definer | utenti | Caricamenti di flyer ancora disponibili nelle 24 ore e quando se ne libera uno (R-54) |
| `miei_flyer()` | definer | utenti | Propri flyer con stato, decisione e reclamo (F-06) |
| `usa_codice_invito(codice text)` | definer | utenti | Crea la richiesta di amicizia verso il titolare (R-12) |
| `avviso_richiesta(amicizia uuid)` | definer | destinatario della richiesta | `avviso_fasce = true` solo se il destinatario è minorenne e il richiedente maggiorenne, per mostrare l'avviso prima dell'accettazione (R-12) |
| `crea_gruppo(nome text, invitati uuid[])` | invoker | utenti attivi | Crea il gruppo (il creatore diventa admin) e invita gli amici scelti in un'unica transazione; restituisce l'id (F-13), §5.4 `gruppi` |
| `invita_nel_gruppo(gruppo uuid, invitati uuid[])` | invoker | membri attivi | Invita una persona alla volta, così ogni invito tiene conto dei precedenti (R-15); restituisce il numero di inviti |
| `miei_gruppi()` | invoker | utenti | Gruppi e inviti di chi chiama con ruolo, stato, numero di membri, primi membri visibili, chi ha invitato e la prossima serata |
| `dettaglio_gruppo(gruppo uuid)` | invoker | membri attivi | Nome, creatore, membri visibili con ruolo e stato, `altri` (membri che non si vedono per un blocco, R-17) e serate con i conteggi delle risposte |
| `anteprima_invito_gruppo(gruppo uuid)` | definer | invitati | Stato dell'invito (`valido`, `non_valido`), nome, chi ha invitato, numero di membri e solo le persone che l'invitato conosce già, con il numero degli altri (R-13, R-15) |
| `amici_invitabili(gruppo uuid, selezionati uuid[])` | definer | utenti | I propri amici confermati con il motivo per cui non si possono invitare (`fasce`, `non_disponibile`, `gia_nel_gruppo`, `invito_in_attesa`, `pieno`), senza dire con chi c'è l'incompatibilità (R-15, R-17) |
| `eventi_adatti_al_gruppo(gruppo uuid, testo text)` | invoker | membri attivi | Eventi pubblicati dei prossimi 30 giorni visibili a tutti i membri attivi, con ricerca per titolo o locale (R-20, R-23, R-24) |
| `dettaglio_serata(serata uuid)` | invoker | membri attivi | Serata con l'evento (se c'è e se visibile), membri attivi visibili con risposta, biglietto e trasporto, `altri`, `posso_gestire` e `posso_guidare` calcolato nel database (F-14…F-16, R-02) |
| `prossime_serate()` | invoker | utenti | Prossime serate non annullate dei propri gruppi con la propria risposta (Organizza) |
| `mio_diario()` | invoker | utenti | Le proprie serate del diario (al massimo 1000, dalla più recente) con spese, DJ, evento e locale solo se ancora visibili, amici di cui si vede il profilo e `amici_altri` (F-30) |
| `salva_serata_diario(serata jsonb)` | invoker | utenti | Crea o modifica una serata con spese (al massimo 8), DJ (20) e amici (30) in un'unica transazione; l'`id` arriva dal dispositivo; un `id` di un'altra persona dà `42501` (F-30, R-40, R-69) |
| `cerca_per_diario(testo text)` | invoker | utenti | Campo «Dove»: eventi pubblicati visibili dell'ultimo anno fino a oggi e locali attivi, almeno 2 caratteri, 10 risultati per tipo |
| `categorie_spesa_disponibili()` | definer | utenti | Categorie di spesa per chi chiama, senza `alcolici` per i minorenni: l'app non decide da sé (R-40) |
| `esporta_miei_dati()` | definer | utenti | Tutti i propri dati in un JSON, dall'iterazione 9 con check-in e dispositivi (senza endpoint né chiavi), dall'iterazione 10 con i ritorni sicuri e le loro posizioni, dall'iterazione 11 con badge e riepiloghi annuali, dall'iterazione 12 con l'avviso di inattività, dall'iterazione 13 con le preferenze (`preferenze`: generi preferiti e notifica del weekend; il comune di partenza è solo sul dispositivo) (`formato` `noxa-esportazione-1`); delle altre persone solo username e nome di chi ha un legame con te; nessuna segnalazione ricevuta (R-50, R-69). Una richiesta all'ora (`private.esportazioni_dati`), `NX047` con l'ora della prossima (R-64, ADR-0025) |
| `elimina_mio_account(password text)` | definer | utenti | Verifica la password (5 tentativi sbagliati all'ora in `private.tentativi_eliminazione`, poi `NX048`) e i due fattori se attivi (`serve_codice` senza `aal2`); poi `private.elimina_account`: conserva l'identità in `private.account_conservati` solo se c'è un'escalation (R-55) ed elimina `auth.users` e restituisce i file della foto profilo che l'Edge Function `elimina-account` cancella (R-64, ADR-0025) |
| `fai_checkin(locale uuid, evento uuid, destinatari uuid[])` | invoker | utenti | Check-in con i destinatari in un'unica transazione; restituisce `id`, `scade_il`, `destinatari` ed `esclusi` (non più amici confermati); `NX049`…`NX053` (F-20, R-30) |
| `suggerimenti_checkin()` | invoker | utenti | Eventi a cui partecipi e serate di gruppo della serata in corso, con gli amici confermati da proporre (F-20) |
| `registra_dispositivo_push(piattaforma, token, chiave_p256dh, chiave_auth, descrizione)` | definer | utenti | Registra o rinnova il dispositivo push di chi chiama (Web Push o, dall'iterazione 10, il token FCM dell'app Android senza chiavi); un endpoint appartiene a un solo account; al massimo 10 dispositivi (F-22, ADR-0026, ADR-0027) |
| `avvia_ritorno(arrivo_previsto timestamptz, destinatari uuid[])` | invoker | utenti attivi | Ritorno sicuro con i destinatari in un'unica transazione; restituisce `id`, `avviato_il`, `arrivo_previsto`, `destinatari` ed `esclusi`; `NX055`…`NX058`, `NX061` (F-21, R-31) |
| `proroga_ritorno(ritorno uuid, minuti integer)` | invoker | titolare | Proroga di 15 o 30 minuti entro 4 ore dall'avvio; restituisce il nuovo arrivo previsto; `NX058`, `NX059` |
| `invia_posizione_ritorno(ritorno, latitudine, longitudine, precisione_m)` | invoker | titolare | Una posizione del ritorno attivo, al massimo una ogni 30 secondi (`NX060`); avvisa `ritorno:<id>` (ADR-0028) |
| `ritorni_vivi()` | invoker | utenti | Proprio ritorno attivo con i destinatari e ritorni ricevuti (attivi o conclusi da meno di 15 minuti) con il profilo e l'ultima posizione solo se attivi (R-17, R-31) |
| `suggerimenti_ritorno()` | invoker | utenti | Locale del check-in attivo e serate di stasera con gli amici del gruppo e chi torna con te (F-16, F-21) |
| `mie_statistiche(anno smallint default null)` | invoker | utenti | Statistiche del proprio diario (F-31) per un anno solare (`per_mese`, 12 valori) o per sempre (`anno` null: `per_anno`): serate, i primi 5 locali (del catalogo o scritti a mano), generi (dagli eventi annotati e visibili) e DJ (senza distinguere le maiuscole) per numero di serate e poi in ordine alfabetico, spesa totale e per categoria. Valgono la RLS del diario, di eventi e di locali (R-69); nessun confronto (R-43). Sostituisce la vista `statistiche_personali` prevista in progettazione: un'unica chiamata per periodo invece di più viste |
| `miei_locali_diario()` | invoker | utenti | Locali delle voci del proprio diario con nome, comune, coordinate, numero di serate e data dell'ultima, per la mappa di Ricorda (F-30, iterazione 13). La RLS di `serate_tracker` lascia solo le voci di chi chiama, quella di `locali` solo i locali attivi; i luoghi scritti a mano restano fuori. Test: `050_preferenze_weekend` |
| `rigenera_mio_riepilogo()` | definer | utenti | Aggiorna il proprio riepilogo annuale (F-33) con `private.rigenera_riepilogo(auth.uid(), oggi a Roma)`: dati del riepilogo o null sotto le 3 serate (la riga sparisce); `NX062` fuori dal periodo 1° dicembre–31 gennaio, `NX063` se già aggiornato oggi |
| `coda_flyer()` | definer | moderatori | Caricamenti in revisione o non leggibili con estrazione, percorso dell'immagine, evento in revisione e possibile corrispondenza con un evento pubblicato, senza `utente_id` né dati del profilo di chi ha caricato (il percorso contiene solo l'uuid pseudonimo usato per la cartella) (F-40, R-69) |
| `decidi_flyer(caricamento, esito, dati, motivazione, evento_esistente)` | definer | moderatori | Approvazione con le due conferme e la scelta esplicita sull'alcol (R-23), unione a un evento pubblicato o rifiuto motivato (R-51); sotto i 18 anni serve la motivazione (R-22); se l'immagine è adatta accoda `copia_immagine_flyer` |
| `escalation_flyer(caricamento, motivazione, conferma)`, `escalation_segnalazione(segnalazione, motivazione, conferma)` | definer | moderatori | Escalation alle autorità con la parola `ESCALATION` (R-55, `private.applica_escalation`) |
| `coda_segnalazioni()` | definer | moderatori | Segnalazioni aperte per priorità e scadenza di R-53, poi le chiuse degli ultimi 30 giorni; nessun contenuto né chi ha segnalato (R-69) |
| `prendi_in_carico_segnalazione(segnalazione uuid)` | definer | moderatori | Segnalazione in lavorazione a nome di chi chiama; `NX033` se è in carico a un altro |
| `reclami_moderazione()`, `esamina_reclamo(reclamo)`, `decidi_reclamo(reclamo, cambia, motivazione)` | definer | moderatori | Reclami con la decisione contestata; decide un moderatore diverso da chi l'ha presa (DSA art. 20) |
| `esegui_fonte_ora(fonte uuid)` | definer | moderatori | Accoda subito un job `esegui_fonte` per una fonte `consentita`, anche non ancora attiva, per la prova in staging (skill `add-event-source`) |
| `decidi_duplicato(grezzo uuid, stesso_evento boolean)` | definer | moderatori | Revisione dei duplicati (EVENT_INGESTION.md §6.4) |
| `coda_duplicati()` | definer | moderatori | Grezzi in revisione con l'evento candidato per il confronto affiancato |
| `contatori_moderazione()` | definer | moderatori | Duplicati, possibili annullamenti, candidati da verificare, flyer, segnalazioni aperte e di priorità 1 con la prima scadenza, reclami non ancora decisi (navigazione laterale e avviso urgente) |
| `locali_moderazione()`, `locale_moderazione(locale uuid)` | definer | moderatori | Elenco e scheda dei locali, anche non attivi, con coordinate e conteggi |
| `candidati_da_verificare()`, `decidi_candidato_locale(candidato, esito, locale, motivazione)` | definer | moderatori | Candidati del bootstrap e loro verifica (EVENT_INGESTION.md §2.1) |
| `salva_foto_locale(…)`, `rimuovi_foto_locale(locale, motivazione)` | definer | moderatori | Foto del locale con fonte, conferme e motivazione (R-56) |
| `eventi_moderazione(testo, stati, dal, al, locale)` | definer | moderatori | Ricerca degli eventi in tutti gli stati |
| `correggi_eta_alcol_evento(evento, eta_minima, eta_minima_dichiarata, riferimenti_alcol, motivazione)` | definer | moderatori | Età e alcol con motivazione registrata (R-22, R-23) |
| `cambia_stato_evento(evento, stato, motivazione)` | definer | moderatori | Pubblicazione, annullamento e rifiuto motivati |
| `possibili_annullamenti()`, `decidi_possibile_annullamento(evento, annullato, motivazione)` | definer | moderatori | Eventi spariti dalla loro unica fonte (EVENT_INGESTION.md §7) |
| `servizi_trasporto_moderazione()`, `salva_servizio_trasporto(...)` | definer | moderatori | Gestione dei servizi di trasporto con il registro (F-23, R-69), §5.5 |
| `registro_moderazione(tipo, oggetto)` | definer | moderatori | Ultime 50 azioni su un locale, una fonte, un evento, un candidato o un servizio di trasporto, con il nome del moderatore e, per gli eventi, le operazioni della raccolta |
| `dettaglio_segnalazione(id uuid)` | definer | moderatori | Oggetto segnalato com'è per gli utenti, testo di chi ha segnalato senza la sua identità, altre segnalazioni sullo stesso oggetto e registro; ogni lettura registra un `accesso_segnalazione` (R-69) |
| `decidi_segnalazione(segnalazione uuid, azione azione_moderazione, motivazione text, contenuto text)` | definer | moderatori | `nessuna_violazione`, `rimuovi_contenuto` (per un profilo `contenuto` = `foto`, `nome` o `username`; per un gruppo `nome`; per una serata di gruppo `titolo`, `luogo` o `note`), `modifica_evento`, `sospendi_account`; chiude le segnalazioni aperte sullo stesso oggetto, notifica chi ha segnalato e chi è coinvolto (R-53), toglie o conferma l'occultamento automatico (ADR-0023); restituisce il percorso di una foto del locale rimossa, che l'app elimina |
| `correggi_data_nascita(utente uuid, data date, motivazione text)` | definer | amministratori (`private.e_amministratore()`) | Correzione verificata (R-02) |
| `leggi_metriche()` | definer | amministratori (`private.e_amministratore()`) | Metriche aggregate (§5.8) |

Tutte le RPC `security definer` verificano il ruolo del chiamante come prima istruzione,
hanno `set search_path = ''` e test pgTAP con chiamanti non autorizzati.

## 6. Storage

| Bucket | Pubblico | Percorso | Lettura | Scrittura |
|---|---|---|---|---|
| `avatar` | no | `<utente_id>/<uuid>.webp` | la foto in uso di un profilo che `private.puo_vedere_profilo` mostra e non nascosta (ADR-0023); il titolare tutti i propri file; i moderatori le foto dei profili segnalati (R-69) | titolare, solo nella propria cartella; WebP fino a 2 MB, ritagliata e senza dati EXIF (rimossi sul dispositivo); un solo file per utente, quello precedente si elimina alla sostituzione; i moderatori lo rimuovono con `decidi_segnalazione` (R-52) |
| `flyer-caricati` | no | `<utente_id>/<uuid>.<ext>` | titolare e moderatori; il worker con `service_role` (ADR-0003) | titolare, solo nella propria cartella e al massimo 10 file in 24 ore (`private.file_flyer_recenti`); JPEG/PNG/WebP fino a 10 MB (R-54); il titolare elimina i propri file tranne quelli conservati come prova (R-55) |
| `flyer-pubblicati` | no | `eventi/<evento_id>.webp` | `exists` su `eventi` con `immagine_path = name` (soggetta alla RLS di `eventi`, R-20, R-23) e immagine non nascosta (ADR-0023); moderatori: tutti i file | solo il worker con `service_role`, con il job `copia_immagine_flyer` accodato da `decidi_flyer` dopo l'approvazione (iterazione 6); WebP fino a 2 MB. Bucket creato nell'iterazione 4 |
| `immagini-locali` | no | `<locale_id>.webp` o `<locale_id>-<versione>.webp` | `authenticated`: solo la foto approvata e non nascosta (`exists` su `locali` con `immagine_path = name`, soggetta alla RLS di `locali`, quindi solo locali attivi; ADR-0023); moderatori con due fattori: tutti i file | solo moderatori con due fattori (insert, update, delete); WebP fino a 1 MB, EXIF rimosso (ADR-0018, R-56) |
| `mappe` | sì | `milano-brianza.pmtiles`, `assets/` (font e icone di Protomaps) | tutti | solo durante il deploy (ADR-0016) |

## 7. Realtime

| Canale | Tipo | Autorizzazione |
|---|---|---|
| `serata:<id>` | Broadcast privato, avviso `cambio` senza dati da `private.avvisa_cambio_serata` | policy su `realtime.messages` con `private.puo_ascoltare(topic)`: la serata si vede (RLS di `serate_gruppo`: membri attivi, evento visibile, R-24) |
| `gruppi:<utente_id>` | Broadcast privato, avviso `cambio` senza dati da `private.avvisa_cambio_membri` (invito, ingresso, uscita, ruolo) | stessa policy: solo il titolare (`utente_id = auth.uid()`) |
| `vivi:<utente_id>` | Broadcast privato, avviso `cambio` senza dati da `private.avvisa_vivi` (check-in ricevuto, terminato, destinatario tolto) | stessa policy: solo il titolare; l'app ricarica i check-in con la RLS e li ricontrolla ogni minuto per la scadenza (iterazione 9) |
| Modifiche a `notifiche` dell'utente | Postgres Changes | RLS di `notifiche` |
| `ritorno:<id>` | Broadcast privato, avviso `cambio` senza dati da `private.avvisa_ritorno` (posizione nuova, proroga, fine, destinatario tolto) | stessa policy: `private.puo_ascoltare` controlla che il ritorno si veda (RLS di `ritorni_sicuri`: titolare o destinatario amico); chi riceve rilegge con `ritorni_vivi` (ADR-0028) |

Postgres Changes non applica la RLS agli eventi `DELETE` e li invia con la chiave primaria a
ogni sessione in ascolto: si usa solo per tabelle la cui chiave non rivela relazioni tra
persone (`notifiche`, chiave `id`). Le tabelle che collegano persone a gruppi o serate
usano avvisi senza dati su canali privati; chi li riceve ricarica con le RPC, soggette alla
RLS (iterazione 7).

## 8. Job pianificati (`pg_cron`)

| Job | Frequenza | Funzione |
|---|---|---|
| Codici invito scaduti | ogni ora, al minuto 23 | `private.elimina_codici_invito_scaduti()`: elimina i codici scaduti da più di 24 ore (SAFETY_PRIVACY.md §10) |
| Account non confermati | ogni ora, al minuto 17 | `private.elimina_account_non_confermati()`: elimina gli account senza email confermata creati da più di 24 ore (SAFETY_PRIVACY.md §10) |
| Ritorni scaduti | ogni minuto | `private.verifica_ritorni_scaduti()`: allerta all'arrivo previsto superato, fine automatica 2 ore dopo (R-31, iterazione 10) |
| Conservazione | ogni ora, al minuto 41 | `private.applica_conservazione()`: dall'iterazione 5 elimina `eventi_grezzi` dopo 30 giorni, `coda_job` conclusi dopo 14 e `esecuzioni_fonte` dopo 90; dall'iterazione 6 `notifiche` dopo 90 giorni, `private.registro_caricamenti_flyer` dopo 24 ore e `reclami` decisi dopo 12 mesi (salvo prove, R-55); dall'iterazione 8 `azioni_moderazione` e `segnalazioni` chiuse dopo 12 mesi (salvo prove e decisioni con un reclamo conservato), il riferimento alla foto dei locali disattivati da 7 giorni, `private.tentativi_eliminazione` e `private.esportazioni_dati` dopo 24 ore; dall'iterazione 9 `checkin` (con i destinatari) 24 ore dopo la fine e `dispositivi_push` dopo 90 giorni senza uso; dall'iterazione 10 `ritorni_sicuri` (con destinatari e posizioni) 24 ore dopo la fine |
| Account inattivi (`account-inattivi`) | ogni ora, al minuto 20 | `private.gestisci_account_inattivi()`: avviso via email dopo 24 mesi senza accessi, eliminazione dopo altri 30 giorni senza accessi e solo con l'avviso accettato da Brevo (SAFETY_PRIVACY.md §10) |
| Invariante dei gruppi | ogni giorno alle 04:00 | `private.verifica_invariante_gruppi()` |
| Accodamento job del worker | ogni 5 minuti | `private.accoda_fonti_da_eseguire()`: inserisce `esegui_fonte` per le fonti attive scadute; dopo un errore l'intervallo raddoppia (fino a 8 volte la frequenza), che è il backoff delle fonti |
| Sveglia del worker | ogni 15 minuti | `private.sveglia_worker()`: se ci sono job pronti e nessun esecutore attivo, avvia `worker.yml` con `workflow_dispatch` di GitHub (`pg_net`, token nel Vault); senza segreti nel Vault non fa nulla (ADR-0031) |
| Metriche | ogni giorno alle 02:00 | `refresh materialized view private.metriche_settimanali` |
| Badge (`assegna-badge`) | ogni giorno alle 04:00 UTC | `private.assegna_badge()` |
| Riepiloghi annuali (`genera-riepiloghi`) | 1° dicembre alle 03:00 UTC | `private.genera_riepiloghi(extract(year from now())::smallint)` |
| Chiusura dei riepiloghi (`chiudi-riepiloghi`) | 1° gennaio alle 03:00 UTC | `private.genera_riepiloghi((extract(year from now()) - 1)::smallint)`: il riepilogo dell'anno appena chiuso include dicembre |
| Weekend di Noxa (`notifica-weekend`) | giovedì alle 16:00 e alle 17:00 UTC | `private.notifica_weekend(adesso)`: scrive solo quando a Roma sono le 18 (ora legale compresa); notifica `weekend_pronto` a chi ha `notifica_weekend = true`, un account attivo, almeno una serata del weekend visibile (`private.serate_weekend_visibili`) e nessuna notifica del weekend negli ultimi 6 giorni (R-43). Test: `050_preferenze_weekend` |
| Pulizia flyer | ogni giorno alle 03:30 | `private.accoda_pulizia_flyer()`: inserisce `pulizia_flyer` in `coda_job`; il worker elimina i file di `private.immagini_da_eliminare()` (SAFETY_PRIVACY.md §10) |

`pg_cron` è l'**unico scheduler** del sistema: il worker si limita a consumare `coda_job`
(ADR-0003).

## 9. Test

- `supabase/tests/000_supporto.test.sql` definisce le funzioni di supporto `tests.*`
  (skill `db-migration`).
- `supabase/tests/001_rls_abilitata.test.sql` fallisce se una tabella di `public` non ha RLS
  abilitata, se una vista di `public` non è `security_invoker`, se in `public` c'è una vista
  materializzata, se `anon` può usare lo schema `private` o se `noxa_worker` ha privilegi
  amministrativi.
- `scripts/verifica_migrazioni.py` (anche in CI) fallisce se una tabella creata in `public`
  dalle migrazioni non ha `enable row level security` o non compare in nessun file di
  `supabase/tests/`.
- Per ogni tabella esiste `supabase/tests/<nn>_<tabella>.test.sql` con i casi indicati sopra,
  eseguiti impersonando gli utenti del seed (`set local role authenticated` e
  `set local request.jwt.claims`).
- Utenti del seed: `minore_14`, `minore_15`, `minore_16`, `minore_17`, `adulto_18`,
  `adulto_20`, `adulto_21`, `moderatore` (con `aal2`), `moderatore_senza_mfa` (con `aal1`).
  Le date di nascita sono calcolate da oggi (compleanno 40 giorni fa), così le età restano
  quelle dei nomi; in locale ognuno accede con `<username>@example.com` e `password-di-prova`.
- La procedura per scrivere questi test è nella skill `db-migration`.
