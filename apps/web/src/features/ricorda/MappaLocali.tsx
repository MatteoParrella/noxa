'use client';

import { List, MapPinned } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Icona } from '@/components/ui/Icona';
import { Mappa, MappaSpenta, type LuogoMappa } from '@/components/ui/Mappa';
import { Pulsante } from '@/components/ui/Pulsante';
import { Caricamento, ElencoVuoto, ErroreConAzione } from '@/components/ui/Stati';
import { useOnline } from '@/lib/connessione';
import { messaggi } from '@/lib/messaggi/it';
import { useMieiLocali } from './dati-anno';
import { dataLunga } from './formato';

const testi = messaggi.ricorda.locali;

/**
 * Ricorda › I tuoi locali (iterazione 13, F-30): i locali delle voci del diario sulla mappa,
 * solo per il titolare (RPC `miei_locali_diario`). L'elenco sotto la mappa dice le stesse
 * cose ed è l'alternativa accessibile (DESIGN.md §4). Nessuna posizione della persona.
 */
export function MappaLocali() {
  const locali = useMieiLocali();
  const online = useOnline();
  const [selezionato, setSelezionato] = useState<string | null>(null);
  const elenco = useRef<HTMLHeadingElement>(null);
  const luoghi = useMemo<LuogoMappa[]>(
    () =>
      (locali.data ?? []).map((locale) => ({
        id: locale.locale_id,
        nome: locale.nome,
        lat: locale.lat,
        lon: locale.lon,
        eventi: locale.serate,
      })),
    [locali.data],
  );
  const vaiAllElenco = () => elenco.current?.focus();

  if (!locali.data) {
    if (!online || locali.fetchStatus === 'paused') {
      return (
        <MappaSpenta
          titolo={testi.offline.titolo}
          testo={testi.offline.testo}
          className="ri-mappa-spenta"
        />
      );
    }
    if (locali.isError) {
      return (
        <ErroreConAzione
          titolo={testi.errore.titolo}
          onRiprova={() => void locali.refetch()}
          riprovaInCorso={locali.isFetching}
        >
          {testi.errore.testo}
        </ErroreConAzione>
      );
    }
    return <Caricamento descrizione={testi.titolo} righe={3} />;
  }

  if (locali.data.length === 0) {
    return (
      <ElencoVuoto icona={MapPinned} titolo={testi.vuoto.titolo}>
        {testi.vuoto.testo}
      </ElencoVuoto>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="t-corpo-s c-2 m-0">{testi.spiegazione}</p>
      {online ? (
        <div className="ri-mappa">
          <Mappa
            urlPmtiles={process.env.NEXT_PUBLIC_MAPPA_PMTILES_URL}
            etichetta={testi.etichettaMappa}
            luoghi={luoghi}
            selezionato={selezionato}
            onSeleziona={setSelezionato}
            onVaiAllElenco={vaiAllElenco}
            nomeLuogo={testi.segnaposto}
          >
            <Pulsante
              variante="secondario"
              dimensione="s"
              className="mappa-fluttua"
              onClick={vaiAllElenco}
            >
              <Icona icona={List} dimensione="s" />
              {testi.mostraElenco}
            </Pulsante>
          </Mappa>
        </div>
      ) : (
        <MappaSpenta
          titolo={testi.offline.titolo}
          testo={testi.offline.testo}
          className="ri-mappa-spenta"
        />
      )}
      <section aria-labelledby="ri-locali-elenco">
        <h2 id="ri-locali-elenco" ref={elenco} tabIndex={-1} className="etichetta m-0 pb-2">
          {testi.elenco}
        </h2>
        <ul className="m-0 list-none p-0">
          {locali.data.map((locale) => (
            <li
              key={locale.locale_id}
              className="ri-locale"
              aria-current={locale.locale_id === selezionato ? 'true' : undefined}
            >
              <span className="flex min-w-0 flex-col">
                <span className="ri-locale-nome">
                  {locale.nome} · {locale.comune}
                </span>
                <span className="t-corpo-s c-2">
                  {testi.voce(locale.serate, dataLunga(locale.ultima_serata))}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
