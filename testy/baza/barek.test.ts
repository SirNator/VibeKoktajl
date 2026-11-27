// F05 na bazie deweloperskiej, z pominięciem interfejsu: dwa konta (N1) i dwie sesje.
// Kontom tester_a i tester_b test niczego nie usuwa (decyzja o Z-03); usuwanie sprawdzają
// konta tymczasowe.
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { odczytajBarek, usunPozycje } from '../../src/dane/barek.ts';
import { zaloguj } from '../../src/dane/konto.ts';
import {
  administrator,
  bezBledu,
  daneStartowe,
  gosc,
  idPoKluczu,
  kontoTymczasowe,
  srodowisko,
  type KontoTymczasowe,
} from './pomoc.ts';

let testerA: SupabaseClient;
let testerB: SupabaseClient;
let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;

async function jako(nick: 'tester_a' | 'tester_b'): Promise<SupabaseClient> {
  const klient = gosc();
  const haslo = nick === 'tester_a' ? srodowisko().TESTER_A_HASLO : srodowisko().TESTER_B_HASLO;
  const wynik = await zaloguj(klient, { nick, haslo });
  if (!wynik.ok) throw new Error('Nie zalogowano konta testowego');
  return klient;
}

async function pozycje(klient: SupabaseClient) {
  const wynik = await odczytajBarek(klient);
  if (!wynik.ok) throw new Error('Nie odczytano barku');
  return wynik.pozycje;
}

const wBazie = async (wlasciciel: string) =>
  bezBledu(await administrator().from('pozycje_barku').select('id').eq('wlasciciel', wlasciciel)) as {
    id: string;
  }[];

beforeAll(async () => {
  await daneStartowe();
  [testerA, testerB, ala, obcy] = await Promise.all([
    jako('tester_a'),
    jako('tester_b'),
    kontoTymczasowe(),
    kontoTymczasowe(),
  ]);

  const [rum, limonka, woda] = await Promise.all(
    ['bacardi-carta-blanca', 'limonka-bez-marki', 'woda-gazowana-bez-marki'].map((klucz) =>
      idPoKluczu('produkty', klucz),
    ),
  );
  bezBledu(
    await administrator()
      .from('pozycje_barku')
      .insert([
        { wlasciciel: ala.id, produkt_id: rum, pojemnosc_ml: 700, liczba_sztuk: null, stan: 39 },
        { wlasciciel: ala.id, produkt_id: limonka, pojemnosc_ml: null, liczba_sztuk: 6, stan: null },
        { wlasciciel: ala.id, produkt_id: woda, pojemnosc_ml: 1000, liczba_sztuk: null, stan: 60 },
      ])
      .select('id'),
  );
});

afterAll(async () => {
  await Promise.all([testerA, testerB].map((klient) => klient?.auth.signOut({ scope: 'local' })));
  await ala?.usun();
  await obcy?.usun();
});

describe('odczyt barku', () => {
  it('daje produkty z nazwą, marką, rodzajem i ilościami', async () => {
    const barek = await pozycje(ala.klient);

    expect(barek).toHaveLength(3);
    expect(barek.find((p) => p.nazwa === 'Carta Blanca')).toMatchObject({
      marka: 'Bacardí',
      wycofany: false,
      rodzaj: { klucz: 'rum-bialy', nazwa: 'Rum biały', kategoria: 'mocne_alkohole' },
      pojemnoscMl: 700,
      liczbaSztuk: null,
      stan: 39,
    });
    expect(barek.find((p) => p.nazwa === 'Limonka')).toMatchObject({
      rodzaj: { kategoria: 'inne' },
      pojemnoscMl: null,
      liczbaSztuk: 6,
      stan: null,
    });
  });

  it('F05-KA2: tester_b nie widzi żadnej pozycji tester_a (N1)', async () => {
    const barekA = await pozycje(testerA);
    const barekB = await pozycje(testerB);
    const idA = (await testerA.auth.getUser()).data.user!.id;

    // Kontrola: oba konta mają co pokazać, więc pusty wynik niżej coś znaczy.
    expect(barekA.length).toBeGreaterThan(0);
    expect(barekB.length).toBeGreaterThan(0);
    expect(barekB.filter((p) => barekA.some((a) => a.id === p.id))).toEqual([]);

    expect(bezBledu(await testerB.from('pozycje_barku').select('*').eq('wlasciciel', idA))).toEqual([]);
    expect(
      bezBledu(
        await testerB
          .from('pozycje_barku')
          .select('*')
          .in('id', barekA.map((p) => p.id)),
      ),
    ).toEqual([]);
  });

  it('F05-KA3: obce konto nie usunie pozycji, ta zostaje w bazie (N1)', async () => {
    const przed = await wBazie(ala.id);
    expect(przed).toHaveLength(3);

    for (const { id } of przed) {
      expect(await usunPozycje(obcy.klient, id)).toEqual({ ok: true, usunieto: false });
    }
    // Także całość naraz, po właścicielu.
    const hurtem = await obcy.klient.from('pozycje_barku').delete().eq('wlasciciel', ala.id).select('id');
    expect(hurtem.data ?? []).toEqual([]);

    expect(await wBazie(ala.id)).toHaveLength(3);
  });

  it('F05-KA3: gość nie usunie pozycji', async () => {
    const [{ id }] = await wBazie(ala.id);

    expect((await usunPozycje(gosc(), id)).ok).toBe(false);
    expect(await wBazie(ala.id)).toHaveLength(3);
  });

  it('F05-KA4: pozycji usuniętej w jednej sesji nie ma w drugiej; ponowne usunięcie bez błędu', async () => {
    const telefon = await ala.nowaSesja();
    const [pozycja] = await pozycje(ala.klient);
    expect((await pozycje(telefon)).map((p) => p.id)).toContain(pozycja.id);

    expect(await usunPozycje(ala.klient, pozycja.id)).toEqual({ ok: true, usunieto: true });

    const potem = await pozycje(telefon);
    expect(potem).toHaveLength(2);
    expect(potem.map((p) => p.id)).not.toContain(pozycja.id);
    expect(await usunPozycje(telefon, pozycja.id)).toEqual({ ok: true, usunieto: false });
  });
});
