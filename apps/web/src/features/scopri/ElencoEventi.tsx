'use client';

import type { UseQueryResult } from '@tanstack/react-query';
import {
  CalendarHeart,
  ChevronRight,
  CircleAlert,
  CloudOff,
  SlidersHorizontal,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, type ReactNode } from 'react';
import { AmiciPartecipano } from '@/components/ui/AmiciPartecipano';
import { Icona } from '@/components/ui/Icona';
import { Rivela } from '@/components/ui/Movimento';
import { Pulsante } from '@/components/ui/Pulsante';
import { RigaEvento, SchedaAmici, SchedaEvidenza } from '@/components/ui/SchedaEvento';
import type { DataCalendario } from '@/lib/date';
import { famigliaDaGeneri, semeCopertina } from '@/lib/copertinaGenerata';
import { fotoDiUnElenco } from '@/lib/fotoSerata';
import { messaggi } from '@/lib/messaggi/it';
import type { EventoElenco } from './api';
import { useCopertine, useNomiGeneri } from './dati';
import { perSerata, testoAmici } from './formato';
import { eNuova, ordinaPerPreferiti, traPreferiti } from './novita';
import { datiScheda } from './schede';

const testi = messaggi.scopri;

/** Massimo di eventi restituiti da `cerca_eventi` (DATA_MODEL.md §5.3). */
const LIMITE_RISULTATI = 300;

type Props = {
  eventi: UseQueryResult<EventoElenco[]>;
  online: boolean;
  oggi: DataCalendario | null;
  conFiltri: boolean;
  /** Con il filtro "solo eventi con amici" la fila in cima ripeterebbe l'elenco. */
  soloAmici?: boolean;
  onTogliFiltri: () => void;
  /** Generi preferiti: le loro serate vengono prima dentro ogni serata (iterazione 13). */
  preferiti?: readonly string[];
  /** Visita precedente a Scopri, letta sul dispositivo: dopo questa una serata è «Nuova». */
  riferimentoNovita?: number | null;
  /** Il collegamento al weekend di Noxa non serve quando si guarda già il weekend. */
  conWeekend?: boolean;
};

/** Schede mostrate al massimo nella fila "Con i tuoi amici". */
const MASSIMO_CON_AMICI = 8;

/** Amici che partecipano a un evento della lista (F-04, R-67). */
export function RigaAmici({ evento }: { evento: EventoElenco }) {
  const testo = testoAmici(evento.amici, evento.amici_partecipano, evento.amici_interessati);
  if (!testo) return null;
  const vanno = evento.amici_partecipano > 0;
  const mostrati = evento.amici
    .filter((amico) => amico.stato === (vanno ? 'partecipo' : 'interessato'))
    .slice(0, 2);
  const totale = vanno ? evento.amici_partecipano : evento.amici_interessati;
  return (
    <AmiciPartecipano
      persone={mostrati.map((amico) => ({
        nome: amico.nome_visualizzato,
        foto: amico.avatar_path,
      }))}
      altri={totale - mostrati.length}
      testo={testo}
    />
  );
}

/**
 * Elenco di Scopri (design/F-01-scopri, tavola 01): la prima serata si apre con la scheda in
 * evidenza, poi righe compatte; le sezioni dividono le serate di un intervallo.
 */
export function ElencoEventi({
  eventi,
  online,
  oggi,
  conFiltri,
  soloAmici = false,
  onTogliFiltri,
  preferiti = [],
  riferimentoNovita = null,
  conWeekend = false,
}: Props) {
  const elenco = useMemo(
    () => ordinaPerPreferiti(eventi.data ?? [], preferiti),
    [eventi.data, preferiti],
  );
  const copertine = useCopertine(
    elenco.map((evento) => ({ tipo: evento.copertina_tipo, path: evento.copertina_path })),
  );
  const nomiGeneri = useNomiGeneri();
  // Nessuna foto d'atmosfera ripetuta nello stesso elenco (ADR-0032): si assegnano prima delle
  // schede, così ogni copertina (e poi il dettaglio della serata) usa la foto scelta qui.
  useMemo(
    () =>
      fotoDiUnElenco(
        (eventi.data ?? [])
          .filter((evento) => evento.copertina_tipo === 'tipografica')
          .map((evento) => ({
            seme: semeCopertina(evento.titolo, evento.locale_nome),
            famiglia: famigliaDaGeneri(evento.generi_evento),
          })),
      ),
    [eventi.data],
  );

  if (!eventi.data) {
    if (!online || eventi.fetchStatus === 'paused') {
      return (
        <div className="pagina">
          <StatoElenco icona={CloudOff} titolo={testi.offlineVuoto.titolo}>
            {testi.offlineVuoto.testo}
          </StatoElenco>
        </div>
      );
    }
    if (eventi.isError) {
      return (
        <div className="pagina" role="alert">
          <StatoElenco
            icona={CircleAlert}
            titolo={testi.errore.titolo}
            azione={
              <Pulsante
                variante="secondario"
                dimensione="s"
                caricamento={eventi.isFetching}
                onClick={() => void eventi.refetch()}
              >
                {messaggi.comune.riprova}
              </Pulsante>
            }
          >
            {testi.errore.testo}
          </StatoElenco>
        </div>
      );
    }
    return <ScheletroElenco />;
  }

  if (elenco.length === 0) {
    return (
      <div className="pagina">
        <StatoElenco
          icona={SlidersHorizontal}
          titolo={conFiltri ? testi.vuoto.titolo : testi.vuoto.titoloSenzaFiltri}
          azione={
            conFiltri ? (
              <Pulsante variante="secondario" dimensione="s" onClick={onTogliFiltri}>
                {testi.vuoto.azione}
              </Pulsante>
            ) : undefined
          }
        >
          {conFiltri ? testi.vuoto.testo : testi.vuoto.testoSenzaFiltri}
        </StatoElenco>
      </div>
    );
  }

  const serate = perSerata(elenco, oggi ?? undefined);
  // Solo amici confermati con la scelta visibile (R-67): gli stessi eventi del filtro, mai un
  // contatore di persone in generale (R-43). Senza amici la fila non compare.
  // L'evento in evidenza mostra già i suoi amici subito sotto: non si ripete nella fila.
  const inEvidenzaId = serate[0]?.eventi[0]?.id;
  const conAmici = elenco.filter(
    (evento) =>
      evento.id !== inEvidenzaId &&
      evento.stato !== 'annullato' &&
      evento.amici_partecipano + evento.amici_interessati > 0,
  );
  const mostraConAmici = !soloAmici && conAmici.length > 0;
  let indice = 0;
  const conPreferiti =
    preferiti.length > 0 && elenco.some((evento) => traPreferiti(evento.generi_evento, preferiti));
  const scheda = (evento: EventoElenco) => ({
    ...datiScheda(evento, copertine.data, nomiGeneri, {
      nuova: eNuova(evento.pubblicato_il, riferimentoNovita),
    }),
    amici: <RigaAmici evento={evento} />,
  });
  return (
    <div className="pagina pb-6" aria-busy={eventi.isFetching}>
      {conWeekend && (
        <Link className="voce-profilo scopri-weekend" href="/scopri/weekend/">
          <Icona icona={CalendarHeart} />
          <span className="flex flex-col">
            {testi.weekendLink.titolo}
            <span className="t-didascalia">{testi.weekendLink.testo}</span>
          </span>
          <span className="valore">
            <Icona icona={ChevronRight} dimensione="s" />
          </span>
        </Link>
      )}
      {conPreferiti && (
        <p className="t-didascalia m-0 pt-3">
          {testi.ordinePreferiti}{' '}
          <Link className="link-in-testo" href="/profilo/preferenze/">
            {testi.cambiaPreferenze}
          </Link>
        </p>
      )}
      {mostraConAmici && (
        <section className="con-amici" aria-labelledby="con-i-tuoi-amici">
          <div className="etichetta-riga scopri-sezione">
            <h2 id="con-i-tuoi-amici" className="etichetta m-0">
              {testi.conITuoiAmici}
            </h2>
          </div>
          <ul className="con-amici-fila">
            {conAmici.slice(0, MASSIMO_CON_AMICI).map((evento) => (
              <li key={evento.id}>
                <SchedaAmici dati={scheda(evento)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {serate.map((serata, posizione) => (
        <section key={serata.data} aria-labelledby={`serata-${serata.data}`}>
          <div className="etichetta-riga scopri-sezione">
            <h2 id={`serata-${serata.data}`} className="etichetta m-0">
              {serata.etichetta}
            </h2>
          </div>
          <ul className="elenco-serata m-0 list-none p-0">
            {serata.eventi.map((evento, numero) => {
              const dati = scheda(evento);
              const inEvidenza = posizione === 0 && numero === 0;
              return (
                <Rivela
                  as="li"
                  key={evento.id}
                  indice={Math.min(indice++, 6)}
                  className={inEvidenza ? 'in-evidenza' : ''}
                >
                  {inEvidenza ? <SchedaEvidenza dati={dati} /> : <RigaEvento dati={dati} />}
                </Rivela>
              );
            })}
          </ul>
        </section>
      ))}
      {elenco.length >= LIMITE_RISULTATI && (
        <p className="t-corpo-s c-2 m-0 pt-5">{testi.limite(LIMITE_RISULTATI)}</p>
      )}
      <p className="t-didascalia m-0 py-5 text-center">{testi.soloVisibili}</p>
    </div>
  );
}

export function StatoElenco({
  icona,
  titolo,
  children,
  azione,
}: {
  icona: typeof CloudOff;
  titolo: string;
  children: string;
  azione?: ReactNode;
}) {
  return (
    <div className="stato-elenco">
      <span className="cornice-icona">
        <Icona icona={icona} />
      </span>
      <h2 className="t-titolo-3 m-0">{titolo}</h2>
      <p className="t-corpo-s c-2 m-0">{children}</p>
      {azione}
    </div>
  );
}

/** Scheletro dell'elenco; `inPagina` quando sta già dentro un contenitore `.pagina`. */
export function ScheletroElenco({ inPagina = false }: { inPagina?: boolean }) {
  return (
    <div
      className={inPagina ? 'flex flex-col gap-4 pt-4' : 'pagina flex flex-col gap-4 pt-4'}
      role="status"
      aria-live="polite"
    >
      <span className="sr-only">{testi.caricamento}</span>
      <span className="scheletro h-3 w-28" aria-hidden="true" />
      <span className="scheletro scheletro-evidenza" aria-hidden="true" />
      {[0, 1, 2].map((riga) => (
        <span key={riga} className="riga-scheletro" aria-hidden="true">
          <span className="scheletro scheletro-miniatura" />
          <span className="flex flex-col gap-2 pt-1">
            <span className="scheletro h-4 w-3/4" />
            <span className="scheletro h-3 w-1/2" />
            <span className="scheletro h-3 w-1/3" />
          </span>
        </span>
      ))}
    </div>
  );
}
