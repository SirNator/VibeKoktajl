// F11: dopasowanie smaku i mocy (logika, zapis przez atrapę usługi i zgodność z plikami treści).
import { fileURLToPath } from 'node:url';
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { czytajTresci } from '../../skrypty/tresci/czytaj.ts';
import { odczytajDopasowanie, zapiszDopasowanie } from '../../src/dane/drink.ts';
import type { PozycjaBarku } from '../../src/domena/barek.ts';
import type { Rola, Zapas } from '../../src/domena/braki.ts';
import {
  BEZ_DOPASOWANIA,
  SUWAKI,
  dopasujDrink,
  dopasujSkladniki,
  opisStopnia,
  poRuchuSuwaka,
  powodNieaktywnosci,
  wspolczynnik,
  type Dopasowanie,
  type SkladnikDrinka,
} from '../../src/domena/dopasowanie.ts';
import { doDokupienia, type RodzajDrinka } from '../../src/domena/drink.ts';
import { iloscSkladnika } from '../../src/domena/format.ts';
import { listaZakupow } from '../../src/domena/zakupy.ts';
import { zapisywanie } from '../../src/domena/zapis-wersji.ts';
import { planZuzycia } from '../../src/domena/zuzycie.ts';

const sk = (
  rodzaj: string,
  ilosc: number | null,
  rola: Rola,
  alkohol = false,
  jednostka: SkladnikDrinka['jednostka'] = 'ml',
): SkladnikDrinka => ({ rodzaj, ilosc, jednostka, rola, alkohol });

const z = (zmiany: Partial<Dopasowanie>): Dopasowanie => ({ ...BEZ_DOPASOWANIA, ...zmiany });

// Układ jak w Margaricie: alkohol jest w bazie i w składniku słodkim.
const SKLAD: SkladnikDrinka[] = [
  sk('tequila', 50, 'baza', true),
  sk('likier', 20, 'slodki', true),
  sk('sok', 25, 'kwasny'),
  sk('syrop', 15, 'slodki'),
  sk('lod', null, 'dodatek', false, 'do_uzupelnienia'),
  sk('limonka', 0.25, 'dekoracja', false, 'szt'),
];

const ilosci = (d: Dopasowanie, skladniki = SKLAD) =>
  Object.fromEntries(dopasujSkladniki(skladniki, d).map((s) => [s.rodzaj, s.ilosc]));

const napis = (d: Dopasowanie, rodzaj: string, osoby = 1) => {
  const skladnik = dopasujSkladniki(SKLAD, d).find((s) => s.rodzaj === rodzaj)!;
  return iloscSkladnika(skladnik, rodzaj, osoby).ilosc;
};

describe('F11: przeliczanie ilości (A8)', () => {
  it('każdy stopień to 25%', () => {
    expect([-2, -1, 0, 1, 2].map(wspolczynnik)).toEqual([0.5, 0.75, 1, 1.25, 1.5]);
  });

  it('KA1: kwaśność −1 daje przy 25 ml 18,75 → „19 ml”, a −2 „13 ml”', () => {
    expect(ilosci(z({ kwasnosc: -1 })).sok).toBe(18.75);
    expect(napis(z({ kwasnosc: -1 }), 'sok')).toBe('19 ml');
    expect(napis(z({ kwasnosc: -2 }), 'sok')).toBe('13 ml');
  });

  it('KA2: słodycz +2 daje przy 15 ml „23 ml”', () => {
    expect(ilosci(z({ slodycz: 2 })).syrop).toBe(22.5);
    expect(napis(z({ slodycz: 2 }), 'syrop')).toBe('23 ml');
  });

  it('KA3: moc −1 zmienia tylko bazę, na 75%', () => {
    expect(ilosci(z({ moc: -1 }))).toEqual({ ...ilosci(BEZ_DOPASOWANIA), tequila: 37.5 });
  });

  it('każdy suwak zmienia tylko swoją rolę', () => {
    expect(ilosci(z({ kwasnosc: 2, slodycz: -2, moc: 1 }))).toEqual({
      tequila: 62.5,
      likier: 10,
      sok: 37.5,
      syrop: 7.5,
      lod: null,
      limonka: 0.25,
    });
  });

  it('liczy na liczbach dokładnych, a zaokrągla dopiero po przemnożeniu przez osoby', () => {
    // 18,75 ml × 4 = 75 ml, a nie 4 × 19 ml.
    expect(napis(z({ kwasnosc: -1 }), 'sok', 4)).toBe('75 ml');
  });

  it('łyżeczki też się przeliczają i odmieniają', () => {
    const [cukier] = dopasujSkladniki([sk('cukier', 2, 'slodki', false, 'lyzeczki')], z({ slodycz: -1 }));
    expect(iloscSkladnika(cukier, 'Cukier', 1).ilosc).toBe('1,5 łyżeczki');
  });

  it('KA5: bez dopasowania ilości są jak w przepisie', () => {
    expect(dopasujSkladniki(SKLAD, BEZ_DOPASOWANIA)).toEqual(SKLAD);
  });

  it('nie zmienia przepisu, z którego liczy', () => {
    const kopia = structuredClone(SKLAD);
    dopasujSkladniki(SKLAD, z({ moc: 2, bezAlkoholu: true }));
    expect(SKLAD).toEqual(kopia);
  });
});

describe('F11: wersja bez alkoholu (PA-7)', () => {
  const bez = z({ moc: -1, bezAlkoholu: true });

  it('usuwa wszystkie składniki z alkoholem, nie tylko bazę', () => {
    expect(dopasujSkladniki(SKLAD, bez).map((s) => s.rodzaj)).toEqual(['sok', 'syrop', 'lod', 'limonka']);
  });

  it('pozostałe liczy z suwakami', () => {
    expect(ilosci(z({ kwasnosc: -2, slodycz: 2, bezAlkoholu: true }))).toMatchObject({ sok: 12.5, syrop: 22.5 });
  });
});

describe('F11: suwaki', () => {
  const [kwasnosc, slodycz, moc] = SUWAKI;
  const bezKwasnych = SKLAD.filter((s) => s.rola !== 'kwasny');

  it('napis przy suwaku', () => {
    expect([-2, -1, 0, 1, 2].map(opisStopnia)).toEqual(['−2', '−1', 'jak w przepisie', '+1', '+2']);
  });

  it('bez składników o danej roli jest nieaktywny z opisem', () => {
    expect(powodNieaktywnosci(bezKwasnych, BEZ_DOPASOWANIA, kwasnosc)).toBe('Ten drink nie ma kwaśnych składników');
    expect(powodNieaktywnosci([], BEZ_DOPASOWANIA, slodycz)).toBe('Ten drink nie ma słodkich składników');
    expect(powodNieaktywnosci(SKLAD, BEZ_DOPASOWANIA, kwasnosc)).toBeNull();
  });

  it('w wersji bez alkoholu słodycz z samego likieru jest nieaktywna, a moc zostaje aktywna', () => {
    const sklad = SKLAD.filter((s) => s.rodzaj !== 'syrop');
    const bez = z({ bezAlkoholu: true });
    expect(powodNieaktywnosci(sklad, bez, slodycz)).toBe('W wersji bez alkoholu nie zmienisz słodyczy tego drinka');
    expect(powodNieaktywnosci(sklad, BEZ_DOPASOWANIA, slodycz)).toBeNull();
    expect(powodNieaktywnosci(SKLAD, bez, slodycz)).toBeNull();
    expect(powodNieaktywnosci(sklad, bez, moc)).toBeNull();
  });

  it('ruch suwaka mocy wraca do alkoholu, a pozostałe suwaki nie', () => {
    const bez = z({ moc: -2, bezAlkoholu: true });
    expect(poRuchuSuwaka(bez, 'moc', -1)).toEqual(z({ moc: -1 }));
    expect(poRuchuSuwaka(bez, 'kwasnosc', 1)).toEqual({ ...bez, kwasnosc: 1 });
  });
});

const rodzaj = (nazwa: string, jednostka: 'ml' | 'szt' = 'ml'): RodzajDrinka => ({
  nazwa,
  kategoria: 'inne',
  jednostka,
  premium: { nazwa, marka: 'bez marki', siec: null, miniatura: null, pojemnoscStandardowa: 700 },
  dyskont: null,
  zamiennikAlkoholowy: null,
  zamiennikBezalkoholowy: null,
});
const RODZAJE = {
  tequila: rodzaj('Tequila'),
  likier: rodzaj('Likier'),
  sok: rodzaj('Sok'),
  syrop: rodzaj('Syrop'),
  lod: rodzaj('Lód', 'szt'),
  limonka: rodzaj('Limonka', 'szt'),
};
// 700 ml tequili i tyle soku, że bez zmian starcza dokładnie na 6 osób.
const ZAPASY: Zapas[] = [
  { rodzaj: 'tequila', pojemnoscMl: 700, liczbaSztuk: null, stan: 100 },
  { rodzaj: 'sok', pojemnoscMl: 200, liczbaSztuk: null, stan: 75 },
];
const DRINK = { skladniki: SKLAD, rodzaje: RODZAJE, barek: ZAPASY };

describe('F11 w brakach (F09, F10) i na liście zakupów (F12)', () => {
  const brak = (d: Dopasowanie) => doDokupienia(dopasujDrink(DRINK, d), 6).map((b) => b.rodzaj);
  const zakupy = (d: Dopasowanie) => listaZakupow(dopasujDrink(DRINK, d), 6, 'premium').map((p) => p.tekst);

  it('braki liczą się z dopasowanych ilości', () => {
    expect(brak(BEZ_DOPASOWANIA)).not.toContain('sok');
    expect(brak(z({ kwasnosc: 1 }))).toContain('sok');
    expect(brak(z({ moc: 2 }))).not.toContain('tequila');
  });

  it('lista zakupów podaje ilość po dopasowaniu', () => {
    expect(zakupy(z({ kwasnosc: 2 }))).toContain('Sok: dokup 75 ml — Sok 700 ml × 1');
    expect(zakupy(z({ slodycz: 2 }))).toContain('Syrop: dokup 135 ml — Syrop 700 ml × 1');
  });

  it('w wersji bez alkoholu nie ma na liście ani w brakach składników z alkoholem', () => {
    const bez = z({ bezAlkoholu: true });
    expect(brak(bez)).toEqual(['syrop', 'lod', 'limonka']);
    expect(zakupy(bez).some((t) => /Tequila|Likier/.test(t))).toBe(false);
  });
});

describe('F11 w odejmowaniu z barku (F16, F16-I8)', () => {
  const pozycja = (id: string, rodzaj: string, pojemnoscMl: number, stan: number): PozycjaBarku => ({
    id,
    produktId: id,
    produktKlucz: id,
    nazwa: rodzaj,
    marka: 'bez marki',
    wycofany: false,
    rodzaj: { klucz: rodzaj, nazwa: rodzaj, kategoria: 'inne' },
    pojemnoscMl,
    liczbaSztuk: null,
    stan,
    dodano: '2026-11-01T10:00:00Z',
  });
  const BAREK = [pozycja('p1', 'tequila', 700, 100), pozycja('p2', 'sok', 200, 100)];
  const plan = (d: Dopasowanie) => planZuzycia(dopasujDrink(DRINK, d), BAREK, 6);

  it('odejmuje dopasowane ilości', () => {
    expect(plan(z({ moc: 2, kwasnosc: -1 })).zmiany).toMatchObject([
      // 50 ml × 1,5 × 6 = 450 ml z 700 ml.
      { pozycja: 'p1', ubywa: 450, po: 36 },
      // 25 ml × 0,75 × 6 = 112,5 ml z 200 ml.
      { pozycja: 'p2', ubywa: 112.5, po: 44 },
    ]);
  });

  it('w wersji bez alkoholu nie rusza alkoholu i nie wymienia go jako brakującego', () => {
    const wynik = plan(z({ bezAlkoholu: true }));
    expect(wynik.zmiany.map((x) => x.pozycja)).toEqual(['p2']);
    expect(wynik.brakujace).toEqual(['Syrop', 'Lód', 'Limonka']);
  });
});

describe('F11: kolejka zapisów suwaków', () => {
  const takieSame = (a: number, b: number) => a === b;

  it('po nieudanym zapisie ponawia go przy następnej zmianie, także powrocie do poprzedniej', async () => {
    const zapisz = vi.fn<(x: number) => Promise<true | false>>().mockResolvedValueOnce(false).mockResolvedValue(true);
    const zmien = zapisywanie<number, false>(zapisz, 0, takieSame);

    expect(await zmien(-1)).toBe(false);
    expect(await zmien(0)).toBe(true);

    expect(zapisz.mock.calls).toEqual([[-1], [0]]);
  });

  it('bez zmiany niczego nie zapisuje, a po błędzie wywołanie bez wartości ponawia', async () => {
    const zapisz = vi
      .fn<(x: number) => Promise<true | 'brak_sieci'>>()
      .mockResolvedValueOnce('brak_sieci')
      .mockResolvedValue(true);
    const zmien = zapisywanie<number, 'brak_sieci'>(zapisz, 0, takieSame);

    expect(await zmien()).toBe(true);
    expect(zapisz).not.toHaveBeenCalled();
    expect(await zmien(2)).toBe('brak_sieci');
    expect(await zmien()).toBe(true);
    expect(zapisz.mock.calls).toEqual([[2], [2]]);
  });

  it('szybkie zmiany idą po kolei i kończą się ostatnią wartością', async () => {
    const zapisane: number[] = [];
    const zmien = zapisywanie<number, false>(
      async (x) => {
        zapisane.push(x);
        return true;
      },
      0,
      takieSame,
    );

    await Promise.all([zmien(-1), zmien(-2), zmien(1)]);

    expect(zapisane.at(-1)).toBe(1);
  });
});

describe('F11: zapis i odczyt w usłudze (atrapa)', () => {
  type Odpowiedz = { data?: unknown; error: { code: string } | null; status: number };
  const zapis = (odpowiedz: Odpowiedz) => {
    const upsert = vi.fn(async () => odpowiedz);
    return { upsert, klient: { from: () => ({ upsert }) } as unknown as SupabaseClient };
  };
  const odczyt = (odpowiedz: Odpowiedz) =>
    ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => odpowiedz }) }) }) }) as unknown as
      SupabaseClient;

  it('wysyła przepis i cztery pola suwaków, bez zakładki i właściciela', async () => {
    const { upsert, klient } = zapis({ error: null, status: 201 });

    expect(await zapiszDopasowanie(klient, 'przepis', z({ kwasnosc: -1, bezAlkoholu: true }))).toBe(true);

    expect(upsert).toHaveBeenCalledExactlyOnceWith(
      { przepis_id: 'przepis', kwasnosc: -1, slodycz: 0, moc: 0, bez_alkoholu: true },
      { onConflict: 'wlasciciel,przepis_id' },
    );
  });

  it.each([
    ['odmowa usługi', 400, false],
    ['bez sieci', 0, 'brak_sieci'],
  ])('%s', async (_opis, status, wynik) => {
    const { klient } = zapis({ error: { code: '' }, status });
    expect(await zapiszDopasowanie(klient, 'przepis', BEZ_DOPASOWANIA)).toBe(wynik);
  });

  it('odczyt: brak wiersza to przepis bez zmian', async () => {
    expect(await odczytajDopasowanie(odczyt({ data: null, error: null, status: 200 }), 'p')).toEqual({
      ok: true,
      dopasowanie: BEZ_DOPASOWANIA,
    });
  });

  it('odczyt: błąd mówi, czy to brak sieci', async () => {
    expect(await odczytajDopasowanie(odczyt({ error: { code: '' }, status: 0 }), 'p')).toEqual({
      ok: false,
      brakSieci: true,
    });
    expect(await odczytajDopasowanie(odczyt({ error: { code: 'x' }, status: 400 }), 'p')).toEqual({
      ok: false,
      brakSieci: false,
    });
  });
});

describe('PA-7 na plikach treści', () => {
  const tresci = czytajTresci(fileURLToPath(new URL('../../tresci/', import.meta.url))).tresci as unknown as {
    rodzaje: { klucz: string; alkohol: string }[];
    produkty: { rodzaj: string; moc: string }[];
    przepisy: { klucz: string; zamiennik_bezalkoholowy?: string; skladniki: { rodzaj: string }[] }[];
  };
  // Jak przy odczycie drinka: oznaczenie rodzaju albo moc produktu.
  const zAlkoholem = new Set([
    ...tresci.rodzaje.filter((r) => r.alkohol === 'tak').map((r) => r.klucz),
    ...tresci.produkty.filter((p) => Number(p.moc) > 0).map((p) => p.rodzaj),
  ]);

  it('każdy przepis z alkoholem ma opis zamiennika bezalkoholowego', () => {
    expect(zAlkoholem.size).toBeGreaterThan(0);
    const bezOpisu = tresci.przepisy.filter(
      (p) => p.skladniki.some((s) => zAlkoholem.has(s.rodzaj)) && !p.zamiennik_bezalkoholowy,
    );
    expect(bezOpisu).toEqual([]);
  });
});
