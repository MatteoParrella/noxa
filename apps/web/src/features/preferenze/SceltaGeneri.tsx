'use client';

import { classi } from '@/lib/classi';
import { nomeGenere, useGeneri, useNomiGeneri } from '@/features/scopri/dati';

type Props = {
  scelti: readonly string[];
  onCambia: (scelti: string[]) => void;
  /** Id del titolo che descrive il gruppo. */
  etichettaDa: string;
  disattivato?: boolean;
};

/** Generi musicali da accendere e spegnere, come nel foglio dei filtri (aria-pressed). */
export function SceltaGeneri({ scelti, onCambia, etichettaDa, disattivato = false }: Props) {
  const generi = useGeneri();
  const nomi = useNomiGeneri();
  if (generi.isPending) {
    return (
      <div className="chips-avvolte" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="scheletro h-8 w-20 rounded-full" />
        ))}
      </div>
    );
  }
  return (
    <div className="chips-avvolte" role="group" aria-labelledby={etichettaDa}>
      {(generi.data ?? []).map((genere) => {
        const scelto = scelti.includes(genere.codice);
        return (
          <button
            key={genere.codice}
            type="button"
            className={classi('chip', scelto && 'is-on')}
            aria-pressed={scelto}
            disabled={disattivato}
            onClick={() =>
              onCambia(
                scelto
                  ? scelti.filter((codice) => codice !== genere.codice)
                  : [...scelti, genere.codice],
              )
            }
          >
            {nomeGenere(nomi, genere.codice)}
          </button>
        );
      })}
    </div>
  );
}
