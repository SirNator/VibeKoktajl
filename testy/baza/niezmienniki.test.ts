// N1: użytkownik nie widzi i nie zmienia cudzych danych. N2: treści zmienia tylko właściciel treści.
// Zapytania idą prosto do bazy, z pominięciem interfejsu, na kontach tymczasowych.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  TABELE_TRESCI,
  TABELE_UZYTKOWNIKA,
  TABELE_WEWNETRZNE,
  administrator,
  bezBledu,
  daneStartowe,
  idPoKluczu,
  kolumnaWlasciciela,
  kontoTymczasowe,
  wypelnijDane,
  type KontoTymczasowe,
} from './pomoc.ts';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;

beforeAll(async () => {
  await daneStartowe();
  ala = await kontoTymczasowe();
  obcy = await kontoTymczasowe();
  await wypelnijDane(ala.id);
});

afterAll(async () => {
  await ala?.usun();
  await obcy?.usun();
});

const wierszeAli = async (tabela: (typeof TABELE_UZYTKOWNIKA)[number]) =>
  bezBledu(await administrator().from(tabela).select('*').eq(kolumnaWlasciciela(tabela), ala.id));

// Zmiana, która dla właściciela byłaby poprawna.
const ZMIANY = {
  profile: { imie: 'Zmienione' },
  pozycje_barku: { stan: 1 },
  ustawienia_drinka: { kwasnosc: 2 },
  wybory_drinka: { liczba_osob: 10 },
} as const;

describe('N1: dane innego użytkownika', () => {
  it.each(TABELE_UZYTKOWNIKA)('właściciel widzi swój wiersz, obcy nie: %s', async (tabela) => {
    const kolumna = kolumnaWlasciciela(tabela);
    expect(bezBledu(await ala.klient.from(tabela).select('*'))).toHaveLength(1);
    expect(bezBledu(await obcy.klient.from(tabela).select('*').eq(kolumna, ala.id))).toEqual([]);
  });

  it.each(TABELE_UZYTKOWNIKA)('obcy nie zmienia i nie usuwa: %s', async (tabela) => {
    const kolumna = kolumnaWlasciciela(tabela);
    const przed = await wierszeAli(tabela);

    const zmiana = await obcy.klient.from(tabela).update(ZMIANY[tabela]).eq(kolumna, ala.id).select();
    expect(zmiana.data ?? []).toEqual([]);

    const usuniecie = await obcy.klient.from(tabela).delete().eq(kolumna, ala.id).select();
    expect(usuniecie.data ?? []).toEqual([]);

    expect(await wierszeAli(tabela)).toEqual(przed);
  });

  it('obcy nie dopisze pozycji do cudzego barku', async () => {
    const produkt = await idPoKluczu('produkty', 'tanqueray-london-dry');
    const { error } = await obcy.klient
      .from('pozycje_barku')
      .insert({ wlasciciel: ala.id, produkt_id: produkt, pojemnosc_ml: 700 });
    expect(error?.code).toBe('42501');
    expect(await wierszeAli('pozycje_barku')).toHaveLength(1);
  });

  it('właściciel nie przepisze swojej pozycji na inne konto', async () => {
    const { error } = await ala.klient.from('pozycje_barku').update({ wlasciciel: obcy.id }).eq('wlasciciel', ala.id);
    expect(error?.code).toBe('42501');
    expect(await wierszeAli('pozycje_barku')).toHaveLength(1);
  });

  it('właściciel pozycji wynika z sesji, gdy zapis go nie podaje', async () => {
    const produkt = await idPoKluczu('produkty', 'tanqueray-london-dry');
    const pozycja = bezBledu(
      await obcy.klient
        .from('pozycje_barku')
        .insert({ produkt_id: produkt, pojemnosc_ml: 700 })
        .select('wlasciciel')
        .single(),
    );
    expect(pozycja.wlasciciel).toBe(obcy.id);
  });
});

describe('N2: treści', () => {
  it.each(TABELE_TRESCI)('zalogowany czyta, ale nie dodaje, nie zmienia i nie usuwa: %s', async (tabela) => {
    const admin = administrator();
    const przed = bezBledu(await admin.from(tabela).select('*'));
    expect(przed.length).toBeGreaterThan(0);
    expect(bezBledu(await ala.klient.from(tabela).select('*')).length).toBe(przed.length);

    const [wiersz] = przed as Record<string, unknown>[];
    const [kolumna, wartosc] = Object.entries(wiersz)[0] as [string, string];

    const dodanie = await ala.klient.from(tabela).insert(wiersz);
    const zmiana = await ala.klient.from(tabela).update({ [kolumna]: wartosc }).eq(kolumna, wartosc);
    const usuniecie = await ala.klient.from(tabela).delete().eq(kolumna, wartosc);

    expect([dodanie.error?.code, zmiana.error?.code, usuniecie.error?.code]).toEqual(['42501', '42501', '42501']);
    expect(bezBledu(await admin.from(tabela).select('*')).length).toBe(przed.length);
  });

  it.each(TABELE_WEWNETRZNE)('zalogowany nie widzi pól właściciela treści: %s', async (tabela) => {
    const { data, error } = await ala.klient.from(tabela).select('*');
    expect(data).toBeNull();
    expect(error?.code).toBe('42501');
  });
});
