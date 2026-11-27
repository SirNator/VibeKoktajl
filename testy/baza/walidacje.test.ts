// Podstawowe reguły zapisane w bazie. Pełne kryteria sprawdzają karty F02 i F06.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bezBledu, daneStartowe, idPoKluczu, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

let konto: KontoTymczasowe;
let rum: string;
let limonka: string;

beforeAll(async () => {
  await daneStartowe();
  konto = await kontoTymczasowe();
  rum = await idPoKluczu('produkty', 'bacardi-carta-blanca');
  limonka = await idPoKluczu('produkty', 'limonka-bez-marki');
});

afterAll(async () => {
  await konto?.usun();
});

describe('pozycje barku', () => {
  it.each([
    ['pojemność spoza listy', () => ({ produkt_id: rum, pojemnosc_ml: 600 })],
    ['produkt w ml bez pojemności', () => ({ produkt_id: rum })],
    ['stan 0', () => ({ produkt_id: rum, pojemnosc_ml: 700, stan: 0 })],
    ['sztuki ze stanem', () => ({ produkt_id: limonka, liczba_sztuk: 2, stan: 100 })],
    ['0 sztuk', () => ({ produkt_id: limonka, liczba_sztuk: 0 })],
    ['21 sztuk', () => ({ produkt_id: limonka, liczba_sztuk: 21 })],
  ])('odrzucają: %s', async (_opis, wiersz) => {
    const { error } = await konto.klient.from('pozycje_barku').insert(wiersz());
    expect(error?.code).toBe('23514');
  });

  it('nowa butelka dostaje stan 100, a drugi taki sam produkt jest odrzucany', async () => {
    const pozycja = bezBledu(
      await konto.klient.from('pozycje_barku').insert({ produkt_id: rum, pojemnosc_ml: 700 }).select('stan').single(),
    );
    expect(pozycja.stan).toBe(100);
    const druga = await konto.klient.from('pozycje_barku').insert({ produkt_id: rum, pojemnosc_ml: 500 });
    expect(druga.error?.code).toBe('23505');
  });
});

describe('profil', () => {
  it('odrzuca imię z samych spacji', async () => {
    const { error } = await konto.klient.from('profile').insert({ imie: '   ' });
    expect(error?.code).toBe('23514');
  });

  it('obcina spacje z brzegów imienia', async () => {
    const profil = bezBledu(await konto.klient.from('profile').insert({ imie: '  Ola  ' }).select('imie').single());
    expect(profil.imie).toBe('Ola');
  });
});
