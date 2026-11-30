import { readFile } from 'node:fs/promises';
import {
  ACCOUNT_DI_PROVA,
  EVENTI_DI_PROVA,
  eventoDiProva,
  expect,
  impostaTema,
  LOCALI_DI_PROVA,
  simulaMappe,
  TEMI,
  test,
  verificaAccessibilita,
} from './supporto';

// Iterazione 13 (crescita: scoperta e abitudine): preferenze, ordine per generi, «Nuova»,
// «Sorprendimi», il weekend di Noxa, «Aggiungi al calendario», stati vuoti e i tuoi locali.

const EVENTO = '/evento/?id=00000000-0000-4000-8000-00000000e001';

for (const tema of TEMI) {
  test(`preferenze dopo l'onboarding senza violazioni axe (${tema})`, async ({
    page,
    supabase,
  }) => {
    test.slow();
    await impostaTema(page, tema);
    await page.goto('/preferenze/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Che musica ti piace?' }),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Salta' })).toBeVisible();
    await page.getByRole('button', { name: 'techno' }).click();
    await page.getByRole('button', { name: 'house' }).click();
    await expect(page.getByRole('button', { name: 'techno' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await verificaAccessibilita(page);
    await page.getByRole('button', { name: 'Avanti' }).click();

    await expect(
      page.getByRole('heading', { level: 1, name: 'Da dove parti di solito?' }),
    ).toBeVisible();
    const salvataggi = supabase.chiamate('profili_privati');
    expect(salvataggi).toHaveLength(1);
    expect(salvataggi[0]?.corpo).toEqual({ generi_preferiti: ['techno', 'house'] });
    await page.getByLabel('Comune di partenza').selectOption('Monza');
    await verificaAccessibilita(page);
    await page.getByRole('button', { name: 'Vai a Scopri' }).click();

    await expect(page).toHaveURL(/\/scopri\/$/);
    // R-33: sul dispositivo solo il nome del comune; nella ricerca il suo centro.
    expect(await page.evaluate(() => window.localStorage.getItem('noxa-comune-partenza'))).toBe(
      'Monza',
    );
    await expect(page.getByText('Monza').first()).toBeVisible();
    const ultima = () =>
      supabase.chiamate('cerca_eventi').at(-1)?.corpo as Record<string, unknown> | undefined;
    await expect.poll(() => ultima()?.lat).toBeCloseTo(45.5845, 3);
    expect(ultima()).not.toHaveProperty('raggio_km');
    expect(supabase.chiamate('profili_privati')).toHaveLength(1);
  });
}

test('le domande si saltano senza salvare nulla', async ({ page, supabase }) => {
  await page.goto('/preferenze/');
  await page.getByRole('button', { name: 'Salta' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Da dove parti di solito?' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Salta' }).click();
  await expect(page).toHaveURL(/\/scopri\/$/);
  expect(supabase.chiamate('profili_privati')).toHaveLength(0);
  expect(await page.evaluate(() => window.localStorage.getItem('noxa-comune-partenza'))).toBeNull();
});

test.describe('chi non ha finito l’onboarding', () => {
  test.use({ account: { ...ACCOUNT_DI_PROVA, onboarding_completato: false } });
  test('torna prima all’onboarding di sicurezza', async ({ page }) => {
    await page.goto('/preferenze/');
    await expect(page).toHaveURL(/\/sicurezza\/$/);
  });
});

test('Scopri mette prima le serate dei generi preferiti e lo dice', async ({ page, supabase }) => {
  supabase.generiPreferiti = ['reggaeton'];
  await page.goto('/scopri/');
  await expect(page.getByText('Prima le serate dei tuoi generi.')).toBeVisible();
  // Stasera: «Bassi Lunghi» (hip hop, reggaeton) passa in evidenza davanti a «Notte Ferrovia».
  const stasera = page
    .locator('section')
    .filter({ has: page.locator('.in-evidenza') })
    .first();
  await expect(stasera.locator('.in-evidenza')).toContainText('Bassi Lunghi');
  await page.getByRole('link', { name: 'Cambia' }).click();
  await expect(page).toHaveURL(/\/profilo\/preferenze\/$/);
});

test('«Nuova» sulle serate pubblicate dopo l’ultima visita, solo dalla seconda visita', async ({
  page,
  supabase,
}) => {
  const adesso = new Date().toISOString();
  supabase.rispondi('cerca_eventi', {
    stato: 200,
    corpo: [
      eventoDiProva({
        id: '00000000-0000-4000-8000-00000000e001',
        titolo: 'Notte Ferrovia',
        locale: LOCALI_DI_PROVA.binario,
        inizio: '23:00',
        pubblicato: adesso,
      }),
      eventoDiProva({
        id: '00000000-0000-4000-8000-00000000e002',
        titolo: 'Open Decks',
        locale: LOCALI_DI_PROVA.lambro,
        inizio: '23:30',
      }),
    ],
  });
  await page.goto('/scopri/');
  await expect(page.getByRole('link', { name: /Notte Ferrovia/ })).toBeVisible();
  await expect(page.getByText('Nuova')).toHaveCount(0);

  // Visita precedente di ieri, in una scheda nuova.
  await page.evaluate(() => {
    window.localStorage.setItem('noxa-ultima-visita-scopri', String(Date.now() - 86_400_000));
    window.sessionStorage.removeItem('noxa-riferimento-novita');
  });
  await page.reload();
  await expect(page.getByRole('link', { name: /Notte Ferrovia.*Nuova/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Open Decks.*Nuova/ })).toHaveCount(0);
  await expect(page.getByText('Nuova', { exact: true })).toHaveCount(1);
});

test('«Sorprendimi» apre una serata a caso tra quelle in elenco', async ({ page }) => {
  await page.goto('/scopri/');
  await expect(page.getByRole('link', { name: /Notte Ferrovia/ })).toBeVisible();
  await page.getByRole('button', { name: /Sorprendimi/ }).click();
  await expect(page).toHaveURL(/\/evento\/\?id=/);
  const id = new URL(page.url()).searchParams.get('id');
  expect(EVENTI_DI_PROVA.map((evento) => evento.id)).toContain(id);
});

test('«Sorprendimi» è spento senza serate', async ({ page, supabase }) => {
  supabase.rispondi('cerca_eventi', { stato: 200, corpo: [] });
  await page.goto('/scopri/');
  await expect(page.getByRole('button', { name: /Sorprendimi/ })).toBeDisabled();
});

for (const tema of TEMI) {
  test(`il weekend di Noxa con la notifica facoltativa, senza violazioni axe (${tema})`, async ({
    page,
    supabase,
  }) => {
    test.slow();
    await impostaTema(page, tema);
    supabase.generiPreferiti = ['techno'];
    await page.goto('/scopri/');
    await page.getByRole('link', { name: /Il weekend di Noxa/ }).click();
    await expect(page).toHaveURL(/\/scopri\/weekend\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Il weekend di Noxa' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Notte Ferrovia/ })).toBeVisible();
    const notifica = page.getByRole('switch', { name: 'Avvisami il giovedì alle 18' });
    // R-43: disattivata di default.
    await expect(notifica).toHaveAttribute('aria-checked', 'false');
    await verificaAccessibilita(page);
    await notifica.click();
    await expect(page.getByText('Ti avvisiamo giovedì alle 18')).toBeVisible();
    expect(supabase.chiamate('profili_privati').at(-1)?.corpo).toEqual({ notifica_weekend: true });
    await expect(notifica).toHaveAttribute('aria-checked', 'true');
  });
}

test('il weekend vuoto lo dice e porta a tutte le serate', async ({ page, supabase }) => {
  supabase.rispondi('cerca_eventi', { stato: 200, corpo: [] });
  await page.goto('/scopri/weekend/');
  await expect(page.getByText('Ancora nessuna serata nel weekend')).toBeVisible();
  await page.getByRole('button', { name: 'Tutte le serate del weekend' }).click();
  await expect(page).toHaveURL(/\/scopri\/$/);
  await expect(page.getByRole('radio', { name: 'Weekend' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('errore del weekend con «Riprova»', async ({ page, supabase }) => {
  supabase.rispondi('cerca_eventi', { stato: 500, corpo: { message: 'errore' } });
  await page.goto('/scopri/weekend/');
  await expect(page.getByRole('alert').filter({ hasText: 'Riprova' })).toBeVisible();
  supabase.rispondi('cerca_eventi', { stato: 200, corpo: EVENTI_DI_PROVA });
  await page.getByRole('button', { name: 'Riprova' }).click();
  await expect(page.getByRole('link', { name: /Notte Ferrovia/ })).toBeVisible();
});

test('«Aggiungi al calendario» crea il file sul dispositivo dopo «Mi interessa»', async ({
  page,
  supabase,
}) => {
  // Senza il foglio di condivisione il file si scarica.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
  });
  await page.goto(EVENTO);
  await expect(page.getByRole('button', { name: 'Aggiungi al calendario' })).toHaveCount(0);
  supabase.partecipazione = { stato: 'interessato', visibile: true };
  await page.reload();
  const scaricamento = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Aggiungi al calendario' }).click();
  const file = await scaricamento;
  expect(file.suggestedFilename()).toBe('notte-ferrovia.ics');
  const testo = await readFile((await file.path())!, 'utf8');
  expect(testo).toContain('SUMMARY:Notte Ferrovia');
  expect(testo).toContain('LOCATION:Club Binario 7\\, Via dei Cantieri 12\\, Monza');
  expect(testo).toContain('/evento/?id=00000000-0000-4000-8000-00000000e001');
  // Nessun dato di altre persone (gli amici del dettaglio).
  expect(testo).not.toMatch(/Marco|Sara|marco\.brivio/);
});

for (const tema of TEMI) {
  test(`preferenze in Profilo senza violazioni axe (${tema})`, async ({ page, supabase }) => {
    test.slow();
    await impostaTema(page, tema);
    supabase.generiPreferiti = ['techno'];
    await page.goto('/profilo/');
    await page.getByRole('link', { name: /Preferenze/ }).click();
    await expect(page).toHaveURL(/\/profilo\/preferenze\/$/);
    await expect(page.getByRole('button', { name: 'techno' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await verificaAccessibilita(page);
    await page.getByRole('button', { name: 'indie' }).click();
    await expect(page.getByText('Preferenze salvate')).toBeVisible();
    expect(supabase.chiamate('profili_privati').at(-1)?.corpo).toEqual({
      generi_preferiti: ['techno', 'indie'],
    });
    await page.getByLabel('Comune di partenza').selectOption('Desio');
    expect(await page.evaluate(() => window.localStorage.getItem('noxa-comune-partenza'))).toBe(
      'Desio',
    );
    await page.getByLabel('Comune di partenza').selectOption('Nessuno');
    expect(
      await page.evaluate(() => window.localStorage.getItem('noxa-comune-partenza')),
    ).toBeNull();
  });
}

test('stati vuoti con un’azione: amici e diario', async ({ page, supabase }) => {
  supabase.amicizie = [];
  await page.goto('/amici/');
  await expect(page.getByText('Non hai ancora amici su Noxa')).toBeVisible();
  await page.getByRole('link', { name: 'Mostra il tuo codice' }).click();
  await expect(page).toHaveURL(/\/amici\/codice\/$/);
  await page.goto('/ricorda/');
  await expect(page.getByText('Il tuo diario è vuoto')).toBeVisible();
  await expect(page.getByText(/«Ero a questo evento»/)).toBeVisible();
  await page.getByRole('link', { name: 'Trova una serata' }).click();
  await expect(page).toHaveURL(/\/scopri\/$/);
});

for (const tema of TEMI) {
  test(`i tuoi locali sulla mappa con l'elenco, senza violazioni axe (${tema})`, async ({
    page,
    supabase,
  }) => {
    test.slow();
    await impostaTema(page, tema);
    await simulaMappe(page);
    supabase.localiDiario = [
      {
        locale_id: LOCALI_DI_PROVA.binario.id,
        nome: LOCALI_DI_PROVA.binario.nome,
        comune: LOCALI_DI_PROVA.binario.comune,
        lat: LOCALI_DI_PROVA.binario.lat,
        lon: LOCALI_DI_PROVA.binario.lon,
        serate: 3,
        ultima_serata: '2026-11-14',
      },
      {
        locale_id: LOCALI_DI_PROVA.ventuno.id,
        nome: LOCALI_DI_PROVA.ventuno.nome,
        comune: LOCALI_DI_PROVA.ventuno.comune,
        lat: LOCALI_DI_PROVA.ventuno.lat,
        lon: LOCALI_DI_PROVA.ventuno.lon,
        serate: 1,
        ultima_serata: '2026-10-03',
      },
    ];
    await page.goto('/ricorda/');
    await page.getByRole('link', { name: /I tuoi locali sulla mappa/ }).click();
    await expect(page).toHaveURL(/\/ricorda\/locali\/$/);
    await expect(page.getByRole('region', { name: /Mappa dei tuoi locali/ })).toBeVisible();
    // La mappa inquadra tutti i locali dopo il caricamento.
    await expect(page.getByRole('button', { name: 'Sala Ventuno, 1 serata' })).toBeVisible({
      timeout: 15_000,
    });
    const elenco = page.getByRole('list').last();
    await expect(elenco).toContainText('Club Binario 7 · Monza');
    await expect(elenco).toContainText('3 serate · l’ultima sabato 14.11.2026');
    await verificaAccessibilita(page);
    await page.getByRole('button', { name: 'Vai all’elenco' }).click();
    await expect(page.getByRole('heading', { name: 'Elenco dei locali' })).toBeFocused();
  });
}

test('i tuoi locali: stato vuoto', async ({ page }) => {
  await page.goto('/ricorda/locali/');
  await expect(page.getByText('Ancora nessun locale')).toBeVisible();
});
