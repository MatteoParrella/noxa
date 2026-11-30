'use client';

import { CalendarX, CircleAlert, CloudOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, type ReactNode } from 'react';
import { IntestazioneArea } from '@/components/guscio/IntestazioneArea';
import { Interruttore } from '@/components/ui/Interruttore';
import { Rivela } from '@/components/ui/Movimento';
import { Pulsante } from '@/components/ui/Pulsante';
import { RigaEvento } from '@/components/ui/SchedaEvento';
import { useToast } from '@/components/ui/Toast';
import { useGeneriPreferiti, usePreferenze, useSalvaPreferenze } from '@/features/preferenze/dati';
import { useMontato, useOnline } from '@/lib/connessione';
import { serataInCorso, type DataCalendario } from '@/lib/date';
import { messaggi } from '@/lib/messaggi/it';
import { useCopertine, useEventi, useNomiGeneri } from './dati';
import { RigaAmici, ScheletroElenco, StatoElenco } from './ElencoEventi';
import { FILTRI_INIZIALI, leggiFiltriSalvati, parametriRicerca, salvaFiltri } from './filtri';
import { dataFiltri, perSerata } from './formato';
import { datiScheda } from './schede';
import { sceltaWeekend } from './weekend';

const testi = messaggi.scopri.weekendPagina;
const QUANDO = { tipo: 'weekend' } as const;

/**
 * Il weekend di Noxa (iterazione 13): fino a 8 serate da venerdì a domenica tra quelle che la
 * persona può vedere, con la notifica facoltativa del giovedì (disattivata di default, R-43).
 * Nessun conto alla rovescia né urgenza: è un elenco da sfogliare quando si vuole.
 */
export function Weekend() {
  const montato = useMontato();
  const online = useOnline();
  const router = useRouter();
  const toast = useToast();
  const oggi = useMemo<DataCalendario | null>(() => (montato ? serataInCorso() : null), [montato]);
  const parametri = useMemo(
    () => (oggi ? parametriRicerca({ ...FILTRI_INIZIALI, quando: QUANDO }, null, oggi) : null),
    [oggi],
  );
  const eventi = useEventi(parametri);
  const preferenze = usePreferenze();
  const salva = useSalvaPreferenze();
  const preferiti = useGeneriPreferiti();
  const nomiGeneri = useNomiGeneri();
  const scelte = useMemo(
    () => sceltaWeekend(eventi.data ?? [], preferiti),
    [eventi.data, preferiti],
  );
  const copertine = useCopertine(
    scelte.map((evento) => ({ tipo: evento.copertina_tipo, path: evento.copertina_path })),
  );

  const tutte = () => {
    salvaFiltri({ ...leggiFiltriSalvati(), quando: QUANDO });
    router.push('/scopri/');
  };

  const cambiaNotifica = (attiva: boolean) =>
    salva.mutate(
      { notifica_weekend: attiva },
      {
        onSuccess: () => toast({ testo: attiva ? testi.notificaAttivata : testi.notificaSpenta }),
        onError: () => toast({ testo: testi.notificaErrore }),
      },
    );

  return (
    <div className="flex flex-col">
      <IntestazioneArea
        titolo={testi.titolo}
        sottotitolo={
          oggi ? dataFiltri({ ...FILTRI_INIZIALI, quando: QUANDO }, oggi) : testi.sottotitolo
        }
        indietro={{ href: '/scopri/', etichetta: testi.sottotitolo }}
      />
      <div className="pagina flex flex-col gap-5 pt-2 pb-8">
        <p className="t-corpo-s c-2 m-0">
          {preferiti.length > 0 ? testi.perTe : testi.senzaGeneri}{' '}
          {preferiti.length === 0 && (
            <Link className="link-in-testo" href="/profilo/preferenze/">
              {testi.scegliGeneri}
            </Link>
          )}
        </p>

        <Contenuto
          stato={
            eventi.data
              ? 'pronto'
              : !online || eventi.fetchStatus === 'paused'
                ? 'offline'
                : eventi.isError
                  ? 'errore'
                  : 'caricamento'
          }
          onRiprova={() => void eventi.refetch()}
          riprovaInCorso={eventi.isFetching}
        >
          {scelte.length === 0 ? (
            <StatoElenco icona={CalendarX} titolo={testi.vuoto.titolo}>
              {testi.vuoto.testo}
            </StatoElenco>
          ) : (
            perSerata(scelte, oggi ?? undefined).map((serata) => (
              <section key={serata.data} aria-labelledby={`weekend-${serata.data}`}>
                <div className="etichetta-riga scopri-sezione">
                  <h2 id={`weekend-${serata.data}`} className="etichetta m-0">
                    {serata.etichetta}
                  </h2>
                </div>
                <ul className="elenco-serata m-0 list-none p-0">
                  {serata.eventi.map((evento, indice) => (
                    <Rivela as="li" key={evento.id} indice={Math.min(indice, 6)}>
                      <RigaEvento
                        dati={{
                          ...datiScheda(evento, copertine.data, nomiGeneri),
                          amici: <RigaAmici evento={evento} />,
                        }}
                      />
                    </Rivela>
                  ))}
                </ul>
              </section>
            ))
          )}
        </Contenuto>

        <Pulsante variante="secondario" pieno onClick={tutte}>
          {testi.tutte}
        </Pulsante>

        <div className="pv-impostazione">
          <Interruttore
            etichetta={testi.notifica}
            descrizione={testi.notificaAiuto}
            attivo={preferenze.data?.notifica_weekend ?? false}
            disabled={!online || preferenze.isPending || salva.isPending}
            onCambia={cambiaNotifica}
          />
        </div>
      </div>
    </div>
  );
}

function Contenuto({
  stato,
  onRiprova,
  riprovaInCorso,
  children,
}: {
  stato: 'pronto' | 'offline' | 'errore' | 'caricamento';
  onRiprova: () => void;
  riprovaInCorso: boolean;
  children: ReactNode;
}) {
  if (stato === 'pronto') return <div className="flex flex-col">{children}</div>;
  if (stato === 'offline')
    return (
      <StatoElenco icona={CloudOff} titolo={messaggi.scopri.offlineVuoto.titolo}>
        {messaggi.scopri.offlineVuoto.testo}
      </StatoElenco>
    );
  if (stato === 'errore')
    return (
      <div role="alert">
        <StatoElenco
          icona={CircleAlert}
          titolo={messaggi.scopri.errore.titolo}
          azione={
            <Pulsante
              variante="secondario"
              dimensione="s"
              caricamento={riprovaInCorso}
              onClick={onRiprova}
            >
              {messaggi.comune.riprova}
            </Pulsante>
          }
        >
          {messaggi.scopri.errore.testo}
        </StatoElenco>
      </div>
    );
  return <ScheletroElenco inPagina />;
}
