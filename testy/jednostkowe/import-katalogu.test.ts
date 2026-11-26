// F03: import katalogu na atrapie bazy i atrapie źródła, bez sieci i bez pliku .env.
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it } from 'vitest';
import { BladZapisu } from '../../skrypty/import/magazyn.ts';
import { przygotujObrazy } from '../../skrypty/import/obrazy.ts';
import { raportKoncowy, wykonajImport, zgodneZProbnym } from '../../skrypty/import/wykonaj.ts';
import { czytajKatalog } from '../../skrypty/tresci/czytaj.ts';
import {
  ile,
  jestCoZapisac,
  planujImport,
  raportProbny,
  type PlikiKatalogu,
} from '../../src/domena/import-katalogu.ts';
import type { Rekord } from '../../src/domena/tresci.ts';
import { sciezkaMiniatury, sciezkaWidoku } from '../../src/domena/zdjecia-produktow.ts';
import { KOD_ZE_ZDJECIEM, PRODUKTY_ZRODLA, katalogTestowy } from '../atrapy/katalog-importu.ts';
import { AtrapaMagazynu } from '../atrapy/magazyn-katalogu.ts';
import { AtrapaZrodlaProduktow } from '../atrapy/zrodlo-produktow.ts';

let magazyn: AtrapaMagazynu;
let zrodlo: AtrapaZrodlaProduktow;
let pliki: PlikiKatalogu;
let przerwy: number[];

beforeEach(() => {
  magazyn = new AtrapaMagazynu();
  zrodlo = new AtrapaZrodlaProduktow(PRODUKTY_ZRODLA);
  pliki = katalogTestowy();
  przerwy = [];
});

const plan = async () => planujImport(pliki, await magazyn.odczytaj());

async function importuj() {
  return wykonajImport(await plan(), magazyn, {
    zrodlo,
    przygotujObrazy,
    czekaj: async (ms) => void przerwy.push(ms),
  });
}

const wPlikach = (zbior: keyof PlikiKatalogu, klucz: string): Rekord =>
  pliki[zbior].find((r) => r.klucz === klucz)!;

describe('F03-KA1: pierwszy import 3 rodzajów i 6 produktów', () => {
  it('przebieg próbny niczego nie zapisuje i podaje te same liczby co baza po imporcie', async () => {
    const probny = await plan();
    expect(magazyn.zapisy).toBe(0);
    expect(zrodlo.zapytania).toEqual([]);
    expect([ile(probny.rodzaje, 'dodany'), ile(probny.produkty, 'dodany')]).toEqual([3, 6]);
    expect(probny.po).toEqual({ rodzaje: 3, produkty: 6 });
    expect(raportProbny(probny)).toContain('Rodzaje składników: dodane 3');
    expect(raportProbny(probny)).toContain('Zdjęcia do pobrania ze źródła: 2.');

    const wynik = await importuj();
    expect([magazyn.rodzaje.length, magazyn.produkty.length]).toEqual([3, 6]);
    expect(wynik.wBazie).toEqual(probny.po);
    expect(zgodneZProbnym(wynik)).toBe(true);
    expect(wynik.bledyZapisu).toBe(0);
    expect(raportKoncowy(wynik)).toContain('Liczby zgadzają się z przebiegiem próbnym.');
  });

  it('ustawia produkty premium i dyskontowe rodzajów', async () => {
    await importuj();
    const rum = magazyn.rodzaje.find((r) => r.klucz === 'test-f03-rum')!;
    expect(rum.produkt_premium_id).toBe(magazyn.produkt('test-f03-rum-premium').id);
    expect(rum.produkt_dyskont_id).toBe(magazyn.produkt('test-f03-rum-dyskont').id);
  });

  it('zapisuje zdjęcie w dwóch rozmiarach z licencją i źródłem, bez kodu w ścieżce', async () => {
    const wynik = await importuj();
    const produkt = magazyn.produkt('test-f03-rum-premium');
    expect(produkt.zdjecie).toBe(sciezkaWidoku(produkt.id));
    expect(produkt.zdjecie).not.toContain(KOD_ZE_ZDJECIEM);
    expect(produkt.licencja_zdjecia).toBe(
      'licencja testowa, https://world.openfoodfacts.org/product/0080000099901',
    );
    expect([...magazyn.pliki.keys()].sort()).toEqual(
      [produkt.zdjecie!, sciezkaMiniatury(produkt.zdjecie!)].sort(),
    );
    expect(wynik.zapisaneZdjecia).toBe(1);
  });

  it('pyta źródło tylko o produkty z kodem i licencją zdjęcia', async () => {
    await importuj();
    expect(zrodlo.zapytania).toEqual(['0080000099901', '0080000099902']);
  });
});

describe('F03-KA2: ponowny import nie dubluje', () => {
  it('drugi raz nic nie dodaje, nie zmienia i nie pobiera ponownie zapisanego zdjęcia', async () => {
    await importuj();
    const przed = await magazyn.odczytaj();
    zrodlo.zapytania.length = 0;

    const probny = await plan();
    expect(ile(probny.rodzaje, 'bez_zmian')).toBe(3);
    expect(ile(probny.produkty, 'bez_zmian')).toBe(6);
    await importuj();

    expect(await magazyn.odczytaj()).toEqual(przed);
    // Ponawiamy tylko zdjęcie, którego poprzednio nie było.
    expect(zrodlo.zapytania).toEqual(['0080000099902']);
  });

  it('po komplecie zdjęć nie ma nic do zapisania', async () => {
    delete wPlikach('produkty', 'test-f03-rum-dyskont').zdjecie;
    await importuj();
    expect(jestCoZapisac(await plan())).toBe(false);
  });

  it('rozpoznaje produkt po kodzie kreskowym mimo innego klucza i nazwy', async () => {
    await importuj();
    const przed = magazyn.produkt('test-f03-tonik-premium').id;
    Object.assign(wPlikach('produkty', 'test-f03-tonik-premium'), { klucz: 'test-f03-tonik-nowy', nazwa: 'Tonik nowy' });
    wPlikach('rodzaje', 'test-f03-tonik').produkt_premium = 'test-f03-tonik-nowy';
    await importuj();

    expect(magazyn.produkty).toHaveLength(6);
    expect(magazyn.produkt('test-f03-tonik-nowy')).toMatchObject({ id: przed, nazwa: 'Tonik nowy' });
  });

  it('bez kodu rozpoznaje po marce i nazwie, bez względu na wielkość liter i spacje', async () => {
    await importuj();
    const przed = magazyn.produkt('test-f03-rum-bez-kodu').id;
    Object.assign(wPlikach('produkty', 'test-f03-rum-bez-kodu'), {
      klucz: 'test-f03-inny-klucz', marka: 'marka  TESTOWA f03', nazwa: 'RUM BEZ KODU',
    });
    await importuj();

    expect(magazyn.produkty).toHaveLength(6);
    expect(magazyn.produkt('test-f03-inny-klucz').id).toBe(przed);
  });

  it('kod dopisany później do produktu bez kodu nie tworzy drugiego rekordu', async () => {
    await importuj();
    Object.assign(wPlikach('produkty', 'test-f03-rum-bez-kodu'), {
      klucz: 'test-f03-z-kodem', kod_kreskowy: '0080000099909',
    });
    await importuj();
    expect(magazyn.produkty).toHaveLength(6);
    expect(magazyn.produkt('test-f03-z-kodem').kod_kreskowy).toBe('0080000099909');
  });
});

describe('F03-KA3 (N5): produkt poprawiony ręcznie', () => {
  beforeEach(async () => {
    await importuj();
    Object.assign(magazyn.produkt('test-f03-rum-premium'), { opis: 'Opis właściciela.', poprawiony_recznie: true });
  });

  it('nie zmienia się przy innym opisie w pliku, a raport mówi dlaczego', async () => {
    Object.assign(wPlikach('produkty', 'test-f03-rum-premium'), { opis: 'Inny opis z pliku.', moc: '40' });
    delete wPlikach('produkty', 'test-f03-rum-premium').zdjecie;
    const przed = structuredClone(magazyn.produkt('test-f03-rum-premium'));

    expect(raportProbny(await plan())).toContain('produkt „test-f03-rum-premium”: pominięty – poprawiony ręcznie');
    await importuj();

    expect(magazyn.produkt('test-f03-rum-premium')).toEqual(przed);
    expect(magazyn.pliki.size).toBe(2);
    expect(magazyn.produkty).toHaveLength(6);
  });

  it('nadal jest wskazany jako produkt premium rodzaju', async () => {
    await importuj();
    const rum = magazyn.rodzaje.find((r) => r.klucz === 'test-f03-rum')!;
    expect(rum.produkt_premium_id).toBe(magazyn.produkt('test-f03-rum-premium').id);
  });

  it('nie zostaje dodany drugi raz, gdy właściciel zmienił mu w bazie markę i kod', async () => {
    Object.assign(magazyn.produkt('test-f03-rum-premium'), { marka: 'Inna', kod_kreskowy: '0080000099955' });
    await importuj();
    expect(magazyn.produkty).toHaveLength(6);
    expect(magazyn.produkt('test-f03-rum-premium').marka).toBe('Inna');
  });
});

describe('F03-KA5: brak zdjęcia albo źródło niedostępne', () => {
  it('produkt bez zdjęcia w źródle jest zapisany i wymieniony jako „bez zdjęcia”', async () => {
    const wynik = await importuj();
    expect(magazyn.produkt('test-f03-rum-dyskont').zdjecie).toBeNull();
    expect(wynik.bezZdjecia).toContainEqual({ klucz: 'test-f03-rum-dyskont', powod: 'źródło nie ma zdjęcia' });
    expect(wynik.bezZdjecia.map((b) => b.klucz).sort()).toEqual(
      magazyn.produkty.filter((p) => !p.zdjecie).map((p) => p.klucz).sort(),
    );
    expect(raportKoncowy(wynik)).toContain('Bez zdjęcia (5):');
  });

  it('przy braku sieci robi 2 ponowienia, zapisuje wszystkie produkty i idzie dalej', async () => {
    zrodlo.awarie = 100;
    const wynik = await importuj();

    expect(magazyn.produkty).toHaveLength(6);
    expect(zrodlo.zapytania).toEqual([
      '0080000099901', '0080000099901', '0080000099901',
      '0080000099902', '0080000099902', '0080000099902',
    ]);
    expect(przerwy).toHaveLength(4);
    expect(wynik.bezZdjecia).toHaveLength(6);
    expect(wynik.bezZdjecia.filter((b) => b.powod.startsWith('źródło niedostępne'))).toHaveLength(2);
    expect(zgodneZProbnym(wynik)).toBe(true);
  });

  it('po jednej nieudanej próbie zdjęcie jednak się zapisuje', async () => {
    zrodlo.awarie = 1;
    expect((await importuj()).zapisaneZdjecia).toBe(1);
  });

  it('błąd pobierania samego pliku też kończy się po 2 ponowieniach', async () => {
    zrodlo.pobierzZdjecie = async (adres) => {
      zrodlo.pobraneZdjecia.push(adres);
      throw new Error('sieć');
    };
    const wynik = await importuj();
    expect(zrodlo.pobraneZdjecia).toHaveLength(3);
    expect(wynik.zapisaneZdjecia).toBe(0);
  });

  it('chwilowy błąd zapisu pliku w magazynie jest ponawiany', async () => {
    const zapisz = magazyn.zapiszPlik.bind(magazyn);
    let awarie = 1;
    magazyn.zapiszPlik = async (sciezka, dane) => {
      if (awarie-- > 0) throw new BladZapisu('503');
      await zapisz(sciezka, dane);
    };
    expect((await importuj()).zapisaneZdjecia).toBe(1);
  });

  it('trwały błąd zapisu zdjęcia trafia na listę „bez zdjęcia” z kodem błędu', async () => {
    magazyn.zapiszPlik = async () => {
      throw new BladZapisu('404');
    };
    const wynik = await importuj();
    expect(wynik.bezZdjecia).toContainEqual({ klucz: 'test-f03-rum-premium', powod: 'błąd zapisu (kod: 404)' });
    expect(magazyn.produkt('test-f03-rum-premium').zdjecie).toBeNull();
  });

  it('plik, który nie jest zdjęciem, nie przerywa importu', async () => {
    zrodlo.pobierzZdjecie = async () => new TextEncoder().encode('to nie obraz');
    const wynik = await importuj();
    expect(wynik.bezZdjecia.map((b) => b.powod)).toContain('pobranego pliku nie da się odczytać jako zdjęcia');
    expect(magazyn.pliki.size).toBe(0);
  });
});

describe('F03-KA6: kod kreskowy z zerami na początku', () => {
  it('trafia do bazy jako tekst z zerami', async () => {
    await importuj();
    expect(magazyn.produkt('test-f03-rum-premium').kod_kreskowy).toBe('0080000099901');
  });
});

describe('wiersze pominięte i odrzucone', () => {
  it.each(['marka', 'rodzaj'])('produkt bez pola „%s” jest pominięty z opisem, reszta działa', async (pole) => {
    delete wPlikach('produkty', 'test-f03-tonik-drugi')[pole];
    const probny = await plan();
    expect(ile(probny.produkty, 'pominiety')).toBe(1);
    expect(raportProbny(probny)).toMatch(/produkt „test-f03-tonik-drugi”: pominięty – /);

    const wynik = await importuj();
    expect(magazyn.produkty).toHaveLength(5);
    expect(zgodneZProbnym(wynik)).toBe(true);
  });

  it('rodzaj wskazujący nieistniejący produkt premium jest odrzucony, pozostałe wchodzą', async () => {
    wPlikach('rodzaje', 'test-f03-tonik').produkt_premium = 'nie-ma-takiego';
    const wynik = await importuj();

    expect(raportKoncowy(wynik)).toContain(
      'rodzaj „test-f03-tonik”: odrzucony – „produkt_premium” wskazuje nieistniejący produkt',
    );
    expect(magazyn.rodzaje.map((r) => r.klucz).sort()).toEqual(['test-f03-limonka', 'test-f03-rum']);
    expect(magazyn.produkty).toHaveLength(4);
    expect(raportKoncowy(wynik)).toContain('rodzaj składnika „test-f03-tonik” nie został przyjęty');
    expect(zgodneZProbnym(wynik)).toBe(true);
  });

  it('odrzucony rodzaj, który jest już w bazie, zostaje bez zmian, a jego produkty przechodzą', async () => {
    await importuj();
    Object.assign(wPlikach('rodzaje', 'test-f03-tonik'), { nazwa: 'Nowa nazwa', produkt_premium: 'nie-ma-takiego' });
    wPlikach('produkty', 'test-f03-tonik-drugi').opis = 'Nowy opis.';
    await importuj();
    expect(magazyn.rodzaje.find((r) => r.klucz === 'test-f03-tonik')!.nazwa).toBe('Tonik (test F03)');
    expect(magazyn.produkt('test-f03-tonik-drugi').opis).toBe('Nowy opis.');
  });

  it('gdy produktu premium nie da się dodać, rodzaj wchodzi bez tego wskazania', async () => {
    delete wPlikach('produkty', 'test-f03-tonik-premium').marka;
    const wynik = await importuj();
    const tonik = magazyn.rodzaje.find((r) => r.klucz === 'test-f03-tonik')!;
    expect(tonik.produkt_premium_id).toBeNull();
    expect(raportKoncowy(wynik)).toContain('wskazanie „test-f03-tonik-premium” zostaje bez zmian');
  });

  it('niezaakceptowany produkt jest pominięty', async () => {
    wPlikach('produkty', 'test-f03-tonik-drugi').status = 'do poprawy';
    await importuj();
    expect(magazyn.produkty).toHaveLength(5);
  });

  it.each([
    ['klucz', { nazwa: 'Kopia', kod_kreskowy: '0080000099977' }],
    ['kod kreskowy', { klucz: 'test-f03-kopia', nazwa: 'Kopia' }],
    ['marka i nazwa', { klucz: 'test-f03-kopia', kod_kreskowy: '0080000099977' }],
  ])('powtórzenie w plikach (%s): zostaje tylko pierwszy', async (_co, zmiana) => {
    pliki.produkty.push({ ...wPlikach('produkty', 'test-f03-rum-premium'), ...zmiana });
    const probny = await plan();
    expect(ile(probny.produkty, 'odrzucony')).toBe(1);
    expect(ile(probny.produkty, 'dodany')).toBe(6);
  });

  it('błąd zapisu jednego produktu nie przerywa importu i psuje zgodność liczb', async () => {
    magazyn.odmowy.add('test-f03-tonik-drugi');
    const wynik = await importuj();
    expect(magazyn.produkty).toHaveLength(5);
    expect(wynik.bledyZapisu).toBe(1);
    expect(zgodneZProbnym(wynik)).toBe(false);
    expect(raportKoncowy(wynik)).toContain('produkt „test-f03-tonik-drugi”: odrzucony – błąd zapisu (kod: 23514)');
  });
});

describe('zmiany zdjęć', () => {
  beforeEach(async () => {
    await importuj();
  });

  it('po zmianie kodu stare zdjęcie znika, nawet gdy nowego nie da się pobrać', async () => {
    wPlikach('produkty', 'test-f03-rum-premium').kod_kreskowy = '0080000099966';
    await importuj();
    expect(magazyn.produkt('test-f03-rum-premium')).toMatchObject({ zdjecie: null, licencja_zdjecia: null });
    expect(magazyn.pliki.size).toBe(0);
  });

  it('po usunięciu licencji z treści zdjęcie znika', async () => {
    delete wPlikach('produkty', 'test-f03-rum-premium').zdjecie;
    await importuj();
    expect(magazyn.produkt('test-f03-rum-premium')).toMatchObject({ zdjecie: null, licencja_zdjecia: null });
    expect(magazyn.pliki.size).toBe(0);
  });

  it('nowy opis licencji zapisuje się bez ponownego pobierania', async () => {
    (wPlikach('produkty', 'test-f03-rum-premium').zdjecie as Rekord).licencja = 'inna licencja';
    zrodlo.pobraneZdjecia.length = 0;
    await importuj();
    expect(magazyn.produkt('test-f03-rum-premium').licencja_zdjecia).toContain('inna licencja');
    expect(zrodlo.pobraneZdjecia).toEqual([]);
  });
});

describe('prawdziwe treści z F15', () => {
  it('wchodzą na pustą bazę w całości, bez pominięć i odrzuceń', async () => {
    const prawdziwe = czytajKatalog(fileURLToPath(new URL('../../tresci/', import.meta.url)));
    expect(prawdziwe.bledy).toEqual([]);
    pliki = prawdziwe.pliki;

    const probny = await plan();
    expect(ile(probny.rodzaje, 'dodany')).toBe(pliki.rodzaje.length);
    expect(ile(probny.produkty, 'dodany')).toBe(pliki.produkty.length);
    expect(probny.produkty.filter((p) => p.pobierzZdjecie)).toHaveLength(
      pliki.produkty.filter((p) => p.zdjecie).length,
    );

    const wynik = await importuj();
    expect(zgodneZProbnym(wynik)).toBe(true);
    for (const produkt of pliki.produkty.filter((p) => p.kod_kreskowy)) {
      expect(magazyn.produkt(produkt.klucz as string).kod_kreskowy).toBe(produkt.kod_kreskowy);
    }
    // Drugie uruchomienie nie ma żadnych zmian w rekordach.
    const drugi = await plan();
    expect(ile(drugi.rodzaje, 'bez_zmian')).toBe(pliki.rodzaje.length);
    expect(ile(drugi.produkty, 'bez_zmian')).toBe(pliki.produkty.length);
  });
});
