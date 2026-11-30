import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Page, type Request } from '@playwright/test';

export { expect };

export const TEMI = ['scuro', 'chiaro'] as const;
export type TemaProva = (typeof TEMI)[number];

/** Origine fittizia del bucket `mappe` nei test: le richieste sono servite dalle fixture. */
export const ORIGINE_MAPPE = 'http://mappe.noxa.test';

/** Origine fittizia di Supabase nella build dei test (playwright.config.ts). */
export const ORIGINE_SUPABASE = 'http://supabase.noxa.test';

const FIXTURE = new URL('./fixture/', import.meta.url);

/**
 * Bucket `mappe` simulato: PMTiles con le richieste a intervalli (Range) e glifi dalla
 * fixture, così la mappa si carica senza rete (ADR-0016).
 */
export async function simulaMappe(pagina: Page) {
  const pmtiles = await readFile(new URL('fixture-e2e.pmtiles', FIXTURE));
  const glifo = await readFile(new URL('glifo-0-255.pbf', FIXTURE));
  await pagina.route(`${ORIGINE_MAPPE}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('.pmtiles')) {
      const intervallo = /bytes=(\d+)-(\d+)/.exec(route.request().headers()['range'] ?? '');
      const inizio = Number(intervallo?.[1] ?? 0);
      const fine = Math.min(Number(intervallo?.[2] ?? pmtiles.length - 1), pmtiles.length - 1);
      await route.fulfill({
        status: 206,
        headers: {
          'Content-Range': `bytes ${inizio}-${fine}/${pmtiles.length}`,
          'Content-Type': 'application/octet-stream',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Expose-Headers': 'Content-Range, ETag',
        },
        body: pmtiles.subarray(inizio, fine + 1),
      });
      return;
    }
    if (url.pathname.includes('/assets/fonts/')) {
      await route.fulfill({
        status: 200,
        headers: { 'Access-Control-Allow-Origin': '*' },
        body: glifo,
      });
      return;
    }
    await route.fulfill({ status: 404, headers: { 'Access-Control-Allow-Origin': '*' } });
  });
}

/** Imposta il tema prima che la pagina si carichi, come farebbe la scelta dell'utente. */
export async function impostaTema(pagina: Page, tema: TemaProva) {
  await pagina.addInitScript((valore) => {
    window.localStorage.setItem('noxa-tema', valore);
  }, tema);
}

/**
 * Aspetta la fine delle animazioni di ingresso (ADR-0019), così axe misura lo stato finale.
 * La condizione deve reggere due volte a distanza: un ingresso può partire subito dopo il
 * primo controllo (per esempio quello della pagina, quando arrivano i dati).
 */
export async function attendiAnimazioni(pagina: Page) {
  const ferme = () =>
    pagina.waitForFunction(() =>
      document.getAnimations().every((animazione) => animazione.playState !== 'running'),
    );
  await ferme();
  await pagina.waitForTimeout(150);
  await ferme();
}

/**
 * Nessuna violazione WCAG 2.2 AA (DESIGN.md §4). Con `ambito` si controlla solo quella parte,
 * per esempio un dialogo modale: il resto della pagina è inerte e oscurato dal suo sfondo.
 */
export async function verificaAccessibilita(pagina: Page, ambito?: string) {
  await attendiAnimazioni(pagina);
  let axe = new AxeBuilder({ page: pagina })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .exclude('.maplibregl-canvas');
  if (ambito) axe = axe.include(ambito);
  // Su WebKit la pagina vuota che axe apre per finire l'analisi fa perdere a questa pagina le
  // risposte simulate (page.route): la modalità legacy analizza senza aprire altre pagine.
  if (pagina.context().browser()?.browserType().name() === 'webkit') axe = axe.setLegacyMode(true);
  const risultato = await axe.analyze();
  expect(risultato.violations).toEqual([]);
}

// ---------------------------------------------------------------------------------------------
// Supabase simulato
// ---------------------------------------------------------------------------------------------

export const UTENTE_DI_PROVA = '00000000-0000-4000-8000-0000000000e2';

export type AccountSimulato = {
  username: string;
  nome_visualizzato: string;
  stato_account: 'attivo' | 'sospeso';
  minorenne: boolean;
  onboarding_completato: boolean;
  documenti_da_accettare: Array<{
    tipo: 'termini' | 'privacy';
    versione: string;
    in_vigore_dal: string;
    novita: string[];
  }>;
};

export const ACCOUNT_DI_PROVA: AccountSimulato = {
  username: 'giulia.rota',
  nome_visualizzato: 'Giulia',
  stato_account: 'attivo',
  minorenne: true,
  onboarding_completato: true,
  documenti_da_accettare: [],
};

/** Endpoint di Supabase simulati, con la risposta da dare a ciascuno. */
export type Endpoint =
  | 'signup'
  | 'resend'
  | 'verify'
  | 'token'
  | 'recover'
  | 'aggiorna_utente'
  | 'logout'
  | 'mio_account'
  | 'profili_privati'
  | 'consensi'
  | 'amicizie_leggi'
  | 'amicizie_crea'
  | 'amicizie_aggiorna'
  | 'amicizie_elimina'
  | 'cerca_utenti'
  | 'crea_codice_invito'
  | 'anteprima_codice_invito'
  | 'usa_codice_invito'
  | 'avviso_richiesta'
  | 'miei_bloccati'
  | 'mie_segnalazioni'
  | 'blocchi_crea'
  | 'blocchi_elimina'
  | 'segnalazioni_crea'
  | 'profili_leggi'
  | 'profili_aggiorna'
  | 'codici_invito_leggi'
  | 'cerca_eventi'
  | 'dettaglio_evento'
  | 'generi_musicali'
  | 'profili_privati_leggi'
  | 'partecipazioni_crea'
  | 'partecipazioni_aggiorna'
  | 'partecipazioni_elimina'
  | 'firma_immagini'
  | 'miei_gruppi'
  | 'prossime_serate'
  | 'dettaglio_gruppo'
  | 'anteprima_invito_gruppo'
  | 'amici_invitabili'
  | 'crea_gruppo'
  | 'invita_nel_gruppo'
  | 'eventi_adatti_al_gruppo'
  | 'dettaglio_serata'
  | 'membri_aggiorna'
  | 'membri_elimina'
  | 'gruppi_aggiorna'
  | 'gruppi_elimina'
  | 'serate_crea'
  | 'serate_aggiorna'
  | 'partecipazioni_serata_aggiorna'
  | 'partecipazioni_serata_salva'
  | 'mio_diario'
  | 'salva_serata_diario'
  | 'cerca_per_diario'
  | 'categorie_spesa_disponibili'
  | 'serate_tracker_elimina'
  | 'esporta_miei_dati'
  | 'elimina_account'
  | 'checkin_leggi'
  | 'checkin_aggiorna'
  | 'checkin_destinatari_elimina'
  | 'fai_checkin'
  | 'suggerimenti_checkin'
  | 'locali_leggi'
  | 'dispositivi_push_leggi'
  | 'dispositivi_push_elimina'
  | 'registra_dispositivo_push'
  | 'notifiche_leggi'
  | 'notifiche_aggiorna'
  | 'ritorni_vivi'
  | 'suggerimenti_ritorno'
  | 'avvia_ritorno'
  | 'proroga_ritorno'
  | 'invia_posizione_ritorno'
  | 'ritorni_aggiorna'
  | 'ritorni_destinatari_elimina'
  | 'servizi_trasporto'
  | 'mie_statistiche'
  | 'badge_leggi'
  | 'badge_utente_leggi'
  | 'riepiloghi_leggi'
  | 'rigenera_mio_riepilogo'
  | 'cerca_eventi_pubblici'
  | 'generi_pubblici'
  | 'miei_locali_diario';

type Risposta = { stato: number; corpo?: unknown } | 'rete';

function base64url(valore: unknown): string {
  return Buffer.from(JSON.stringify(valore)).toString('base64url');
}

/** Token con la forma di un JWT: l'app non ne verifica la firma, lo fa Supabase. */
function tokenDiProva(): string {
  const scadenza = Math.floor(Date.now() / 1000) + 3600 * 24;
  return [
    base64url({ alg: 'HS256', typ: 'JWT' }),
    base64url({
      sub: UTENTE_DI_PROVA,
      role: 'authenticated',
      aud: 'authenticated',
      exp: scadenza,
      aal: 'aal1',
    }),
    'firma-di-prova',
  ].join('.');
}

function utente(email = 'giulia.rota@example.com') {
  return {
    id: UTENTE_DI_PROVA,
    aud: 'authenticated',
    role: 'authenticated',
    email,
    email_confirmed_at: '2026-10-16T08:00:00Z',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: {},
    identities: [],
    created_at: '2026-10-16T08:00:00Z',
    updated_at: '2026-10-16T08:00:00Z',
  };
}

function sessione() {
  return {
    access_token: tokenDiProva(),
    token_type: 'bearer',
    expires_in: 3600 * 24,
    expires_at: Math.floor(Date.now() / 1000) + 3600 * 24,
    refresh_token: 'rinnovo-di-prova',
    user: utente(),
  };
}

/** Errore di Supabase Auth come lo restituisce l'API. */
export function erroreAuth(
  stato: number,
  codice: string,
  messaggio = codice,
  extra = {},
): Risposta {
  return { stato, corpo: { code: stato, error_code: codice, msg: messaggio, ...extra } };
}

/** Persone di prova delle schermate degli amici. */
export const PERSONE = {
  marco: {
    id: '00000000-0000-4000-8000-0000000000f1',
    username: 'marco.brivio',
    nome_visualizzato: 'Marco',
    avatar_path: null,
    avatar_nascosto: false,
  },
  davide: {
    id: '00000000-0000-4000-8000-0000000000f2',
    username: 'davide.sala',
    nome_visualizzato: 'Davide',
    avatar_path: null,
    avatar_nascosto: false,
  },
  marta: {
    id: '00000000-0000-4000-8000-0000000000f3',
    username: 'marta.re',
    nome_visualizzato: 'Marta',
    avatar_path: null,
    avatar_nascosto: false,
  },
  sara: {
    id: '00000000-0000-4000-8000-0000000000f4',
    username: 'sara.colombo',
    nome_visualizzato: 'Sara',
    avatar_path: null,
    avatar_nascosto: false,
  },
};
type PersonaProva = (typeof PERSONE)[keyof typeof PERSONE];
const IO = {
  id: UTENTE_DI_PROVA,
  username: 'giulia.rota',
  nome_visualizzato: 'Giulia',
  avatar_path: null,
  avatar_nascosto: false,
};

/** Riga di `amicizie` con i profili incorporati, come la restituisce PostgREST. */
export function amicizia(
  id: string,
  altro: PersonaProva,
  stato: 'in_attesa' | 'accettata',
  verso: 'inviata' | 'ricevuta',
  canale: 'ricerca' | 'codice_invito' = 'ricerca',
) {
  const [richiedente, destinatario] = verso === 'inviata' ? [IO, altro] : [altro, IO];
  return {
    id,
    stato,
    canale,
    creata_il: '2026-10-16T10:00:00Z',
    richiedente_id: richiedente.id,
    destinatario_id: destinatario.id,
    richiedente,
    destinatario,
  };
}

/** Amici, una richiesta ricevuta da codice e una inviata. */
export const AMICIZIE_DI_PROVA = [
  amicizia('00000000-0000-4000-8000-00000000a001', PERSONE.marco, 'accettata', 'inviata'),
  amicizia(
    '00000000-0000-4000-8000-00000000a002',
    PERSONE.davide,
    'in_attesa',
    'ricevuta',
    'codice_invito',
  ),
  amicizia('00000000-0000-4000-8000-00000000a003', PERSONE.marta, 'in_attesa', 'inviata'),
];

// ---------------------------------------------------------------------------------------------
// Catalogo degli eventi (Scopri, iterazione 4)
// ---------------------------------------------------------------------------------------------

/** Serata in corso a Milano (AAAA-MM-GG): fino alle 06:00 vale ancora quella di ieri. */
export function serataDiProva(spostamento = 0): string {
  const istante = new Date(Date.now() - 6 * 3600_000 + spostamento * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(istante);
}

/**
 * Elenco pubblico delle serate (ADR-0036): una serata con il titolo e una con riferimenti
 * all'alcol, che arriva dal database senza titolo né generi.
 */
export function eventiPubbliciDiProva() {
  const oggi = serataDiProva();
  return [
    {
      id: '00000000-0000-4000-8000-00000000e001',
      riservato: false,
      titolo: 'Notte Ferrovia',
      inizio: alle(oggi, '23:00'),
      fine: alle(oggi, '05:00', true),
      data_serata: oggi,
      eta_minima: 18,
      eta_minima_dichiarata: true,
      stato: 'pubblicato',
      generi_evento: ['techno'],
      locale_nome: 'Binario 7',
      locale_comune: 'Milano',
      copertina_colori: null,
    },
    {
      id: '00000000-0000-4000-8000-00000000e008',
      riservato: true,
      titolo: null,
      inizio: alle(oggi, '23:30'),
      fine: alle(oggi, '04:00', true),
      data_serata: oggi,
      eta_minima: 18,
      eta_minima_dichiarata: true,
      stato: 'pubblicato',
      generi_evento: [],
      locale_nome: 'Magazzino Nove',
      locale_comune: 'Milano',
      copertina_colori: null,
    },
  ];
}

/** Istante a Milano nella serata `giorno` (le ore dopo mezzanotte vanno al giorno dopo). */
function alle(giorno: string, ora: string, giornoDopo = false): string {
  const [anno, mese, data] = giorno.split('-').map(Number) as [number, number, number];
  const [hh, mm] = ora.split(':').map(Number) as [number, number];
  const comeUtc = Date.UTC(anno, mese - 1, data + (giornoDopo ? 1 : 0), hh, mm);
  // Differenza tra Milano e UTC in quel momento (ora legale o solare).
  const aMilano = new Date(new Date(comeUtc).toLocaleString('en-US', { timeZone: 'Europe/Rome' }));
  const aUtc = new Date(new Date(comeUtc).toLocaleString('en-US', { timeZone: 'UTC' }));
  return new Date(comeUtc - (aMilano.getTime() - aUtc.getTime())).toISOString();
}

export const LOCALI_DI_PROVA = {
  binario: {
    id: '00000000-0000-4000-8000-00000000c001',
    nome: 'Club Binario 7',
    comune: 'Monza',
    lat: 45.5845,
    lon: 9.2744,
  },
  lambro: {
    id: '00000000-0000-4000-8000-00000000c002',
    nome: 'Officina Lambro',
    comune: 'Monza',
    lat: 45.578,
    lon: 9.28,
  },
  ventuno: {
    id: '00000000-0000-4000-8000-00000000c004',
    nome: 'Sala Ventuno',
    comune: 'Desio',
    lat: 45.618,
    lon: 9.207,
  },
};

type LocaleProva = (typeof LOCALI_DI_PROVA)[keyof typeof LOCALI_DI_PROVA];

export function eventoDiProva(dati: {
  id: string;
  titolo: string;
  locale: LocaleProva;
  giorno?: string;
  inizio: string;
  fine?: string;
  eta?: number;
  dichiarata?: boolean;
  generi?: string[];
  prezzo?: number | null;
  stato?: 'pubblicato' | 'annullato';
  copertina?: { tipo: 'locale' | 'flyer'; path: string; attribuzione?: string };
  amici?: Array<{ id: string; nome_visualizzato: string; stato: 'partecipo' | 'interessato' }>;
  mia?: 'interessato' | 'partecipo' | null;
  distanza?: number | null;
  /** Prima pubblicazione (iterazione 13, «Nuova»): di base molto prima dei test. */
  pubblicato?: string | null;
}) {
  const giorno = dati.giorno ?? serataDiProva();
  const fine = dati.fine ?? '04:00';
  return {
    id: dati.id,
    titolo: dati.titolo,
    inizio: alle(giorno, dati.inizio),
    fine: alle(giorno, fine, fine < dati.inizio),
    data_serata: giorno,
    eta_minima: dati.eta ?? 18,
    eta_minima_dichiarata: dati.dichiarata ?? true,
    stato: dati.stato ?? 'pubblicato',
    prezzo_min_centesimi: dati.prezzo === undefined ? 1500 : dati.prezzo,
    generi_evento: dati.generi ?? ['techno'],
    locale_id: dati.locale.id,
    locale_nome: dati.locale.nome,
    locale_comune: dati.locale.comune,
    locale_lat: dati.locale.lat,
    locale_lon: dati.locale.lon,
    distanza_m: dati.distanza ?? null,
    copertina_tipo: dati.copertina?.tipo ?? 'tipografica',
    copertina_path: dati.copertina?.path ?? null,
    copertina_attribuzione: dati.copertina?.attribuzione ?? null,
    amici_partecipano: (dati.amici ?? []).filter((a) => a.stato === 'partecipo').length,
    amici_interessati: (dati.amici ?? []).filter((a) => a.stato === 'interessato').length,
    amici: dati.amici ?? [],
    mia_partecipazione: dati.mia ?? null,
    pubblicato_il: dati.pubblicato === undefined ? '2026-10-01T10:00:00Z' : dati.pubblicato,
  };
}

export const EVENTI_DI_PROVA = [
  eventoDiProva({
    id: '00000000-0000-4000-8000-00000000e001',
    titolo: 'Notte Ferrovia',
    locale: LOCALI_DI_PROVA.binario,
    inizio: '23:00',
    fine: '05:00',
    generi: ['techno', 'house'],
    copertina: {
      tipo: 'locale',
      path: '00000000-0000-4000-8000-00000000c001.webp',
      attribuzione: 'Laura Bassi, CC BY 4.0',
    },
    amici: [
      {
        id: '00000000-0000-4000-8000-0000000000f1',
        nome_visualizzato: 'Marco',
        stato: 'partecipo',
      },
      { id: '00000000-0000-4000-8000-0000000000f4', nome_visualizzato: 'Sara', stato: 'partecipo' },
    ],
  }),
  eventoDiProva({
    id: '00000000-0000-4000-8000-00000000e002',
    titolo: 'Open Decks',
    locale: LOCALI_DI_PROVA.lambro,
    inizio: '21:30',
    fine: '00:30',
    eta: 14,
    generi: ['house'],
    prezzo: 0,
  }),
  eventoDiProva({
    id: '00000000-0000-4000-8000-00000000e003',
    titolo: 'Bassi Lunghi',
    locale: LOCALI_DI_PROVA.lambro,
    inizio: '22:30',
    dichiarata: false,
    generi: ['hip_hop', 'reggaeton'],
    prezzo: null,
  }),
  eventoDiProva({
    id: '00000000-0000-4000-8000-00000000e005',
    titolo: 'Reggaeton Night',
    locale: LOCALI_DI_PROVA.ventuno,
    giorno: serataDiProva(1),
    inizio: '23:00',
    generi: ['reggaeton', 'commerciale'],
  }),
];

export const DETTAGLIO_DI_PROVA = {
  ...EVENTI_DI_PROVA[0]!,
  descrizione: 'Techno e house fino all’alba nella sala grande.',
  artisti: ['Nera Vale', 'Corrado B.', 'Otto Fili'],
  url_biglietti: 'https://binario7.example/biglietti',
  locale_indirizzo: 'Via dei Cantieri 12',
  fonte_tipo: 'sito_locale',
  fonte_url: 'https://binario7.example/eventi/notte-ferrovia',
  amici: [
    {
      id: '00000000-0000-4000-8000-0000000000f1',
      username: 'marco.brivio',
      nome_visualizzato: 'Marco',
      stato: 'partecipo',
    },
    {
      id: '00000000-0000-4000-8000-0000000000f4',
      username: 'sara.colombo',
      nome_visualizzato: 'Sara',
      stato: 'partecipo',
    },
  ],
  mia_visibilita: null,
} as Record<string, unknown>;

export const GENERI_DI_PROVA = [
  { codice: 'altro', nome: 'altro' },
  { codice: 'commerciale', nome: 'commerciale' },
  { codice: 'hip_hop', nome: 'hip hop' },
  { codice: 'house', nome: 'house' },
  { codice: 'indie', nome: 'indie' },
  { codice: 'live', nome: 'live' },
  { codice: 'reggaeton', nome: 'reggaeton' },
  { codice: 'techno', nome: 'techno' },
];

/** Immagine PNG di 1×1 pixel servita al posto delle foto firmate. */
/**
 * «Non hai un passaggio?» (F-23): le voci che il database concede a un adulto. Ai minorenni
 * la RLS non restituisce le app di trasporto (pgTAP 043): i test lo simulano togliendole.
 */
export const SERVIZI_TRASPORTO_DI_PROVA = [
  {
    id: '00000000-0000-4000-8000-0000000007a1',
    tipo: 'mezzi_pubblici',
    nome: 'Rete notturna ATM',
    zona: 'milano',
    telefono: null,
    url: 'https://www.atm.it/EN/ALTRISERVIZI/TRASPORTO/Pages/rete_notturna.aspx',
    nota: 'Bus notturni di Milano, anche al posto della metropolitana.',
    verificato_il: '2026-11-15',
  },
  {
    id: '00000000-0000-4000-8000-0000000007a2',
    tipo: 'taxi',
    nome: 'Radiotaxi 02 4040',
    zona: 'milano',
    telefono: '+39024040',
    url: null,
    nota: 'Taxi a Milano, a ogni ora.',
    verificato_il: '2026-11-15',
  },
  {
    id: '00000000-0000-4000-8000-0000000007a3',
    tipo: 'taxi',
    nome: 'Radiotaxi Monza',
    zona: 'brianza',
    telefono: '+3903936379',
    url: null,
    nota: null,
    verificato_il: '2026-11-15',
  },
  {
    id: '00000000-0000-4000-8000-0000000007a4',
    tipo: 'app_trasporto',
    nome: 'Uber',
    zona: 'tutte',
    telefono: null,
    url: 'https://m.uber.com/ul/?action=setPickup&pickup=my_location',
    nota: 'Si apre Uber: la partenza è dove sei, la destinazione la scrivi tu lì.',
    verificato_il: '2026-11-15',
  },
];

/** Statistiche di un periodo senza serate, come le restituisce `mie_statistiche`. */
export const STATISTICHE_VUOTE = {
  anno: 2026,
  serate: 0,
  per_mese: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  per_anno: null,
  locali: [],
  generi: [],
  dj: [],
  spese: { totale_centesimi: 0, per_categoria: [] },
};

export const STATISTICHE_DI_PROVA = {
  anno: 2026,
  serate: 16,
  per_mese: [1, 2, 0, 3, 2, 1, 0, 0, 4, 2, 1, 0],
  per_anno: null,
  locali: [
    { nome: 'Binario 7', serate: 6 },
    { nome: 'Sala Ventuno', serate: 4 },
  ],
  generi: [{ codice: 'techno', nome: 'Techno', serate: 7 }],
  dj: [{ nome: 'DJ Lumen', serate: 4 }],
  spese: {
    totale_centesimi: 21460,
    per_categoria: [
      { categoria: 'ingresso', importo_centesimi: 12000 },
      { categoria: 'trasporto', importo_centesimi: 9460 },
    ],
  },
};

/** Catalogo come lo restituisce PostgREST (design/F-32-badge). */
export const CATALOGO_BADGE_DI_PROVA = [
  {
    codice: 'prima_pagina',
    nome: 'Prima pagina',
    descrizione: 'Hai annotato la prima serata nel tuo diario.',
    criterio: { tipo: 'serate', soglia: 1 },
    ordine: 1,
  },
  {
    codice: 'esploratore_2',
    nome: 'Esploratore II',
    descrizione: 'Hai annotato serate in 10 locali diversi.',
    criterio: { tipo: 'locali_diversi', soglia: 10 },
    ordine: 3,
  },
  {
    codice: 'cronista',
    nome: 'Cronista',
    descrizione: 'Hai scritto le note di 10 serate.',
    criterio: { tipo: 'serate_con_note', soglia: 10 },
    ordine: 7,
  },
];

export const RIEPILOGO_DI_PROVA = {
  anno: 2026,
  generato_il: '2026-12-01T03:00:00Z',
  dati: {
    anno: 2026,
    serate: 16,
    per_mese: [1, 2, 0, 3, 2, 1, 0, 0, 4, 2, 1, 0],
    mese_top: { mese: 9, serate: 4 },
    locali_diversi: 7,
    locali_top: [{ nome: 'Binario 7', serate: 6 }],
    genere_top: { codice: 'techno', nome: 'Techno', serate: 7 },
    dj_top: [{ nome: 'DJ Lumen', serate: 4 }],
    serate_con_amici: 11,
    amici_diversi: 7,
    badge: ['prima_pagina'],
    voto_top: { data_serata: '2026-09-26', locale: 'Sala Ventuno', voto: 5 },
  },
};

export const PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

// ---------------------------------------------------------------------------------------------
// Gruppi e serate di gruppo (iterazione 7)
// ---------------------------------------------------------------------------------------------

export const ID_GRUPPO = '00000000-0000-4000-8000-00000000d101';
export const ID_INVITO = '00000000-0000-4000-8000-00000000d102';
export const ID_SERATA = '00000000-0000-4000-8000-00000000d201';

const personaGruppo = (p: PersonaProva) => ({
  id: p.id,
  username: p.username,
  nome_visualizzato: p.nome_visualizzato,
  avatar_path: null,
});

export const MIEI_GRUPPI_DI_PROVA = [
  {
    id: ID_INVITO,
    nome: 'Live del venerdì',
    mio_ruolo: 'membro',
    mio_stato: 'invitato',
    membri: 8,
    primi: [],
    invitato_da: personaGruppo(PERSONE.marco),
    prossima: null,
  },
  {
    id: ID_GRUPPO,
    nome: 'Calcetto del giovedì',
    mio_ruolo: 'admin',
    mio_stato: 'attivo',
    membri: 4,
    primi: [personaGruppo(IO), personaGruppo(PERSONE.marco), personaGruppo(PERSONE.sara)],
    invitato_da: null,
    prossima: { id: ID_SERATA, data_serata: serataDiProva(1), titolo: 'Pizza e poi da Marco' },
  },
];

export const DETTAGLIO_GRUPPO_DI_PROVA = {
  id: ID_GRUPPO,
  nome: 'Calcetto del giovedì',
  mio_ruolo: 'admin',
  creato_da: personaGruppo(IO),
  membri_totale: 4,
  membri: [
    { ...personaGruppo(IO), ruolo: 'admin', stato: 'attivo' },
    { ...personaGruppo(PERSONE.marco), ruolo: 'membro', stato: 'attivo' },
    { ...personaGruppo(PERSONE.sara), ruolo: 'membro', stato: 'invitato' },
  ],
  altri: 1,
  serate: [
    {
      id: ID_SERATA,
      titolo: 'Pizza e poi da Marco',
      data_serata: serataDiProva(1),
      ora_ritrovo: '20:00:00',
      stato: 'proposta',
      locale_nome: null,
      locale_comune: null,
      passata: false,
      si: 2,
      forse: 1,
      mia_risposta: 'si',
    },
  ],
};

export const AMICI_INVITABILI_DI_PROVA = [
  { ...personaGruppo(PERSONE.davide), motivo: null },
  { ...personaGruppo(PERSONE.marco), motivo: 'gia_nel_gruppo' },
  { ...personaGruppo(PERSONE.marta), motivo: 'fasce' },
];

const partecipante = (p: PersonaProva | typeof IO, dati: Record<string, unknown>) => ({
  ...personaGruppo(p),
  io: p.id === IO.id,
  risposta: null,
  biglietto: null,
  trasporto_andata: null,
  trasporto_ritorno: null,
  posti_liberi: null,
  passaggio_da: null,
  aggiornato_il: null,
  ...dati,
});

export function serataDiGruppoDiProva(possoGuidare: boolean) {
  return {
    id: ID_SERATA,
    gruppo_id: ID_GRUPPO,
    gruppo_nome: 'Calcetto del giovedì',
    titolo: 'Pizza e poi da Marco',
    data_serata: serataDiProva(1),
    ora_ritrovo: '20:00:00',
    luogo_ritrovo: 'Pizzeria in piazza, Arcore',
    url_prevendita: null,
    url_lista: 'https://binario7.example/lista',
    note: 'Portate le giacche: si torna tardi.',
    stato: 'proposta',
    creata_da: personaGruppo(PERSONE.marco),
    posso_gestire: true,
    posso_guidare: possoGuidare,
    passata: false,
    evento: null,
    partecipanti: [
      partecipante(IO, { risposta: 'si', biglietto: 'lista', trasporto_andata: 'mezzi_pubblici' }),
      partecipante(PERSONE.marco, {
        risposta: 'si',
        biglietto: 'lista',
        trasporto_andata: 'auto_guido',
        trasporto_ritorno: 'auto_guido',
        posti_liberi: 3,
      }),
      partecipante(PERSONE.sara, { risposta: 'forse' }),
    ],
    altri: 0,
  };
}

export const ID_VOCE = '00000000-0000-4000-8000-00000000a301';

/** Serate del diario come le restituisce `mio_diario()` (F-30). */
export function diarioDiProva() {
  const binario = LOCALI_DI_PROVA.binario;
  return [
    {
      id: ID_VOCE,
      data_serata: serataDiProva(-3),
      evento: {
        id: '00000000-0000-4000-8000-00000000e101',
        titolo: 'Indie al Binario',
        inizio: alle(serataDiProva(-3), '22:00'),
        stato: 'pubblicato',
      },
      locale: { id: binario.id, nome: binario.nome, comune: binario.comune },
      nome_locale_libero: null,
      voto: 4,
      note: 'Il secondo gruppo era il migliore.',
      spese: [
        { categoria: 'ingresso', importo_centesimi: 1200 },
        { categoria: 'trasporto', importo_centesimi: 450 },
      ],
      dj: ['I Fili Scoperti'],
      amici: [PERSONE.marco, PERSONE.sara].map(
        ({ id, username, nome_visualizzato, avatar_path }) => ({
          id,
          username,
          nome_visualizzato,
          avatar_path,
        }),
      ),
      amici_altri: 0,
      creato_il: '2026-10-20T08:00:00Z',
      aggiornato_il: '2026-10-20T08:00:00Z',
    },
    {
      id: '00000000-0000-4000-8000-00000000a302',
      data_serata: serataDiProva(-40),
      evento: null,
      locale: null,
      nome_locale_libero: 'Festa da Luca',
      voto: null,
      note: null,
      spese: [],
      dj: [],
      amici: [],
      amici_altri: 0,
      creato_il: '2026-09-20T08:00:00Z',
      aggiornato_il: '2026-09-20T08:00:00Z',
    },
  ];
}

export const ID_CHECKIN = '00000000-0000-4000-8000-00000000e801';
export const ID_CHECKIN_AMICO = '00000000-0000-4000-8000-00000000e802';
const ID_EVENTO_STASERA = '00000000-0000-4000-8000-00000000e803';

/** Suggerimenti di "Fai check-in": un evento a cui partecipi e la serata di gruppo di stasera. */
export const SUGGERIMENTI_DI_PROVA = {
  eventi: [
    {
      evento_id: ID_EVENTO_STASERA,
      titolo: 'Vinili al Binario',
      inizio: new Date(Date.now() - 3600_000).toISOString(),
      fine: null,
      locale_id: LOCALI_DI_PROVA.binario.id,
      locale: LOCALI_DI_PROVA.binario.nome,
      comune: 'Monza',
    },
  ],
  serate: [
    {
      serata_id: ID_SERATA,
      titolo: 'Sabato al Binario 7',
      evento_id: ID_EVENTO_STASERA,
      evento: 'Vinili al Binario',
      locale_id: LOCALI_DI_PROVA.binario.id,
      locale: LOCALI_DI_PROVA.binario.nome,
      comune: 'Monza',
      amici: [PERSONE.marco.id],
    },
  ],
};

const locale = {
  id: LOCALI_DI_PROVA.binario.id,
  nome: LOCALI_DI_PROVA.binario.nome,
  comune: 'Monza',
};

/** Il proprio check-in attivo con i destinatari, come lo restituisce PostgREST. */
export function mioCheckinDiProva(destinatari: PersonaProva[] = [PERSONE.marco, PERSONE.davide]) {
  const creato = new Date(Date.now() - 30 * 60_000);
  return {
    id: ID_CHECKIN,
    creato_il: creato.toISOString(),
    scade_il: new Date(creato.getTime() + 6 * 3600_000).toISOString(),
    locale,
    evento: { id: ID_EVENTO_STASERA, titolo: 'Vinili al Binario' },
    destinatari: destinatari.map((amico) => ({ amico })),
  };
}

/** Check-in di un amico ricevuto (la RLS reale lo restituisce solo ai destinatari). */
export function checkinAmicoDiProva() {
  const creato = new Date(Date.now() - 20 * 60_000);
  return {
    id: ID_CHECKIN_AMICO,
    creato_il: creato.toISOString(),
    scade_il: new Date(creato.getTime() + 6 * 3600_000).toISOString(),
    locale,
    evento: { id: ID_EVENTO_STASERA, titolo: 'Vinili al Binario' },
    utente: PERSONE.marco,
  };
}

export const ID_RITORNO = '00000000-0000-4000-8000-0000000000a1';
export const ID_RITORNO_AMICO = '00000000-0000-4000-8000-0000000000a2';

/** Posizione di prova a Monza, senza vie leggibili negli screenshot. */
export const POSIZIONE_DI_PROVA = { latitude: 45.5845, longitude: 9.2744, accuracy: 35 };

/** Il proprio ritorno attivo, come lo restituisce `ritorni_vivi`. */
export function mioRitornoDiProva(
  destinatari: PersonaProva[] = [PERSONE.marco, PERSONE.sara],
  { arrivoTraMinuti = 50, posizioneMinutiFa = 1 } = {},
) {
  return {
    id: ID_RITORNO,
    stato: 'attivo',
    avviato_il: new Date(Date.now() - 10 * 60_000).toISOString(),
    arrivo_previsto: new Date(Date.now() + arrivoTraMinuti * 60_000).toISOString(),
    allerta_inviata_il: null,
    concluso_il: null,
    posizione: {
      lat: POSIZIONE_DI_PROVA.latitude,
      lon: POSIZIONE_DI_PROVA.longitude,
      precisione_m: 40,
      registrata_il: new Date(Date.now() - posizioneMinutiFa * 60_000).toISOString(),
    },
    destinatari,
  };
}

/** Ritorno ricevuto da un amico (la RLS reale lo restituisce solo ai destinatari). */
export function ritornoAmicoDiProva(
  stato: 'in_viaggio' | 'in_ritardo' | 'arrivato' | 'annullato' = 'in_viaggio',
) {
  const ritardo = stato === 'in_ritardo';
  const concluso = stato === 'arrivato' || stato === 'annullato';
  return {
    id: ID_RITORNO_AMICO,
    stato: concluso ? stato : 'attivo',
    avviato_il: new Date(Date.now() - 60 * 60_000).toISOString(),
    arrivo_previsto: new Date(Date.now() + (ritardo ? -5 : 25) * 60_000).toISOString(),
    allerta_inviata_il: ritardo ? new Date(Date.now() - 4 * 60_000).toISOString() : null,
    concluso_il: concluso ? new Date(Date.now() - 3 * 60_000).toISOString() : null,
    posizione: concluso
      ? null
      : {
          lat: 45.5801,
          lon: 9.2702,
          precisione_m: 30,
          registrata_il: new Date(Date.now() - 60_000).toISOString(),
        },
    utente: PERSONE.sara,
  };
}

export class SupabaseSimulato {
  readonly richieste: Array<{ endpoint: Endpoint; corpo: unknown; url: string }> = [];
  private readonly risposte = new Map<Endpoint, Risposta>();
  account: AccountSimulato | null;
  amicizie: unknown[] = AMICIZIE_DI_PROVA;
  /** Partecipazione salvata all'evento del dettaglio, aggiornata dalle chiamate simulate. */
  partecipazione: { stato: string; visibile: boolean } | null = null;
  /** Chi guarda la serata di gruppo può guidare (maggiorenne, deciso dal database). */
  possoGuidare = false;
  /** Serate restituite da `mio_diario` (vuoto per default). */
  diario: unknown[] = [];
  /** Profili visibili per `profili_leggi` (la RLS reale decide chi si vede). */
  profiliVisibili: PersonaProva[] = Object.values(PERSONE);
  /** Impostazione del check-in in Privacy e dati (R-30: spenta di default). */
  checkinAbilitato = false;
  /** Preferenze di Scopri (iterazione 13), aggiornate dalle PATCH su profili_privati. */
  generiPreferiti: string[] = [];
  notificaWeekend = false;
  /** Righe di `miei_locali_diario` (vuoto per default). */
  localiDiario: unknown[] = [];
  /** Il proprio check-in attivo, come lo restituisce PostgREST, o null. */
  mioCheckin: unknown = null;
  /** Check-in attivi ricevuti dagli amici (la RLS reale decide quali). */
  checkinAmici: unknown[] = [];
  /** Righe di `dispositivi_push` dell'utente. */
  dispositivi: unknown[] = [];
  /** Notifiche dell'utente, dalla più recente. */
  notifiche: unknown[] = [];
  /** Il proprio ritorno sicuro attivo (`ritorni_vivi.mio`), o null. */
  mioRitorno: unknown = null;
  /** Ritorni ricevuti dagli amici (`ritorni_vivi.ricevuti`). */
  ritorniAmici: unknown[] = [];
  /** Risposta di `mie_statistiche` (un periodo vuoto per default). */
  statistiche: unknown = STATISTICHE_VUOTE;
  /** Catalogo dei badge visibile (la RLS reale toglie quelli per adulti ai minorenni). */
  catalogoBadge: unknown[] = CATALOGO_BADGE_DI_PROVA;
  /** Badge ottenuti dall'utente. */
  mieiBadge: unknown[] = [];
  /** Riepiloghi annuali dell'utente, dal più recente. */
  riepiloghi: unknown[] = [];

  constructor(account: AccountSimulato | null) {
    this.account = account;
  }

  rispondi(endpoint: Endpoint, risposta: Risposta) {
    this.risposte.set(endpoint, risposta);
  }

  chiamate(endpoint: Endpoint) {
    return this.richieste.filter((richiesta) => richiesta.endpoint === endpoint);
  }

  private predefinita(endpoint: Endpoint, corpo: unknown = null): Risposta {
    switch (endpoint) {
      case 'signup':
        return { stato: 200, corpo: { ...utente(), email_confirmed_at: null } };
      case 'verify':
      case 'token':
        return { stato: 200, corpo: sessione() };
      case 'aggiorna_utente':
        return { stato: 200, corpo: utente() };
      case 'mio_account':
        return { stato: 200, corpo: this.account };
      case 'logout':
      case 'profili_privati':
        return { stato: 204 };
      case 'consensi':
      case 'amicizie_crea':
      case 'blocchi_crea':
      case 'segnalazioni_crea':
        return { stato: 201 };
      case 'amicizie_leggi':
        return { stato: 200, corpo: this.amicizie };
      case 'amicizie_aggiorna':
      case 'amicizie_elimina':
      case 'blocchi_elimina':
      case 'profili_aggiorna':
        return { stato: 204 };
      case 'cerca_utenti':
        return {
          stato: 200,
          corpo: [
            { ...PERSONE.marco, relazione: 'amici' },
            { ...PERSONE.marta, relazione: 'inviata' },
            { ...PERSONE.sara, relazione: 'nessuna' },
          ],
        };
      case 'crea_codice_invito':
        return {
          stato: 200,
          corpo: [
            { codice: 'K7Q4M2XP9H', scade_il: new Date(Date.now() + 14 * 60_000).toISOString() },
          ],
        };
      case 'codici_invito_leggi':
        return { stato: 200, corpo: { usato_il: null } };
      case 'anteprima_codice_invito':
        return {
          stato: 200,
          corpo: [
            {
              stato: 'valido',
              titolare_id: PERSONE.sara.id,
              username: PERSONE.sara.username,
              nome_visualizzato: PERSONE.sara.nome_visualizzato,
              avviso_fasce: false,
            },
          ],
        };
      case 'usa_codice_invito':
        return { stato: 200, corpo: '00000000-0000-4000-8000-00000000a009' };
      case 'avviso_richiesta':
        return { stato: 200, corpo: false };
      case 'miei_bloccati':
        return {
          stato: 200,
          corpo: [{ ...PERSONE.sara, bloccato_il: '2026-10-15T20:00:00Z' }],
        };
      case 'mie_segnalazioni':
        return {
          stato: 200,
          corpo: [
            {
              id: '00000000-0000-4000-8000-00000000b001',
              tipo_oggetto: 'profilo',
              descrizione: '@nome.utente',
              motivo: 'molestie',
              stato: 'in_lavorazione',
              creata_il: '2026-10-14T20:00:00Z',
              chiusa_il: null,
              azione_id: null,
              decisione_azione: null,
              decisione: null,
              decisa_il: null,
              reclamabile: false,
              reclamo_stato: null,
              reclamo_esito: null,
              reclamo_motivazione: null,
            },
            {
              id: '00000000-0000-4000-8000-00000000b002',
              tipo_oggetto: 'profilo',
              descrizione: '@utente.anonimo',
              motivo: 'spam',
              stato: 'chiusa',
              creata_il: '2026-10-02T20:00:00Z',
              chiusa_il: '2026-10-05T09:00:00Z',
              azione_id: '00000000-0000-4000-8000-00000000c001',
              decisione_azione: 'nessuna_violazione',
              decisione: 'Abbiamo controllato: il profilo non viola i Termini.',
              decisa_il: '2026-10-05T09:00:00Z',
              reclamabile: true,
              reclamo_stato: null,
              reclamo_esito: null,
              reclamo_motivazione: null,
            },
          ],
        };
      case 'cerca_eventi':
        return { stato: 200, corpo: EVENTI_DI_PROVA };
      case 'miei_locali_diario':
        return { stato: 200, corpo: this.localiDiario };
      case 'dettaglio_evento':
        return {
          stato: 200,
          corpo: [
            {
              ...DETTAGLIO_DI_PROVA,
              mia_partecipazione: this.partecipazione?.stato ?? null,
              mia_visibilita: this.partecipazione?.visibile ?? null,
            },
          ],
        };
      case 'generi_musicali':
        return { stato: 200, corpo: GENERI_DI_PROVA };
      case 'servizi_trasporto':
        return { stato: 200, corpo: SERVIZI_TRASPORTO_DI_PROVA };
      case 'profili_privati_leggi':
        return {
          stato: 200,
          corpo: {
            partecipazioni_visibili: true,
            checkin_abilitato: this.checkinAbilitato,
            generi_preferiti: this.generiPreferiti,
            notifica_weekend: this.notificaWeekend,
          },
        };
      case 'partecipazioni_crea':
        return { stato: 201 };
      case 'partecipazioni_aggiorna':
      case 'partecipazioni_elimina':
        return { stato: 204 };
      case 'firma_immagini':
        return { stato: 200, corpo: [] };
      case 'miei_gruppi':
        return { stato: 200, corpo: MIEI_GRUPPI_DI_PROVA };
      case 'prossime_serate':
        return {
          stato: 200,
          corpo: [
            {
              id: ID_SERATA,
              gruppo_id: ID_GRUPPO,
              gruppo_nome: 'Calcetto del giovedì',
              titolo: 'Pizza e poi da Marco',
              data_serata: serataDiProva(1),
              ora_ritrovo: '20:00:00',
              stato: 'proposta',
              mia_risposta: null,
            },
          ],
        };
      case 'dettaglio_gruppo':
        return { stato: 200, corpo: [DETTAGLIO_GRUPPO_DI_PROVA] };
      case 'anteprima_invito_gruppo':
        return {
          stato: 200,
          corpo: [
            {
              stato: 'valido',
              nome: 'Live del venerdì',
              invitato_da: personaGruppo(PERSONE.marco),
              membri: 8,
              conosciuti: [personaGruppo(PERSONE.marco), personaGruppo(PERSONE.sara)],
              altri: 5,
            },
          ],
        };
      case 'amici_invitabili':
        return { stato: 200, corpo: AMICI_INVITABILI_DI_PROVA };
      case 'crea_gruppo':
        return { stato: 200, corpo: ID_GRUPPO };
      case 'invita_nel_gruppo':
        return { stato: 200, corpo: 1 };
      case 'eventi_adatti_al_gruppo':
        return { stato: 200, corpo: [] };
      case 'dettaglio_serata':
        return { stato: 200, corpo: [serataDiGruppoDiProva(this.possoGuidare)] };
      case 'serate_crea':
        return { stato: 201, corpo: { id: ID_SERATA } };
      case 'membri_aggiorna':
      case 'membri_elimina':
      case 'gruppi_aggiorna':
      case 'gruppi_elimina':
      case 'serate_aggiorna':
        return { stato: 204 };
      case 'partecipazioni_serata_aggiorna':
        // Nessuna riga ancora: l'app inserisce la risposta.
        return { stato: 200, corpo: [] };
      case 'partecipazioni_serata_salva':
        return { stato: 201 };
      case 'mio_diario':
        return { stato: 200, corpo: this.diario };
      case 'mie_statistiche':
        return { stato: 200, corpo: this.statistiche };
      case 'badge_leggi':
        return { stato: 200, corpo: this.catalogoBadge };
      case 'badge_utente_leggi':
        return { stato: 200, corpo: this.mieiBadge };
      case 'riepiloghi_leggi':
        return { stato: 200, corpo: this.riepiloghi };
      case 'cerca_eventi_pubblici':
        return { stato: 200, corpo: eventiPubbliciDiProva() };
      case 'generi_pubblici':
        return {
          stato: 200,
          corpo: [
            { codice: 'techno', nome: 'Techno' },
            { codice: 'indie', nome: 'Indie' },
          ],
        };
      case 'rigenera_mio_riepilogo':
        return {
          stato: 200,
          corpo: (this.riepiloghi[0] as { dati?: unknown } | undefined)?.dati ?? null,
        };
      case 'salva_serata_diario':
        return { stato: 200, corpo: ID_VOCE };
      case 'cerca_per_diario':
        return { stato: 200, corpo: [] };
      case 'categorie_spesa_disponibili':
        // R-40: il database toglie gli alcolici ai minorenni, l'app mostra ciò che riceve.
        return {
          stato: 200,
          corpo: [
            'ingresso',
            'prevendita',
            'trasporto',
            'cibo',
            'bevande_analcoliche',
            ...(this.account?.minorenne === false ? ['alcolici'] : []),
            'guardaroba',
            'altro',
          ],
        };
      case 'serate_tracker_elimina':
        return { stato: 204 };
      case 'esporta_miei_dati':
        return {
          stato: 200,
          corpo: { formato: 'noxa-esportazione-1', profilo: { username: 'giulia.rota' } },
        };
      case 'elimina_account':
        return { stato: 200, corpo: { esito: 'eliminato' } };
      case 'checkin_aggiorna':
      case 'checkin_destinatari_elimina':
      case 'dispositivi_push_elimina':
      case 'notifiche_aggiorna':
        return { stato: 204 };
      case 'fai_checkin':
        return {
          stato: 200,
          corpo: {
            id: ID_CHECKIN,
            scade_il: new Date(Date.now() + 6 * 3600_000).toISOString(),
            destinatari: (corpo as { destinatari?: string[] } | null)?.destinatari ?? [],
            esclusi: [],
          },
        };
      case 'suggerimenti_checkin':
        return { stato: 200, corpo: SUGGERIMENTI_DI_PROVA };
      case 'ritorni_vivi':
        return { stato: 200, corpo: { mio: this.mioRitorno, ricevuti: this.ritorniAmici } };
      case 'suggerimenti_ritorno':
        return {
          stato: 200,
          corpo: {
            partenza: LOCALI_DI_PROVA.binario.nome,
            serate: [
              {
                serata_id: ID_SERATA,
                titolo: 'Sabato al Binario 7',
                locale: LOCALI_DI_PROVA.binario.nome,
                amici: [PERSONE.marco.id, PERSONE.sara.id],
                torna_con_te: [PERSONE.marco.id],
              },
            ],
          },
        };
      case 'avvia_ritorno': {
        const dati = corpo as { arrivo_previsto?: string; destinatari?: string[] } | null;
        const destinatari = dati?.destinatari ?? [];
        // Dopo l'avvio `ritorni_vivi` restituisce il ritorno, come il database.
        this.mioRitorno = {
          ...mioRitornoDiProva(Object.values(PERSONE).filter((p) => destinatari.includes(p.id))),
          arrivo_previsto: dati?.arrivo_previsto,
        };
        return {
          stato: 200,
          corpo: {
            id: ID_RITORNO,
            avviato_il: new Date().toISOString(),
            arrivo_previsto: dati?.arrivo_previsto,
            destinatari,
            esclusi: [],
          },
        };
      }
      case 'proroga_ritorno':
        return { stato: 200, corpo: new Date(Date.now() + 65 * 60_000).toISOString() };
      case 'invia_posizione_ritorno':
      case 'ritorni_destinatari_elimina':
        return { stato: 204 };
      case 'ritorni_aggiorna':
        this.mioRitorno = null;
        return { stato: 204 };
      case 'locali_leggi':
        return {
          stato: 200,
          corpo: [
            {
              id: LOCALI_DI_PROVA.ventuno.id,
              nome: 'Sala Ventuno',
              comune: 'Desio',
              indirizzo: 'Via Ventuno 21',
            },
          ],
        };
      case 'dispositivi_push_leggi':
        return { stato: 200, corpo: this.dispositivi };
      case 'registra_dispositivo_push':
        return { stato: 200, corpo: '00000000-0000-4000-8000-00000000e901' };
      case 'notifiche_leggi':
        return { stato: 200, corpo: this.notifiche };
      default:
        return { stato: 200, corpo: {} };
    }
  }

  /** Come il database: la partecipazione salvata torna nel dettaglio successivo. */
  private ricordaPartecipazione(endpoint: Endpoint, corpo: unknown) {
    if (endpoint === 'profili_privati') {
      const preferenze = (corpo ?? {}) as {
        generi_preferiti?: string[];
        notifica_weekend?: boolean;
      };
      if (preferenze.generi_preferiti)
        this.generiPreferiti = [...preferenze.generi_preferiti].sort();
      if (preferenze.notifica_weekend !== undefined)
        this.notificaWeekend = preferenze.notifica_weekend;
    }
    const dati = (corpo ?? {}) as { stato?: string; visibile_agli_amici?: boolean };
    if (endpoint === 'partecipazioni_elimina') this.partecipazione = null;
    if (endpoint === 'partecipazioni_crea' || endpoint === 'partecipazioni_aggiorna') {
      this.partecipazione = {
        stato: dati.stato ?? this.partecipazione?.stato ?? 'interessato',
        visibile: dati.visibile_agli_amici ?? this.partecipazione?.visibile ?? true,
      };
    }
  }

  /** GET su amicizie, con il filtro `or=(richiedente_id.eq.X,destinatario_id.eq.X)` del profilo. */
  private amicizieFiltrate(richiesta: Request): Risposta {
    const filtro = new URL(richiesta.url()).searchParams.get('or');
    const id = filtro ? /eq\.([0-9a-f-]{36})/.exec(filtro)?.[1] : undefined;
    const righe = (
      this.amicizie as Array<{ richiedente_id: string; destinatario_id: string }>
    ).filter((riga) => !id || riga.richiedente_id === id || riga.destinatario_id === id);
    return { stato: 200, corpo: righe };
  }

  /** GET su checkin: il proprio (`utente_id=eq.`), quelli degli amici (`neq.`) o uno per id. */
  private checkin(richiesta: Request): Risposta {
    const parametri = new URL(richiesta.url()).searchParams;
    const utente = parametri.get('utente_id') ?? '';
    const id = (parametri.get('id') ?? '').replace(/^eq\./, '');
    if (utente.startsWith('eq.'))
      return { stato: 200, corpo: this.mioCheckin ? [this.mioCheckin] : [] };
    if (utente.startsWith('neq.')) return { stato: 200, corpo: this.checkinAmici };
    const trovato = (this.checkinAmici as Array<{ id: string }>).filter((c) => c.id === id);
    return { stato: 200, corpo: trovato };
  }

  /** GET su profili con `id=eq.…`: un oggetto se visibile, come `maybeSingle()` lo chiede. */
  private profilo(richiesta: Request): Risposta {
    const filtro = new URL(richiesta.url()).searchParams.get('id') ?? '';
    const id = filtro.replace(/^eq\./, '');
    // Il proprio profilo si legge sempre (la foto profilo in Profilo e in Modifica).
    const trovato =
      this.profiliVisibili.find((persona) => persona.id === id) ?? (id === IO.id ? IO : undefined);
    const singolo = (richiesta.headers()['accept'] ?? '').includes('vnd.pgrst.object');
    if (singolo) {
      return trovato
        ? { stato: 200, corpo: trovato }
        : {
            stato: 406,
            corpo: {
              code: 'PGRST116',
              message: 'JSON object requested, multiple (or no) rows returned',
              details: 'The result contains 0 rows',
              hint: null,
            },
          };
    }
    return { stato: 200, corpo: trovato ? [trovato] : [] };
  }

  private static endpoint(richiesta: Request): Endpoint | null {
    const url = new URL(richiesta.url());
    const percorso = url.pathname;
    const metodo = richiesta.method();
    const tabelle: Record<string, Partial<Record<string, Endpoint>>> = {
      '/rest/v1/amicizie': {
        GET: 'amicizie_leggi',
        POST: 'amicizie_crea',
        PATCH: 'amicizie_aggiorna',
        DELETE: 'amicizie_elimina',
      },
      '/rest/v1/blocchi': { POST: 'blocchi_crea', DELETE: 'blocchi_elimina' },
      '/rest/v1/segnalazioni': { POST: 'segnalazioni_crea' },
      '/rest/v1/profili': { GET: 'profili_leggi', PATCH: 'profili_aggiorna' },
      '/rest/v1/codici_invito': { GET: 'codici_invito_leggi' },
      '/rest/v1/generi_musicali': { GET: 'generi_musicali' },
      '/rest/v1/servizi_trasporto': { GET: 'servizi_trasporto' },
      '/rest/v1/badge': { GET: 'badge_leggi' },
      '/rest/v1/badge_utente': { GET: 'badge_utente_leggi' },
      '/rest/v1/riepiloghi_annuali': { GET: 'riepiloghi_leggi' },
      '/rest/v1/profili_privati': { GET: 'profili_privati_leggi' },
      '/rest/v1/membri_gruppo': { PATCH: 'membri_aggiorna', DELETE: 'membri_elimina' },
      '/rest/v1/gruppi': { PATCH: 'gruppi_aggiorna', DELETE: 'gruppi_elimina' },
      '/rest/v1/serate_gruppo': { POST: 'serate_crea', PATCH: 'serate_aggiorna' },
      '/rest/v1/partecipazioni_serata': {
        PATCH: 'partecipazioni_serata_aggiorna',
        POST: 'partecipazioni_serata_salva',
      },
      '/rest/v1/serate_tracker': { DELETE: 'serate_tracker_elimina' },
      '/rest/v1/checkin': { GET: 'checkin_leggi', PATCH: 'checkin_aggiorna' },
      '/rest/v1/checkin_destinatari': { DELETE: 'checkin_destinatari_elimina' },
      '/rest/v1/locali': { GET: 'locali_leggi' },
      '/rest/v1/dispositivi_push': {
        GET: 'dispositivi_push_leggi',
        DELETE: 'dispositivi_push_elimina',
      },
      '/rest/v1/notifiche': { GET: 'notifiche_leggi', PATCH: 'notifiche_aggiorna' },
      '/rest/v1/ritorni_sicuri': { PATCH: 'ritorni_aggiorna' },
      '/rest/v1/ritorni_destinatari': { DELETE: 'ritorni_destinatari_elimina' },
      '/rest/v1/partecipazioni_evento': {
        POST: 'partecipazioni_crea',
        PATCH: 'partecipazioni_aggiorna',
        DELETE: 'partecipazioni_elimina',
      },
    };
    const daTabella = tabelle[percorso]?.[metodo];
    if (daTabella) return daTabella;
    const rpc = /^\/rest\/v1\/rpc\/(\w+)$/.exec(percorso)?.[1];
    const rpcSimulate: readonly string[] = [
      'cerca_utenti',
      'crea_codice_invito',
      'anteprima_codice_invito',
      'usa_codice_invito',
      'avviso_richiesta',
      'miei_bloccati',
      'mie_segnalazioni',
      'cerca_eventi',
      'dettaglio_evento',
      'miei_gruppi',
      'prossime_serate',
      'dettaglio_gruppo',
      'anteprima_invito_gruppo',
      'amici_invitabili',
      'crea_gruppo',
      'invita_nel_gruppo',
      'eventi_adatti_al_gruppo',
      'dettaglio_serata',
      'mio_diario',
      'salva_serata_diario',
      'cerca_per_diario',
      'categorie_spesa_disponibili',
      'esporta_miei_dati',
      'fai_checkin',
      'suggerimenti_checkin',
      'registra_dispositivo_push',
      'ritorni_vivi',
      'suggerimenti_ritorno',
      'avvia_ritorno',
      'proroga_ritorno',
      'invia_posizione_ritorno',
      'mie_statistiche',
      'rigenera_mio_riepilogo',
      'cerca_eventi_pubblici',
      'generi_pubblici',
      'miei_locali_diario',
    ];
    if (rpc && rpcSimulate.includes(rpc)) return rpc as Endpoint;
    if (percorso.startsWith('/storage/v1/object/sign/') && metodo === 'POST')
      return 'firma_immagini';
    if (percorso === '/functions/v1/elimina-account' && metodo === 'POST') return 'elimina_account';
    if (percorso === '/auth/v1/signup') return 'signup';
    if (percorso === '/auth/v1/resend') return 'resend';
    if (percorso === '/auth/v1/verify') return 'verify';
    if (percorso === '/auth/v1/token') return 'token';
    if (percorso === '/auth/v1/recover') return 'recover';
    if (percorso === '/auth/v1/user') return 'aggiorna_utente';
    if (percorso === '/auth/v1/logout') return 'logout';
    if (percorso === '/rest/v1/rpc/mio_account') return 'mio_account';
    if (percorso === '/rest/v1/profili_privati') return 'profili_privati';
    if (percorso === '/rest/v1/consensi') return 'consensi';
    return null;
  }

  async collega(pagina: Page) {
    await pagina.route(`${ORIGINE_SUPABASE}/**`, async (route) => {
      const richiesta = route.request();
      const intestazioni = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      };
      if (richiesta.method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: intestazioni });
        return;
      }
      const endpoint = SupabaseSimulato.endpoint(richiesta);
      if (!endpoint) {
        await route.fulfill({
          status: 404,
          headers: intestazioni,
          json: { message: 'non simulato' },
        });
        return;
      }
      let corpo: unknown = null;
      try {
        corpo = richiesta.postDataJSON();
      } catch {
        corpo = richiesta.postData();
      }
      this.richieste.push({ endpoint, corpo, url: richiesta.url() });
      if (!this.risposte.has(endpoint)) this.ricordaPartecipazione(endpoint, corpo);
      const risposta =
        this.risposte.get(endpoint) ??
        (endpoint === 'profili_leggi'
          ? this.profilo(richiesta)
          : endpoint === 'amicizie_leggi'
            ? this.amicizieFiltrate(richiesta)
            : endpoint === 'checkin_leggi'
              ? this.checkin(richiesta)
              : this.predefinita(endpoint, corpo));
      if (risposta === 'rete') {
        await route.abort('internetdisconnected');
        return;
      }
      if (risposta.corpo === undefined) {
        await route.fulfill({ status: risposta.stato, headers: intestazioni });
        return;
      }
      await route.fulfill({ status: risposta.stato, headers: intestazioni, json: risposta.corpo });
    });
  }
}

/**
 * Sessione salvata sul dispositivo, come dopo un accesso. Si imposta solo al primo
 * caricamento della scheda, così un'uscita dall'account resta tale anche dopo una navigazione.
 */
export async function impostaSessione(pagina: Page) {
  await pagina.addInitScript((valore) => {
    if (window.sessionStorage.getItem('noxa-sessione-di-prova')) return;
    window.sessionStorage.setItem('noxa-sessione-di-prova', '1');
    window.localStorage.setItem('noxa-sessione', valore);
  }, JSON.stringify(sessione()));
}

/**
 * Cloudflare Turnstile finto: consegna il token e poi scrive "Verifica completata", così i
 * test che aspettano il testo hanno già il token (in CI la macchina è più lenta).
 */
export async function simulaTurnstile(pagina: Page) {
  await pagina.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `window.turnstile = {
        render(el, o) { setTimeout(() => { o.callback('token-turnstile-di-prova'); const s = document.createElement('p'); s.textContent = 'Verifica completata'; el.append(s); }, 50); return 'w1'; },
        reset() {}, remove() {}
      };`,
    }),
  );
}

type Opzioni = {
  /** Account con cui si apre l'app; null = nessuna sessione sul dispositivo. */
  account: AccountSimulato | null;
  /** true = la schermata animata di apertura compare come alla prima visita. */
  apertura: boolean;
};

/**
 * Test con Supabase e Turnstile simulati. Per default l'utente ha già un account completo,
 * così i test delle aree non passano dal Benvenuto (R-07).
 */
export const test = base.extend<Opzioni & { supabase: SupabaseSimulato }>({
  /**
   * WebKit di Playwright su Linux riporta sempre `navigator.onLine = false` e `setOffline` non
   * genera gli eventi online/offline (Safari vero sì): nei test lo stato della rete segue
   * `setOffline`, come negli altri browser.
   */
  context: async ({ context, browserName, apertura }, usa) => {
    if (!apertura) {
      // La schermata di apertura copre la pagina per più di un secondo: nei test è già vista.
      await context.addInitScript(() => {
        try {
          window.sessionStorage.setItem('noxa-apertura', '1');
        } catch {
          // Pagine senza archiviazione (about:blank): niente da segnare.
        }
      });
    }
    if (browserName === 'webkit') {
      const impostaRete = (inRete: boolean) => {
        const finestra = window as Window & { __noxaInRete?: boolean };
        if (!('__noxaInRete' in finestra)) {
          Object.defineProperty(Navigator.prototype, 'onLine', {
            configurable: true,
            get: () => finestra.__noxaInRete ?? true,
          });
        }
        const cambiato = finestra.__noxaInRete !== inRete;
        finestra.__noxaInRete = inRete;
        if (cambiato && document.readyState !== 'loading') {
          window.dispatchEvent(new Event(inRete ? 'online' : 'offline'));
        }
      };
      await context.addInitScript(impostaRete, true);
      const setOfflineOriginale = context.setOffline.bind(context);
      context.setOffline = async (offline: boolean) => {
        await setOfflineOriginale(offline);
        // Le pagine aperte dopo, o ricaricate, partono dallo stato più recente.
        await context.addInitScript(impostaRete, !offline);
        for (const pagina of context.pages()) {
          await pagina.evaluate(impostaRete, !offline).catch(() => undefined);
        }
      };
    }
    await usa(context);
  },
  /**
   * Dopo ogni caricamento si aspetta che React abbia agganciato la pagina (`html[data-pronta]`,
   * components/guscio/Fornitori.tsx): su WebKit arriva più tardi e un `fill` fatto prima andrebbe
   * perso. Le pagine che non si agganciano (per esempio offline senza copia) non bloccano il test.
   */
  page: async ({ page }, usa) => {
    const aspettaPronta = () =>
      page
        .locator('html[data-pronta]')
        .waitFor({ state: 'attached', timeout: 10_000 })
        .catch(() => undefined);
    const gotoOriginale = page.goto.bind(page);
    page.goto = async (...argomenti: Parameters<Page['goto']>) => {
      const risposta = await gotoOriginale(...argomenti);
      await aspettaPronta();
      return risposta;
    };
    const reloadOriginale = page.reload.bind(page);
    page.reload = async (...argomenti: Parameters<Page['reload']>) => {
      const risposta = await reloadOriginale(...argomenti);
      await aspettaPronta();
      return risposta;
    };
    await usa(page);
  },
  account: [ACCOUNT_DI_PROVA, { option: true }],
  apertura: [false, { option: true }],
  supabase: [
    async ({ page, account }, usa) => {
      const simulato = new SupabaseSimulato(account);
      await simulato.collega(page);
      await simulaTurnstile(page);
      if (account) await impostaSessione(page);
      await usa(simulato);
    },
    { auto: true },
  ],
});
