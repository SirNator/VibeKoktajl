// F16 i K2-Z3: co mówią warstwy zapisu, gdy usługa odmawia albo nie ma sieci. Usługę udają
// atrapy, bez sieci i bez pliku .env.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { zapiszWybor } from '../../src/dane/wybor.ts';
import { odczytajDoOdjecia, odejmijZBarku } from '../../src/dane/zuzycie.ts';
import type { Zmiana } from '../../src/domena/zuzycie.ts';

const BLAD = 'Nie udało się zaktualizować barku. Spróbuj ponownie';
const BRAK_SIECI = 'Brak połączenia z internetem. VibeKoktajl działa online.';

interface Odpowiedz {
  data: unknown;
  error: { code: string } | null;
  status: number;
}
const udana = (data: unknown): Odpowiedz => ({ data, error: null, status: 200 });
const odmowa: Odpowiedz = { data: null, error: { code: 'P0001' }, status: 400 };
/** Tak klient usługi opisuje zapytanie, które w ogóle do niej nie dotarło. */
const bezSieci: Odpowiedz = { data: null, error: { code: '' }, status: 0 };

const zapisWyboru = (odpowiedz: Odpowiedz) =>
  ({ from: () => ({ upsert: async () => odpowiedz }) }) as unknown as SupabaseClient;

const doOdczytu = (barek: Odpowiedz, wybor: Odpowiedz) =>
  ({
    from: (tabela: string) => ({
      select: () => (tabela === 'pozycje_barku' ? Promise.resolve(barek) : { maybeSingle: async () => wybor }),
    }),
  }) as unknown as SupabaseClient;

const ZMIANA: Zmiana = { pozycja: 'p1', nazwa: 'Rum', sztuki: false, przed: 100, po: 49, ubywa: 360 };

describe('K2-Z3: zapis wyboru', () => {
  it.each([
    ['udany', udana(null), true],
    ['odrzucony przez usługę', odmowa, false],
    ['bez sieci', bezSieci, 'brak_sieci'],
  ])('%s', async (_opis, odpowiedz, wynik) => {
    expect(await zapiszWybor(zapisWyboru(odpowiedz), 'przepis', 2, 'premium')).toBe(wynik);
  });
});

describe('F16: odczyt przed podsumowaniem', () => {
  const wybor = udana({ data: 'chwila', odjeto_z_barku: true });

  it('oddaje pozycje i stan wyboru', async () => {
    expect(await odczytajDoOdjecia(doOdczytu(udana([]), wybor))).toEqual({
      ok: true,
      pozycje: [],
      wybor: { data: 'chwila', odjeto: true },
    });
  });

  it('bez wyboru oddaje null', async () => {
    expect(await odczytajDoOdjecia(doOdczytu(udana([]), udana(null)))).toMatchObject({ ok: true, wybor: null });
  });

  it.each([
    ['barku', bezSieci, wybor, BRAK_SIECI],
    ['wyboru', udana([]), bezSieci, BRAK_SIECI],
    ['barku', odmowa, wybor, BLAD],
    ['wyboru', udana([]), odmowa, BLAD],
  ])('błąd odczytu %s daje właściwy komunikat', async (_co, barek, odpowiedzWyboru, blad) => {
    expect(await odczytajDoOdjecia(doOdczytu(barek, odpowiedzWyboru))).toEqual({ ok: false, blad });
  });
});

describe('F16: zapis odjęcia', () => {
  const usluga = (odpowiedz: Odpowiedz) => {
    const rpc = vi.fn(async () => odpowiedz);
    return { rpc, klient: { rpc } as unknown as SupabaseClient };
  };

  it('wywołuje funkcję bazy z datą wyboru i samymi ilościami', async () => {
    const { rpc, klient } = usluga(udana('odjete'));

    expect(await odejmijZBarku(klient, 'chwila', [ZMIANA])).toEqual({ ok: true });

    expect(rpc).toHaveBeenCalledExactlyOnceWith('odejmij_z_barku', {
      p_data: 'chwila',
      p_zmiany: [{ pozycja: 'p1', sztuki: false, przed: 100, po: 49 }],
    });
  });

  it('„już odjęte” to też powodzenie: pierwsza odpowiedź mogła nie dotrzeć', async () => {
    expect(await odejmijZBarku(usluga(udana('juz_odjete')).klient, 'chwila', [ZMIANA])).toEqual({ ok: true });
  });

  it.each([
    ['inny wybór', udana('inny_wybor'), BLAD, true],
    ['odmowa usługi', odmowa, BLAD, true],
    ['brak sieci', bezSieci, BRAK_SIECI, false],
  ])('%s', async (_opis, odpowiedz, blad, odswiez) => {
    expect(await odejmijZBarku(usluga(odpowiedz).klient, 'chwila', [ZMIANA])).toEqual({ ok: false, blad, odswiez });
  });

  it('F16-Z1: nieoczekiwany wyjątek to błąd, nie sukces', async () => {
    const klient = {
      rpc: async () => {
        throw new Error('próba');
      },
    } as unknown as SupabaseClient;

    expect(await odejmijZBarku(klient, 'chwila', [ZMIANA])).toEqual({ ok: false, blad: BLAD, odswiez: false });
  });
});
