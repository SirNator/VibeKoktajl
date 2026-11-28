// F10 na bazie deweloperskiej: odczyt szczegółów drinka z prawdziwymi treściami, zapis
// wybranej zakładki widoczny na drugim urządzeniu (KA4) i N1 (KA5). Zapisy idą tylko na konta
// tymczasowe.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { odczytajDrinka, zapiszWersje } from '../../src/dane/drink.ts';
import type { DaneDrinka } from '../../src/domena/drink.ts';
import { administrator, bezBledu, gosc, idPoKluczu, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;
let mojito: string;

async function odczytaj(klient: KontoTymczasowe['klient'], klucz = 'mojito'): Promise<DaneDrinka> {
  const odczyt = await odczytajDrinka(klient, klucz);
  if (!odczyt.ok || !odczyt.drink) throw new Error('Nie odczytano drinka');
  return odczyt.drink;
}

const ustawienia = async (id: string) =>
  bezBledu(await administrator().from('ustawienia_drinka').select('*').eq('wlasciciel', id));

beforeAll(async () => {
  [ala, obcy] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
  mojito = await idPoKluczu('przepisy', 'mojito');
  const rum = await idPoKluczu('produkty', 'bacardi-carta-blanca');
  bezBledu(
    await administrator()
      .from('pozycje_barku')
      .insert({ wlasciciel: ala.id, produkt_id: rum, pojemnosc_ml: 700, stan: 40 })
      .select('id'),
  );
});

afterAll(async () => {
  await Promise.all([ala?.usun(), obcy?.usun()]);
});

describe('odczyt szczegółów drinka', () => {
  it('daje opis, kroki, obraz i składniki według roli z polecanymi produktami', async () => {
    const drink = await odczytaj(ala.klient);

    expect(drink).toMatchObject({ klucz: 'mojito', nazwa: 'Mojito', id: mojito, wersja: 'premium' });
    expect(drink.kroki.length).toBeGreaterThanOrEqual(2);
    expect(drink.zamiennikBezalkoholowy).toContain('Mojito 0%');
    expect(drink.skladniki[0]).toEqual({ rodzaj: 'rum-bialy', ilosc: 50, jednostka: 'ml', rola: 'baza', alkohol: true });
    expect(drink.skladniki.at(-1)!.rodzaj).toBe('limonka');
    const rum = drink.rodzaje['rum-bialy'];
    expect(rum.premium).toMatchObject({ marka: expect.any(String), nazwa: expect.any(String) });
    expect(rum.dyskont!.siec).toBeTruthy();
    expect(drink.rodzaje.limonka.dyskont).toEqual(drink.rodzaje.limonka.premium);
    expect((await fetch(drink.obraz!)).status).toBe(200);
  });

  it('daje adres miniatury, który się otwiera', async () => {
    const wszystkie = bezBledu(await administrator().from('przepisy').select('klucz')) as { klucz: string }[];
    let miniatura: string | null = null;
    for (const { klucz } of wszystkie) {
      const drink = await odczytaj(ala.klient, klucz);
      miniatura = Object.values(drink.rodzaje).find((r) => r.premium?.miniatura)?.premium?.miniatura ?? null;
      if (miniatura) break;
    }
    expect(miniatura).toMatch(/\/zdjecia-produktow\/.+\/160\.webp$/);
    expect((await fetch(miniatura!)).status).toBe(200);
  });

  it('daje tylko własny barek', async () => {
    expect((await odczytaj(ala.klient)).barek).toEqual([
      { rodzaj: 'rum-bialy', pojemnoscMl: 700, liczbaSztuk: null, stan: 40 },
    ]);
    expect((await odczytaj(obcy.klient)).barek).toEqual([]);
  });

  it('dla nieistniejącego przepisu i dziwnego adresu nie znajduje drinka', async () => {
    expect(await odczytajDrinka(ala.klient, 'nie-ma-takiego')).toEqual({ ok: true, drink: null });
    expect(await odczytajDrinka(ala.klient, '../Mojito')).toEqual({ ok: true, drink: null });
  });

  it('bez logowania nie czyta niczego', async () => {
    expect(await odczytajDrinka(gosc(), 'mojito')).toEqual({ ok: false });
  });
});

describe('F10-KA4: wybrana zakładka', () => {
  it('zapisana na jednym urządzeniu jest odczytana na drugim, po wylogowaniu pierwszego', async () => {
    const pierwsze = await ala.nowaSesja();
    expect(await zapiszWersje(pierwsze, mojito, 'dyskont')).toBe(true);
    await pierwsze.auth.signOut({ scope: 'local' });

    expect((await odczytaj(await ala.nowaSesja())).wersja).toBe('dyskont');
    // Inny drink ma nadal wersję domyślną.
    expect((await odczytaj(ala.klient, 'negroni')).wersja).toBe('premium');
  });

  it('ponowny zapis zmienia ten sam wiersz i nie rusza pozostałych pól', async () => {
    bezBledu(
      await administrator()
        .from('ustawienia_drinka')
        .update({ kwasnosc: 1, slodycz: -1 })
        .eq('wlasciciel', ala.id)
        .select('przepis_id'),
    );

    expect(await zapiszWersje(ala.klient, mojito, 'premium')).toBe(true);

    expect(await ustawienia(ala.id)).toEqual([
      expect.objectContaining({ przepis_id: mojito, wersja_produktow: 'premium', kwasnosc: 1, slodycz: -1 }),
    ]);
  });

  it('nieudany zapis daje fałsz zamiast wyjątku', async () => {
    expect(await zapiszWersje(gosc(), mojito, 'dyskont')).toBe(false);
  });
});

describe('F10-KA5: ustawienia drinka tylko dla właściciela (N1)', () => {
  it('drugie konto ich nie widzi, nie zmienia i nie dopisuje w cudzym imieniu', async () => {
    expect(await zapiszWersje(ala.klient, mojito, 'dyskont')).toBe(true);

    expect((await odczytaj(obcy.klient)).wersja).toBe('premium');
    expect(bezBledu(await obcy.klient.from('ustawienia_drinka').select('*'))).toEqual([]);
    expect(
      bezBledu(
        await obcy.klient
          .from('ustawienia_drinka')
          .update({ wersja_produktow: 'premium' })
          .eq('wlasciciel', ala.id)
          .select('przepis_id'),
      ),
    ).toEqual([]);
    const negroni = await idPoKluczu('przepisy', 'negroni');
    const wCudzymImieniu = await obcy.klient
      .from('ustawienia_drinka')
      .insert({ wlasciciel: ala.id, przepis_id: negroni, wersja_produktow: 'premium' });
    expect(wCudzymImieniu.error?.code).toBe('42501');
    const nadpisanie = await obcy.klient
      .from('ustawienia_drinka')
      .upsert(
        { wlasciciel: ala.id, przepis_id: mojito, wersja_produktow: 'premium' },
        { onConflict: 'wlasciciel,przepis_id' },
      );
    expect(nadpisanie.error?.code).toBe('42501');

    // Zapis drugiego konta powstaje u niego i nie zmienia cudzego.
    expect(await zapiszWersje(obcy.klient, mojito, 'premium')).toBe(true);
    expect(await ustawienia(ala.id)).toEqual([expect.objectContaining({ wersja_produktow: 'dyskont' })]);
    expect(await ustawienia(obcy.id)).toHaveLength(1);
  });
});
