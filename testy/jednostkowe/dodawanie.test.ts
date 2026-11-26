// F06: reguły dodawania do barku i odczytu listy produktów. Bez sieci.
import { readFileSync, readdirSync } from 'node:fs';
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { dodajPozycje } from '../../src/dane/barek.ts';
import { odczytajKatalog } from '../../src/dane/katalog.ts';
import {
  KATEGORIE,
  POJEMNOSCI,
  domyslnaIlosc,
  nowaPozycja,
  opcjeIlosci,
  produktyKategorii,
  type ProduktKatalogu,
} from '../../src/domena/barek.ts';

const produkt = (reszta: Partial<ProduktKatalogu> = {}): ProduktKatalogu => ({
  id: 'p1',
  nazwa: 'Rum ciemny',
  marka: 'Marka',
  pojemnoscStandardowa: 700,
  rodzaj: { klucz: 'rum-ciemny', kategoria: 'mocne_alkohole', jednostka: 'ml' },
  ...reszta,
});

const sztukowy = (klucz: string) =>
  produkt({ pojemnoscStandardowa: 0, rodzaj: { klucz, kategoria: 'inne', jednostka: 'szt' } });

describe('pojemności i ilości (A18)', () => {
  it('listy dla kategorii', () => {
    expect(POJEMNOSCI).toEqual({
      mocne_alkohole: [200, 500, 700, 1000],
      wino: [375, 750, 1500],
      piwo: [330, 500],
      inne: [200, 250, 330, 500, 1000, 1500],
    });
  });

  it('F06-KA5: baza (ostatnia wersja funkcji w migracjach) sprawdza te same listy co formularz', () => {
    const katalog = new URL('../../supabase/migrations/', import.meta.url);
    const wersje = readdirSync(katalog)
      .sort()
      .map((nazwa) => readFileSync(new URL(nazwa, katalog), 'utf8'))
      .filter((sql) => /create (or replace )?function public\.sprawdz_pozycje_barku/.test(sql));
    const ostatnia = wersje.at(-1)!;

    const wBazie = Object.fromEntries(
      [...ostatnia.matchAll(/when '(\w+)' then new\.pojemnosc_ml in \(([\d, ]+)\)/g)].map(([, kategoria, lista]) => [
        kategoria,
        lista.split(',').map(Number),
      ]),
    );

    expect(Object.keys(wBazie)).toEqual(KATEGORIE.map((k) => k.id));
    expect(wBazie).toEqual(POJEMNOSCI);
  });

  it('produkt w ml: lista kategorii i domyślnie pojemność standardowa', () => {
    expect(opcjeIlosci(produkt()).map((o) => o.etykieta)).toEqual(['200 ml', '500 ml', '700 ml', '1 l']);
    expect(domyslnaIlosc(produkt())).toBe(700);
  });

  it('F03-Z7: pojemność standardowa spoza listy daje pierwszą z listy', () => {
    expect(domyslnaIlosc(produkt({ pojemnoscStandardowa: 750 }))).toBe(200);
  });

  it('produkt na sztuki: od 1 do 20, domyślnie 1', () => {
    const opcje = opcjeIlosci(sztukowy('limonka'));

    expect(opcje.map((o) => o.wartosc)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(opcje[5].etykieta).toBe('6 szt.');
    expect(domyslnaIlosc(sztukowy('limonka'))).toBe(1);
  });

  it('„pęczek” i „worek” według produktu', () => {
    expect(opcjeIlosci(sztukowy('mieta'))[0].etykieta).toBe('1 pęczek');
    expect(opcjeIlosci(sztukowy('lod'))[1].etykieta).toBe('2 worki');
  });

  it('nowa pozycja ma pojemność albo liczbę sztuk, nigdy obie', () => {
    expect(nowaPozycja(produkt(), 1000)).toEqual({ produktId: 'p1', pojemnoscMl: 1000, liczbaSztuk: null });
    expect(nowaPozycja(sztukowy('limonka'), 6)).toEqual({ produktId: 'p1', pojemnoscMl: null, liczbaSztuk: 6 });
  });

  it('produkty jednej kategorii, alfabetycznie po nazwie z marką', () => {
    const katalog = [
      produkt({ id: 'c', marka: 'Żubr', nazwa: 'Wódka' }),
      produkt({ id: 'a', marka: 'Aaa', nazwa: 'Gin' }),
      sztukowy('limonka'),
      produkt({ id: 'b', marka: 'Łan', nazwa: 'Whisky' }),
    ];

    expect(produktyKategorii(katalog, 'mocne_alkohole').map((p) => p.id)).toEqual(['a', 'b', 'c']);
    expect(produktyKategorii(katalog, '')).toEqual([]);
  });
});

describe('zapis pozycji', () => {
  /** Atrapa klienta: zapis kończy się podaną odpowiedzią albo wyjątkiem. */
  function baza(odpowiedz: unknown) {
    const insert = vi.fn(() => ({
      select: () => ({
        single: () => (odpowiedz instanceof Error ? Promise.reject(odpowiedz) : Promise.resolve(odpowiedz)),
      }),
    }));
    return { klient: { from: () => ({ insert }) } as unknown as SupabaseClient, insert };
  }

  const POZYCJA = { produktId: 'p1', pojemnoscMl: 700, liczbaSztuk: null };

  it('wysyła tylko produkt i ilość: właściciela, datę i stan nadaje baza', async () => {
    const { klient, insert } = baza({ data: { id: 'nowa' }, error: null, status: 201 });

    expect(await dodajPozycje(klient, POZYCJA)).toEqual({ ok: true, id: 'nowa' });
    expect(insert).toHaveBeenCalledWith({ produkt_id: 'p1', pojemnosc_ml: 700, liczba_sztuk: null });
  });

  it.each([
    ['produkt już w barku', '23505', true],
    ['pojemność spoza listy albo produkt wycofany', '23514', true],
    ['produktu nie ma w katalogu', '23503', true],
    ['odmowa dostępu', '42501', false],
    ['wygasła sesja', 'PGRST301', false],
  ])('%s: komunikat z karty, bez treści błędu', async (_opis, code, odrzucone) => {
    const { klient } = baza({ data: null, error: { code, message: 'tajne' }, status: 400 });

    expect(await dodajPozycje(klient, POZYCJA)).toEqual({
      ok: false,
      blad: 'Nie udało się dodać produktu. Spróbuj ponownie',
      odrzucone,
    });
  });

  it('brak sieci: komunikat o połączeniu i bez wczytywania od nowa', async () => {
    const { klient } = baza({ data: null, error: { message: 'x', code: '' }, status: 0 });

    expect(await dodajPozycje(klient, POZYCJA)).toEqual({
      ok: false,
      blad: 'Brak połączenia z internetem. VibeKoktajl działa online.',
      odrzucone: false,
    });
  });

  it('wyjątek: komunikat z karty', async () => {
    expect(await dodajPozycje(baza(new Error('x')).klient, POZYCJA)).toEqual({
      ok: false,
      blad: 'Nie udało się dodać produktu. Spróbuj ponownie',
      odrzucone: false,
    });
  });
});

describe('odczyt listy produktów', () => {
  function baza(odpowiedz: unknown) {
    const eq = vi.fn(() => Promise.resolve(odpowiedz));
    return { klient: { from: () => ({ select: () => ({ eq }) }) } as unknown as SupabaseClient, eq };
  }

  it('prosi tylko o produkty niewycofane', async () => {
    const { klient, eq } = baza({ data: [], error: null });

    expect(await odczytajKatalog(klient)).toEqual({ ok: true, produkty: [] });
    expect(eq).toHaveBeenCalledWith('wycofany', false);
  });

  it('błąd odczytu to nie pusta lista', async () => {
    expect(await odczytajKatalog(baza({ data: null, error: { code: 'x' } }).klient)).toEqual({ ok: false });
  });
});
