// F07: reguły ekranu produktu. Produkty i drinki są wymyślone.
import { describe, expect, it } from 'vitest';
import {
  adresProduktu,
  cechyProduktu,
  mocProduktu,
  pasujaceDrinki,
  type DaneProduktu,
  type IloscWBarku,
} from '../../src/domena/produkt.ts';

const PRODUKT: DaneProduktu = {
  nazwa: 'London Dry Gin',
  marka: 'Marka',
  rodzaj: { klucz: 'gin', nazwa: 'Gin', kategoria: 'mocne_alkohole' },
  opis: 'Opis próbnego produktu.',
  cechySmaku: ['jałowiec'],
  moc: 43.1,
  pochodzenie: 'Szkocja',
  pojemnoscStandardowa: 700,
  zdjecie: null,
  wycofany: false,
  wBarku: null,
  drinki: [],
};

const wiersze = (reszta: Partial<DaneProduktu>) =>
  cechyProduktu({ ...PRODUKT, ...reszta }).map(({ etykieta, wartosc }) => `${etykieta}: ${wartosc}`);
const butelka: IloscWBarku = { pojemnoscMl: 1000, liczbaSztuk: null, stan: 35 };

describe('ilość, moc i pochodzenie', () => {
  it('produkt w ml z barku: pojemność z barku i stan w procentach', () => {
    expect(wiersze({ wBarku: butelka })).toEqual([
      'Pojemność: 1 l',
      'Stan w Twoim barku: 35%',
      'Moc: 43,1% obj.',
      'Pochodzenie: Szkocja',
    ]);
  });

  it('sztuki: liczba bez procentu (DEC-16)', () => {
    const wynik = wiersze({
      rodzaj: { klucz: 'limonka', nazwa: 'Limonka', kategoria: 'inne' },
      pojemnoscStandardowa: 0,
      wBarku: { pojemnoscMl: null, liczbaSztuk: 6, stan: null },
      moc: 0,
      pochodzenie: null,
    });

    expect(wynik).toEqual(['Stan w Twoim barku: 6 szt.', 'Moc: bezalkoholowy']);
  });

  it('rodzaje w opakowaniach mają swoją odmianę', () => {
    const [stan] = wiersze({
      rodzaj: { klucz: 'mieta', nazwa: 'Mięta', kategoria: 'inne' },
      wBarku: { pojemnoscMl: null, liczbaSztuk: 2, stan: null },
    });

    expect(stan).toBe('Stan w Twoim barku: 2 pęczki');
  });

  it('F03-Z7: decyduje to, co zapisano w pozycji, nie dzisiejsza pojemność produktu', () => {
    expect(wiersze({ pojemnoscStandardowa: 0, wBarku: butelka }).slice(0, 2)).toEqual([
      'Pojemność: 1 l',
      'Stan w Twoim barku: 35%',
    ]);
  });

  it('F07-KA4: bez produktu w barku zostaje standardowa butelka i informacja', () => {
    expect(wiersze({})).toEqual([
      'Pojemność: 700 ml (standardowa butelka)',
      'Stan w Twoim barku: nie masz tego produktu',
      'Moc: 43,1% obj.',
      'Pochodzenie: Szkocja',
    ]);
  });

  it('produkt na sztuki, którego nie ma w barku, nie ma pojemności', () => {
    expect(wiersze({ pojemnoscStandardowa: 0, pochodzenie: null })).toEqual([
      'Stan w Twoim barku: nie masz tego produktu',
      'Moc: 43,1% obj.',
    ]);
  });

  it.each([
    [0, 'bezalkoholowy'],
    [11, '11% obj.'],
    [37.5, '37,5% obj.'],
    [44.7, '44,7% obj.'],
  ])('moc %s to „%s”', (moc, wynik) => {
    expect(mocProduktu(moc)).toBe(wynik);
  });
});

describe('pasujące drinki i adres', () => {
  it('każdy drink raz, alfabetycznie po polsku', () => {
    const drinki = [
      { klucz: 'zombie', nazwa: 'Zombie' },
      { klucz: 'lemoniada', nazwa: 'Łyk lata' },
      { klucz: 'zombie', nazwa: 'Zombie' },
      { klucz: 'americano', nazwa: 'Americano' },
    ];

    expect(pasujaceDrinki(drinki).map((d) => d.nazwa)).toEqual(['Americano', 'Łyk lata', 'Zombie']);
  });

  it('adres zawiera tylko klucz produktu', () => {
    expect(adresProduktu('tanqueray-london-dry')).toBe('/produkt/tanqueray-london-dry');
  });
});
