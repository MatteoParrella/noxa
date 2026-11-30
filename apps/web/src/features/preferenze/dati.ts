'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIo } from '@/features/amici/dati';
import { leggiPreferenze, salvaPreferenze, type Preferenze } from './api';

export const CHIAVI_PREFERENZE = {
  mie: (io: string) => ['preferenze', io] as const,
};

export function usePreferenze() {
  const io = useIo();
  return useQuery({
    queryKey: CHIAVI_PREFERENZE.mie(io ?? ''),
    queryFn: () => leggiPreferenze(io!),
    enabled: io !== null,
    staleTime: 5 * 60_000,
  });
}

const NESSUN_GENERE: readonly string[] = [];

/** Generi preferiti già letti, oppure nessuno: l'ordine di Scopri non aspetta la rete. */
export function useGeneriPreferiti(): readonly string[] {
  return usePreferenze().data?.generi_preferiti ?? NESSUN_GENERE;
}

/** Salvataggio con aggiornamento immediato della cache e ritorno indietro se fallisce. */
export function useSalvaPreferenze() {
  const io = useIo();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (modifica: Partial<Preferenze>) => salvaPreferenze(io!, modifica),
    onMutate: async (modifica) => {
      const chiave = CHIAVI_PREFERENZE.mie(io ?? '');
      await client.cancelQueries({ queryKey: chiave });
      const prima = client.getQueryData<Preferenze>(chiave);
      if (prima) client.setQueryData<Preferenze>(chiave, { ...prima, ...modifica });
      return { prima };
    },
    onError: (_errore, _modifica, contesto) => {
      if (contesto?.prima) client.setQueryData(CHIAVI_PREFERENZE.mie(io ?? ''), contesto.prima);
    },
    onSettled: () => client.invalidateQueries({ queryKey: CHIAVI_PREFERENZE.mie(io ?? '') }),
  });
}
