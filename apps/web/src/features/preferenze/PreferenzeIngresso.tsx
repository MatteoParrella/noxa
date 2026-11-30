'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avviso } from '@/components/ui/Avviso';
import { IndicatorePunti } from '@/components/ui/Indicatori';
import { Entra } from '@/components/ui/Movimento';
import { Pulsante } from '@/components/ui/Pulsante';
import { Caricamento } from '@/components/ui/Stati';
import { PERCORSI } from '@/features/account/documenti';
import { Schermata } from '@/features/account/Schermata';
import { useMioAccount, useSessione } from '@/features/account/sessione';
import { dimenticaFiltri } from '@/features/scopri/filtri';
import { useMontato, useOnline } from '@/lib/connessione';
import { messaggi } from '@/lib/messaggi/it';
import { leggiComunePartenza, salvaComunePartenza } from './comunePartenza';
import { useSalvaPreferenze } from './dati';
import { SceltaComune } from './SceltaComune';
import { SceltaGeneri } from './SceltaGeneri';

const testi = messaggi.preferenze.ingresso;

/**
 * Due domande saltabili dopo l'onboarding di sicurezza (iterazione 13): i generi preferiti,
 * salvati in profili_privati, e il comune di partenza, solo sul dispositivo (R-33). «Salta»
 * ha lo stesso peso di «Avanti»: nessuna risposta è obbligatoria (R-43).
 */
export function PreferenzeIngresso() {
  const router = useRouter();
  const sessione = useSessione();
  const account = useMioAccount(sessione);
  const online = useOnline();
  const salva = useSalvaPreferenze();
  const [passo, setPasso] = useState<1 | 2>(1);
  const [generi, setGeneri] = useState<string[]>([]);
  const montato = useMontato();
  // Il comune salvato sul dispositivo si legge dopo l'idratazione; poi vale la scelta fatta qui.
  const [comuneScelto, setComune] = useState<string | null | undefined>(undefined);
  const comune = comuneScelto !== undefined ? comuneScelto : montato ? leggiComunePartenza() : null;

  const daOnboarding = account.data?.onboarding_completato === false;
  useEffect(() => {
    if (sessione.stato === 'assente') router.replace(PERCORSI.benvenuto);
    else if (daOnboarding) router.replace(PERCORSI.sicurezza);
  }, [sessione.stato, daOnboarding, router]);

  if (sessione.stato !== 'presente' || account.isPending || daOnboarding) {
    return (
      <Schermata>
        <Caricamento descrizione={messaggi.comune.caricamentoAccount} />
      </Schermata>
    );
  }

  const vaiAScopri = () => router.replace(PERCORSI.home);

  const avanti = () => {
    if (passo === 1) {
      if (generi.length === 0) return setPasso(2);
      salva.mutate({ generi_preferiti: generi }, { onSuccess: () => setPasso(2) });
      return;
    }
    salvaComunePartenza(comune);
    dimenticaFiltri();
    vaiAScopri();
  };

  const salta = () => (passo === 1 ? setPasso(2) : vaiAScopri());
  const contenuto = passo === 1 ? testi.generi : testi.comune;

  return (
    <Schermata
      key={passo}
      onIndietro={passo === 2 ? () => setPasso(1) : undefined}
      etichetta={contenuto.etichetta}
      titolo={contenuto.titolo}
      piedeSenzaFilo
      piede={
        <div className="flex flex-col gap-3">
          <IndicatorePunti attuale={passo} totale={2} etichetta={testi.passoAccessibile(passo)} />
          <Pulsante
            variante="principale"
            dimensione="l"
            pieno
            caricamento={salva.isPending}
            disabled={salva.isPending || (passo === 1 && generi.length > 0 && !online)}
            onClick={avanti}
          >
            {passo === 1 ? testi.avanti : testi.fine}
          </Pulsante>
          <Pulsante variante="secondario" dimensione="l" pieno onClick={salta}>
            {testi.salta}
          </Pulsante>
          <p className="t-didascalia m-0 text-center">{testi.dopo}</p>
        </div>
      }
    >
      <Entra className="flex flex-col gap-4" indice={2}>
        <p id="preferenze-domanda" className="testo-accesso is-primario t-corpo m-0">
          {contenuto.testo}
        </p>
        {passo === 1 ? (
          <SceltaGeneri scelti={generi} onCambia={setGeneri} etichettaDa="preferenze-domanda" />
        ) : (
          <SceltaComune comune={comune} onCambia={setComune} />
        )}
        {salva.isError && (
          <Avviso tipo="errore" titolo={messaggi.comune.erroreRete.titolo}>
            {messaggi.preferenze.pagina.errore}
          </Avviso>
        )}
      </Entra>
    </Schermata>
  );
}
