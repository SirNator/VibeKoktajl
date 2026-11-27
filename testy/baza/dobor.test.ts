// F08 na bazie deweloperskiej: odczyt danych do doboru z prawdziwymi treściami i N1 (każdy
// dostaje tylko swój barek). Zapisy idą tylko na konta tymczasowe.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { odczytajDaneDoboru } from '../../src/dane/dobor.ts';
import { dobierz, type DaneDoboru } from '../../src/domena/dobor.ts';
import { BEZ_WYBORU } from '../../src/domena/wybory.ts';
import { administrator, bezBledu, gosc, idPoKluczu, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;
let dane: DaneDoboru;

async function odczytaj(konto: KontoTymczasowe): Promise<DaneDoboru> {
  const odczyt = await odczytajDaneDoboru(konto.klient);
  if (!odczyt.ok) throw new Error('Nie odczytano danych do doboru');
  return odczyt.dane;
}

beforeAll(async () => {
  [ala, obcy] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
  const [rum, limonka] = await Promise.all(
    ['havana-club-7', 'limonka-bez-marki'].map((klucz) => idPoKluczu('produkty', klucz)),
  );
  bezBledu(
    await administrator()
      .from('pozycje_barku')
      .insert([
        { wlasciciel: ala.id, produkt_id: rum, pojemnosc_ml: 700, liczba_sztuk: null, stan: 40 },
        { wlasciciel: ala.id, produkt_id: limonka, pojemnosc_ml: null, liczba_sztuk: 6, stan: null },
      ])
      .select('id'),
  );
  dane = await odczytaj(ala);
});

afterAll(async () => {
  await Promise.all([ala?.usun(), obcy?.usun()]);
});

describe('odczyt danych do doboru', () => {
  it('daje okazje w kolejności i przepisy ze składnikami, okazjami i smakiem', () => {
    expect(dane.okazje.map((o) => o.klucz)).toEqual([
      'urodziny',
      'swieta',
      'letni-wieczor',
      'wieczor-filmowy',
      'randka',
      'impreza-ze-znajomymi',
    ]);
    expect(dane.przepisy.length).toBeGreaterThanOrEqual(40);
    const mojito = dane.przepisy.find((p) => p.klucz === 'mojito')!;
    expect(mojito).toMatchObject({ nazwa: 'Mojito', moc: 'sredni' });
    expect(mojito.profileSmaku.length).toBeGreaterThan(0);
    expect(mojito.okazje.length).toBeGreaterThan(0);
    expect(mojito.skladniki).toContainEqual({ rodzaj: 'rum-bialy', ilosc: expect.any(Number), jednostka: 'ml' });
  });

  it('F09: daje dane kart: opis, sposób podania, obraz do pobrania i nazwy rodzajów', async () => {
    const odczyt = await odczytajDaneDoboru(ala.klient);
    if (!odczyt.ok) throw new Error('Nie odczytano danych do doboru');
    const { drinki, nazwyRodzajow, przepisy } = odczyt.dane;

    for (const przepis of przepisy) {
      expect(drinki[przepis.klucz].opis, przepis.klucz).not.toBe('');
      expect(drinki[przepis.klucz].sposobPodania, przepis.klucz).not.toBe('');
      for (const { rodzaj } of przepis.skladniki) expect(nazwyRodzajow[rodzaj], rodzaj).toBeTruthy();
    }
    expect(nazwyRodzajow['rum-bialy']).toBe('Rum biały');
    // Rum jako baza stoi na początku listy składników.
    expect(przepisy.find((p) => p.klucz === 'mojito')!.skladniki[0].rodzaj).toBe('rum-bialy');

    const obraz = await fetch(drinki.mojito.obraz!);
    expect(obraz.status).toBe(200);
    expect(obraz.headers.get('content-type')).toBe('image/webp');
  });

  it('daje własny barek z rodzajem i oznaczeniem alkoholu', () => {
    expect([...dane.barek].sort((a, b) => a.rodzaj.localeCompare(b.rodzaj))).toEqual([
      { rodzaj: 'limonka', nazwaRodzaju: 'Limonka', alkohol: false, pojemnoscMl: null, liczbaSztuk: 6, stan: null },
      { rodzaj: 'rum-ciemny', nazwaRodzaju: 'Rum ciemny', alkohol: true, pojemnoscMl: 700, liczbaSztuk: null, stan: 40 },
    ]);
  });

  it('N1: drugie konto nie dostaje cudzego barku, a gość niczego', async () => {
    expect((await odczytaj(obcy)).barek).toEqual([]);
    expect(await odczytajDaneDoboru(gosc())).toEqual({ ok: false });
  });
});

describe('dobór na prawdziwych treściach (kroki z „Jak sprawdzić ręcznie”)', () => {
  it('F08-KA1: „Letni wieczór” daje co najmniej 5 przepisów z tą okazją', () => {
    const { propozycje } = dobierz({ ...BEZ_WYBORU, okazja: 'letni-wieczor' }, dane);

    expect(propozycje.length).toBeGreaterThanOrEqual(5);
    expect(propozycje.every((p) => !p.podobny && p.przepis.okazje.includes('letni-wieczor'))).toBe(true);
  });

  it('„wieczór filmowy ze Star Wars” daje propozycje filmowe', () => {
    const wynik = dobierz({ ...BEZ_WYBORU, opis: 'wieczór filmowy ze Star Wars' }, dane);

    expect(wynik.okazja).toBe('wieczor-filmowy');
    expect(wynik.propozycje.every((p) => p.przepis.okazje.includes('wieczor-filmowy'))).toBe(true);
  });

  it('F08-KA4: przy bazie „ciemny rum” każdy wynik go zawiera', () => {
    const { propozycje } = dobierz({ ...BEZ_WYBORU, baza: 'rum-ciemny' }, dane);

    expect(propozycje.length).toBeGreaterThan(0);
    expect(propozycje.every((p) => p.przepis.skladniki.some((s) => s.rodzaj === 'rum-ciemny'))).toBe(true);
  });
});
