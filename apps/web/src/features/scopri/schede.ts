import type { DatiCopertina } from '@/components/ui/Copertina';
import { famigliaDaGeneri, semeCopertina, type ColoriCopertina } from '@/lib/copertinaGenerata';
import type { DatiSchedaEvento } from '@/components/ui/SchedaEvento';
import { daIso } from '@/lib/date';
import { messaggi } from '@/lib/messaggi/it';
import type { EventoElenco, TipoCopertina } from './api';
import { nomeGenere } from './dati';
import { distanza, etichettaEta, giornoBreve, ora, orario, prezzo, testoAmici } from './formato';

/**
 * Copertina con il link firmato, se c'è (ADR-0018); senza foto né flyer, la copertina generata
 * della serata con i colori della fonte (ADR-0030) o del primo genere.
 */
export function copertina(
  evento: {
    copertina_tipo: TipoCopertina;
    copertina_path: string | null;
    locale_nome: string;
    titolo: string;
    generi_evento?: readonly string[];
    copertina_colori?: ColoriCopertina | null;
  },
  link: Record<string, string> | undefined,
): DatiCopertina {
  const url = evento.copertina_path ? link?.[evento.copertina_path] : undefined;
  return {
    tipo: evento.copertina_tipo,
    url,
    alt:
      evento.copertina_tipo === 'flyer'
        ? messaggi.evento.flyer(evento.titolo)
        : messaggi.evento.fotoLocale(evento.locale_nome),
    generata: {
      seme: semeCopertina(evento.titolo, evento.locale_nome),
      famiglia: famigliaDaGeneri(evento.generi_evento ?? []),
      colori: evento.copertina_colori ?? null,
    },
  };
}

/** Dati di presentazione di una scheda dell'elenco o della mappa. */
export function datiScheda(
  evento: EventoElenco,
  link: Record<string, string> | undefined,
  nomiGeneri: Record<string, string>,
  opzioni: { nuova?: boolean } = {},
): DatiSchedaEvento {
  const nuova = (opzioni.nuova ?? false) && evento.stato !== 'annullato';
  const giorno = giornoBreve(daIso(evento.data_serata));
  const eta = etichettaEta(evento.eta_minima, evento.eta_minima_dichiarata);
  const quando = `${giorno} · ${orario(evento.inizio, evento.fine)}`;
  const meta = [distanza(evento.distanza_m), prezzo(evento.prezzo_min_centesimi)].filter(
    (voce): voce is string => voce !== null,
  );
  const amici = testoAmici(evento.amici, evento.amici_partecipano, evento.amici_interessati);
  const annullato = evento.stato === 'annullato';
  return {
    href: `/evento/?id=${evento.id}`,
    nome: messaggi.scopri.evento({
      titolo: evento.titolo,
      locale: evento.locale_nome,
      comune: evento.locale_comune,
      quando: `${giorno} ${ora(evento.inizio)}`,
      eta,
      // Il nome del link sostituisce il contenuto: dentro c'è tutto quello che la scheda mostra.
      altro: [
        ...(annullato ? [messaggi.scopri.annullato] : []),
        ...(nuova ? [messaggi.scopri.nuova] : []),
        ...meta,
        ...(amici ? [amici] : []),
      ],
    }),
    titolo: evento.titolo,
    locale: evento.locale_nome,
    comune: evento.locale_comune,
    quando,
    ora: ora(evento.inizio),
    orario: orario(evento.inizio, evento.fine),
    eta,
    generi: evento.generi_evento.slice(0, 2).map((codice) => nomeGenere(nomiGeneri, codice)),
    meta,
    annullato,
    nuova,
    copertina: copertina(evento, link),
  };
}
