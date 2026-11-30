import { z } from 'zod';
import { converti } from '@/lib/errori';
import { supabase } from '@/lib/supabase';

/**
 * Preferenze di Scopri salvate sul server (iterazione 13): generi preferiti e notifica del
 * weekend, in `profili_privati`, che legge e cambia solo il titolare (R-05). Il comune di
 * partenza resta sul dispositivo (comunePartenza.ts, R-33).
 */
const SchemaPreferenze = z.object({
  generi_preferiti: z.array(z.string()),
  notifica_weekend: z.boolean(),
});
export type Preferenze = z.infer<typeof SchemaPreferenze>;

export const PREFERENZE_INIZIALI: Preferenze = { generi_preferiti: [], notifica_weekend: false };

export async function leggiPreferenze(io: string): Promise<Preferenze> {
  const { data, error } = await supabase()
    .from('profili_privati')
    .select('generi_preferiti, notifica_weekend')
    .eq('utente_id', io)
    .maybeSingle();
  if (error) throw converti(error);
  if (!data) return PREFERENZE_INIZIALI;
  const esito = SchemaPreferenze.safeParse(data);
  if (!esito.success) throw converti(esito.error);
  return esito.data;
}

/** Salva una parte delle preferenze; il database ordina i generi e toglie le ripetizioni. */
export async function salvaPreferenze(io: string, modifica: Partial<Preferenze>): Promise<void> {
  const { error } = await supabase().from('profili_privati').update(modifica).eq('utente_id', io);
  if (error) throw converti(error);
}
