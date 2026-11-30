'use client';

import { useState } from 'react';
import { Interruttore } from '@/components/ui/Interruttore';
import { Entra } from '@/components/ui/Movimento';
import { Caricamento, ErroreConAzione, StrisciaOffline } from '@/components/ui/Stati';
import { useToast } from '@/components/ui/Toast';
import { dimenticaFiltri } from '@/features/scopri/filtri';
import { useMontato, useOnline } from '@/lib/connessione';
import { messaggi } from '@/lib/messaggi/it';
import { leggiComunePartenza, salvaComunePartenza } from './comunePartenza';
import { usePreferenze, useSalvaPreferenze } from './dati';
import { SceltaComune } from './SceltaComune';
import { SceltaGeneri } from './SceltaGeneri';

const testi = messaggi.preferenze.pagina;

/**
 * Preferenze in Profilo (iterazione 13): generi preferiti e notifica del weekend sul server,
 * comune di partenza solo su questo dispositivo (R-33). Ogni cambio si salva subito.
 */
export function Preferenze() {
  const preferenze = usePreferenze();
  const salva = useSalvaPreferenze();
  const online = useOnline();
  const toast = useToast();
  const montato = useMontato();
  // Il comune salvato sul dispositivo si legge dopo l'idratazione; poi vale la scelta fatta qui.
  const [comuneScelto, setComune] = useState<string | null | undefined>(undefined);
  const comune = comuneScelto !== undefined ? comuneScelto : montato ? leggiComunePartenza() : null;

  if (preferenze.isPending) return <Caricamento descrizione={testi.titolo} righe={3} />;
  if (preferenze.isError) {
    return (
      <ErroreConAzione
        titolo={messaggi.comune.erroreRete.titolo}
        onRiprova={() => void preferenze.refetch()}
        riprovaInCorso={preferenze.isFetching}
      >
        {messaggi.comune.erroreRete.testo}
      </ErroreConAzione>
    );
  }

  const cambia = (modifica: Parameters<typeof salva.mutate>[0]) =>
    salva.mutate(modifica, {
      onSuccess: () => {
        dimenticaFiltri();
        toast({ testo: testi.salvate });
      },
      onError: () => toast({ testo: testi.errore }),
    });

  return (
    <div className="flex flex-col gap-6">
      {!online && <StrisciaOffline testo={testi.offline} />}
      <Entra indice={1}>
        <section className="flex flex-col gap-3" aria-labelledby="pref-generi">
          <h2 id="pref-generi" className="etichetta m-0">
            {testi.generi}
          </h2>
          <p className="t-corpo-s c-2 m-0">{testi.generiAiuto}</p>
          <SceltaGeneri
            scelti={preferenze.data.generi_preferiti}
            onCambia={(generi) => cambia({ generi_preferiti: generi })}
            etichettaDa="pref-generi"
            disattivato={!online}
          />
        </section>
      </Entra>

      <Entra indice={2}>
        <section className="flex flex-col gap-3" aria-labelledby="pref-comune">
          <h2 id="pref-comune" className="etichetta m-0">
            {testi.comune}
          </h2>
          <SceltaComune
            comune={comune}
            aiuto={testi.comuneAiuto}
            onCambia={(nuovo) => {
              setComune(nuovo);
              salvaComunePartenza(nuovo);
              dimenticaFiltri();
              toast({ testo: testi.salvate });
            }}
          />
        </section>
      </Entra>

      <Entra indice={3}>
        <section className="flex flex-col gap-3" aria-labelledby="pref-weekend">
          <h2 id="pref-weekend" className="etichetta m-0">
            {testi.weekend}
          </h2>
          <div className="pv-impostazione">
            <Interruttore
              etichetta={testi.weekendTitolo}
              descrizione={testi.weekendAiuto}
              attivo={preferenze.data.notifica_weekend}
              disabled={!online}
              onCambia={(attivo) => cambia({ notifica_weekend: attivo })}
            />
          </div>
        </section>
      </Entra>
    </div>
  );
}
