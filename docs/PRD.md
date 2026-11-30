# Product Requirements Document — Noxa

> Il nome del prodotto è **Noxa**, il dominio è `noxanight.it` (D-01, chiusa in
> [DECISIONI_APERTE.md](DECISIONI_APERTE.md)).

## 1. Visione

Noxa accompagna i ragazzi dai 14 ai 25 anni in tutto il ciclo della serata (**scopri →
organizza → vivi → ricorda**) a Milano e in Brianza, con regole di sicurezza per i minorenni
integrate nel prodotto e non aggiunte dopo.

## 2. Obiettivi e metriche

| Obiettivo | Metrica | Traguardo Fase 1 (beta chiusa) | Traguardo Fase 2 (lancio) |
|---|---|---|---|
| Catalogo eventi affidabile | Eventi pubblicati per settimana nell'area | ≥ 150 | ≥ 300 |
| | Correttezza dei campi chiave (data, locale, età minima) su un campione mensile di 100 eventi | ≥ 95% | ≥ 97% |
| | Precisione della deduplicazione automatica (coppie unite correttamente) | ≥ 98% | ≥ 98% |
| Utilità sociale | Utenti attivi settimanali con almeno un amico confermato | ≥ 60% | ≥ 70% |
| | Serate di gruppo create per settimana ogni 100 utenti attivi | ≥ 5 | ≥ 8 |
| Memoria | Utenti attivi mensili con almeno una serata nel tracker | ≥ 40% | ≥ 50% |
| Fidelizzazione | Retention a 4 settimane | ≥ 25% | ≥ 30% |
| Sicurezza | Contatti adulto–minorenne fuori dalle regole (R-10…R-15) | 0 | 0 |
| | Segnalazioni gestite entro i tempi di R-53 | ≥ 95% | ≥ 98% |
| Qualità | Crash-free sessions (app native) | ≥ 99% | ≥ 99,5% |

Le metriche sono calcolate in forma aggregata nel database (R-62, ADR-0014).

## 3. Utenti tipo

| Persona | Età | Bisogno principale | Vincoli |
|---|---|---|---|
| **Giulia**, studentessa, Monza | 15 | Trovare feste pomeridiane e serali 14+ e capire chi delle amiche ci va. | Vede solo eventi 14+ senza riferimenti all'alcol; può essere trovata solo da minorenni; i genitori le chiedono di condividere il rientro. |
| **Marco**, studente, Lissone | 17 | Organizzare con il gruppo una serata 16+: chi ha la prevendita, chi accompagna. | Non può scegliere "guido l'auto"; è in un gruppo con un amico di 18 anni con cui ha un'amicizia confermata. |
| **Luca**, universitario, Milano | 20 | Scoprire serate techno, tenere traccia di locali, DJ e spese, avere il Wrapped di fine anno. | Non vede eventi 21+; vede la categoria `alcolici` nel tracker. |
| **Sara**, lavoratrice, Seregno | 23 | Coordinare il gruppo: chi guida, posti in auto, chi è in lista; tornare a casa sicura. | Usa il ritorno sicuro con due amiche. |
| **Moderatore** (staff Noxa) | — | Revisionare flyer, risolvere duplicati, gestire segnalazioni nei tempi previsti. | Autenticazione a due fattori; nessun accesso a posizioni e tracker (R-69). |

## 4. Funzionalità

Priorità:
- **P0**: necessaria per il lancio pubblico (MVP).
- **P1**: prevista nel MVP; se è in ritardo il lancio può avvenire senza.
- **P2**: dopo il lancio.

La fase è quella di [ROADMAP.md](ROADMAP.md).

### 4.1 Scopri

| ID | Funzionalità | Priorità | Fase | Criteri di accettazione |
|---|---|---|---|---|
| F-01 | Elenco eventi con filtri per data, distanza, genere musicale ed età minima | P0 | 1 | Mostra solo eventi visibili secondo R-20 e R-23. Ogni evento ha come immagine di sfondo la foto del locale (ADR-0018). Filtri combinabili: Stasera, Domani, Weekend o una data fino a 60 giorni; distanza 5, 10, 25 km o tutte; generi; età minima (restringe soltanto tra gli eventi già visibili); solo eventi con amici. La distanza usa la posizione del dispositivo, se concessa con un tocco esplicito, oppure un comune scelto a mano (R-33). Al massimo 300 eventi per ricerca, raggruppati per serata. Risposta in meno di 800 ms al 95° percentile con 5.000 eventi futuri. **Senza account, solo sul sito**: elenco ridotto delle serate dei prossimi 7 giorni (titolo, locale, data, ora, età minima, generi; le serate con riferimenti all'alcol come «Serata 18+» senza titolo né generi); ogni clic porta all'iscrizione e riapre la pagina scelta dopo l'accesso; nell'app installata resta l'accesso obbligatorio (ADR-0036). Le descrizioni si mostrano per tre righe con «Leggi tutto» (D-19). **Dall'iterazione 13**: dentro ogni serata prima gli eventi dei generi preferiti, con la frase «Prima le serate dei tuoi generi» e il link alle preferenze; etichetta «Nuova» sulle serate pubblicate dopo la visita precedente (data della visita solo sul dispositivo, mai alla prima visita); «Sorprendimi» apre una serata a caso tra quelle filtrate, senza animazioni; il comune di partenza scelto nelle preferenze, solo sul dispositivo, fa da punto di partenza delle distanze senza escludere serate (R-33). |
| F-02 | Mappa degli eventi (MapLibre con basemap Protomaps auto-ospitata, tema scuro e chiaro) | P0 | 1 | Stessi filtri dell'elenco; raggruppamento dei marker; attribuzione OpenStreetMap visibile; utilizzabile anche senza mappa (l'elenco è l'alternativa accessibile). |
| F-03 | Dettaglio evento | P0 | 1 | Foto del locale come immagine di copertina, con attribuzione se richiesta dalla licenza (in mancanza: flyer approvato, poi fondo tipografico; ADR-0018). Titolo, data, orari, locale, età minima (con l'indicazione "età non dichiarata, considerata 18+" se `eta_minima_dichiarata = false`), generi, artisti, prezzo minimo, link alla fonte originale sempre presente, link ai biglietti se disponibile, "Apri in Mappe". Un evento annullato resta visibile con il badge "Annullato" e senza azioni; un evento non visibile mostra lo stesso testo per tutti i casi (R-20). Menu ⋯ con "Condividi il link" e "Segnala" (evento o foto del locale, R-50). Dal 2026-11-15 il dettaglio mostra sempre età (con «dichiarata dal locale» o «il locale non la indica: per sicurezza vale 18+»), prezzo e biglietti: il link ai biglietti porta il nome del sito di destinazione; quando la fonte non lo indica lo si dice e si rimanda al sito del locale. Dall'iterazione 13, con «Mi interessa» o «Partecipo» su una serata futura, «Aggiungi al calendario» crea sul dispositivo un file `.ics` con titolo, orari, locale e link alla pagina di Noxa, senza dati di altre persone. |
| F-04 | Amici che partecipano in evidenza | P0 | 1 | Nell'elenco e nel dettaglio compaiono il numero e gli avatar degli amici confermati con partecipazione visibile (R-67); filtro "solo eventi con amici". |
| F-05 | "Mi interessa" / "Partecipo" | P0 | 1 | Si imposta in un tocco; la visibilità è regolabile per evento (predefinita dalle impostazioni di privacy, R-67); si annulla in un tocco o con "Annulla" nel messaggio di conferma. Solo per eventi visibili e pubblicati. |
| F-06 | Caricamento flyer | P0 | 1 | Foto o screenshot (JPEG, PNG, WebP fino a 10 MB); EXIF rimosso; stato visibile a chi ha caricato ("in analisi", "in revisione", "pubblicato", "unito a un evento esistente", "rifiutato" con motivo); pubblicazione solo dopo revisione (R-51); 10 caricamenti al giorno (R-54), con quanti ne restano; reclamo contro il rifiuto entro 6 mesi (DSA art. 20). |
| F-07 | Eventi dagli aggregatori (Resident Advisor, Xceed, Dice) | P2 | 3 | Solo con accordo scritto o API ufficiale (ADR-0008, D-05). |

### 4.2 Organizza

| ID | Funzionalità | Priorità | Fase | Criteri di accettazione |
|---|---|---|---|---|
| F-10 | Registrazione e profilo | P0 | 1 | Email e password (almeno 10 caratteri) con verifica dell'email tramite link valido un'ora; CAPTCHA (ADR-0020); data di nascita obbligatoria e immutabile, chiesta per prima (R-01, R-02); username e nome visualizzato, con lo username verificato all'invio; consenso a termini e informativa con versione, riassunto in una schermata (R-63); senza account si vedono solo Benvenuto, termini e informativa (R-07); onboarding che spiega le regole di sicurezza in 3 schermate, una sola volta e senza "Salta"; account non confermati eliminati dopo 24 ore; foto profilo facoltativa (JPEG, PNG o WebP fino a 2 MB, ritagliata e convertita in WebP senza dati EXIF), visibile solo a chi può vedere il profilo, segnalabile e rimovibile dai moderatori (R-52); senza foto, le iniziali. Dall'iterazione 13, dopo l'onboarding, due domande saltabili («Salta» con lo stesso peso di «Avanti»): i generi preferiti (in `profili_privati`, solo il titolare) e il comune di partenza (solo sul dispositivo, R-33); si cambiano in Profilo › Preferenze, insieme alla notifica del weekend. |
| F-11 | Amicizie | P0 | 1 | Ricerca per username nella propria fascia, dopo 3 caratteri e con al massimo 20 risultati, senza suggerimenti (R-10); richiesta e accettazione esplicita (R-11); codice invito QR o link di 15 minuti, monouso, per qualsiasi amicizia e unico canale tra fasce diverse, con scansione dalla fotocamera o codice scritto (R-12); avviso a chi ha 14–17 anni prima di aggiungere o accettare una persona maggiorenne (R-12); limiti di 20 richieste al giorno, 50 in attesa, 10 codici al giorno (R-14); elenco di amici, richieste ricevute e inviate; rimozione; profilo con solo avatar, nome e username; modifica di nome e username. All'accettazione il riscontro «Ora siete amici» con i due avatar. Dall'iterazione 13 l'elenco vuoto propone «Mostra il tuo codice». |
| F-12 | Blocco e segnalazione | P0 | 1 | Blocco da profilo, gruppo e serata con conferma e «Annulla» (R-17); segnalazione di ogni contenuto in al massimo due tocchi, con testo facoltativo e «Blocca anche» (R-50), priorità secondo R-53 e il 112 ricordato per il rischio a un minorenne; stato delle proprie segnalazioni con la decisione motivata e il reclamo, che esamina un moderatore diverso (DSA art. 17 e 20); foto profilo segnalabile a parte (R-52). |
| F-13 | Gruppi | P0 | 1 | Creazione, invito di amici confermati, accettazione, uscita, ruoli admin e membro; massimo 30 membri; invariante delle fasce (R-15). Colore del gruppo da una tavolozza di otto, scelto alla creazione e cambiato dagli admin, con l'iniziale del nome negli elenchi e nel dettaglio. Alla creazione il riscontro «Il gruppo è pronto». |
| F-14 | Serata di gruppo con conferme | P0 | 1 | Proposta legata a un evento adatto a tutti i membri (R-24) oppure libera; risposte sì, forse, no aggiornate in tempo reale; riepilogo "chi c'è". Quando tutti i membri hanno risposto sì compare una volta il riscontro «Ci siete tutti»; se qualcuno manca o ha detto no non compare nulla. Dall'iterazione 13 «Aggiungi al calendario» (a chi non ha risposto no) crea un file `.ics` con gli orari dell'evento o il giorno, il titolo «Serata di gruppo» e il link: nessun nome, titolo o luogo scritto dai membri. |
| F-15 | Prevendite e liste | P0 | 1 | Link esterni a prevendita e lista sulla serata; stato del biglietto per ogni membro (nessuno, prevendita, lista, alla cassa). Nessun pagamento nell'app. |
| F-16 | Trasporto: chi guida e come si torna | P0 | 1 | Mezzo per l'andata e per il ritorno per ogni membro; chi guida indica i posti liberi; gli altri scelgono "passaggio da"; `auto_guido` solo per maggiorenni; avviso se qualcuno non ha un mezzo per il ritorno. |
| F-17 | Accesso con Apple e Google | P2 | 3 | Il flusso deve comunque raccogliere la data di nascita prima di creare il profilo (D-08). |

### 4.3 Vivi

| ID | Funzionalità | Priorità | Fase | Criteri di accettazione |
|---|---|---|---|---|
| F-20 | Check-in "sono qui" | P0 | 2 | Disattivato di default; si attiva nelle impostazioni; indica solo il locale; destinatari scelti tra gli amici confermati (proposti di default: i membri della serata di gruppo che sono anche amici confermati); scade dopo 6 ore; si termina in un tocco (R-30). Un solo check-in attivo alla volta (per cambiare locale si termina e se ne fa uno nuovo); il locale si sceglie dai suggerimenti di stasera o per nome, mai con la posizione del telefono; chi lo riceve vede nome, avatar, locale e da quando, in Vivi e in una notifica; si possono togliere destinatari (togliere l'ultimo lo termina). |
| F-21 | Ritorno sicuro | P0 | 2 | Avvio esplicito con arrivo previsto e da 1 a 5 amici confermati; posizione condivisa anche con l'app in background (app native, ADR-0006); indicatore permanente; "sono arrivato" in un tocco oppure arrivo automatico in un'area salvata solo sul dispositivo; allerta push ai destinatari se l'arrivo previsto passa senza conferma; fine automatica (R-31, R-32). Nella PWA del telefono la posizione si ferma a schermo bloccato: il ritorno funziona a tempo (ultima posizione al blocco, allerta dal server) e lo dice in una nota, mai nell'app installata né da computer. Precisazioni dell'iterazione 10 (ADR-0028): arrivo previsto tra 10 minuti e 4 ore, prorogabile di 15 o 30 minuti entro le 4 ore; proposti gli amici della serata di stasera e chi torna con te (F-16); aree di arrivo da 100, 150 o 300 m con "Non ero arrivato" per un minuto; chi riceve vede solo l'ultima posizione con la precisione, mai il percorso, e l'esito per 15 minuti. |
| F-22 | Notifiche push | P0 | 2 | iOS e Android tramite FCM/APNs, Web Push per la PWA; consenso esplicito; nessun testo scritto da altri utenti nelle notifiche (solo testi di sistema). Sulla schermata di blocco né nomi né username; il permesso del sistema si chiede solo dopo "Attiva" nel foglio di Noxa, con "Non ora" dello stesso peso; su iPhone si spiega come aggiungere Noxa alla schermata Home; i dispositivi si vedono e si tolgono in Privacy e dati. Nella beta solo PWA (D-13) c'è il Web Push (ADR-0026). Nella Fase 1 le notifiche sono solo nell'app: campanella con il numero delle non lette, elenco aggiornato in tempo reale (Realtime), esiti di moderazione con la motivazione. **Il weekend di Noxa** (iterazione 13): pagina con fino a 8 serate da venerdì a domenica tra quelle visibili, prima i generi preferiti e poi quelle con amici, al massimo due per locale; notifica facoltativa `weekend_pronto`, disattivata di default, il giovedì alle 18 a Roma, al massimo una alla settimana e solo se c'è almeno una serata visibile, con un testo di sistema senza nomi né numeri (R-43). |
| F-23 | Non hai un passaggio? | P1 | 2 | Blocco sempre presente nell'area Vivi, anche senza un ritorno sicuro attivo e senza doverlo avviare; richiamato dalla serata di gruppo per chi non ha ancora un mezzo per il ritorno (F-16). Contiene, in ordine fisso, i mezzi pubblici notturni (link agli orari ufficiali), i radiotaxi di Milano e della Brianza con «Chiama» e le app di trasporto (Uber) con un link che apre l'app con la partenza dalla posizione attuale. Solo link e numeri: nessun SDK, nessun pagamento, nessun accordo commerciale, nessuna posizione né destinazione inviata da Noxa (R-32, R-61, R-62). Le voci vengono dalla tabella `servizi_trasporto`, ognuna con la fonte ufficiale e la data dell'ultima verifica; le app che richiedono 18 anni non compaiono ai minorenni, con il filtro nel database (R-04). I numeri si possono chiamare anche senza rete, se l'elenco è già stato caricato una volta. I moderatori con due fattori gestiscono le voci dall'area di moderazione (creazione, modifica, disattivazione, data di verifica), con la motivazione nel registro (R-69). Decisione: ADR-0034. |

### 4.4 Ricorda

| ID | Funzionalità | Priorità | Fase | Criteri di accettazione |
|---|---|---|---|---|
| F-30 | Tracker personale delle serate | P0 | 1 | Voce collegata a un evento o a un locale, oppure libera; data, spese per categoria (R-40), amici confermati presenti, DJ, voto da 1 a 5, note; sempre privato; creazione rapida "ero a questo evento" dal dettaglio di un evento passato. Dall'iterazione 13: diario vuoto con la spiegazione di «Ero a questo evento» e «Trova una serata»; **I tuoi locali**, mappa dei locali delle proprie serate con il numero di serate e l'elenco testuale come alternativa accessibile, solo per il titolare. |
| F-31 | Statistiche personali | P1 | 2 | Serate per mese (quest'anno, anno scorso) o per anno (sempre), spesa totale e per categoria in una sezione chiusa di default, i primi 5 locali, generi e DJ per numero di serate; ogni grafico con un elenco testuale; nessun obiettivo, freccia o confronto (R-43). |
| F-32 | Badge | P1 | 2 | Catalogo conforme a R-41 (10 badge, criteri senza spesa, alcol, orari né finestre di tempo); assegnazione una volta al giorno con una sola notifica per persona; bacheca in Ricorda con ottenuti e da ottenere (criterio scritto, nessuna percentuale), riga nel proprio profilo (visibile solo al titolare), nessun pulsante per condividere. |
| F-33 | Riepilogo annuale "Wrapped" | P1 | 2 | Disponibile dal 1° dicembre con almeno 3 serate nell'anno; fino a 8 schede (le schede senza dati si saltano) con avanzamento ogni 6 secondi fermabile e assente con `prefers-reduced-motion`; esportazione come immagine 1080 × 1920 generata sul dispositivo, senza link; aggiornabile una volta al giorno fino al 31 gennaio; nessun dato di altri utenti (R-42), nessuna spesa (R-43). Dall'iterazione 13 l'immagine porta `noxanight.it` come testo accanto al marchio, uguale per tutti: nessun link, QR o dato della persona (R-42). |

### 4.5 Piattaforma

| ID | Funzionalità | Priorità | Fase | Criteri di accettazione |
|---|---|---|---|---|
| F-40 | Moderazione | P0 | 1 | Area riservata con autenticazione a due fattori: coda dei flyer, coda dei duplicati, coda delle segnalazioni ordinate per priorità con il tempo rimanente e l'avviso delle urgenti (R-53); dettaglio con apertura registrata e immagini sfocate fino a «Mostra» (R-69); azioni motivate e registrate con l'anteprima del messaggio alle persone interessate; reclami (DSA art. 20); escalation alle autorità in due passaggi (R-55); occultamento automatico delle immagini segnalate per rischio a un minorenne (ADR-0023); gestione dei locali e delle fonti con verifica di conformità. |
| F-41 | Diritti privacy | P0 | 1 | Esportazione JSON ed eliminazione dell'account self-service (R-64); informativa a livelli (R-63). |
| F-42 | Impostazioni di privacy | P0 | 1 | Visibilità predefinita delle partecipazioni, check-in (attivabile dalla Fase 2), notifiche, elenco dei bloccati. |
| F-43 | App installabile | P0 | 1–2 | Fase 1: PWA installabile con dati offline. Dall'iterazione 10 app Android provata sui telefoni del team con l'APK di debug; Fase 2: pubblicazione su Google Play per ultima, a funzionalità complete (ADR-0027). App Store solo se D-13 si chiude per Apple. |
| F-44 | Raccolta eventi automatica | P0 | 1 | Almeno 2 adattatori per siti dei locali (dati strutturati e HTML) e l'adattatore Instagram Business Discovery, più i flyer; deduplicazione; conformità ADR-0008. Dal 2026-11-15, dopo l'elenco, il worker legge la pagina delle serate dei prossimi 45 giorni ancora senza biglietti o senza età dichiarata (al massimo 8 per esecuzione; l'età dal 2026-11-17) per completare link ai biglietti, prezzo d'ingresso, età dichiarata e genere (EVENT_INGESTION.md §2.6). |
| F-45 | Accessibilità | P0 | 1 | WCAG 2.2 livello AA su tutte le schermate; verifiche automatiche (axe) e manuali (VoiceOver, TalkBack) prima di ogni rilascio. |
| F-46 | Nuove aree geografiche | P2 | 3 | Aggiunta di province tramite migrazione su `locali.provincia` e nuovo bootstrap dei locali. |

## 5. Requisiti non funzionali

- **Sicurezza e privacy**: tutte le regole di [SAFETY_PRIVACY.md](SAFETY_PRIVACY.md).
- **Prestazioni**: prima visualizzazione utile in meno di 2,5 s su rete 4G con un dispositivo
  Android di fascia media; navigazione tra le schermate in meno di 300 ms.
- **Disponibilità**: 99,5% mensile nella Fase 2 (limite del piano Supabase scelto).
- **Lingua**: italiano. I testi sono in file di messaggi per una futura traduzione.
- **Offline**: elenco degli eventi già scaricati, dettaglio delle proprie serate di gruppo e
  tracker consultabili offline; le scritture offline del tracker vengono sincronizzate al
  ritorno della connessione.
- **Compatibilità**: iOS 16+, Android 10+, ultime due versioni di Chrome, Safari, Firefox ed
  Edge per la PWA.

## 6. Fuori perimetro del MVP

| Elemento | Motivo |
|---|---|
| Strumenti B2B per PR e organizzatori | Scelta di prodotto: il MVP è solo per chi esce. |
| Pagamenti e biglietteria nell'app | Obblighi PSD2 e fiscali, rischi legati ai minorenni; si usano link esterni (F-15). |
| Chat libera e messaggi privati | R-16. |
| Pubblicità di qualsiasi tipo | R-61. |
| Mappa degli amici sempre attiva | R-34. |
| Ricerca globale degli utenti o suggerimenti di persone sconosciute | R-10. |
| Verifica dell'età con documenti | R-03. |
| Post, foto o recensioni pubbliche dei locali | Moderazione sproporzionata per il MVP. |
| Scraping di Instagram o di servizi che lo vietano | ADR-0008. |
| Locali di intrattenimento per adulti (strip club, locali topless, club per scambisti, saune), anche per i maggiorenni | R-44, ADR-0029. |

## 7. Matrice di tracciabilità

Ogni funzionalità è collegata a un componente dell'architettura, alle tabelle che usa e alla
fase della roadmap. La matrice va aggiornata insieme alla funzionalità (skill `new-feature`).

| ID | Componenti (ARCHITECTURE.md) | Tabelle e oggetti (DATA_MODEL.md) | Regole | Fase |
|---|---|---|---|---|
| F-01 | App · RPC `cerca_eventi`, `cerca_eventi_pubblici`, `generi_pubblici` | `eventi`, `eventi_generi`, `generi_musicali`, `locali`, `profili_privati` (generi preferiti) | R-07, R-20, R-23, R-33 | 1 |
| F-02 | App (MapLibre) · bucket `mappe` | come F-01 | R-20, R-23, R-33 | 1 |
| F-03 | App | `eventi`, `eventi_fonti`, `locali` | R-20, R-21 | 1 |
| F-04 | App · RPC `cerca_eventi` | `partecipazioni_evento`, `amicizie` | R-67 | 1 |
| F-05 | App | `partecipazioni_evento` | R-67 | 1 |
| F-06 | App · Storage · Worker (flyer) · Claude API | `caricamenti_flyer`, `eventi_grezzi`, `coda_job`, `reclami`, bucket `flyer-caricati` e `flyer-pubblicati` | R-51, R-54, R-66 | 1 |
| F-07 | Worker (adattatori aggregatori) | `fonti`, `eventi_grezzi` | ADR-0008 | 3 |
| F-10 | App · Supabase Auth (hook dell'età, Turnstile) | `profili`, `profili_privati`, `consensi`, bucket `avatar` | R-01, R-02, R-05, R-07, R-52, R-60, R-63 | 1 |
| F-11 | App · RPC `cerca_utenti`, `crea_codice_invito`, `anteprima_codice_invito`, `usa_codice_invito`, `avviso_richiesta` | `amicizie`, `codici_invito` | R-10…R-14 | 1 |
| F-12 | App · area di moderazione · RPC `mie_segnalazioni` | `blocchi`, `segnalazioni`, `azioni_moderazione`, `reclami` | R-17, R-50, R-53 | 1 |
| F-13 | App | `gruppi`, `membri_gruppo` | R-15 | 1 |
| F-14 | App · Realtime | `serate_gruppo`, `partecipazioni_serata` | R-16, R-24 | 1 |
| F-15 | App | `serate_gruppo`, `partecipazioni_serata` | — | 1 |
| F-16 | App | `partecipazioni_serata` | — | 1 |
| F-17 | Supabase Auth | `profili_privati` | R-01, R-02 | 3 |
| F-20 | App · RPC `fai_checkin`, `suggerimenti_checkin` · Realtime Broadcast `vivi:<utente>` | `checkin`, `checkin_destinatari`, `profili_privati`, `notifiche` | R-17, R-30, R-43 | 2 |
| F-21 | App nativa (servizio in primo piano per la posizione, ADR-0028) · Realtime Broadcast (avvisi senza dati) · `pg_cron` · Edge Function `invia-push` (Web Push e FCM) | `ritorni_sicuri`, `ritorni_destinatari`, `posizioni_ritorno`, `notifiche` | R-31, R-32 | 2 |
| F-22 | Edge Function `invia-push` · Web Push (FCM con Android, ADR-0027; APNs con D-13) · `pg_net` · RPC `registra_dispositivo_push` | `dispositivi_push`, `notifiche`, `profili_privati` (`notifica_weekend`, job `notifica-weekend`) | R-43, R-66 | 2 |
| F-23 | App · RPC `servizi_trasporto_moderazione`, `salva_servizio_trasporto` | `servizi_trasporto`, `azioni_moderazione` | R-04, R-32, R-43, R-61, R-62, R-69 | 2 |
| F-30 | App (offline) · RPC `miei_locali_diario` | `serate_tracker`, `tracker_spese`, `tracker_dj`, `tracker_amici` | R-40 | 1 |
| F-31 | App · RPC `mie_statistiche` | come F-30 | R-40, R-43 | 2 |
| F-32 | `pg_cron` · funzione SQL `private.assegna_badge()` | `badge`, `badge_utente` | R-41 | 2 |
| F-33 | `pg_cron` · funzione SQL `private.genera_riepiloghi()` · RPC `rigenera_mio_riepilogo` · App (canvas) | `riepiloghi_annuali` | R-42, R-43 | 2 |
| F-40 | App (area di moderazione) · RPC di moderazione | `segnalazioni`, `azioni_moderazione`, `contenuti_occultati`, `reclami`, `caricamenti_flyer`, `eventi_grezzi`, `locali`, `fonti`, `esecuzioni_fonte`, `candidati_locali` | R-06, R-51, R-53, R-55, R-69 | 1 |
| F-41 | RPC `esporta_miei_dati`, `elimina_mio_account`; Edge Function `elimina-account` | tutte le tabelle personali | R-64 | 1 |
| F-42 | App | `profili_privati`, `blocchi`, `dispositivi_push` | R-30, R-67 | 1 |
| F-43 | App (Next.js export statico + Capacitor) · service worker | — | — | 1–2 |
| F-44 | `pg_cron` · Worker (coda, adattatori, normalizzazione, dedup) | `fonti`, `esecuzioni_fonte`, `eventi_grezzi`, `eventi`, `eventi_fonti`, `coda_job`, `candidati_locali` | R-21, R-22, ADR-0008 | 1 |
| F-45 | App · CI (axe) | — | — | 1 |
| F-46 | Worker (bootstrap locali) | `locali` | — | 3 |
