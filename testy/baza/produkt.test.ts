// F07 na bazie deweloperskiej: odczyt produktu z katalogu i osobne barki (N1). Test niczego nie
// zmienia w treściach ani na kontach tester_a i tester_b.
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { odczytajBarek } from '../../src/dane/barek.ts';
import { odczytajProdukt } from '../../src/dane/produkt.ts';
import { pasujaceDrinki, type DaneProduktu } from '../../src/domena/produkt.ts';
import { administrator, bezBledu, gosc, idPoKluczu, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;

async function odczytaj(klient: SupabaseClient, klucz: string): Promise<DaneProduktu> {
  const wynik = await odczytajProdukt(klient, klucz);
  if (!wynik.ok || !wynik.produkt) throw new Error(`Nie odczytano produktu ${klucz}`);
  return wynik.produkt;
}

beforeAll(async () => {
  [ala, obcy] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
  const [gin, limonka] = await Promise.all(
    ['tanqueray-london-dry', 'limonka-bez-marki'].map((klucz) => idPoKluczu('produkty', klucz)),
  );
  bezBledu(
    await administrator()
      .from('pozycje_barku')
      .insert([
        { wlasciciel: ala.id, produkt_id: gin, pojemnosc_ml: 500, liczba_sztuk: null, stan: 35 },
        { wlasciciel: ala.id, produkt_id: limonka, pojemnosc_ml: null, liczba_sztuk: 6, stan: null },
      ])
      .select('id'),
  );
});

afterAll(async () => {
  await Promise.all([ala?.usun(), obcy?.usun()]);
});

describe('odczyt szczegółów produktu', () => {
  it('daje dane katalogowe, rodzaj, ilość z własnego barku i zdjęcie, które się otwiera', async () => {
    const gin = await odczytaj(ala.klient, 'tanqueray-london-dry');

    expect(gin).toMatchObject({
      nazwa: 'London Dry Gin',
      marka: 'Tanqueray',
      rodzaj: { klucz: 'gin', nazwa: 'Gin', kategoria: 'mocne_alkohole' },
      pochodzenie: 'Szkocja',
      moc: 43.1,
      pojemnoscStandardowa: 700,
      wycofany: false,
      wBarku: { pojemnoscMl: 500, liczbaSztuk: null, stan: 35 },
    });
    expect(gin.opis.length).toBeGreaterThan(0);
    expect(gin.cechySmaku.length).toBeGreaterThan(0);
    expect(gin.zdjecie).toMatch(/\/zdjecia-produktow\/.+\/480\.webp$/);
    expect((await fetch(gin.zdjecie!)).status).toBe(200);
  });

  it('sztuki z barku i produkt bez zdjęcia', async () => {
    const limonka = await odczytaj(ala.klient, 'limonka-bez-marki');

    expect(limonka.wBarku).toEqual({ pojemnoscMl: null, liczbaSztuk: 6, stan: null });
    expect(limonka.zdjecie).toBeNull();
  });

  it('„Pasuje do drinków” to dokładnie przepisy z rodzajem produktu, każdy raz', async () => {
    for (const [klucz, rodzaj] of [
      ['tanqueray-london-dry', 'gin'],
      ['limonka-bez-marki', 'limonka'],
    ]) {
      const wiersze = bezBledu(
        await administrator()
          .from('przepisy')
          .select('klucz, nazwa, skladniki_przepisu!inner ( rodzaje_skladnikow!inner ( klucz ) )')
          .eq('skladniki_przepisu.rodzaje_skladnikow.klucz', rodzaj),
      ) as unknown as { klucz: string; nazwa: string }[];
      const oczekiwane = pasujaceDrinki(wiersze.map((w) => ({ klucz: w.klucz, nazwa: w.nazwa })));

      expect(oczekiwane.length).toBeGreaterThan(0);
      expect((await odczytaj(ala.klient, klucz)).drinki).toEqual(oczekiwane);
    }
  });

  it('F07-KA4: inne konto widzi dane katalogowe bez ilości z cudzego barku (N1)', async () => {
    const wlasny = await odczytaj(ala.klient, 'tanqueray-london-dry');
    const cudzy = await odczytaj(obcy.klient, 'tanqueray-london-dry');

    // Kontrola: właściciel ma ten produkt, więc pusty wynik niżej coś znaczy.
    expect(wlasny.wBarku).not.toBeNull();
    expect(cudzy).toEqual({ ...wlasny, wBarku: null });
    expect(await odczytajBarek(obcy.klient)).toEqual({ ok: true, pozycje: [] });
  });

  it('F07-KA3: nieznanego produktu i dziwnego adresu nie ma', async () => {
    expect(await odczytajProdukt(ala.klient, 'nie-ma-takiego')).toEqual({ ok: true, produkt: null });
    expect(await odczytajProdukt(ala.klient, '../Gin')).toEqual({ ok: true, produkt: null });
  });

  it('gość nie dostaje produktu ani niczyjego barku', async () => {
    expect(await odczytajProdukt(gosc(), 'tanqueray-london-dry')).toEqual({ ok: false });
  });

  it('barek podaje klucz produktu do adresu', async () => {
    const barek = await odczytajBarek(ala.klient);

    expect(barek.ok && barek.pozycje.map((p) => p.produktKlucz).sort()).toEqual([
      'limonka-bez-marki',
      'tanqueray-london-dry',
    ]);
  });
});
