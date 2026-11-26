// N1 na kontach z danych startowych (specyfikacja, sekcja 7; decyzja właściciela o Z-03):
// tester_a z pominięciem interfejsu próbuje odczytać i zmienić dane tester_b.
// Test niczego tym kontom nie usuwa ani trwale nie zmienia, także gdyby reguła dostępu nie działała:
// zmiany wpisują te same wartości, a dodawany wiersz i tak odrzuciłyby ograniczenia tabeli.
// Usuwanie i przepisanie wiersza na cudze konto sprawdzają niezmienniki.test.ts na kontach tymczasowych.
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { wszystkieKonta } from '../../skrypty/dane-startowe/zaladuj.ts';
import { zaloguj } from '../../src/dane/konto.ts';
import { adresTechniczny } from '../../src/domena/konto.ts';
import {
  TABELE_UZYTKOWNIKA,
  administrator,
  bezBledu,
  daneStartowe,
  gosc,
  idPoKluczu,
  kolumnaWlasciciela,
  srodowisko,
} from './pomoc.ts';

type Tabela = (typeof TABELE_UZYTKOWNIKA)[number];
type Wiersz = Record<string, unknown>;

let testerA: SupabaseClient;
let idA: string;
let idB: string;
let przed: Record<Tabela, Wiersz[]>;

async function daneTesteraB(): Promise<Record<Tabela, Wiersz[]>> {
  const wpisy = await Promise.all(
    TABELE_UZYTKOWNIKA.map(async (tabela) => {
      const wiersze = bezBledu(
        await administrator().from(tabela).select('*').eq(kolumnaWlasciciela(tabela), idB),
      ) as Wiersz[];
      return [tabela, wiersze.sort((x, y) => JSON.stringify(x).localeCompare(JSON.stringify(y)))] as const;
    }),
  );
  return Object.fromEntries(wpisy) as Record<Tabela, Wiersz[]>;
}

beforeAll(async () => {
  await daneStartowe();
  const konta = await wszystkieKonta(administrator());
  idB = konta.find((k) => k.email === adresTechniczny('tester_b'))!.id;

  testerA = gosc();
  const wynik = await zaloguj(testerA, { nick: 'tester_a', haslo: srodowisko().TESTER_A_HASLO });
  if (!wynik.ok) throw new Error('Nie zalogowano konta testowego');
  idA = (await testerA.auth.getUser()).data.user!.id;

  przed = await daneTesteraB();
});

afterAll(async () => {
  await testerA?.auth.signOut({ scope: 'local' });
});

describe('N1: tester_a a dane tester_b', () => {
  it('kontrola: to dwa różne konta i oba mają dane', async () => {
    expect(idA).not.toBe(idB);
    expect(przed.profile).toHaveLength(1);
    expect(przed.pozycje_barku.length).toBeGreaterThan(0);
    expect(bezBledu(await testerA.from('pozycje_barku').select('*')).length).toBeGreaterThan(0);
  });

  it.each(TABELE_UZYTKOWNIKA)('nie odczytuje: %s', async (tabela) => {
    const kolumna = kolumnaWlasciciela(tabela);
    expect(bezBledu(await testerA.from(tabela).select('*').eq(kolumna, idB))).toEqual([]);
    const wszystko = bezBledu(await testerA.from(tabela).select('*')) as Wiersz[];
    expect(wszystko.every((wiersz) => wiersz[kolumna] === idA)).toBe(true);
  });

  it.each(TABELE_UZYTKOWNIKA)('nie zmienia istniejących wierszy: %s', async (tabela) => {
    // Ustawienia i wybory tester_b może jeszcze nie mieć; pełny dowód dają konta tymczasowe.
    for (const wiersz of przed[tabela]) {
      let zapytanie = testerA.from(tabela).update(wiersz).eq(kolumnaWlasciciela(tabela), idB);
      if (tabela === 'pozycje_barku') zapytanie = zapytanie.eq('id', wiersz.id as string);
      const { data, error } = await zapytanie.select();
      expect(error).toBeNull();
      expect(data).toEqual([]);
    }
  });

  it('nie dopisuje niczego w imieniu tester_b', async () => {
    const przepis = await idPoKluczu('przepisy', 'tymcz-rum-z-limonka');
    const [pozycja] = przed.pozycje_barku;
    const proby = [
      testerA.from('profile').insert({ id: idB, imie: 'Obcy' }),
      testerA.from('profile').upsert(przed.profile[0]),
      testerA.from('pozycje_barku').insert({
        wlasciciel: idB,
        produkt_id: pozycja.produkt_id,
        pojemnosc_ml: pozycja.pojemnosc_ml,
        liczba_sztuk: pozycja.liczba_sztuk,
      }),
      testerA.from('ustawienia_drinka').insert({ wlasciciel: idB, przepis_id: przepis, kwasnosc: 99 }),
      testerA
        .from('wybory_drinka')
        .insert({ wlasciciel: idB, przepis_id: przepis, liczba_osob: 99, wersja_produktow: 'premium' }),
    ];

    const kody = (await Promise.all(proby)).map((odpowiedz) => odpowiedz.error?.code);

    // 42501: odmowa reguły dostępu, zanim baza zajrzy w ograniczenia.
    expect(kody).toEqual(['42501', '42501', '42501', '42501', '42501']);
  });

  it('po wszystkich próbach dane tester_b są takie same', async () => {
    expect(await daneTesteraB()).toEqual(przed);
  });
});
