// F04: import przepisów, okazji i zamienników na atrapach, bez sieci i bez pliku .env.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { beforeEach, describe, expect, it } from 'vitest';
import { przygotujObrazy } from '../../skrypty/import/obrazy.ts';
import {
  przepisyZgodneZProbnym,
  raportKoncowyPrzepisow,
  wykonajImportPrzepisow,
  zaplanujImport,
} from '../../skrypty/import/wykonaj-przepisy.ts';
import { wykonajImport, zgodneZProbnym } from '../../skrypty/import/wykonaj.ts';
import { czytajObrazyPrzepisow, czytajTresci, type ObrazZPliku } from '../../skrypty/tresci/czytaj.ts';
import { ile, jestCoZapisac } from '../../src/domena/import-katalogu.ts';
import { jestCoZapisacWPrzepisach, raportProbnyPrzepisow } from '../../src/domena/import-przepisow.ts';
import {
  MIN_PRZEPISOW,
  MIN_PRZEPISOW_NA_BAZE,
  MIN_PRZEPISOW_NA_OKAZJE,
  RODZINY_BAZ,
  type Rekord,
  type Tresci,
} from '../../src/domena/tresci.ts';
import { sciezkaMiniatury } from '../../src/domena/zdjecia-produktow.ts';
import { LICENCJA_OBRAZU, sciezkaObrazu, sciezkiObrazu } from '../../src/domena/zdjecia-przepisow.ts';
import { AtrapaMagazynu } from '../atrapy/magazyn-katalogu.ts';
import { AtrapaPrzepisow } from '../atrapy/magazyn-przepisow.ts';
import { obrazTestowy, trescTestowa } from '../atrapy/przepisy-importu.ts';
import { AtrapaZrodlaProduktow } from '../atrapy/zrodlo-produktow.ts';

const CZTERY = 'test-f04-cztery';
const PIEC = 'test-f04-piec';

let katalog: AtrapaMagazynu;
let magazyn: AtrapaPrzepisow;
let tresci: Tresci;
let obrazy: Map<string, ObrazZPliku>;

beforeEach(async () => {
  katalog = new AtrapaMagazynu();
  magazyn = new AtrapaPrzepisow(katalog);
  tresci = trescTestowa();
  obrazy = new Map([
    [CZTERY, await obrazTestowy('#aa0000')],
    [PIEC, await obrazTestowy('#00aa00')],
  ]);
});

const plan = () =>
  zaplanujImport(
    { ...tresci, obrazy: new Map([...obrazy].map(([klucz, obraz]) => [klucz, obraz.odcisk])) },
    katalog,
    magazyn,
  );

/** Cały import jak w skrypcie: katalog, potem przepisy. */
async function importuj() {
  const zaplanowany = await plan();
  const narzedzia = { przygotujObrazy, czekaj: async () => {} };
  const wynikKatalogu = await wykonajImport(zaplanowany.katalog, katalog, {
    ...narzedzia,
    zrodlo: new AtrapaZrodlaProduktow(),
  });
  const wynik = await wykonajImportPrzepisow(zaplanowany.przepisy, magazyn, {
    ...narzedzia,
    obraz: (klucz) => obrazy.get(klucz)!.dane,
  });
  return { plan: zaplanowany.przepisy, wynik, wynikKatalogu };
}

const przepisZPliku = (klucz: string): Rekord => tresci.przepisy.find((p) => p.klucz === klucz)!;
const rekord = (zbior: keyof Tresci, klucz: string): Rekord => tresci[zbior].find((r) => r.klucz === klucz)!;
const skladniki = (klucz: string): Rekord[] => przepisZPliku(klucz).skladniki as Rekord[];

/** Składniki z bazy zapisane czytelnie: klucz rodzaju, ilość, jednostka, rola. */
const skladnikiWBazie = (klucz: string) =>
  magazyn
    .przepis(klucz)
    .skladniki.map((s) => [katalog.rodzaje.find((r) => r.id === s.rodzaj_id)!.klucz, s.ilosc, s.jednostka, s.rola]);

const nicDoZapisania = async () => {
  const kolejny = await plan();
  return !jestCoZapisac(kolejny.katalog) && !jestCoZapisacWPrzepisach(kolejny.przepisy);
};

describe('F04-KA1: import 2 przepisów z 4 i 5 składnikami', () => {
  it('przebieg próbny niczego nie zapisuje i zapowiada liczby', async () => {
    const { przepisy } = await plan();
    expect([katalog.zapisy, magazyn.zapisy]).toEqual([0, 0]);
    expect([ile(przepisy.okazje, 'dodany'), ile(przepisy.przepisy, 'dodany')]).toEqual([2, 2]);
    expect(przepisy.po).toEqual({ okazje: 2, przepisy: 2, skladniki: 9 });
    const raport = raportProbnyPrzepisow(przepisy);
    expect(raport).toContain('Przepisy: dodane 2');
    expect(raport).toContain('W bazie po zapisie: okazje 2, przepisy 2, składniki przepisów 9.');
    expect(raport).toContain('Obrazy drinków do wysłania: 2.');
  });

  it('zapisuje 2 przepisy i 9 składników z rolami smakowymi', async () => {
    const { wynik, wynikKatalogu } = await importuj();
    expect(zgodneZProbnym(wynikKatalogu)).toBe(true);
    expect(wynik.bledyZapisu).toBe(0);
    expect(przepisyZgodneZProbnym(wynik)).toBe(true);
    expect(wynik.wBazie).toEqual({ okazje: 2, przepisy: 2, skladniki: 9 });
    expect(skladnikiWBazie(CZTERY)).toEqual([
      ['test-f04-rum', 50, 'ml', 'baza'],
      ['test-f04-sok', 20, 'ml', 'kwasny'],
      ['test-f04-woda', null, 'do_uzupelnienia', 'dodatek'],
      ['test-f04-limonka', 0.25, 'szt', 'dekoracja'],
    ]);
    expect(skladnikiWBazie(PIEC).map((s) => s[3])).toEqual(['baza', 'slodki', 'kwasny', 'dodatek', 'dekoracja']);
    expect(raportKoncowyPrzepisow(wynik)).toContain('Liczby zgadzają się z przebiegiem próbnym.');
  });

  it('zapisuje pola przepisu, okazje ze słowami kluczowymi i powiązania', async () => {
    await importuj();
    expect(magazyn.przepis(PIEC)).toMatchObject({
      nazwa: 'Pięć składników (test F04)',
      moc: 'mocny',
      moc_procent: 22.5,
      popularny: false,
      profile_smaku: ['slodki'],
    });
    expect(magazyn.okazje.map((o) => [o.klucz, o.slowa_kluczowe, o.kolejnosc])).toEqual([
      ['test-f04-pierwsza', ['probnapierwsza'], 901],
      ['test-f04-druga', ['probnadruga', 'druga próba'], 902],
    ]);
    const nazwyOkazji = (klucz: string) =>
      magazyn.przepis(klucz).okazje.map((id) => magazyn.okazje.find((o) => o.id === id)!.klucz);
    expect(nazwyOkazji(CZTERY)).toEqual(['test-f04-pierwsza', 'test-f04-druga']);
    expect(nazwyOkazji(PIEC)).toEqual(['test-f04-pierwsza']);
  });
});

describe('F04-KA2: przepis z błędem nie blokuje pozostałych', () => {
  it('nieistniejący rodzaj składnika: przepis odrzucony w raporcie, drugi zapisany', async () => {
    skladniki(PIEC)[1].rodzaj = 'test-f04-absynt';
    const { plan: zaplanowany, wynik } = await importuj();

    expect(zaplanowany.przepisy.find((p) => p.klucz === PIEC)).toMatchObject({ dzialanie: 'odrzucony' });
    expect(raportProbnyPrzepisow(zaplanowany)).toContain(
      'przepis „test-f04-piec”: odrzucony – składnik 2: nieistniejący rodzaj składnika „test-f04-absynt”',
    );
    expect(magazyn.przepisy.map((p) => p.klucz)).toEqual([CZTERY]);
    expect(wynik.wBazie).toEqual({ okazje: 2, przepisy: 1, skladniki: 4 });
    expect(przepisyZgodneZProbnym(wynik)).toBe(true);
  });

  it.each([
    ['pusta lista okazji', []],
    ['brak pola', undefined],
    ['nieistniejąca okazja', ['test-f04-wesele']],
  ])('przepis bez okazji jest odrzucony w raporcie: %s', async (_opis, okazje) => {
    przepisZPliku(PIEC).okazje = okazje;
    const { wynik } = await importuj();
    expect(wynik.przepisy.find((p) => p.klucz === PIEC)).toMatchObject({ dzialanie: 'odrzucony' });
    expect(raportKoncowyPrzepisow(wynik)).toContain('przepis „test-f04-piec”: odrzucony – ');
    expect(magazyn.przepisy.map((p) => p.klucz)).toEqual([CZTERY]);
  });

  it('ilość bez liczby przy innej jednostce niż „do uzupełnienia” odrzuca przepis', async () => {
    delete skladniki(PIEC)[0].ilosc;
    await importuj();
    expect(magazyn.przepisy.map((p) => p.klucz)).toEqual([CZTERY]);
  });

  it('błąd zapisu jednego przepisu nie przerywa reszty i nie zostawia go w połowie', async () => {
    magazyn.odmowy.add(CZTERY);
    const { wynik } = await importuj();
    expect(wynik.bledyZapisu).toBe(1);
    expect(magazyn.przepisy.map((p) => p.klucz)).toEqual([PIEC]);
    expect(przepisyZgodneZProbnym(wynik)).toBe(false);
    expect(raportKoncowyPrzepisow(wynik)).toContain('odrzucony – błąd zapisu (kod: 23514)');
    expect(raportKoncowyPrzepisow(wynik)).toContain('UWAGA: liczby NIE zgadzają się');
    // Ponowne uruchomienie dokańcza brakujące.
    magazyn.odmowy.clear();
    await importuj();
    expect(magazyn.przepisy).toHaveLength(2);
    expect(await nicDoZapisania()).toBe(true);
  });

  it('przepis, którego rodzaj nie zapisał się w imporcie katalogu, nie jest zapisywany', async () => {
    const dodaj = katalog.dodajRodzaj.bind(katalog);
    katalog.dodajRodzaj = async (pola) => {
      if (pola.klucz === 'test-f04-syrop') throw new Error('brak sieci');
      return dodaj(pola);
    };
    const { wynik } = await importuj();
    expect(wynik.przepisy.find((p) => p.klucz === PIEC)?.powod).toBe(
      'rodzaj składnika „test-f04-syrop” nie został zapisany',
    );
    expect(magazyn.przepisy.map((p) => p.klucz)).toEqual([CZTERY]);
  });

  it('K2-Z4: przebieg próbny pomija przepis z nowym rodzajem, którego katalog nie przyjmuje', async () => {
    rekord('rodzaje', 'test-f04-syrop').status = 'do poprawy';

    const { przepisy } = await plan();

    expect(przepisy.przepisy.find((p) => p.klucz === PIEC)).toMatchObject({
      dzialanie: 'pominiety',
      powod: 'rodzaj składnika „test-f04-syrop” nie został przyjęty',
    });
    expect(przepisy.po).toEqual({ okazje: 2, przepisy: 1, skladniki: 4 });
  });

  it('niezaakceptowany przepis jest pominięty', async () => {
    przepisZPliku(PIEC).status = 'do poprawy';
    const { wynik } = await importuj();
    expect(wynik.przepisy.find((p) => p.klucz === PIEC)).toMatchObject({
      dzialanie: 'pominiety',
      powod: 'nie jest zaakceptowany (status: do poprawy)',
    });
    expect(magazyn.przepisy).toHaveLength(1);
  });

  it('przepis z nieprzyjętą nową okazją jest pominięty', async () => {
    rekord('okazje', 'test-f04-druga').status = 'do poprawy';
    const { wynik } = await importuj();
    expect(wynik.przepisy.find((p) => p.klucz === CZTERY)?.powod).toBe(
      'okazja „test-f04-druga” nie została przyjęta',
    );
    expect(magazyn.przepisy.map((p) => p.klucz)).toEqual([PIEC]);
  });

  it('powtórzony klucz i powtórzona nazwa w plikach: zostaje pierwszy rekord', async () => {
    tresci.przepisy.push({ ...przepisZPliku(PIEC) });
    tresci.przepisy.push({ ...przepisZPliku(PIEC), klucz: 'test-f04-kopia' });
    const { wynik } = await importuj();
    expect(wynik.przepisy.filter((p) => p.dzialanie === 'odrzucony').map((p) => p.powod).sort()).toEqual([
      'klucz powtarza się w plikach',
      'nazwa powtarza się w plikach',
    ]);
    expect(magazyn.przepisy).toHaveLength(2);
    expect(przepisyZgodneZProbnym(wynik)).toBe(true);
  });
});

describe('F04-KA3: ponowny import nie tworzy duplikatów', () => {
  it('drugi import niczego nie zmienia', async () => {
    await importuj();
    const przed = await magazyn.odczytaj();
    expect(await nicDoZapisania()).toBe(true);
    const zapisy = magazyn.zapisy;

    const { wynik } = await importuj();

    expect([ile(wynik.okazje, 'bez_zmian'), ile(wynik.przepisy, 'bez_zmian')]).toEqual([2, 2]);
    expect(magazyn.zapisy).toBe(zapisy);
    expect(await magazyn.odczytaj()).toEqual(przed);
  });

  it('po zmianie kluczy rozpoznaje przepis i okazję po nazwie', async () => {
    await importuj();
    const [idPrzepisu, idOkazji] = [magazyn.przepis(PIEC).id, magazyn.okazje[0].id];
    przepisZPliku(PIEC).klucz = 'test-f04-nowy-klucz';
    obrazy.set('test-f04-nowy-klucz', obrazy.get(PIEC)!);
    rekord('okazje', 'test-f04-pierwsza').klucz = 'test-f04-pierwsza-nowa';
    for (const przepis of tresci.przepisy) {
      przepis.okazje = (przepis.okazje as string[]).map((o) =>
        o === 'test-f04-pierwsza' ? 'test-f04-pierwsza-nowa' : o,
      );
    }

    const { wynik } = await importuj();

    expect(wynik.bledyZapisu).toBe(0);
    expect([magazyn.przepisy.length, magazyn.okazje.length]).toEqual([2, 2]);
    expect(magazyn.przepis('test-f04-nowy-klucz').id).toBe(idPrzepisu);
    expect(magazyn.okazje.find((o) => o.klucz === 'test-f04-pierwsza-nowa')!.id).toBe(idOkazji);
    expect(await nicDoZapisania()).toBe(true);
  });

  it('nazwa zajęta w bazie przez inny rekord z plików: odrzucony, bez duplikatu', async () => {
    await importuj();
    przepisZPliku(PIEC).nazwa = 'cztery składniki (TEST F04)';
    przepisZPliku(CZTERY).nazwa = 'Nowa nazwa (test F04)';
    const { wynik } = await importuj();
    expect(wynik.przepisy.find((p) => p.klucz === PIEC)?.powod).toBe(
      'w bazie jest już przepis o tej nazwie i innym kluczu',
    );
    expect(magazyn.przepisy).toHaveLength(2);
  });

  it('zmienione składniki i okazje zastępują poprzednie, a nie dopisują się', async () => {
    await importuj();
    skladniki(PIEC).pop();
    skladniki(PIEC)[0].ilosc = '45';
    przepisZPliku(CZTERY).okazje = ['test-f04-druga'];

    const { plan: zaplanowany, wynik } = await importuj();

    expect(zaplanowany.przepisy.map((p) => [p.klucz, p.zmienionePola])).toEqual([
      [CZTERY, ['okazje']],
      [PIEC, ['skladniki']],
    ]);
    expect(wynik.wBazie).toEqual({ okazje: 2, przepisy: 2, skladniki: 8 });
    expect(przepisyZgodneZProbnym(wynik)).toBe(true);
    expect(skladnikiWBazie(PIEC)[0]).toEqual(['test-f04-rum', 45, 'ml', 'baza']);
    expect(magazyn.przepis(CZTERY).okazje).toHaveLength(1);
    expect(await nicDoZapisania()).toBe(true);
  });

  it('sama inna kolejność składników w bazie to nie zmiana', async () => {
    await importuj();
    magazyn.przepis(CZTERY).skladniki.reverse();
    magazyn.przepis(CZTERY).okazje.reverse();
    expect(await nicDoZapisania()).toBe(true);
  });

  it('zmienione słowa kluczowe okazji trafiają do bazy', async () => {
    await importuj();
    rekord('okazje', 'test-f04-druga').slowa_kluczowe = ['probnanowa'];
    const { wynik } = await importuj();
    expect(wynik.okazje.find((o) => o.klucz === 'test-f04-druga')).toMatchObject({
      dzialanie: 'zmieniony',
      zmienionePola: ['slowa_kluczowe'],
    });
    expect(magazyn.okazje[1].slowa_kluczowe).toEqual(['probnanowa']);
  });

  it('nie rusza przepisów, których nie ma w plikach', async () => {
    await importuj();
    tresci.przepisy = tresci.przepisy.filter((p) => p.klucz !== PIEC);
    const pliki = [...magazyn.pliki.keys()];
    await importuj();
    expect(magazyn.przepisy).toHaveLength(2);
    expect([...magazyn.pliki.keys()]).toEqual(pliki);
  });
});

describe('zamienniki rodzajów składników', () => {
  const wBazie = (klucz: string) => magazyn.zamienniki.get(katalog.rodzaje.find((r) => r.klucz === klucz)!.id);

  it('zapisuje teksty z plików, a brak pola to brak zamiennika', async () => {
    const { plan: zaplanowany } = await importuj();
    expect(zaplanowany.zamienniki.map((z) => z.klucz)).toEqual(['test-f04-rum', 'test-f04-syrop']);
    expect(wBazie('test-f04-rum')).toEqual({
      zamiennik_alkoholowy: 'Inny jasny alkohol (test).',
      zamiennik_bezalkoholowy: 'Woda z aromatem (test).',
    });
    expect(wBazie('test-f04-syrop')?.zamiennik_alkoholowy).toBeNull();
    expect(wBazie('test-f04-sok')).toBeUndefined();
  });

  it('usunięty z plików zamiennik znika z bazy', async () => {
    await importuj();
    delete rekord('rodzaje', 'test-f04-rum').zamiennik_alkoholowy;
    const { wynik } = await importuj();
    expect(wynik.zamienniki.find((z) => z.klucz === 'test-f04-rum')).toMatchObject({
      dzialanie: 'zmieniony',
      zmienionePola: ['zamiennik_alkoholowy'],
    });
    expect(wBazie('test-f04-rum')?.zamiennik_alkoholowy).toBeNull();
    expect(await nicDoZapisania()).toBe(true);
  });

  it('rodzaj odrzucony przez import katalogu zachowuje dotychczasowe zamienniki', async () => {
    await importuj();
    rekord('rodzaje', 'test-f04-rum').zamiennik_alkoholowy = 'a'.repeat(301);
    const { wynik } = await importuj();
    expect(wynik.zamienniki.find((z) => z.klucz === 'test-f04-rum')).toMatchObject({ dzialanie: 'pominiety' });
    expect(wBazie('test-f04-rum')?.zamiennik_alkoholowy).toBe('Inny jasny alkohol (test).');
    expect(magazyn.przepisy).toHaveLength(2);
  });
});

describe('obrazy drinków (DEC-25)', () => {
  const sciezka = (klucz: string) => sciezkaObrazu(magazyn.przepis(klucz).id, obrazy.get(klucz)!.odcisk);

  it('zapisuje dwa rozmiary w WebP i licencję', async () => {
    const { wynik } = await importuj();
    expect(wynik.zapisaneObrazy).toBe(2);
    expect(wynik.problemyZObrazem).toEqual([]);
    const przepis = magazyn.przepis(CZTERY);
    expect(przepis.zdjecie).toBe(sciezka(CZTERY));
    expect(przepis.licencja_zdjecia).toBe(LICENCJA_OBRAZU);
    for (const plik of [sciezka(CZTERY), sciezkaMiniatury(sciezka(CZTERY))]) {
      expect((await sharp(magazyn.pliki.get(plik)).metadata()).format).toBe('webp');
    }
    expect(magazyn.pliki.size).toBe(4);
  });

  it('brak pliku: przepis zapisany bez obrazu i wymieniony w raporcie', async () => {
    obrazy.delete(PIEC);
    const { plan: zaplanowany, wynik } = await importuj();
    expect(raportProbnyPrzepisow(zaplanowany)).toContain('Bez obrazu, bo brak pliku (1): test-f04-piec.');
    expect(magazyn.przepis(PIEC).zdjecie).toBeNull();
    expect(wynik.problemyZObrazem).toEqual([{ klucz: PIEC, powod: 'brak pliku z obrazem' }]);
    expect(await nicDoZapisania()).toBe(true);
  });

  it('wymieniony plik: nowy adres, stare pliki skasowane', async () => {
    await importuj();
    const stare = sciezkiObrazu(sciezka(CZTERY));
    obrazy.set(CZTERY, await obrazTestowy('#0000aa'));

    const { plan: zaplanowany } = await importuj();

    expect(zaplanowany.przepisy[0].zmienionePola).toEqual(['zdjecie']);
    expect(zaplanowany.przepisy[0].zapiszTresc).toBe(false);
    expect(magazyn.przepis(CZTERY).zdjecie).toBe(sciezka(CZTERY));
    expect(stare.some((plik) => magazyn.pliki.has(plik))).toBe(false);
    expect(magazyn.pliki.size).toBe(4);
    expect(await nicDoZapisania()).toBe(true);
  });

  it('nieudane wysłanie nowego obrazu zostawia poprzedni; następny import go dokończy', async () => {
    await importuj();
    const poprzedni = sciezka(CZTERY);
    obrazy.set(CZTERY, await obrazTestowy('#0000aa'));
    magazyn.awariePlikow = 3;

    const { wynik } = await importuj();

    expect(wynik.problemyZObrazem[0].powod).toBe('zostaje poprzedni obraz – błąd zapisu (kod: 503)');
    expect(magazyn.przepis(CZTERY).zdjecie).toBe(poprzedni);
    expect(sciezkiObrazu(poprzedni).every((plik) => magazyn.pliki.has(plik))).toBe(true);

    await importuj();
    expect(magazyn.przepis(CZTERY).zdjecie).toBe(sciezka(CZTERY));
    expect(magazyn.pliki.size).toBe(4);
  });

  it('chwilowy błąd zapisu pliku jest ponawiany', async () => {
    magazyn.awariePlikow = 2;
    const { wynik } = await importuj();
    expect(wynik.zapisaneObrazy).toBe(2);
    expect(wynik.problemyZObrazem).toEqual([]);
  });

  it('usunięty z treści obraz znika z bazy i z magazynu', async () => {
    await importuj();
    obrazy.delete(CZTERY);
    await importuj();
    expect(magazyn.przepis(CZTERY)).toMatchObject({ zdjecie: null, licencja_zdjecia: null });
    expect(magazyn.pliki.size).toBe(2);
    expect(await nicDoZapisania()).toBe(true);
  });

  it('brakujący w magazynie plik jest wysyłany ponownie, a zbędny kasowany', async () => {
    await importuj();
    magazyn.pliki.delete(sciezkaMiniatury(sciezka(CZTERY)));
    magazyn.pliki.set(`${magazyn.przepis(PIEC).id}/stary-480.webp`, new Uint8Array());
    expect(await nicDoZapisania()).toBe(false);
    await importuj();
    expect(magazyn.pliki.size).toBe(4);
    expect(await nicDoZapisania()).toBe(true);
  });

  it('brakująca licencja przy aktualnym obrazie jest uzupełniana bez wysyłania plików', async () => {
    await importuj();
    magazyn.przepis(CZTERY).licencja_zdjecia = null;
    const { wynik } = await importuj();
    expect(wynik.zapisaneObrazy).toBe(0);
    expect(magazyn.przepis(CZTERY).licencja_zdjecia).toBe(LICENCJA_OBRAZU);
  });
});

describe('F04-KA4: pełne treści z F15 po imporcie', () => {
  const wTresciach = fileURLToPath(new URL('../../tresci/', import.meta.url));

  it('spełniają F15-KA1 i F15-KA2; każdy przepis ma obraz, a drugi import nic nie zmienia', async () => {
    const odczyt = czytajTresci(wTresciach);
    const zPlikow = czytajObrazyPrzepisow(wTresciach);
    expect([...odczyt.bledy, ...zPlikow.bledy]).toEqual([]);
    tresci = odczyt.tresci;
    obrazy = zPlikow.obrazy;

    const { wynik, wynikKatalogu } = await importuj();

    expect(zgodneZProbnym(wynikKatalogu)).toBe(true);
    expect(przepisyZgodneZProbnym(wynik)).toBe(true);
    expect(wynik.bledyZapisu).toBe(0);
    expect(wynik.problemyZObrazem).toEqual([]);
    expect(
      [...wynik.okazje, ...wynik.przepisy, ...wynik.zamienniki].filter(
        (p) => p.dzialanie === 'pominiety' || p.dzialanie === 'odrzucony',
      ),
    ).toEqual([]);

    // Liczymy to, co leży w bazie, a nie to, co jest w plikach.
    expect(magazyn.przepisy.length).toBeGreaterThanOrEqual(MIN_PRZEPISOW);
    expect(magazyn.przepisy.length).toBe(tresci.przepisy.length);
    for (const baza of RODZINY_BAZ) {
      const zBaza = magazyn.przepisy.filter((p) =>
        p.skladniki.some((s) => katalog.rodzaje.find((r) => r.id === s.rodzaj_id)!.rodzina_bazy === baza),
      );
      expect(zBaza.length, baza).toBeGreaterThanOrEqual(MIN_PRZEPISOW_NA_BAZE);
    }
    expect(magazyn.okazje).toHaveLength(tresci.okazje.length);
    for (const okazja of magazyn.okazje) {
      const dlaOkazji = magazyn.przepisy.filter((p) => p.okazje.includes(okazja.id));
      expect(dlaOkazji.length, okazja.klucz).toBeGreaterThanOrEqual(MIN_PRZEPISOW_NA_OKAZJE);
    }
    expect(magazyn.przepisy.every((p) => p.zdjecie && p.licencja_zdjecia === LICENCJA_OBRAZU)).toBe(true);
    // Tylko część przepisów: atrapa źródła nie zna zdjęć prawdziwych produktów.
    expect(jestCoZapisacWPrzepisach((await plan()).przepisy)).toBe(false);
  });
});
