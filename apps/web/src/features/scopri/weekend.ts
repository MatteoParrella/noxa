/**
 * Scelta del weekend di Noxa (iterazione 13, F-22): fino a 8 serate tra quelle che la persona
 * può già vedere (R-20, R-23 nel database). Prima i generi preferiti, poi le serate con amici
 * (solo amici confermati con la partecipazione visibile, R-67), al massimo due per locale
 * perché la scelta sia varia. Il risultato è in ordine di orario.
 */

export const MASSIMO_WEEKEND = 8;
const MASSIMO_PER_LOCALE = 2;

type Candidata = {
  id: string;
  stato: string;
  inizio: string;
  locale_id: string;
  generi_evento: string[];
  amici_partecipano: number;
  amici_interessati: number;
};

export function sceltaWeekend<T extends Candidata>(
  eventi: readonly T[],
  preferiti: readonly string[],
): T[] {
  const punteggio = (evento: T) =>
    (evento.generi_evento.some((genere) => preferiti.includes(genere)) ? 2 : 0) +
    (evento.amici_partecipano + evento.amici_interessati > 0 ? 1 : 0);
  const ordinate = eventi
    .filter((evento) => evento.stato !== 'annullato')
    .map((evento, indice) => ({ evento, indice, punti: punteggio(evento) }))
    .sort((a, b) => b.punti - a.punti || a.indice - b.indice);
  const perLocale = new Map<string, number>();
  const scelte: T[] = [];
  for (const { evento } of ordinate) {
    if (scelte.length === MASSIMO_WEEKEND) break;
    const gia = perLocale.get(evento.locale_id) ?? 0;
    if (gia >= MASSIMO_PER_LOCALE) continue;
    perLocale.set(evento.locale_id, gia + 1);
    scelte.push(evento);
  }
  return scelte.sort((a, b) => a.inizio.localeCompare(b.inizio) || a.id.localeCompare(b.id));
}
