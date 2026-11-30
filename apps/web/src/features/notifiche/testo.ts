import { messaggi } from '@/lib/messaggi/it';
import type { TipoNotifica } from './api';

const testi = messaggi.notifiche;

const testo = (valore: unknown) => (typeof valore === 'string' ? valore : '');

/**
 * Titolo e motivazione di una notifica. Gli esiti di moderazione hanno un titolo per esito; le
 * uscite da un gruppo dicono il motivo, senza il nome del gruppo scritto da altri (R-15); le serate cambiate dicono cosa è cambiato.
 */
export function testoNotifica(tipo: TipoNotifica, dati: Record<string, unknown>) {
  if (tipo === 'rimozione_gruppo') {
    const motivo = testo(dati.motivo);
    if (dati.era_invitato === true)
      return { titolo: testi.rimozione.invitoScaduto, motivazione: null };
    if (motivo === 'fasce' || motivo === 'compleanno')
      return { titolo: testi.rimozione[motivo], motivazione: testi.rimozione.cosaFare };
    return { titolo: testi.rimozione.tolto, motivazione: null };
  }
  if (tipo === 'aggiornamento_serata') {
    return {
      titolo: testi.serata[testo(dati.cambio)] ?? testi.tipi.aggiornamento_serata,
      motivazione: null,
    };
  }
  if (tipo === 'badge_ottenuto') {
    const quanti = typeof dati.quanti === 'number' ? dati.quanti : 1;
    const nome = testo(dati.nome);
    return {
      titolo:
        quanti > 1
          ? testi.badge.molti(quanti)
          : nome
            ? testi.badge.uno(nome)
            : testi.tipi.badge_ottenuto,
      motivazione: null,
    };
  }
  if (tipo === 'riepilogo_pronto' && typeof dati.anno === 'number') {
    return { titolo: testi.riepilogo(dati.anno), motivazione: null };
  }
  if (tipo !== 'esito_moderazione') return { titolo: testi.tipi[tipo], motivazione: null };
  const esito = testo(dati.esito);
  const chiave =
    esito === 'contenuto_rimosso' && dati.contenuto === 'foto'
      ? 'contenuto_rimosso_foto'
      : esito === 'contenuto_rimosso' && dati.tipo_oggetto === 'gruppo'
        ? 'contenuto_rimosso_gruppo'
        : esito === 'contenuto_rimosso' && dati.tipo_oggetto === 'serata_gruppo'
          ? 'contenuto_rimosso_serata'
          : esito;
  return {
    titolo: testi.esiti[chiave] ?? testi.tipi.esito_moderazione,
    motivazione: typeof dati.motivazione === 'string' ? dati.motivazione : null,
  };
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Pagina a cui porta una notifica: la serata, il gruppo o il ritorno quando la notifica li riguarda. */
export function linkNotifica(tipo: TipoNotifica, dati: Record<string, unknown>): string {
  const serata = testo(dati.serata_id);
  if ((tipo === 'nuova_serata' || tipo === 'aggiornamento_serata') && uuid.test(serata))
    return `/serata/?id=${serata}`;
  const ritorno = testo(dati.ritorno_id);
  if (tipo.startsWith('ritorno_') && uuid.test(ritorno))
    return `/vivi/ritorno-amico/?id=${ritorno}`;
  const badge = testo(dati.badge_codice);
  if (tipo === 'badge_ottenuto' && /^[a-z0-9_]{2,40}$/.test(badge))
    return `/ricorda/badge/?badge=${badge}`;
  if (tipo === 'riepilogo_pronto' && typeof dati.anno === 'number' && Number.isInteger(dati.anno))
    return `/ricorda/wrapped/?anno=${dati.anno}`;
  return LINK[tipo];
}

const LINK: Record<TipoNotifica, string> = {
  richiesta_amicizia: '/amici/',
  amicizia_accettata: '/amici/',
  invito_gruppo: '/organizza/',
  nuova_serata: '/organizza/',
  aggiornamento_serata: '/organizza/',
  checkin_amico: '/vivi/',
  ritorno_avviato: '/vivi/',
  ritorno_allerta: '/vivi/',
  ritorno_arrivato: '/vivi/',
  esito_moderazione: '/profilo/segnalazioni/',
  rimozione_gruppo: '/organizza/',
  badge_ottenuto: '/ricorda/badge/',
  riepilogo_pronto: '/ricorda/wrapped/',
  weekend_pronto: '/scopri/weekend/',
};
