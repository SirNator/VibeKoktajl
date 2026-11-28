// F05: reguły ekranu barku i usuwania. Bez sieci.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { odczytajBarek, usunPozycje } from '../../src/dane/barek.ts';
import {
  ilosc,
  nazwaZMarka,
  niskiStan,
  pojemnosc,
  stanWProcentach,
  sztuki,
  wKategoriach,
  type PozycjaBarku,
} from '../../src/domena/barek.ts';

const POZYCJA: PozycjaBarku = {
  id: '1',
  produktId: 'produkt-1',
  produktKlucz: 'produkt-1',
  nazwa: 'Gin',
  marka: 'Marka',
  wycofany: false,
  rodzaj: { klucz: 'gin', nazwa: 'Gin', kategoria: 'mocne_alkohole' },
  pojemnoscMl: 700,
  liczbaSztuk: null,
  stan: 100,
  dodano: '2026-11-26T10:00:00Z',
};

describe('nazwa z marką', () => {
  it.each([
    ['Tanqueray', 'London Dry Gin', 'Tanqueray London Dry Gin'],
    ['bez marki', 'Limonka', 'Limonka'],
    ['Aperol', 'Aperol Aperitivo', 'Aperol Aperitivo'],
    ['Campari', 'Campari', 'Campari'],
    ['Cin', 'Cinzano', 'Cin Cinzano'],
  ])('%s + %s', (marka, nazwa, wynik) => {
    expect(nazwaZMarka({ marka, nazwa })).toBe(wynik);
  });
});

describe('ilości', () => {
  it.each([
    [200, '200 ml'],
    [700, '700 ml'],
    [1000, '1 l'],
    [1500, '1,5 l'],
  ])('pojemność %i ml', (ml, wynik) => {
    expect(pojemnosc(ml)).toBe(wynik);
  });

  it('sztuki zwykłe i w opakowaniach z polską odmianą', () => {
    expect(sztuki(6, 'limonka')).toBe('6 szt.');
    expect([1, 2, 5, 12].map((n) => sztuki(n, 'mieta'))).toEqual(['1 pęczek', '2 pęczki', '5 pęczków', '12 pęczków']);
    expect([1, 3, 20].map((n) => sztuki(n, 'lod'))).toEqual(['1 worek', '3 worki', '20 worków']);
  });

  it('F03-Z7: decyduje to, co zapisano w pozycji, nie dzisiejsza jednostka rodzaju', () => {
    // Pozycja zapisana w ml pod rodzajem, który później zaczął być liczony w sztukach (i odwrotnie).
    const wMl = { ...POZYCJA, rodzaj: { ...POZYCJA.rodzaj, klucz: 'limonka' } };
    const wSztukach = { ...POZYCJA, pojemnoscMl: null, stan: null, liczbaSztuk: 3 };

    expect([ilosc(wMl), stanWProcentach(wMl)]).toEqual(['700 ml', 100]);
    expect([ilosc(wSztukach), stanWProcentach(wSztukach)]).toEqual(['3 szt.', null]);
  });

  it('próg ostrzeżenia: poniżej 40%', () => {
    expect([39, 40].map(niskiStan)).toEqual([true, false]);
  });
});

describe('kategorie', () => {
  it('w stałej kolejności, bez pustych, od najdawniej dodanej', () => {
    const w = (id: string, kategoria: PozycjaBarku['rodzaj']['kategoria'], dodano: string) => ({
      ...POZYCJA,
      id,
      dodano,
      rodzaj: { ...POZYCJA.rodzaj, kategoria },
    });
    const wynik = wKategoriach([w('a', 'inne', '2'), w('b', 'piwo', '1'), w('c', 'inne', '1')]);

    expect(wynik.map((k) => k.nazwa)).toEqual(['Piwo', 'Inne']);
    expect(wynik[1].pozycje.map((p) => p.id)).toEqual(['c', 'a']);
  });

  it('F05-KA1: wszystkie cztery: mocne alkohole, wino, piwo, inne (F05-Z4)', () => {
    const pozycje = (['inne', 'piwo', 'wino', 'mocne_alkohole'] as const).map((kategoria, i) => ({
      ...POZYCJA,
      id: kategoria,
      dodano: String(i),
      rodzaj: { ...POZYCJA.rodzaj, kategoria },
    }));

    expect(wKategoriach(pozycje).map((k) => k.nazwa)).toEqual(['Mocne alkohole', 'Wino', 'Piwo', 'Inne']);
  });

  it('pusty barek nie ma kategorii', () => {
    expect(wKategoriach([])).toEqual([]);
  });
});

/** Atrapa klienta: każde zapytanie kończy się podaną odpowiedzią albo wyjątkiem. */
function baza(odpowiedz: unknown): SupabaseClient {
  const wynik = () => (odpowiedz instanceof Error ? Promise.reject(odpowiedz) : Promise.resolve(odpowiedz));
  return {
    from: () => ({
      select: wynik,
      delete: () => ({ eq: () => ({ select: wynik }) }),
    }),
  } as unknown as SupabaseClient;
}

describe('odczyt i usuwanie', () => {
  it('błąd odczytu to nie pusty barek', async () => {
    expect(await odczytajBarek(baza({ data: null, error: { code: 'x' } }))).toEqual({ ok: false });
  });

  it('usunięta pozycja i brak pozycji to dwa różne wyniki', async () => {
    expect(await usunPozycje(baza({ data: [{ id: '1' }], error: null }), '1')).toEqual({ ok: true, usunieto: true });
    expect(await usunPozycje(baza({ data: [], error: null }), '1')).toEqual({ ok: true, usunieto: false });
  });

  it.each([
    ['odmowa bazy', { data: null, error: { code: '42501' }, status: 403 }],
    ['wyjątek', new Error('coś poszło źle')],
  ])('%s: komunikat z karty, bez treści błędu', async (_opis, odpowiedz) => {
    expect(await usunPozycje(baza(odpowiedz), '1')).toEqual({
      ok: false,
      blad: 'Nie udało się usunąć produktu. Spróbuj ponownie',
    });
  });

  it('brak sieci: komunikat o połączeniu', async () => {
    expect(await usunPozycje(baza({ data: null, error: { message: 'x' }, status: 0 }), '1')).toEqual({
      ok: false,
      blad: 'Brak połączenia z internetem. VibeKoktajl działa online.',
    });
  });
});
