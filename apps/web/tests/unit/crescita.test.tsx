import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RigaEvento, SchedaEvidenza, type DatiSchedaEvento } from '@/components/ui/SchedaEvento';
import { testoPush } from '../../../../supabase/functions/_shared/testi_push';
import { linkNotifica, testoNotifica } from '@/features/notifiche/testo';
import { leggiComunePartenza, salvaComunePartenza } from '@/features/preferenze/comunePartenza';
import { voceCalendarioSerata } from '@/features/gruppi/DettaglioSerata';
import { voceCalendarioEvento } from '@/features/scopri/DettaglioEvento';
import {
  dimenticaFiltri,
  FILTRI_INIZIALI,
  filtriDiPartenza,
  leggiFiltriSalvati,
  salvaFiltri,
} from '@/features/scopri/filtri';
import {
  eNuova,
  ordinaPerPreferiti,
  riferimentoNovita,
  sceltaACaso,
} from '@/features/scopri/novita';
import { MASSIMO_WEEKEND, sceltaWeekend } from '@/features/scopri/weekend';
import { DOMINIO, disegnaScheda, type Colori } from '@/features/ricorda/disegno';
import type { DatiRiepilogo } from '@/features/ricorda/api-anno';
import type { SchedaWrapped } from '@/features/ricorda/schede';
import { fileIcs, nomeFileIcs, piegaRiga, testoIcs } from '@/lib/calendario';

// Test dell'iterazione 13: preferenze, «Nuova», «Sorprendimi», weekend, calendario e Wrapped.

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('comune di partenza (R-33: solo sul dispositivo)', () => {
  it('si salva solo un comune dell’elenco', () => {
    salvaComunePartenza('Monza');
    expect(leggiComunePartenza()).toBe('Monza');
    salvaComunePartenza('Via Roma 12, Monza');
    expect(leggiComunePartenza()).toBeNull();
    expect(window.localStorage.getItem('noxa-comune-partenza')).toBeNull();
  });

  it('una scheda nuova misura le distanze dal comune senza escludere serate', () => {
    expect(filtriDiPartenza()).toEqual(FILTRI_INIZIALI);
    salvaComunePartenza('Desio');
    expect(filtriDiPartenza()).toEqual({
      ...FILTRI_INIZIALI,
      dove: { tipo: 'comune', comune: 'Desio' },
    });
    expect(leggiFiltriSalvati().distanzaKm).toBeNull();
  });

  it('i filtri della scheda vincono finché non si cambiano le preferenze', () => {
    salvaComunePartenza('Desio');
    salvaFiltri({ ...FILTRI_INIZIALI, dove: { tipo: 'ovunque' } });
    expect(leggiFiltriSalvati().dove).toEqual({ tipo: 'ovunque' });
    dimenticaFiltri();
    expect(leggiFiltriSalvati().dove).toEqual({ tipo: 'comune', comune: 'Desio' });
  });

  it('nessuna coordinata finisce sul dispositivo', () => {
    salvaComunePartenza('Monza');
    salvaFiltri(leggiFiltriSalvati());
    const tutto = JSON.stringify({ ...window.localStorage, ...window.sessionStorage });
    expect(tutto).not.toMatch(/lat|lon|45\.\d|9\.\d/);
  });
});

describe('«Nuova»: ultima visita solo sul dispositivo', () => {
  it('alla prima visita nessuna serata è nuova', () => {
    expect(riferimentoNovita(1_000)).toBeNull();
    expect(eNuova('2026-11-30T10:00:00Z', null)).toBe(false);
  });

  it('il riferimento è la visita precedente e resta fermo nella scheda', () => {
    window.localStorage.setItem('noxa-ultima-visita-scopri', '1000');
    expect(riferimentoNovita(5_000)).toBe(1000);
    expect(window.localStorage.getItem('noxa-ultima-visita-scopri')).toBe('5000');
    // Si torna all'elenco nella stessa scheda: le etichette restano.
    expect(riferimentoNovita(9_000)).toBe(1000);
  });

  it('nuova solo se pubblicata dopo il riferimento', () => {
    const riferimento = Date.parse('2026-11-28T12:00:00Z');
    expect(eNuova('2026-11-29T08:00:00Z', riferimento)).toBe(true);
    expect(eNuova('2026-11-27T08:00:00Z', riferimento)).toBe(false);
    expect(eNuova(null, riferimento)).toBe(false);
    expect(eNuova('non è una data', riferimento)).toBe(false);
  });

  it('un valore guasto sul dispositivo vale come prima visita', () => {
    window.localStorage.setItem('noxa-ultima-visita-scopri', 'ieri');
    expect(riferimentoNovita(5_000)).toBeNull();
  });
});

const ev = (
  id: string,
  data: string,
  generi: string[],
  altro: Partial<{
    stato: string;
    locale_id: string;
    amici_partecipano: number;
    amici_interessati: number;
    inizio: string;
  }> = {},
) => ({
  id,
  data_serata: data,
  generi_evento: generi,
  stato: altro.stato ?? 'pubblicato',
  locale_id: altro.locale_id ?? `locale-${id}`,
  amici_partecipano: altro.amici_partecipano ?? 0,
  amici_interessati: altro.amici_interessati ?? 0,
  inizio: altro.inizio ?? `${data}T21:00:00+00:00`,
});

describe('ordine per i generi preferiti', () => {
  const eventi = [
    ev('a', '2026-12-04', ['house']),
    ev('b', '2026-12-04', ['techno']),
    ev('c', '2026-12-04', ['indie', 'techno']),
    ev('d', '2026-12-05', ['latino']),
    ev('e', '2026-12-05', ['techno']),
  ];

  it('dentro ogni serata prima i preferiti, l’orario resta tra pari', () => {
    expect(ordinaPerPreferiti(eventi, ['techno']).map((e) => e.id)).toEqual([
      'b',
      'c',
      'a',
      'e',
      'd',
    ]);
  });

  it('senza preferiti l’ordine non cambia', () => {
    expect(ordinaPerPreferiti(eventi, []).map((e) => e.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});

describe('«Sorprendimi»', () => {
  it('sceglie solo tra le serate non annullate', () => {
    const eventi = [ev('a', '2026-12-04', [], { stato: 'annullato' }), ev('b', '2026-12-04', [])];
    for (const caso of [0, 0.4, 0.99]) expect(sceltaACaso(eventi, () => caso)?.id).toBe('b');
  });

  it('copre tutte le serate e non esce dai limiti', () => {
    const eventi = ['a', 'b', 'c'].map((id) => ev(id, '2026-12-04', []));
    expect(sceltaACaso(eventi, () => 0)?.id).toBe('a');
    expect(sceltaACaso(eventi, () => 0.5)?.id).toBe('b');
    expect(sceltaACaso(eventi, () => 0.9999)?.id).toBe('c');
    expect(sceltaACaso(eventi, () => 1)?.id).toBe('c');
    expect(sceltaACaso([], () => 0)).toBeNull();
  });

  it('di base usa il generatore del sistema', () => {
    const eventi = ['a', 'b', 'c'].map((id) => ev(id, '2026-12-04', []));
    expect(['a', 'b', 'c']).toContain(sceltaACaso(eventi)?.id);
  });
});

describe('il weekend di Noxa', () => {
  it('al massimo 8 serate, 2 per locale, in ordine di orario', () => {
    const eventi = Array.from({ length: 14 }, (_, i) =>
      ev(`e${String(i).padStart(2, '0')}`, '2026-12-05', ['house'], {
        locale_id: `l${i % 5}`,
        inizio: `2026-12-05T${String(10 + i).padStart(2, '0')}:00:00+00:00`,
      }),
    );
    const scelte = sceltaWeekend(eventi, []);
    expect(scelte).toHaveLength(MASSIMO_WEEKEND);
    const perLocale = new Map<string, number>();
    for (const e of scelte) perLocale.set(e.locale_id, (perLocale.get(e.locale_id) ?? 0) + 1);
    expect(Math.max(...perLocale.values())).toBeLessThanOrEqual(2);
    expect(scelte.map((e) => e.inizio)).toEqual([...scelte.map((e) => e.inizio)].sort());
  });

  it('prima i generi preferiti, poi le serate con amici, mai le annullate', () => {
    const eventi = [
      ev('tardi-techno', '2026-12-05', ['techno'], { inizio: '2026-12-05T23:00:00+00:00' }),
      ev('amici', '2026-12-04', ['house'], { amici_interessati: 1 }),
      ev('altro', '2026-12-04', ['latino']),
      ev('annullata', '2026-12-04', ['techno'], { stato: 'annullato' }),
    ];
    const scelte = sceltaWeekend(eventi, ['techno']);
    // Stesso orario: si ordina per identificativo.
    expect(scelte.map((e) => e.id)).toEqual(['altro', 'amici', 'tardi-techno']);
  });

  it('i preferiti battono le serate con amici quando i posti finiscono', () => {
    const molti = Array.from({ length: 10 }, (_, i) =>
      ev(`amici${i}`, '2026-12-04', ['house'], { amici_partecipano: 1 }),
    );
    const scelte = sceltaWeekend([...molti, ev('pref', '2026-12-06', ['techno'])], ['techno']);
    expect(scelte.map((e) => e.id)).toContain('pref');
  });
});

describe('notifica del weekend (F-22, R-43)', () => {
  it('testo di sistema senza nomi né numeri di amici', () => {
    const testo = testoPush('weekend_pronto', { settimana: '2026-W49', nome: 'Giulia' });
    expect(testo).not.toBeNull();
    expect(JSON.stringify(testo)).not.toMatch(/Giulia|\d/);
  });

  it('nell’app porta alla pagina del weekend', () => {
    expect(linkNotifica('weekend_pronto', {})).toBe('/scopri/weekend/');
    expect(testoNotifica('weekend_pronto', {}).titolo).toMatch(/weekend/);
  });
});

describe('«Aggiungi al calendario»', () => {
  const adesso = new Date('2026-11-30T10:00:00Z');

  it('genera un evento con orari in UTC, luogo e link alla pagina', () => {
    const voce = voceCalendarioEvento({
      id: '00000000-0000-4000-8000-00000000e001',
      titolo: 'Notte Ferrovia',
      inizio: '2026-12-05T22:00:00Z',
      fine: null,
      locale_nome: 'Binario 7',
      locale_indirizzo: 'Via Ferrovia 7',
      locale_comune: 'Monza',
    });
    const ics = fileIcs(voce, adesso);
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('UID:evento-00000000-0000-4000-8000-00000000e001@noxanight.it');
    expect(ics).toContain('DTSTART:20261205T220000Z');
    expect(ics).toContain('DTEND:20261206T040000Z');
    expect(ics).toContain('LOCATION:Binario 7\\, Via Ferrovia 7\\, Monza');
    expect(ics).toContain('/evento/?id=00000000-0000-4000-8000-00000000e001');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    for (const riga of ics.split('\r\n'))
      expect(new TextEncoder().encode(riga).length).toBeLessThanOrEqual(75);
  });

  it('la serata di gruppo non porta nomi, titoli o luoghi scritti dai membri', () => {
    const voce = voceCalendarioSerata({
      id: '00000000-0000-4000-8000-0000000000a1',
      data_serata: '2026-12-12',
      ora_ritrovo: null,
      evento: null,
    });
    const ics = fileIcs(voce, adesso);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261212');
    expect(ics).toContain('DTEND;VALUE=DATE:20261213');
    expect(ics).toContain('SUMMARY:Serata di gruppo');
    expect(ics).not.toContain('LOCATION');
    expect(ics).toContain('/serata/?id=00000000-0000-4000-8000-0000000000a1');
  });

  it('con l’ora del ritrovo la serata libera ha un orario', () => {
    const ics = fileIcs(
      voceCalendarioSerata({
        id: '00000000-0000-4000-8000-0000000000a2',
        data_serata: '2026-12-31',
        ora_ritrovo: '22:30:00',
        evento: null,
      }),
      adesso,
    );
    expect(ics).toMatch(/DTSTART:20261231T\d{6}Z/);
    expect(ics).toMatch(/DTEND:2027010\dT\d{6}Z/);
  });

  it('protegge i caratteri speciali e piega le righe lunghe', () => {
    expect(testoIcs('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne');
    const lunga = `SUMMARY:${'è'.repeat(60)}`;
    const piegata = piegaRiga(lunga);
    for (const parte of piegata.split('\r\n'))
      expect(new TextEncoder().encode(parte).length).toBeLessThanOrEqual(75);
    expect(
      piegata
        .split('\r\n')
        .slice(1)
        .every((parte) => parte.startsWith(' ')),
    ).toBe(true);
    expect(piegata.replaceAll('\r\n ', '')).toBe(lunga);
  });

  it('il nome del file è pulito', () => {
    expect(nomeFileIcs('Notte Ferrovia · Città!')).toBe('notte-ferrovia-citta.ics');
    expect(nomeFileIcs('···')).toBe('serata.ics');
  });
});

describe('scheda «Nuova»', () => {
  const dati: DatiSchedaEvento = {
    href: '/evento/?id=1',
    nome: 'Notte Ferrovia, Nuova',
    titolo: 'Notte Ferrovia',
    locale: 'Binario 7',
    comune: 'Monza',
    quando: 'sab 05.12 · 23:00 → 05:00',
    ora: '23:00',
    orario: '23:00 → 05:00',
    eta: '18+',
    generi: ['techno'],
    meta: [],
    nuova: true,
    copertina: {
      tipo: 'tipografica',
      alt: '',
      generata: { seme: 'notte-ferrovia', famiglia: 'accento' },
    },
  };

  it('mostra l’etichetta nella riga e nella scheda in evidenza', () => {
    const { unmount } = render(<RigaEvento dati={dati} />);
    expect(screen.getByText('Nuova')).toBeTruthy();
    unmount();
    render(<SchedaEvidenza dati={dati} />);
    expect(screen.getByText('Nuova')).toBeTruthy();
  });

  it('una serata annullata non è mai «Nuova»', () => {
    render(<RigaEvento dati={{ ...dati, annullato: true }} />);
    expect(screen.queryByText('Nuova')).toBeNull();
    fireEvent.focus(screen.getByRole('link'));
  });
});

describe('dominio nel Wrapped (R-42)', () => {
  const colori: Colori = {
    sfondo: '#000000',
    superficie: '#222222',
    accento: '#3ee0cf',
    accentoTenue: '#0d3632',
    accentoTesto: '#3ee0cf',
    testo: '#ffffff',
    suAccento: '#000000',
  };

  function testiDisegnati(scheda: SchedaWrapped): string[] {
    const scritti: string[] = [];
    const ctx = new Proxy(
      {},
      {
        get: (_bersaglio, proprieta) => {
          if (proprieta === 'fillText') return (testo: string) => scritti.push(testo);
          if (proprieta === 'measureText') return (testo: string) => ({ width: testo.length * 10 });
          return () => undefined;
        },
        set: () => true,
      },
    ) as CanvasRenderingContext2D;
    disegnaScheda(ctx, {
      dati: { anno: 2026, serate: 12 } as unknown as DatiRiepilogo,
      scheda,
      indice: 0,
      totale: 3,
      colori,
      nomiBadge: new Map(),
    });
    return scritti;
  }

  it('il dominio è scritto come testo accanto al marchio, senza link né indirizzi', () => {
    for (const tipo of ['copertina', 'chiusura'] as const) {
      const scritti = testiDisegnati({ tipo, fondo: 'sfondo' } as unknown as SchedaWrapped);
      expect(scritti, tipo).toContain(DOMINIO);
      expect(scritti.join(' '), tipo).not.toMatch(/https?:|www\.|@|\?/);
    }
    expect(DOMINIO).toBe('noxanight.it');
  });
});
