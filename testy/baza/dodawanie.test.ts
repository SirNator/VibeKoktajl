// F06 na bazie deweloperskiej, z pominięciem formularza. Zapisy idą na konta tymczasowe; próba
// na koncie tester_a dotyczy produktu, który ono już ma, więc niczego nie doda, nawet gdyby
// reguła dostępu nie działała. Test dotyka tylko produktów z kluczem „test-f06-…” i je usuwa.
// Wymaga migracji F06 (lista pojemności „inne” i produkty wycofane).
import { randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { wszystkieKonta } from '../../skrypty/dane-startowe/zaladuj.ts';
import { dodajPozycje, odczytajBarek } from '../../src/dane/barek.ts';
import { odczytajKatalog } from '../../src/dane/katalog.ts';
import { zaloguj } from '../../src/dane/konto.ts';
import { POJEMNOSCI } from '../../src/domena/barek.ts';
import { adresTechniczny } from '../../src/domena/konto.ts';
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

const MOJE = 'test-f06-%';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;
let testerB: SupabaseClient;
let rum: string;
let limonka: string;
let woda: string;
/** Własny produkt testu, który w jego trakcie zostaje wycofany. */
let wycofywany: string;

const wBazie = async (wlasciciel: string) =>
  bezBledu(
    await administrator()
      .from('pozycje_barku')
      .select('id, wlasciciel, produkt_id, pojemnosc_ml, liczba_sztuk, stan, dodano')
      .eq('wlasciciel', wlasciciel)
      .order('produkt_id'),
  ) as {
    id: string;
    wlasciciel: string;
    produkt_id: string;
    pojemnosc_ml: number | null;
    liczba_sztuk: number | null;
    stan: number | null;
    dodano: string;
  }[];

const wMl = (produktId: string, pojemnoscMl: number) => ({ produktId, pojemnoscMl, liczbaSztuk: null });
const naSztuki = (produktId: string, liczbaSztuk: number) => ({ produktId, pojemnoscMl: null, liczbaSztuk });

const ODRZUCONE = {
  ok: false,
  blad: 'Nie udało się dodać produktu. Spróbuj ponownie',
  odrzucone: true,
};

async function wyczyscBarek(konto: KontoTymczasowe) {
  bezBledu(await administrator().from('pozycje_barku').delete().eq('wlasciciel', konto.id));
}

/** Usuwa produkty testu, także pozostałe po przerwanym przebiegu. */
async function posprzataj() {
  const admin = administrator();
  const produkty = bezBledu(await admin.from('produkty').select('id').like('klucz', MOJE));
  if (produkty.length === 0) return;
  const ids = produkty.map((p) => p.id as string);
  bezBledu(await admin.from('pozycje_barku').delete().in('produkt_id', ids));
  bezBledu(await admin.from('produkty').delete().in('id', ids));
}

beforeAll(async () => {
  await daneStartowe();
  await posprzataj();
  [ala, obcy] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
  testerB = gosc();
  const wynik = await zaloguj(testerB, { nick: 'tester_b', haslo: srodowisko().TESTER_B_HASLO });
  if (!wynik.ok) throw new Error('Nie zalogowano konta testowego');
  [rum, limonka, woda] = await Promise.all(
    ['bacardi-carta-blanca', 'limonka-bez-marki', 'woda-gazowana-bez-marki'].map((klucz) =>
      idPoKluczu('produkty', klucz),
    ),
  );

  const admin = administrator();
  const wzor = bezBledu(await admin.from('produkty').select('rodzaj_id').eq('id', rum).single());
  const dodany = bezBledu(
    await admin
      .from('produkty')
      .insert({
        klucz: `test-f06-${randomBytes(4).toString('hex')}`,
        nazwa: 'Produkt do wycofania (test)',
        marka: 'Marka testowa',
        rodzaj_id: wzor.rodzaj_id,
        pojemnosc_standardowa: 700,
        moc: 40,
        opis: 'Produkt testowy.',
        cechy_smaku: ['neutralny'],
        poziom: 'premium',
      })
      .select('id')
      .single(),
  );
  wycofywany = dodany.id as string;
});

afterAll(async () => {
  await testerB?.auth.signOut({ scope: 'local' });
  await ala?.usun();
  await obcy?.usun();
  await posprzataj();
});

describe('dodawanie do barku', () => {
  it('F06-KA1: butelka 1 l trafia do barku ze stanem 100%, z właścicielem i datą z sesji', async () => {
    await wyczyscBarek(ala);
    const przed = Date.now();

    const wynik = await dodajPozycje(ala.klient, wMl(rum, 1000));

    expect(wynik.ok).toBe(true);
    const [pozycja, ...reszta] = await wBazie(ala.id);
    expect(reszta).toEqual([]);
    expect(pozycja).toMatchObject({
      id: wynik.ok && wynik.id,
      wlasciciel: ala.id,
      produkt_id: rum,
      pojemnosc_ml: 1000,
      liczba_sztuk: null,
      stan: 100,
    });
    // Zapas na różnicę zegarów komputera i bazy.
    expect(Math.abs(Date.parse(pozycja.dodano) - przed)).toBeLessThan(5 * 60_000);

    const barek = await odczytajBarek(ala.klient);
    expect(barek.ok && barek.pozycje).toMatchObject([{ produktId: rum, pojemnoscMl: 1000, stan: 100 }]);
  });

  it('F06-KA2: 6 limonek to 6 sztuk bez stanu', async () => {
    await wyczyscBarek(ala);

    expect((await dodajPozycje(ala.klient, naSztuki(limonka, 6))).ok).toBe(true);

    expect(await wBazie(ala.id)).toMatchObject([{ liczba_sztuk: 6, pojemnosc_ml: null, stan: null }]);
  });

  it.each([0, 21])('F06-KA2: ilość %i jest odrzucana', async (ile) => {
    await wyczyscBarek(ala);

    expect(await dodajPozycje(ala.klient, naSztuki(limonka, ile))).toEqual(ODRZUCONE);
    expect(await wBazie(ala.id)).toEqual([]);
  });

  it('F06-KA4: drugi zapis tego samego produktu jest odrzucony', async () => {
    await wyczyscBarek(ala);
    // Dwa naraz, jak przy podwójnym kliknięciu z pominięciem blokady formularza.
    const wyniki = await Promise.all([
      dodajPozycje(ala.klient, wMl(rum, 700)),
      dodajPozycje(ala.klient, wMl(rum, 700)),
    ]);

    expect(wyniki.filter((w) => w.ok)).toHaveLength(1);
    expect(wyniki.find((w) => !w.ok)).toEqual(ODRZUCONE);
    expect(await dodajPozycje(ala.klient, wMl(rum, 500))).toEqual(ODRZUCONE);
    expect(await wBazie(ala.id)).toHaveLength(1);
  });

  it.each([
    ['650 ml dla mocnych alkoholi', () => wMl(rum, 650)],
    ['600 ml dla „inne”', () => wMl(woda, 600)],
    ['700 ml dla „inne”', () => wMl(woda, 700)],
    ['liczba sztuk zamiast pojemności', () => naSztuki(rum, 2)],
    ['pojemność zamiast liczby sztuk', () => wMl(limonka, 500)],
  ])('F06-KA5: %s jest odrzucone', async (_opis, pozycja) => {
    await wyczyscBarek(ala);

    expect(await dodajPozycje(ala.klient, pozycja())).toEqual(ODRZUCONE);
    expect(await wBazie(ala.id)).toEqual([]);
  });

  it('F06-KA5: baza przyjmuje każdą pojemność z listy „inne”', async () => {
    for (const ml of POJEMNOSCI.inne) {
      await wyczyscBarek(ala);
      expect((await dodajPozycje(ala.klient, wMl(woda, ml))).ok, `${ml} ml`).toBe(true);
    }
  });

  it('F06-KA6: tester_b nie dopisze pozycji do barku tester_a (N1)', async () => {
    const admin = administrator();
    const konta = await wszystkieKonta(admin);
    const idA = konta.find((k) => k.email === adresTechniczny('tester_a'))!.id;
    const przed = await wBazie(idA);
    expect(przed.length).toBeGreaterThan(0);
    const [{ produkt_id, pojemnosc_ml, liczba_sztuk }] = przed;

    const proba = await testerB
      .from('pozycje_barku')
      .insert({ wlasciciel: idA, produkt_id, pojemnosc_ml, liczba_sztuk });

    // 42501: odmowa reguły dostępu, zanim baza zajrzy w ograniczenia.
    expect(proba.error?.code).toBe('42501');
    expect(await wBazie(idA)).toEqual(przed);
  });

  it('F06-KA6: obce konto i gość nie dopiszą pozycji do cudzego barku (N1)', async () => {
    await wyczyscBarek(ala);
    const wiersz = { wlasciciel: ala.id, produkt_id: rum, pojemnosc_ml: 700 };

    expect((await obcy.klient.from('pozycje_barku').insert(wiersz)).error?.code).toBe('42501');
    expect((await gosc().from('pozycje_barku').insert(wiersz)).error?.code).toBe('42501');
    expect((await dodajPozycje(gosc(), wMl(rum, 700))).ok).toBe(false);
    expect(await wBazie(ala.id)).toEqual([]);
  });
});

// Kolejność ma znaczenie: najpierw pozycja powstaje, potem produkt zostaje wycofany.
describe('produkt wycofany (A20)', () => {
  let pozycjaAli: string;

  beforeAll(async () => {
    await wyczyscBarek(ala);
    await wyczyscBarek(obcy);
    const wynik = await dodajPozycje(ala.klient, wMl(wycofywany, 700));
    if (!wynik.ok) throw new Error('Nie dodano pozycji do próby');
    pozycjaAli = wynik.id;
    bezBledu(await administrator().from('produkty').update({ wycofany: true }).eq('id', wycofywany));
  });

  it('F05-Z4: oznaczenie „wycofany” z bazy dochodzi do barku', async () => {
    const barek = await odczytajBarek(ala.klient);

    expect(barek.ok && barek.pozycje).toMatchObject([{ id: pozycjaAli, wycofany: true }]);
  });

  it('nie ma go na liście do dodania, a inne produkty są', async () => {
    const katalog = await odczytajKatalog(obcy.klient);
    if (!katalog.ok) throw new Error('Nie odczytano katalogu');
    const ids = katalog.produkty.map((p) => p.id);

    expect(ids).not.toContain(wycofywany);
    expect(katalog.produkty.find((p) => p.id === woda)).toMatchObject({
      pojemnoscStandardowa: 1500,
      rodzaj: { klucz: 'woda-gazowana', kategoria: 'inne', jednostka: 'ml' },
    });
  });

  it('baza nie pozwala go dodać ani podstawić w istniejącej pozycji', async () => {
    expect(await dodajPozycje(obcy.klient, wMl(wycofywany, 700))).toEqual(ODRZUCONE);

    bezBledu(await obcy.klient.from('pozycje_barku').insert({ produkt_id: rum, pojemnosc_ml: 700 }));
    const podmiana = await obcy.klient
      .from('pozycje_barku')
      .update({ produkt_id: wycofywany })
      .eq('wlasciciel', obcy.id);

    expect(podmiana.error?.code).toBe('23514');
    expect(await wBazie(obcy.id)).toMatchObject([{ produkt_id: rum }]);
  });

  it('pozycja, którą ktoś już ma, zostaje i można zmienić jej stan', async () => {
    const zmiana = await ala.klient.from('pozycje_barku').update({ stan: 40 }).eq('id', pozycjaAli).select('stan');

    expect(zmiana.error).toBeNull();
    expect(zmiana.data).toEqual([{ stan: 40 }]);
  });
});
