'use client';

import { Selezione } from '@/components/ui/Selezione';
import { COMUNI } from '@/features/scopri/comuni';
import { messaggi } from '@/lib/messaggi/it';

const NESSUNO = 'nessuno';

const OPZIONI = [
  { valore: NESSUNO, etichetta: messaggi.preferenze.pagina.nessunComune },
  ...COMUNI.map((comune) => ({ valore: comune.nome, etichetta: comune.nome })),
];

type Props = {
  comune: string | null;
  onCambia: (comune: string | null) => void;
  aiuto?: string;
};

/** Comune di partenza tra quelli dell'elenco di Scopri (R-33: solo il nome, sul dispositivo). */
export function SceltaComune({ comune, onCambia, aiuto }: Props) {
  return (
    <Selezione
      etichetta={messaggi.preferenze.pagina.comune}
      valore={comune ?? NESSUNO}
      opzioni={OPZIONI}
      aiuto={aiuto}
      onCambia={(valore) => onCambia(valore === NESSUNO ? null : valore)}
    />
  );
}
