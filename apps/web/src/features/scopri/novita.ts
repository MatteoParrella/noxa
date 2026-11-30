/**
 * «Nuova» e ordine per i generi preferiti in Scopri (iterazione 13). La data dell'ultima
 * visita resta solo sul dispositivo: il server non sa quando si apre Scopri.
 */

const CHIAVE_ULTIMA = 'noxa-ultima-visita-scopri';
const CHIAVE_RIFERIMENTO = 'noxa-riferimento-novita';

const numero = (testo: string | null): number | null => {
  if (testo === null || testo === '') return null;
  const valore = Number(testo);
  return Number.isFinite(valore) && valore > 0 ? valore : null;
};

/**
 * Momento della visita precedente a Scopri, o null alla prima visita. Il riferimento resta lo
 * stesso finché la scheda resta aperta, così le serate nuove non perdono l'etichetta appena
 * si torna all'elenco; la visita di adesso diventa il riferimento della prossima volta.
 */
export function riferimentoNovita(adesso: number = Date.now()): number | null {
  try {
    const inScheda = window.sessionStorage.getItem(CHIAVE_RIFERIMENTO);
    if (inScheda !== null) return numero(inScheda);
    const precedente = numero(window.localStorage.getItem(CHIAVE_ULTIMA));
    window.sessionStorage.setItem(
      CHIAVE_RIFERIMENTO,
      precedente === null ? '' : String(precedente),
    );
    window.localStorage.setItem(CHIAVE_ULTIMA, String(adesso));
    return precedente;
  } catch {
    return null;
  }
}

/** Una serata è «Nuova» se è stata pubblicata dopo la visita precedente. */
export function eNuova(pubblicataIl: string | null, riferimento: number | null): boolean {
  if (riferimento === null || pubblicataIl === null) return false;
  const quando = Date.parse(pubblicataIl);
  return Number.isFinite(quando) && quando > riferimento;
}

export const traPreferiti = (generi: readonly string[], preferiti: readonly string[]): boolean =>
  generi.some((genere) => preferiti.includes(genere));

/**
 * Dentro ogni serata prima gli eventi dei generi preferiti, poi gli altri; l'ordine di orario
 * resta tra gli eventi dello stesso gruppo. Le serate restano nell'ordine di data.
 */
export function ordinaPerPreferiti<T extends { data_serata: string; generi_evento: string[] }>(
  eventi: readonly T[],
  preferiti: readonly string[],
): T[] {
  if (preferiti.length === 0) return [...eventi];
  return eventi
    .map((evento, indice) => ({
      evento,
      indice,
      preferito: traPreferiti(evento.generi_evento, preferiti),
    }))
    .sort(
      (a, b) =>
        a.evento.data_serata.localeCompare(b.evento.data_serata) ||
        Number(b.preferito) - Number(a.preferito) ||
        a.indice - b.indice,
    )
    .map(({ evento }) => evento);
}

const casoUniforme = (): number => {
  const valori = new Uint32Array(1);
  crypto.getRandomValues(valori);
  return (valori[0] ?? 0) / 2 ** 32;
};

/** Una serata a caso tra quelle ancora possibili (non annullate), o null. */
export function sceltaACaso<T extends { stato: string }>(
  eventi: readonly T[],
  caso: () => number = casoUniforme,
): T | null {
  const possibili = eventi.filter((evento) => evento.stato !== 'annullato');
  if (possibili.length === 0) return null;
  return possibili[Math.min(possibili.length - 1, Math.floor(caso() * possibili.length))] ?? null;
}
