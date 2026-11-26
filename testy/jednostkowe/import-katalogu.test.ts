// F03: import katalogu na atrapie bazy i atrapie źródła, bez sieci i bez pliku .env.
import { fileURLToPath } from 'node:url';
import type { SupabaseClient } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it } from 'vitest';
import { jestMagazynZdjec } from '../../skrypty/import/magazyn-supabase.ts';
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
import { sciezkaMiniatury, sciezkaWidoku, sciezkiZdjecia } from '../../src/domena/zdjecia-produktow.ts';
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

/** Zmienia w treściach kod produktu razem z adresem jego zdjęcia; null usuwa jedno i drugie. */
function ustawKod(klucz: string, kod: string | null) {
  const rekord = wPlikach('produkty', klucz);
  if (kod === null) {
    delete rekord.kod_kreskowy;
    delete rekord.zdjecie;
    return;
  }
  rekord.kod_kreskowy = kod;
  rekord.zdjecie = { adres: `https://world.openfoodfacts.org/product/${kod}`, licencja: 'licencja testowa' };
}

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
    ustawKod('test-f03-rum-premium', '0080000099966');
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

const A = 'test-f03-rum-premium';
const B = 'test-f03-rum-dyskont';
const BEZ_KODU = 'test-f03-rum-bez-kodu';
const KOD_A = KOD_ZE_ZDJECIEM;
const KOD_B = '0080000099902';
const rum = () => magazyn.rodzaje.find((r) => r.klucz === 'test-f03-rum')!;

describe('poprawki kodów kreskowych w treściach (F03-Z1)', () => {
  beforeEach(async () => {
    await importuj();
  });

  it('zamiana kodów dwóch produktów przechodzi, a każdy zostaje sobą', async () => {
    const [idA, idB] = [magazyn.produkt(A).id, magazyn.produkt(B).id];
    ustawKod(A, KOD_B);
    ustawKod(B, KOD_A);
    const wynik = await importuj();

    expect(wynik.bledyZapisu).toBe(0);
    expect(magazyn.produkt(A)).toMatchObject({ id: idA, kod_kreskowy: KOD_B, zdjecie: null });
    expect(magazyn.produkt(B)).toMatchObject({ id: idB, kod_kreskowy: KOD_A, zdjecie: sciezkaWidoku(idB) });
    expect([rum().produkt_premium_id, rum().produkt_dyskont_id]).toEqual([idA, idB]);
    expect([...magazyn.pliki.keys()].sort()).toEqual(sciezkiZdjecia(idB).sort());
    expect(ile((await plan()).produkty, 'bez_zmian')).toBe(6);
  });

  it('kod przeniesiony na inny istniejący produkt', async () => {
    const [idA, idC] = [magazyn.produkt(A).id, magazyn.produkt(BEZ_KODU).id];
    ustawKod(A, null);
    ustawKod(BEZ_KODU, KOD_A);
    const wynik = await importuj();

    expect(wynik.bledyZapisu).toBe(0);
    expect(magazyn.produkt(A)).toMatchObject({ id: idA, kod_kreskowy: null, zdjecie: null });
    expect(magazyn.produkt(BEZ_KODU)).toMatchObject({ id: idC, kod_kreskowy: KOD_A, zdjecie: sciezkaWidoku(idC) });
    expect(rum().produkt_premium_id).toBe(idA);
  });

  it('kod przeniesiony na nowy produkt nie zamienia starego w nowy', async () => {
    const idA = magazyn.produkt(A).id;
    pliki.produkty.push({ ...wPlikach('produkty', A), klucz: 'test-f03-nowy', nazwa: 'Zupełnie inny rum' });
    ustawKod(A, null);
    const wynik = await importuj();

    expect(wynik.bledyZapisu).toBe(0);
    expect(magazyn.produkty).toHaveLength(7);
    expect(magazyn.produkt(A)).toMatchObject({ id: idA, nazwa: 'Rum biały', kod_kreskowy: null });
    expect(magazyn.produkt('test-f03-nowy').kod_kreskowy).toBe(KOD_A);
  });

  it('kodu nie zabiera produktowi poprawionemu ręcznie, także pośrednio', async () => {
    magazyn.produkt(A).poprawiony_recznie = true;
    const przed = await magazyn.odczytaj();
    ustawKod(A, null);
    ustawKod(B, KOD_A);
    ustawKod(BEZ_KODU, KOD_B);
    const wynik = await importuj();

    expect(wynik.produkty.find((p) => p.klucz === B)).toMatchObject({
      dzialanie: 'odrzucony',
      powod: `kod kreskowy ma w bazie produkt „${A}”, poprawiony ręcznie`,
    });
    expect(wynik.produkty.find((p) => p.klucz === BEZ_KODU)?.dzialanie).toBe('odrzucony');
    expect(await magazyn.odczytaj()).toEqual(przed);
  });

  it('odrzucenie blokuje też produkt zależny, który stoi w plikach wcześniej', async () => {
    Object.assign(magazyn.produkt(BEZ_KODU), { kod_kreskowy: '0080000099977', poprawiony_recznie: true });
    const przed = await magazyn.odczytaj();
    // A chce kodu B, a B chce kodu chronionego produktu, który stoi w plikach za nimi.
    ustawKod(A, KOD_B);
    ustawKod(B, '0080000099977');
    const wynik = await importuj();

    expect(ile(wynik.produkty, 'odrzucony')).toBe(2);
    expect(wynik.bledyZapisu).toBe(0);
    expect(await magazyn.odczytaj()).toEqual(przed);
  });

  it('kodu nie zabiera produktowi spoza plików, a odrzucony nie przestawia wskazań rodzaju', async () => {
    const idA = magazyn.produkt(A).id;
    pliki.produkty = pliki.produkty.filter((p) => p.klucz !== A);
    ustawKod(BEZ_KODU, KOD_A);
    wPlikach('rodzaje', 'test-f03-rum').produkt_premium = BEZ_KODU;
    const wynik = await importuj();

    expect(raportKoncowy(wynik)).toContain(
      `kod kreskowy ma w bazie produkt „${A}”, którego ten import nie zmienia`,
    );
    expect(magazyn.produkt(A).kod_kreskowy).toBe(KOD_A);
    expect(magazyn.produkt(BEZ_KODU).kod_kreskowy).toBeNull();
    expect(rum().produkt_premium_id).toBe(idA);
  });

  it('produkt przejmujący kod usuniętego zostaje przy swoim rekordzie', async () => {
    const idB = magazyn.produkt(B).id;
    pliki.produkty = pliki.produkty.filter((p) => p.klucz !== A);
    wPlikach('rodzaje', 'test-f03-rum').produkt_premium = BEZ_KODU;
    ustawKod(B, KOD_A);
    await importuj();
    expect(magazyn.produkt(B)).toMatchObject({ id: idB, kod_kreskowy: KOD_B });
    expect(magazyn.produkt(A).kod_kreskowy).toBe(KOD_A);
  });
});

describe('zdjęcie tylko ze strony produktu w Open Food Facts (F03-Z2)', () => {
  it.each([
    'tresci/zdjecia/moje.jpg',
    `https://zly.invalid/product/${KOD_A}`,
    'https://world.openfoodfacts.org/product/0080000099977',
  ])('adres „%s”: bez pobierania i z powodem w raporcie', async (adres) => {
    (wPlikach('produkty', A).zdjecie as Rekord).adres = adres;
    const wynik = await importuj();

    expect(zrodlo.zapytania).toEqual([KOD_B]);
    expect(magazyn.produkt(A)).toMatchObject({ zdjecie: null, licencja_zdjecia: null });
    expect(wynik.bezZdjecia).toContainEqual({
      klucz: A,
      powod: 'adres zdjęcia w treściach nie wskazuje tego produktu w Open Food Facts',
    });
  });

  it('przyjmuje adres w innej wersji językowej i z nazwą po kodzie', async () => {
    (wPlikach('produkty', A).zdjecie as Rekord).adres = `https://uk.openfoodfacts.org/product/${KOD_A}/nazwa`;
    expect((await importuj()).zapisaneZdjecia).toBe(1);
  });
});

describe('F03-Z3 (N5): oznaczenie w trakcie pobierania zdjęć', () => {
  it('nie zapisuje zdjęcia ani licencji', async () => {
    const pobierz = zrodlo.pobierzZdjecie.bind(zrodlo);
    zrodlo.pobierzZdjecie = async (adres) => {
      magazyn.produkt(A).poprawiony_recznie = true;
      return pobierz(adres);
    };
    const wynik = await importuj();

    expect(magazyn.produkt(A)).toMatchObject({ zdjecie: null, licencja_zdjecia: null });
    expect(magazyn.pliki.size).toBe(0);
    expect(wynik.zapisaneZdjecia).toBe(0);
    expect(wynik.bezZdjecia).toContainEqual({ klucz: A, powod: 'poprawiony ręcznie, import go nie zmienia' });
  });
});

describe('F03-Z4: nieudane kasowanie starych plików', () => {
  let proby: number;
  let kasuj: AtrapaMagazynu['usunPliki'];

  beforeEach(async () => {
    await importuj();
    kasuj = magazyn.usunPliki.bind(magazyn);
    proby = 0;
    magazyn.usunPliki = async () => {
      proby += 1;
      throw new BladZapisu('503');
    };
    ustawKod(A, '0080000099966');
  });

  it('zapisuje dane, mówi o plikach i kasuje je przy następnym imporcie', async () => {
    const wynik = await importuj();
    expect(proby).toBe(3);
    expect(wynik.bledyZapisu).toBe(0);
    expect(wynik.produkty.find((p) => p.klucz === A)?.dzialanie).toBe('zmieniony');
    expect(wynik.nieusunietePliki).toEqual([A]);
    expect(raportKoncowy(wynik)).toContain('Starych plików zdjęć nie udało się skasować');
    expect(magazyn.pliki.size).toBe(2);

    magazyn.usunPliki = kasuj;
    const nastepny = await plan();
    expect(jestCoZapisac(nastepny)).toBe(true);
    expect(raportProbny(nastepny)).toContain(`Pliki starych zdjęć do skasowania: ${A}.`);
    expect((await importuj()).nieusunietePliki).toEqual([]);
    expect(magazyn.pliki.size).toBe(0);
    expect((await plan()).pozostalePliki).toEqual([]);
  });

  it('nie sprząta po produkcie poprawionym ręcznie', async () => {
    await importuj();
    magazyn.produkt(A).poprawiony_recznie = true;
    expect((await plan()).pozostalePliki).toEqual([]);
  });
});

describe('F03-Z5: utrata połączenia', () => {
  it('błąd odczytu kontrolnego nie zabiera raportu końcowego', async () => {
    const probny = await plan();
    const odczytaj = magazyn.odczytaj.bind(magazyn);
    let odczyty = 0;
    magazyn.odczytaj = async () => {
      odczyty += 1;
      if (odczyty > 1) throw new BladZapisu('brak');
      return odczytaj();
    };
    const wynik = await wykonajImport(probny, magazyn, { zrodlo, przygotujObrazy, czekaj: async () => {} });

    expect(magazyn.produkty).toHaveLength(6);
    expect(wynik.wBazie).toBeNull();
    expect(zgodneZProbnym(wynik)).toBe(false);
    expect(raportKoncowy(wynik)).toContain('nie udało się sprawdzić bazy po zapisie');
    expect(wynik.bezZdjecia).toContainEqual({ klucz: B, powod: 'źródło nie ma zdjęcia' });
  });

  const klientZOdpowiedzia = (error: unknown) =>
    ({ storage: { getBucket: async () => ({ error }) } }) as unknown as SupabaseClient;

  it('brak magazynu zdjęć to tylko odpowiedź „nie ma”', async () => {
    await expect(jestMagazynZdjec(klientZOdpowiedzia(null))).resolves.toBe(true);
    await expect(jestMagazynZdjec(klientZOdpowiedzia({ statusCode: '404' }))).resolves.toBe(false);
    await expect(jestMagazynZdjec(klientZOdpowiedzia({ statusCode: '503' }))).rejects.toThrow('503');
    await expect(jestMagazynZdjec(klientZOdpowiedzia({ message: 'sieć' }))).rejects.toBeInstanceOf(BladZapisu);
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
