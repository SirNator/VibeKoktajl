// F12 na bazie deweloperskiej: zapis wyboru drinka (KA4), odczyt na drugim urządzeniu (A19),
// lista zakupów na prawdziwych treściach (KA1–KA3) i N1 (KA5). Zapisy idą tylko na konta
// tymczasowe.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { odczytajWybor, zapiszWybor, type Wybor } from '../../src/dane/wybor.ts';
import { listaZakupow } from '../../src/domena/zakupy.ts';
import { administrator, bezBledu, gosc, idPoKluczu, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;
let dark: string;
let mojito: string;

const wybory = async (id: string) =>
  bezBledu(await administrator().from('wybory_drinka').select('*').eq('wlasciciel', id)) as {
    przepis_id: string;
    liczba_osob: number;
    wersja_produktow: string;
    odjeto_z_barku: boolean;
    data: string;
  }[];

async function odczytaj(klient: KontoTymczasowe['klient']): Promise<Wybor> {
  const odczyt = await odczytajWybor(klient);
  if (!odczyt.ok || !odczyt.wybor) throw new Error('Nie odczytano wyboru');
  return odczyt.wybor;
}

beforeAll(async () => {
  [ala, obcy] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
  [dark, mojito] = await Promise.all([idPoKluczu('przepisy', 'dark-n-stormy'), idPoKluczu('przepisy', 'mojito')]);
  const piwo = await idPoKluczu('produkty', 'fever-tree-ginger-beer');
  bezBledu(
    await administrator()
      .from('pozycje_barku')
      .insert({ wlasciciel: ala.id, produkt_id: piwo, pojemnosc_ml: 330, stan: 100 })
      .select('id'),
  );
});

afterAll(async () => {
  await Promise.all([ala?.usun(), obcy?.usun()]);
});

describe('zapis i odczyt wyboru', () => {
  it('konto bez wyboru dostaje pustą odpowiedź', async () => {
    expect(await odczytajWybor(ala.klient)).toEqual({ ok: true, wybor: null });
  });

  it('zapisuje przepis, liczbę osób, wersję i datę z bazy', async () => {
    const przed = Date.now();

    expect(await zapiszWybor(ala.klient, dark, 6, 'dyskont')).toBe(true);

    const [wiersz, ...reszta] = await wybory(ala.id);
    expect(reszta).toEqual([]);
    expect(wiersz).toMatchObject({
      przepis_id: dark,
      liczba_osob: 6,
      wersja_produktow: 'dyskont',
      odjeto_z_barku: false,
    });
    // Zapas na różnicę zegarów komputera i usługi.
    expect(Math.abs(Date.parse(wiersz.data) - przed)).toBeLessThan(5 * 60_000);
  });

  it('A19: ten sam wybór widać po zalogowaniu na drugim urządzeniu', async () => {
    const wybor = await odczytaj(await ala.nowaSesja());

    expect(wybor).toMatchObject({ osoby: 6, wersja: 'dyskont', drink: { klucz: 'dark-n-stormy' } });
  });

  it('F12-KA1, KA2, KA3: lista na prawdziwych treściach', async () => {
    const { drink, osoby, wersja } = await odczytaj(ala.klient);
    const lista = Object.fromEntries(listaZakupow(drink, osoby, wersja).map((p) => [p.rodzaj, p]));
    const rum = drink.rodzaje['rum-ciemny'].dyskont!;

    // 6 × 100 ml, w barku 330 ml.
    expect(lista['piwo-imbirowe'].tekst).toContain(': dokup 270 ml — ');
    // Polecany produkt ma butelkę 200 ml, więc potrzebne są dwie; tańszego odpowiednika brak.
    expect(lista['piwo-imbirowe'].tekst).toMatch(/ 200 ml × 2$/);
    expect(lista['piwo-imbirowe'].brakTanszego).toBe(true);
    expect(lista['rum-ciemny'].tekst).toContain(': dokup 300 ml — ');
    expect(lista['rum-ciemny'].tekst).toContain(rum.nazwa);
    expect(lista['rum-ciemny'].siec).toBe(rum.siec);
    expect(rum.siec).toBeTruthy();
    expect(rum.pojemnoscStandardowa).toBeGreaterThan(0);
    expect(lista.limonka.tekst).toContain(': dokup 2 szt. — ');
    expect(lista.lod.tekst).toMatch(/^[^:]+ — /);
  });

  it('F12-KA4: nowy wybór zastępuje poprzedni, z nową datą i bez „odjęto z barku”', async () => {
    bezBledu(
      await administrator()
        .from('wybory_drinka')
        .update({ odjeto_z_barku: true, data: '2020-01-01T00:00:00Z' })
        .eq('wlasciciel', ala.id)
        .select('wlasciciel'),
    );

    expect(await zapiszWybor(ala.klient, mojito, 2, 'premium')).toBe(true);

    const po = await wybory(ala.id);
    expect(po).toEqual([
      expect.objectContaining({
        przepis_id: mojito,
        liczba_osob: 2,
        wersja_produktow: 'premium',
        odjeto_z_barku: false,
      }),
    ]);
    expect(Date.parse(po[0].data)).toBeGreaterThan(Date.parse('2021-01-01T00:00:00Z'));
    expect((await odczytaj(ala.klient)).drink.klucz).toBe('mojito');
  });

  it('zły zapis daje fałsz zamiast wyjątku i zostawia poprzedni wybór', async () => {
    expect(await zapiszWybor(ala.klient, mojito, 11, 'premium')).toBe(false);
    expect(await zapiszWybor(gosc(), mojito, 2, 'premium')).toBe(false);

    expect(await wybory(ala.id)).toEqual([expect.objectContaining({ liczba_osob: 2 })]);
  });

  it('bez logowania nie czyta niczego', async () => {
    expect(await odczytajWybor(gosc())).toEqual({ ok: false });
  });
});

describe('F12-KA5: wybór tylko dla właściciela (N1)', () => {
  it('drugie konto go nie widzi, nie zmienia i nie dopisuje w cudzym imieniu', async () => {
    const przed = await wybory(ala.id);

    expect(await odczytajWybor(obcy.klient)).toEqual({ ok: true, wybor: null });
    expect(bezBledu(await obcy.klient.from('wybory_drinka').select('*').eq('wlasciciel', ala.id))).toEqual([]);
    expect(
      bezBledu(
        await obcy.klient
          .from('wybory_drinka')
          .update({ liczba_osob: 9 })
          .eq('wlasciciel', ala.id)
          .select('wlasciciel'),
      ),
    ).toEqual([]);
    const nadpisanie = await obcy.klient
      .from('wybory_drinka')
      .upsert(
        { wlasciciel: ala.id, przepis_id: dark, liczba_osob: 9, wersja_produktow: 'dyskont' },
        { onConflict: 'wlasciciel' },
      );
    expect(nadpisanie.error?.code).toBe('42501');

    // Zapis drugiego konta powstaje u niego i nie zmienia cudzego.
    expect(await zapiszWybor(obcy.klient, dark, 3, 'dyskont')).toBe(true);
    expect(await wybory(ala.id)).toEqual(przed);
    expect(await wybory(obcy.id)).toHaveLength(1);
  });
});
