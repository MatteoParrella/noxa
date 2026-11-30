# Crescita: scoperta e abitudine

Tavole preparate da Claude il 2026-11-30 (iterazione 13, ROADMAP.md §5), catturate dalle
schermate implementate con il Supabase simulato dei test (mobile Pixel 7 e desktop, Chromium,
tema scuro e chiaro). Funzionalità: F-01, F-03, F-10, F-14, F-22, F-30, F-33.

## Obiettivo
Rendere Noxa utile da soli fin dal primo giorno e dare un motivo per tornare ogni settimana,
senza pressione (R-43): niente conti alla rovescia, serie, premi casuali o numeri di persone.

## Schermate e stati
- **Preferenze dopo l'onboarding** (`/preferenze/`, tavole 01–02): due domande saltabili.
  «Che musica ti piace?» con i generi da accendere (`aria-pressed`) e «Da dove parti di
  solito?» con il menu dei comuni. «Avanti» e «Salta» hanno lo stesso peso; sotto, «Puoi
  cambiarle quando vuoi da Profilo». I generi vanno in `profili_privati`, il comune solo sul
  telefono (R-33). Errore: avviso sotto la domanda; senza rete «Avanti» con generi scelti è
  spento.
- **Scopri per te** (03): dentro ogni serata prima le serate dei generi preferiti, con la riga
  «Prima le serate dei tuoi generi. Cambia» (trasparenza dell'ordine); etichetta **«Nuova»**
  (badge in tinta) sulle serate pubblicate dopo la visita precedente, letta solo sul telefono
  e mai alla prima visita; **«Sorprendimi»** accanto a Filtri apre una serata a caso tra quelle
  filtrate, senza animazioni da estrazione, spento senza serate; riga **«Il weekend di Noxa»**
  quando non si guarda già il weekend.
- **Il weekend di Noxa** (`/scopri/weekend/`, 04–05): fino a 8 serate da venerdì a domenica,
  prima i generi preferiti, poi quelle con amici, al massimo due per locale, in ordine di
  orario; la frase spiega il criterio. «Tutte le serate del weekend» apre Scopri sul weekend.
  Interruttore «Avvisami il giovedì alle 18», **spento di default**. Stati: caricamento
  (scheletro), vuoto («Ancora nessuna serata nel weekend»), errore con «Riprova», offline.
- **Preferenze in Profilo** (`/profilo/preferenze/`, 06): generi (salvataggio immediato con
  conferma), comune di partenza con «Nessuno», notifica del weekend. Offline: striscia e
  comandi spenti.
- **Aggiungi al calendario** (07): nel dettaglio di una serata futura con «Mi interessa» o
  «Partecipo» e nella serata di gruppo (se non hai risposto «No»). File `.ics` creato sul
  telefono: titolo e locale del catalogo, link alla pagina di Noxa; per le serate di gruppo
  solo «Serata di gruppo», mai nomi, titoli o luoghi scritti dai membri.
- **Stati vuoti con un'azione** (08–09): Amici → «Mostra il tuo codice»; diario → spiegazione
  di «Ero a questo evento» e «Trova una serata». Gruppi aveva già «Crea un gruppo» o «Cerca
  amici».
- **I tuoi locali** (`/ricorda/locali/`, 10): mappa dei locali del diario con il numero di
  serate («Sala Ventuno, 2 serate»), inquadratura su tutti i locali, «Vai all'elenco» che porta
  il fuoco all'elenco testuale (alternativa accessibile). Solo il titolare (RPC
  `miei_locali_diario`). Stati: vuoto, errore con «Riprova», offline. Dal diario ci si arriva
  con la riga «I tuoi locali sulla mappa · Lo vedi solo tu».
- **Wrapped**: `noxanight.it` scritto come testo accanto al marchio nel piede delle schede e
  nella scheda di chiusura; nessun link, QR o dato della persona (R-42).

## Tavole
`NN-nome-{scuro,chiaro}-{mobile,desktop}-chromium.png`: 01 preferenze generi, 02 preferenze
comune, 03 Scopri per te, 04 weekend, 05 weekend vuoto, 06 preferenze in Profilo, 07 dettaglio
con «Aggiungi al calendario», 08 amici vuoto, 09 diario vuoto, 10 i tuoi locali.
