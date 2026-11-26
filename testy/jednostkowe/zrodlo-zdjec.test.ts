// F03: połączenie z Open Food Facts (na podstawionej funkcji fetch, bez sieci),
// pomniejszanie zdjęć i wybór środowiska importu.
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { przygotujObrazy } from '../../skrypty/import/obrazy.ts';
import { NAGLOWEK_KLIENTA, ODSTEP_MS, openFoodFacts } from '../../skrypty/import/open-food-facts.ts';
import { odmowaSrodowiska, potwierdza } from '../../skrypty/import/srodowisko.ts';

const KOD = '0080000099901';
const ZDJECIE = 'https://images.openfoodfacts.org/images/products/przyklad.400.jpg';

function zrodlo(odpowiedz: () => Response) {
  const zapytania: { adres: string; naglowki: unknown }[] = [];
  const przerwy: number[] = [];
  const klient = openFoodFacts({
    pobierz: (async (adres: string, opcje: RequestInit) => {
      zapytania.push({ adres, naglowki: opcje.headers });
      return odpowiedz();
    }) as typeof fetch,
    czekaj: async (ms) => void przerwy.push(ms),
    teraz: () => 1000,
  });
  return { klient, zapytania, przerwy };
}

const json = (dane: unknown, status = 200) => () =>
  new Response(JSON.stringify(dane), { status, headers: { 'content-type': 'application/json' } });

describe('Open Food Facts', () => {
  it('pyta o kod z zerami i przedstawia się tylko nazwą aplikacji z wersją (DEC-17)', async () => {
    const { klient, zapytania } = zrodlo(json({ status: 1, product: { image_front_url: ZDJECIE } }));
    const produkt = await klient.pobierzPoKodzie(KOD);
    expect(zapytania[0].adres).toContain(`/product/${KOD}.json`);
    expect(zapytania[0].naglowki).toEqual({ 'User-Agent': NAGLOWEK_KLIENTA });
    expect(NAGLOWEK_KLIENTA).toMatch(/^VibeKoktajl\/[\d.]+$/);
    expect(produkt).toMatchObject({ kodKreskowy: KOD, adresZdjecia: ZDJECIE });
  });

  it.each([
    ['odpowiedź 404', json({}, 404)],
    ['status 0', json({ status: 0 })],
  ])('nieznany produkt (%s) daje null', async (_opis, odpowiedz) => {
    await expect(zrodlo(odpowiedz).klient.pobierzPoKodzie(KOD)).resolves.toBeNull();
  });

  it('niedostępna usługa to błąd, żeby import ponowił próbę', async () => {
    await expect(zrodlo(json({}, 503)).klient.pobierzPoKodzie(KOD)).rejects.toThrow('503');
  });

  it('nie przyjmuje adresu zdjęcia spoza serwerów usługi', async () => {
    const obcy = json({ status: 1, product: { image_front_url: 'https://openfoodfacts.org.zly.invalid/a.jpg' } });
    expect((await zrodlo(obcy).klient.pobierzPoKodzie(KOD))?.adresZdjecia).toBeNull();

    const { klient, zapytania } = zrodlo(json({}));
    await expect(klient.pobierzZdjecie('http://images.openfoodfacts.org/a.jpg')).rejects.toThrow();
    await expect(klient.pobierzZdjecie('https://zly.invalid/a.jpg')).rejects.toThrow();
    expect(zapytania).toEqual([]);
  });

  it('pilnuje odstępu między odczytami produktów (limit 15 na minutę)', async () => {
    const { klient, przerwy } = zrodlo(json({ status: 0 }));
    await klient.pobierzPoKodzie(KOD);
    await klient.pobierzPoKodzie(KOD);
    expect(przerwy).toEqual([ODSTEP_MS]);
    expect(ODSTEP_MS).toBeGreaterThanOrEqual(60_000 / 15);
  });

  it('pobiera tylko pliki obrazów', async () => {
    const obraz = () => new Response(new Uint8Array([1, 2, 3]), { headers: { 'content-type': 'image/jpeg' } });
    await expect(zrodlo(obraz).klient.pobierzZdjecie(ZDJECIE)).resolves.toEqual(new Uint8Array([1, 2, 3]));
    await expect(zrodlo(json({})).klient.pobierzZdjecie(ZDJECIE)).rejects.toThrow('To nie jest zdjęcie');
  });
});

describe('pomniejszanie zdjęć (D-A5)', () => {
  const obraz = (width: number, height: number) =>
    sharp({ create: { width, height, channels: 3, background: '#808080' } }).jpeg().toBuffer();

  it('daje WebP o dłuższym boku 160 i 480 px, z zachowaniem proporcji', async () => {
    const { miniatura, widok } = await przygotujObrazy(await obraz(600, 1200));
    await expect(sharp(miniatura).metadata()).resolves.toMatchObject({ format: 'webp', width: 80, height: 160 });
    await expect(sharp(widok).metadata()).resolves.toMatchObject({ format: 'webp', width: 240, height: 480 });
  });

  it('nie powiększa małych zdjęć', async () => {
    const { widok } = await przygotujObrazy(await obraz(100, 50));
    await expect(sharp(widok).metadata()).resolves.toMatchObject({ width: 100, height: 50 });
  });
});

describe('środowisko importu (D-A7)', () => {
  const DEV = 'https://dev.przyklad.invalid';
  const PROD = 'https://prod.przyklad.invalid';

  it('przyjmuje zgodne ustawienia', () => {
    expect(odmowaSrodowiska('dev', 'dev', DEV, PROD)).toBeNull();
    expect(odmowaSrodowiska('prod', 'prod', PROD, DEV)).toBeNull();
    expect(odmowaSrodowiska('dev', 'dev', DEV, undefined)).toBeNull();
  });

  it.each([
    ['dev', 'prod'],
    ['prod', 'dev'],
    ['dev', undefined],
  ] as const)('odmawia, gdy tryb to %s, a SRODOWISKO to %s', (tryb, srodowisko) => {
    expect(odmowaSrodowiska(tryb, srodowisko, DEV, undefined)).toContain('SRODOWISKO');
  });

  it('potwierdzenie: na deweloperskiej także małymi literami, na produkcji tylko dokładne słowo', () => {
    expect(['TAK', 'tak', ' Tak '].map((o) => potwierdza('dev', o))).toEqual([true, true, true]);
    expect(['', 't', 'nie'].map((o) => potwierdza('dev', o))).toEqual([false, false, false]);
    expect(potwierdza('prod', 'PRODUKCJA')).toBe(true);
    expect(['produkcja', 'TAK'].map((o) => potwierdza('prod', o))).toEqual([false, false]);
  });

  it('odmawia, gdy oba pliki wskazują ten sam projekt', () => {
    expect(odmowaSrodowiska('prod', 'prod', `${DEV}/`, DEV.toUpperCase())).toContain('ten sam adres');
  });
});
