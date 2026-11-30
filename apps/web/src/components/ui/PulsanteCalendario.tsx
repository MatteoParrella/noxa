'use client';

import { CalendarPlus } from 'lucide-react';
import { useState } from 'react';
import { consegnaIcs, fileIcs, nomeFileIcs, type VoceCalendario } from '@/lib/calendario';
import { messaggi } from '@/lib/messaggi/it';
import { registraErrore } from '@/lib/registro';
import { Icona } from './Icona';
import { Pulsante } from './Pulsante';
import { useToast } from './Toast';

const testi = messaggi.calendario;

/**
 * «Aggiungi al calendario»: crea il file .ics sul dispositivo solo al tocco e lo passa al
 * foglio di condivisione o allo scaricamento. Nessun servizio di calendario esterno.
 */
export function PulsanteCalendario({ voce }: { voce: () => VoceCalendario }) {
  const toast = useToast();
  const [inCorso, setInCorso] = useState(false);
  const aggiungi = async () => {
    setInCorso(true);
    try {
      const dati = voce();
      const esito = await consegnaIcs(fileIcs(dati), nomeFileIcs(dati.titolo));
      if (esito === 'scaricato') toast({ testo: testi.scaricato });
    } catch (errore) {
      registraErrore('calendario', errore);
      toast({ testo: testi.errore });
    } finally {
      setInCorso(false);
    }
  };
  return (
    <Pulsante
      variante="secondario"
      dimensione="s"
      caricamento={inCorso}
      disabled={inCorso}
      onClick={() => void aggiungi()}
    >
      <Icona icona={CalendarPlus} dimensione="s" />
      {testi.aggiungi}
    </Pulsante>
  );
}
