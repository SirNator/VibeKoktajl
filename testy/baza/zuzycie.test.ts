// F16 na bazie deweloperskiej: odejmowanie przez funkcję `odejmij_z_barku` — raz (KA4),
// w całości albo wcale (KA5) i tylko z własnego barku (KA6). Zapisy idą na konta tymczasowe.
// Test dotyka tylko treści z kluczem „test-f16-…” i je usuwa. Wymaga migracji F16.
import { randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { odczytajWybor, zapiszWybor, type Wybor } from '../../src/dane/wybor.ts';
import { odczytajDoOdjecia, odejmijZBarku } from '../../src/dane/zuzycie.ts';
import { planZuzycia, type Zmiana } from '../../src/domena/zuzycie.ts';
import { administrator, bezBledu, gosc, idPoKluczu, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

const MOJE = 'test-f16-%';
const BLAD = 'Nie udało się zaktualizować barku. Spróbuj ponownie';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;
let mojito: string;
let rum: string;
let limonka: string;
let cukier: string;

interface Pozycja {
  id: string;
  produkt_id: string;
  pojemnosc_ml: number | null;
  liczba_sztuk: number | null;
  stan: number | null;
}

const barek = async (konto: KontoTymczasowe) =>
  bezBledu(
    await administrator()
      .from('pozycje_barku')
      .select('id, produkt_id, pojemnosc_ml, liczba_sztuk, stan')
      .eq('wlasciciel', konto.id)
      .order('produkt_id'),
  ) as Pozycja[];

/** Pozycje według produktu: stan butelki albo liczba sztuk. */
const ilosci = async (konto: KontoTymczasowe) =>
  Object.fromEntries((await barek(konto)).map((p) => [p.produkt_id, p.liczba_sztuk ?? p.stan]));

const odjeto = async (konto: KontoTymczasowe) =>
  (
    bezBledu(
      await administrator().from('wybory_drinka').select('odjeto_z_barku').eq('wlasciciel', konto.id).single(),
    ) as { odjeto_z_barku: boolean }
  ).odjeto_z_barku;

async function aktualnyWybor(konto: KontoTymczasowe): Promise<Wybor> {
  const odczyt = await odczytajWybor(konto.klient);
  if (!odczyt.ok || !odczyt.wybor) throw new Error('Nie odczytano wyboru');
  return odczyt.wybor;
}

/** Świeży barek (rum 700 ml 100%, 6 limonek, 1 cukier) i nowy wybór: Mojito na 6 osób. */
async function przygotuj(konto: KontoTymczasowe): Promise<Wybor> {
  const admin = administrator();
  bezBledu(await admin.from('pozycje_barku').delete().eq('wlasciciel', konto.id));
  bezBledu(
    await admin.from('pozycje_barku').insert([
      { wlasciciel: konto.id, produkt_id: rum, pojemnosc_ml: 700, liczba_sztuk: null },
      { wlasciciel: konto.id, produkt_id: limonka, pojemnosc_ml: null, liczba_sztuk: 6 },
      { wlasciciel: konto.id, produkt_id: cukier, pojemnosc_ml: null, liczba_sztuk: 1 },
    ]),
  );
  expect(await zapiszWybor(konto.klient, mojito, 6, 'premium')).toBe(true);
  return aktualnyWybor(konto);
}

/** Zmiany tak, jak liczy je ekran: ze świeżego odczytu barku. */
async function zaplanuj(konto: KontoTymczasowe, wybor: Wybor): Promise<Zmiana[]> {
  const odczyt = await odczytajDoOdjecia(konto.klient);
  if (!odczyt.ok) throw new Error('Nie odczytano barku');
  return planZuzycia(wybor.drink, odczyt.pozycje, wybor.osoby).zmiany;
}

const funkcja = (klient: SupabaseClient, data: string, zmiany: unknown) =>
  klient.rpc('odejmij_z_barku', { p_data: data, p_zmiany: zmiany });

/** Id pozycji konta z podanym produktem. */
const pozycjaZ = async (konto: KontoTymczasowe, produkt: string) =>
  (await barek(konto)).find((p) => p.produkt_id === produkt)!.id;

async function posprzataj() {
  const admin = administrator();
  const produkty = bezBledu(await admin.from('produkty').select('id').like('klucz', MOJE));
  if (produkty.length > 0) {
    const ids = produkty.map((p) => p.id as string);
    bezBledu(await admin.from('pozycje_barku').delete().in('produkt_id', ids));
    bezBledu(await admin.from('produkty').delete().in('id', ids));
  }
  bezBledu(await admin.from('rodzaje_skladnikow').delete().like('klucz', MOJE));
}

beforeAll(async () => {
  await posprzataj();
  [ala, obcy] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
  mojito = await idPoKluczu('przepisy', 'mojito');
  [rum, limonka, cukier] = await Promise.all(
    ['bacardi-carta-blanca', 'limonka-bez-marki', 'cukier-bez-marki'].map((klucz) => idPoKluczu('produkty', klucz)),
  );
});

afterAll(async () => {
  await Promise.all([ala?.usun(), obcy?.usun()]);
  await posprzataj();
});

describe('odejmowanie z barku', () => {
  let wybor: Wybor;
  beforeEach(async () => {
    wybor = await przygotuj(ala);
  });

  it('nowe stany są w bazie, cukier zostaje (F16-KA9), a wybór ma „odjęto = tak”', async () => {
    expect(wybor.odjetoZBarku).toBe(false);

    expect(await odejmijZBarku(ala.klient, wybor.data, await zaplanuj(ala, wybor))).toEqual({ ok: true });

    // Rum: 700 − 6 × 50 = 400 ml, czyli 57%. Limonki: 6 − 2.
    expect(await ilosci(ala)).toEqual({ [rum]: 57, [limonka]: 4, [cukier]: 1 });
    const po = await odczytajWybor(ala.klient);
    expect(po).toMatchObject({ ok: true, wybor: { odjetoZBarku: true, data: wybor.data } });
  });

  it('pozycja zużyta w całości znika z barku w tej samej operacji (F16-KA3, KA7)', async () => {
    bezBledu(
      await administrator()
        .from('pozycje_barku')
        .update({ liczba_sztuk: 2 })
        .eq('id', await pozycjaZ(ala, limonka)),
    );

    expect(await odejmijZBarku(ala.klient, wybor.data, await zaplanuj(ala, wybor))).toEqual({ ok: true });

    expect(await ilosci(ala)).toEqual({ [rum]: 57, [cukier]: 1 });
    expect(await odjeto(ala)).toBe(true);
  });

  it('F16-KA4: drugie „Odejmij” i ponowienie po odświeżeniu nie odejmują drugi raz', async () => {
    const zmiany = await zaplanuj(ala, wybor);
    await odejmijZBarku(ala.klient, wybor.data, zmiany);
    const po = await ilosci(ala);

    // To samo podsumowanie jeszcze raz.
    expect(await odejmijZBarku(ala.klient, wybor.data, zmiany)).toEqual({ ok: true });
    expect((await funkcja(ala.klient, wybor.data, zmiany)).data).toBe('juz_odjete');
    // Podsumowanie policzone od nowa na drugim urządzeniu.
    const drugie = await ala.nowaSesja();
    const nowe = await zaplanuj({ ...ala, klient: drugie }, wybor);
    expect((await funkcja(drugie, wybor.data, nowe)).data).toBe('juz_odjete');

    expect(await ilosci(ala)).toEqual(po);
  });

  it('F16-KA4: dwa równoczesne wywołania odejmują tylko raz', async () => {
    const zmiany = await zaplanuj(ala, wybor);

    const wyniki = await Promise.all([
      funkcja(ala.klient, wybor.data, zmiany),
      funkcja(await ala.nowaSesja(), wybor.data, zmiany),
    ]);

    expect(wyniki.map((w) => w.error)).toEqual([null, null]);
    expect(wyniki.map((w) => w.data).sort()).toEqual(['juz_odjete', 'odjete']);
    expect(await ilosci(ala)).toEqual({ [rum]: 57, [limonka]: 4, [cukier]: 1 });
  });

  it('nowy wybór pozwala odjąć znowu, a podsumowanie starego jest odrzucane', async () => {
    const stare = await zaplanuj(ala, wybor);
    await odejmijZBarku(ala.klient, wybor.data, stare);
    expect(await zapiszWybor(ala.klient, mojito, 1, 'premium')).toBe(true);
    const nowy = await aktualnyWybor(ala);
    expect(nowy.odjetoZBarku).toBe(false);

    expect(await odejmijZBarku(ala.klient, wybor.data, stare)).toEqual({ ok: false, blad: BLAD, odswiez: true });
    expect(await ilosci(ala)).toEqual({ [rum]: 57, [limonka]: 4, [cukier]: 1 });

    expect(await odejmijZBarku(ala.klient, nowy.data, await zaplanuj(ala, nowy))).toEqual({ ok: true });
    // 400 − 50 = 350 ml, czyli 50% (57% z 700 ml to 399 ml); limonki: 4 − 1.
    expect(await ilosci(ala)).toEqual({ [rum]: 50, [limonka]: 3, [cukier]: 1 });
  });

  describe('F16-KA5: błąd zapisu jednej pozycji nie zmienia żadnej', () => {
    // Każda lista zaczyna się od poprawnych zmian (w tym usunięcia), a kończy błędną.
    const poprawne = async () => [
      { pozycja: await pozycjaZ(ala, rum), sztuki: false, przed: 100, po: 57 },
      { pozycja: await pozycjaZ(ala, limonka), sztuki: true, przed: 6, po: 0 },
    ];

    it.each([
      ['ilość inna niż w podsumowaniu', 'P0001', { sztuki: true, przed: 2, po: 1 }],
      ['liczba sztuk spoza zakresu', '23514', { sztuki: true, przed: 1, po: 21 }],
      ['butelka opisana jako sztuki albo odwrotnie', 'P0001', { sztuki: false, przed: 1, po: 1 }],
      ['brak ilości po zmianie', '22023', { sztuki: true, przed: 1 }],
      ['nieznana pozycja', 'P0001', { pozycja: '00000000-0000-0000-0000-000000000000', sztuki: true, przed: 1, po: 0 }],
    ])('%s', async (_opis, kod, bledna) => {
      const przed = await barek(ala);
      const zmiany = [...(await poprawne()), { pozycja: await pozycjaZ(ala, cukier), ...bledna }];

      const { error } = await funkcja(ala.klient, wybor.data, zmiany);

      expect(error?.code).toBe(kod);
      expect(await barek(ala)).toEqual(przed);
      expect(await odjeto(ala)).toBe(false);
    });

    it('barek zmieniony po przygotowaniu podsumowania: odmowa i komunikat', async () => {
      const zmiany = await zaplanuj(ala, wybor);
      bezBledu(await ala.klient.from('pozycje_barku').delete().eq('id', await pozycjaZ(ala, limonka)).select('id'));
      const przed = await barek(ala);

      expect(await odejmijZBarku(ala.klient, wybor.data, zmiany)).toEqual({ ok: false, blad: BLAD, odswiez: true });

      expect(await barek(ala)).toEqual(przed);
      expect(await odjeto(ala)).toBe(false);
    });

    it('pusta lista zmian nie oznacza wyboru jako odjętego', async () => {
      expect((await funkcja(ala.klient, wybor.data, [])).error?.code).toBe('22023');
      expect(await odjeto(ala)).toBe(false);
    });
  });

  describe('F16-KA6: cudzego barku nie da się zmienić (N1)', () => {
    it('z datą cudzego wyboru i cudzymi pozycjami', async () => {
      const zmiany = await zaplanuj(ala, wybor);
      const przed = await barek(ala);

      // Bez własnego wyboru i z własnym wyborem: cudzy dla funkcji nie istnieje.
      bezBledu(await administrator().from('wybory_drinka').delete().eq('wlasciciel', obcy.id));
      expect((await funkcja(obcy.klient, wybor.data, zmiany)).data).toBe('inny_wybor');
      await przygotuj(obcy);
      expect((await funkcja(obcy.klient, wybor.data, zmiany)).data).toBe('inny_wybor');

      expect(await barek(ala)).toEqual(przed);
      expect(await odjeto(ala)).toBe(false);
    });

    it('z własnym wyborem i cudzymi pozycjami: nie zmienia się nic u nikogo', async () => {
      const wlasny = await przygotuj(obcy);
      const zmiany = await zaplanuj(ala, wybor);
      const [uAli, uObcego] = [await barek(ala), await barek(obcy)];

      const { error } = await funkcja(obcy.klient, wlasny.data, [
        ...(await zaplanuj(obcy, wlasny)),
        ...zmiany,
      ]);

      expect(error?.code).toBe('P0001');
      expect(await barek(ala)).toEqual(uAli);
      expect(await barek(obcy)).toEqual(uObcego);
      expect([await odjeto(ala), await odjeto(obcy)]).toEqual([false, false]);
    });

    it('bez logowania funkcji nie da się wywołać', async () => {
      const przed = await barek(ala);

      const { error } = await funkcja(gosc(), wybor.data, await zaplanuj(ala, wybor));

      expect(error?.code).toBe('42501');
      expect(await barek(ala)).toEqual(przed);
    });
  });
});

describe('F03-Z7: zmiana ilości po zmianie katalogu', () => {
  it('butelkę rodzaju, który import przełączył na sztuki, da się zmniejszyć', async () => {
    const admin = administrator();
    const klucz = `test-f16-${randomBytes(4).toString('hex')}`;
    const rodzaj = bezBledu(
      await admin
        .from('rodzaje_skladnikow')
        .insert({ klucz, nazwa: `Rodzaj testowy ${klucz}`, kategoria: 'inne', jednostka: 'ml', alkohol: false })
        .select('id')
        .single(),
    ) as { id: string };
    const produkt = bezBledu(
      await admin
        .from('produkty')
        .insert({
          klucz,
          nazwa: 'Produkt testowy F16',
          marka: 'Marka testowa',
          rodzaj_id: rodzaj.id,
          pojemnosc_standardowa: 500,
          moc: 0,
          opis: 'Produkt testowy.',
          cechy_smaku: ['neutralny'],
          poziom: 'standard',
        })
        .select('id')
        .single(),
    ) as { id: string };
    const wybor = await przygotuj(ala);
    const pozycja = bezBledu(
      await ala.klient.from('pozycje_barku').insert({ produkt_id: produkt.id, pojemnosc_ml: 500 }).select('id').single(),
    ) as { id: string };
    bezBledu(await admin.from('rodzaje_skladnikow').update({ jednostka: 'szt' }).eq('id', rodzaj.id).select('id'));

    const wynik = await funkcja(ala.klient, wybor.data, [{ pozycja: pozycja.id, sztuki: false, przed: 100, po: 40 }]);

    expect(wynik.error).toBeNull();
    expect((await ilosci(ala))[produkt.id]).toBe(40);
    // Zmiana pojemności takiej pozycji nadal jest sprawdzana.
    const zmiana = await ala.klient.from('pozycje_barku').update({ pojemnosc_ml: 330 }).eq('id', pozycja.id);
    expect(zmiana.error?.code).toBe('23514');
  });
});
