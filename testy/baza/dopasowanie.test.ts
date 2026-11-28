// F11 na bazie deweloperskiej: zapis suwaków widoczny w drugiej sesji (KA4), zakres −2…+2,
// N1 (KA6) i wersja bez alkoholu na prawdziwych treściach. Zapisy idą tylko na konta
// tymczasowe.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { odczytajDopasowanie, odczytajDrinka, zapiszDopasowanie, zapiszWersje } from '../../src/dane/drink.ts';
import { odczytajWybor, zapiszWybor } from '../../src/dane/wybor.ts';
import { BEZ_DOPASOWANIA, dopasujSkladniki, type Dopasowanie } from '../../src/domena/dopasowanie.ts';
import type { DaneDrinka } from '../../src/domena/drink.ts';
import { administrator, bezBledu, gosc, idPoKluczu, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

let ala: KontoTymczasowe;
let obcy: KontoTymczasowe;
let mojito: string;

const USTAWIONE: Dopasowanie = { kwasnosc: -1, slodycz: 2, moc: -2, bezAlkoholu: false };

async function odczytaj(klient: KontoTymczasowe['klient'], klucz = 'mojito'): Promise<DaneDrinka> {
  const odczyt = await odczytajDrinka(klient, klucz);
  if (!odczyt.ok || !odczyt.drink) throw new Error('Nie odczytano drinka');
  return odczyt.drink;
}

const wiersze = async (id: string) =>
  bezBledu(await administrator().from('ustawienia_drinka').select('*').eq('wlasciciel', id));

beforeAll(async () => {
  [ala, obcy] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
  mojito = await idPoKluczu('przepisy', 'mojito');
});

afterAll(async () => {
  await Promise.all([ala?.usun(), obcy?.usun()]);
});

describe('odczyt ustawień z drinkiem', () => {
  it('bez zapisu drink ma ilości z przepisu, a składniki rolę i oznaczenie alkoholu', async () => {
    const drink = await odczytaj(ala.klient);

    expect(drink.dopasowanie).toEqual(BEZ_DOPASOWANIA);
    expect(Object.fromEntries(drink.skladniki.map((s) => [s.rodzaj, [s.rola, s.alkohol]]))).toMatchObject({
      'rum-bialy': ['baza', true],
      'sok-z-limonki': ['kwasny', false],
      cukier: ['slodki', false],
    });
  });

  it.each([
    ['margarita', ['tequila', 'likier-pomaranczowy']],
    // Angostura nie jest oznaczona jako alkohol, ale jej produkt ma moc powyżej zera.
    ['old-fashioned', ['bourbon', 'angostura']],
    ['manhattan', ['bourbon', 'wermut-czerwony-slodki', 'angostura']],
  ])('PA-7: w wersji bez alkoholu z przepisu %s odpada cały alkohol', async (klucz, odpada) => {
    const { skladniki } = await odczytaj(ala.klient, klucz);
    const zostaje = dopasujSkladniki(skladniki, { ...BEZ_DOPASOWANIA, bezAlkoholu: true }).map((s) => s.rodzaj);

    expect(skladniki.map((s) => s.rodzaj).filter((r) => !zostaje.includes(r)).sort()).toEqual([...odpada].sort());
  });
});

describe('F11-KA4: ustawienia zostają między urządzeniami', () => {
  it('zapisane na jednym są odczytane na drugim, po wylogowaniu pierwszego', async () => {
    const pierwsze = await ala.nowaSesja();
    expect(await zapiszDopasowanie(pierwsze, mojito, { ...BEZ_DOPASOWANIA, kwasnosc: -1 })).toBe(true);
    await pierwsze.auth.signOut({ scope: 'local' });

    const drugie = await ala.nowaSesja();
    expect((await odczytaj(drugie)).dopasowanie).toEqual({ ...BEZ_DOPASOWANIA, kwasnosc: -1 });
    // Inny drink zostaje bez zmian.
    expect((await odczytaj(drugie, 'negroni')).dopasowanie).toEqual(BEZ_DOPASOWANIA);
  });

  it('suwaki i zakładka są w jednym wierszu i nie nadpisują się nawzajem', async () => {
    expect(await zapiszWersje(ala.klient, mojito, 'dyskont')).toBe(true);
    expect(await zapiszDopasowanie(ala.klient, mojito, { ...USTAWIONE, bezAlkoholu: true })).toBe(true);

    expect(await odczytaj(ala.klient)).toMatchObject({
      wersja: 'dyskont',
      dopasowanie: { ...USTAWIONE, bezAlkoholu: true },
    });
    expect(await zapiszWersje(ala.klient, mojito, 'premium')).toBe(true);
    expect(await wiersze(ala.id)).toEqual([
      expect.objectContaining({
        wersja_produktow: 'premium',
        kwasnosc: -1,
        slodycz: 2,
        moc: -2,
        bez_alkoholu: true,
      }),
    ]);
  });

  it('lista zakupów i odejmowanie dostają te same ustawienia', async () => {
    expect(await zapiszDopasowanie(ala.klient, mojito, USTAWIONE)).toBe(true);
    expect(await zapiszWybor(ala.klient, mojito, 2, 'premium')).toBe(true);

    const wybor = await odczytajWybor(await ala.nowaSesja());
    expect(wybor.ok && wybor.wybor?.drink.dopasowanie).toEqual(USTAWIONE);
    expect(await odczytajDopasowanie(ala.klient, mojito)).toEqual({ ok: true, dopasowanie: USTAWIONE });
  });
});

describe('wartość spoza −2…+2 z pominięciem interfejsu', () => {
  it.each([
    ['kwasnosc', -3],
    ['kwasnosc', 3],
    ['slodycz', 3],
    ['moc', -3],
  ])('%s = %i: zapis odrzucony, zostaje poprzednia', async (pole, wartosc) => {
    expect(await zapiszDopasowanie(ala.klient, mojito, USTAWIONE)).toBe(true);

    const zmiana = await ala.klient.from('ustawienia_drinka').update({ [pole]: wartosc }).eq('przepis_id', mojito);

    expect(zmiana.error?.code).toBe('23514');
    expect(await odczytajDopasowanie(ala.klient, mojito)).toEqual({ ok: true, dopasowanie: USTAWIONE });
  });

  it('także przy pierwszym zapisie i przez warstwę zapisu', async () => {
    const negroni = await idPoKluczu('przepisy', 'negroni');

    expect(await zapiszDopasowanie(ala.klient, negroni, { ...BEZ_DOPASOWANIA, moc: 5 })).toBe(false);
    // Ułamek nie jest stopniem suwaka.
    expect(await zapiszDopasowanie(ala.klient, negroni, { ...BEZ_DOPASOWANIA, moc: 0.5 })).toBe(false);

    expect((await wiersze(ala.id)).map((w) => w.przepis_id)).toEqual([mojito]);
  });
});

describe('F11-KA6: ustawienia tylko dla właściciela (N1)', () => {
  it('drugie konto ich nie widzi, nie zmienia i nie dopisuje w cudzym imieniu', async () => {
    expect(await zapiszDopasowanie(ala.klient, mojito, USTAWIONE)).toBe(true);

    expect((await odczytaj(obcy.klient)).dopasowanie).toEqual(BEZ_DOPASOWANIA);
    expect(
      bezBledu(
        await obcy.klient
          .from('ustawienia_drinka')
          .update({ kwasnosc: 2, bez_alkoholu: true })
          .eq('wlasciciel', ala.id)
          .select('przepis_id'),
      ),
    ).toEqual([]);
    const nadpisanie = await obcy.klient
      .from('ustawienia_drinka')
      .upsert({ wlasciciel: ala.id, przepis_id: mojito, kwasnosc: 2 }, { onConflict: 'wlasciciel,przepis_id' });
    expect(nadpisanie.error?.code).toBe('42501');

    // Zapis drugiego konta powstaje u niego i nie zmienia cudzego.
    expect(await zapiszDopasowanie(obcy.klient, mojito, { ...BEZ_DOPASOWANIA, moc: 1 })).toBe(true);
    expect(await odczytajDopasowanie(ala.klient, mojito)).toEqual({ ok: true, dopasowanie: USTAWIONE });
    expect(await wiersze(obcy.id)).toHaveLength(1);
  });

  it('bez logowania nie da się odczytać ani zapisać', async () => {
    expect(await zapiszDopasowanie(gosc(), mojito, USTAWIONE)).toBe(false);
    expect(await odczytajDopasowanie(gosc(), mojito)).toEqual({ ok: false, brakSieci: false });
  });
});
