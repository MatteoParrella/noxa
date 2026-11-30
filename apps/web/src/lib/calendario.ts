import { dataIso, type DataCalendario } from './date';

/**
 * «Aggiungi al calendario» (iterazione 13): un file iCalendar (RFC 5545) generato sul
 * dispositivo, senza servizi esterni. Contiene solo dati del catalogo e il link alla pagina di
 * Noxa: nessun nome, username o testo scritto da altre persone.
 */
export type VoceCalendario = {
  /** Identificativo stabile: lo stesso evento aggiunto due volte si aggiorna, non si duplica. */
  uid: string;
  titolo: string;
  quando:
    | { tipo: 'orario'; inizio: Date; fine: Date }
    /** Serata senza orario: un evento di un giorno intero. */
    | { tipo: 'giorno'; giorno: DataCalendario };
  luogo?: string;
  descrizione: string;
  url: string;
};

const DUE_CIFRE = (n: number) => String(n).padStart(2, '0');

/** Data e ora in UTC nel formato iCalendar: 20261205T220000Z. */
export function orarioUtc(data: Date): string {
  return (
    `${data.getUTCFullYear()}${DUE_CIFRE(data.getUTCMonth() + 1)}${DUE_CIFRE(data.getUTCDate())}` +
    `T${DUE_CIFRE(data.getUTCHours())}${DUE_CIFRE(data.getUTCMinutes())}${DUE_CIFRE(data.getUTCSeconds())}Z`
  );
}

const giornoIcs = (giorno: DataCalendario) => dataIso(giorno).replaceAll('-', '');

/** Testo di una proprietà: barre rovesciate, punti e virgola, virgole e a capo protetti. */
export function testoIcs(testo: string): string {
  return testo
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** Righe di al massimo 75 byte, continuate con uno spazio (RFC 5545 §3.1). */
export function piegaRiga(riga: string): string {
  const codifica = new TextEncoder();
  const parti: string[] = [];
  let attuale = '';
  for (const carattere of riga) {
    const limite = parti.length === 0 ? 75 : 74;
    if (codifica.encode(attuale + carattere).length > limite) {
      parti.push(attuale);
      attuale = carattere;
    } else {
      attuale += carattere;
    }
  }
  parti.push(attuale);
  return parti.join('\r\n ');
}

export function fileIcs(voce: VoceCalendario, adesso: Date = new Date()): string {
  const quando =
    voce.quando.tipo === 'orario'
      ? [`DTSTART:${orarioUtc(voce.quando.inizio)}`, `DTEND:${orarioUtc(voce.quando.fine)}`]
      : [
          `DTSTART;VALUE=DATE:${giornoIcs(voce.quando.giorno)}`,
          `DTEND;VALUE=DATE:${giornoIcs(aggiungiUnGiorno(voce.quando.giorno))}`,
        ];
  const righe = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Noxa//Noxa//IT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${voce.uid}`,
    `DTSTAMP:${orarioUtc(adesso)}`,
    ...quando,
    `SUMMARY:${testoIcs(voce.titolo)}`,
    ...(voce.luogo ? [`LOCATION:${testoIcs(voce.luogo)}`] : []),
    `DESCRIPTION:${testoIcs(voce.descrizione)}`,
    `URL:${voce.url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return righe.map(piegaRiga).join('\r\n') + '\r\n';
}

function aggiungiUnGiorno(giorno: DataCalendario): DataCalendario {
  const data = new Date(Date.UTC(giorno.anno, giorno.mese - 1, giorno.giorno + 1));
  return { anno: data.getUTCFullYear(), mese: data.getUTCMonth() + 1, giorno: data.getUTCDate() };
}

/** Nome del file: solo lettere, cifre e trattini. */
export function nomeFileIcs(titolo: string): string {
  const base = titolo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${base || 'serata'}.ics`;
}

/**
 * Consegna il file: il foglio di condivisione del telefono quando accetta file (il calendario
 * si sceglie lì), altrimenti lo scaricamento; «annullato» se la persona chiude il foglio.
 */
export async function consegnaIcs(
  testo: string,
  nome: string,
): Promise<'condiviso' | 'scaricato' | 'annullato'> {
  const file = new File([testo], nome, { type: 'text/calendar' });
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'condiviso';
    } catch (errore) {
      if (errore instanceof DOMException && errore.name === 'AbortError') return 'annullato';
      throw errore;
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'scaricato';
}
