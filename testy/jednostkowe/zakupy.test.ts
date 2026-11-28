// F12: lista zakupów do wybranego drinka. Dane są wymyślone.
import { describe, expect, it } from 'vitest';
import type { Skladnik, Zapas } from '../../src/domena/braki.ts';
import type { ProduktPolecany, RodzajDrinka, Wersja } from '../../src/domena/drink.ts';
import { gratulacje, listaZakupow } from '../../src/domena/zakupy.ts';

const produkt = (
  nazwa: string,
  pojemnoscStandardowa: number,
  siec: string | null = null,
  marka = 'Marka',
): ProduktPolecany => ({ nazwa, marka, siec, miniatura: null, pojemnoscStandardowa });

const rodzaj = (nazwa: string, premium: ProduktPolecany, reszta: Partial<RodzajDrinka> = {}): RodzajDrinka => ({
  nazwa,
  kategoria: 'inne',
  jednostka: 'ml',
  premium,
  dyskont: null,
  zamiennikAlkoholowy: null,
  zamiennikBezalkoholowy: null,
  ...reszta,
});

/** Rodzaj liczony w barku w sztukach, z artykułem bez marki. */
const naSztuki = (nazwa: string) => {
  const artykul = produkt(nazwa, 0, 'dowolny sklep', 'bez marki');
  return rodzaj(nazwa, artykul, { jednostka: 'szt', dyskont: artykul });
};

const RODZAJE: Record<string, RodzajDrinka> = {
  rum: rodzaj('Rum biały', produkt('Carta Droga', 700), { dyskont: produkt('Tani Rum', 500, 'Sklep Testowy') }),
  'ginger-beer': rodzaj('Ginger beer', produkt('Imbirowe', 330, 'Sklep Premium')),
  likier: rodzaj('Likier', produkt('Likier Jedyny', 700)),
  woda: rodzaj('Woda gazowana', produkt('Woda gazowana', 1500, 'dowolny sklep', 'bez marki')),
  angostura: rodzaj('Angostura', produkt('Gorzka', 200)),
  limonka: naSztuki('Limonka'),
  cukier: naSztuki('Cukier'),
  kawa: naSztuki('Kawa'),
  mieta: naSztuki('Mięta'),
  lod: naSztuki('Lód'),
};

const butelka = (rodzajKlucz: string, pojemnoscMl: number, stan = 100): Zapas => ({
  rodzaj: rodzajKlucz,
  pojemnoscMl,
  liczbaSztuk: null,
  stan,
});
const sztuki = (rodzajKlucz: string, liczbaSztuk: number): Zapas => ({
  rodzaj: rodzajKlucz,
  pojemnoscMl: null,
  liczbaSztuk,
  stan: null,
});
const skladnik = (rodzajKlucz: string, ilosc: number | null, jednostka: Skladnik['jednostka']): Skladnik => ({
  rodzaj: rodzajKlucz,
  ilosc,
  jednostka,
});

const lista = (skladniki: Skladnik[], barek: Zapas[], osoby: number, wersja: Wersja = 'premium') =>
  listaZakupow({ skladniki, rodzaje: RODZAJE, barek }, osoby, wersja);
const teksty = (...argumenty: Parameters<typeof lista>) => lista(...argumenty).map((p) => p.tekst);

describe('ilość do dokupienia i liczba butelek', () => {
  it('F12-KA1: potrzeba 600 ml, w barku 330 ml: „dokup 270 ml”, 1 butelka 330 ml', () => {
    expect(teksty([skladnik('ginger-beer', 100, 'ml')], [butelka('ginger-beer', 330)], 6)).toEqual([
      'Ginger beer: dokup 270 ml — Marka Imbirowe 330 ml × 1',
    ]);
  });

  it('F12-KA2: potrzeba 360 ml rumu bez rumu w barku: 360 ml i 1 butelka 700 ml', () => {
    expect(teksty([skladnik('rum', 60, 'ml')], [], 6)).toEqual([
      'Rum biały: dokup 360 ml — Marka Carta Droga 700 ml × 1',
    ]);
  });

  it.each([
    [70, 10, '700 ml', 1],
    [71, 10, '710 ml', 2],
    [140, 10, '1,4 l', 2],
    [150, 10, '1,5 l', 3],
  ])('liczbę butelek zaokrągla w górę: %s ml × %s osób', (ml, osoby, dokup, butelek) => {
    expect(teksty([skladnik('rum', ml, 'ml')], [], osoby)).toEqual([
      `Rum biały: dokup ${dokup} — Marka Carta Droga 700 ml × ${butelek}`,
    ]);
  });

  it('odejmuje sumę wszystkich pozycji tego rodzaju, z ich stanem', () => {
    // 33% z 700 ml i 50% z 200 ml to 331 ml.
    const barek = [butelka('rum', 700, 33), butelka('rum', 200, 50)];

    expect(teksty([skladnik('rum', 60, 'ml')], barek, 6)).toEqual([
      'Rum biały: dokup 29 ml — Marka Carta Droga 700 ml × 1',
    ]);
  });

  it('gdy w barku jest dokładnie tyle, ile trzeba, albo więcej, nie ma pozycji', () => {
    expect(lista([skladnik('ginger-beer', 55, 'ml')], [butelka('ginger-beer', 330)], 6)).toEqual([]);
    expect(lista([skladnik('ginger-beer', 10, 'ml')], [butelka('ginger-beer', 330)], 6)).toEqual([]);
  });

  it('sumuje ten sam rodzaj z dwóch linijek przepisu i przelicza łyżeczki i krople', () => {
    const skladniki = [skladnik('angostura', 2, 'krople'), skladnik('angostura', 1, 'lyzeczki')];

    // 6 × (0,1 ml + 5 ml) = 30,6 ml.
    expect(teksty(skladniki, [], 6)).toEqual(['Angostura: dokup 31 ml — Marka Gorzka 200 ml × 1']);
  });

  it('pozycje stoją w kolejności składników przepisu', () => {
    const skladniki = [skladnik('rum', 60, 'ml'), skladnik('ginger-beer', 100, 'ml'), skladnik('likier', 20, 'ml')];

    expect(lista(skladniki, [], 1).map((p) => p.rodzaj)).toEqual(['rum', 'ginger-beer', 'likier']);
  });
});

describe('F12-KA3: wersja produktów', () => {
  const skladniki = [skladnik('rum', 60, 'ml'), skladnik('likier', 20, 'ml')];

  it('w dyskontowej są tańsze produkty z siecią sklepów, a bez odpowiednika zostaje premium', () => {
    expect(lista(skladniki, [], 6, 'dyskont')).toEqual([
      {
        rodzaj: 'rum',
        tekst: 'Rum biały: dokup 360 ml — Marka Tani Rum 500 ml × 1',
        siec: 'Sklep Testowy',
        brakTanszego: false,
      },
      {
        rodzaj: 'likier',
        tekst: 'Likier: dokup 120 ml — Marka Likier Jedyny 700 ml × 1',
        siec: null,
        brakTanszego: true,
      },
    ]);
  });

  it('w premium są produkty premium, z siecią sklepów, jeśli ją znamy', () => {
    const pozycje = lista([...skladniki, skladnik('ginger-beer', 10, 'ml')], [], 1);

    expect(pozycje.map((p) => [p.siec, p.brakTanszego])).toEqual([
      [null, false],
      [null, false],
      ['Sklep Premium', false],
    ]);
  });

  it('bez polecanego produktu mówi o tym zamiast produktu', () => {
    const rodzaje = { rum: { ...RODZAJE.rum, premium: null } };
    const [pozycja] = listaZakupow({ skladniki: [skladnik('rum', 60, 'ml')], rodzaje, barek: [] }, 1, 'premium');

    expect(pozycja.tekst).toBe('Rum biały: dokup 60 ml — Nie mamy jeszcze polecanego produktu');
  });
});

describe('sztuki', () => {
  it('dokupuje pełne sztuki, w górę, bez liczby butelek', () => {
    expect(teksty([skladnik('limonka', 0.25, 'szt')], [], 6)).toEqual(['Limonka: dokup 2 szt. — Limonka']);
    expect(teksty([skladnik('limonka', 0.1, 'szt')], [], 10)).toEqual(['Limonka: dokup 1 szt. — Limonka']);
    // 1,25 sztuki: w górę, nie do najbliższej.
    expect(teksty([skladnik('limonka', 0.25, 'szt')], [], 5)).toEqual(['Limonka: dokup 2 szt. — Limonka']);
  });

  it('gdy jest ich za mało, dokupuje brakujące, w górę', () => {
    const jedna = [sztuki('limonka', 1)];

    expect(teksty([skladnik('limonka', 1, 'szt')], jedna, 10)).toEqual(['Limonka: dokup 9 szt. — Limonka']);
    expect(teksty([skladnik('limonka', 0.25, 'szt')], jedna, 10)).toEqual(['Limonka: dokup 2 szt. — Limonka']);
  });

  it('gdy jest ich dość, nie trafiają na listę', () => {
    expect(lista([skladnik('limonka', 0.25, 'szt')], [sztuki('limonka', 1)], 4)).toEqual([]);
  });
});

describe('inna jednostka w barku i w przepisie (DEC-24)', () => {
  it.each([1, 6, 10])('F12-KA7: kawy w ml nie ma na liście, gdy jest 1 sztuka (%s os.)', (osoby) => {
    expect(lista([skladnik('kawa', 30, 'ml')], [sztuki('kawa', 1)], osoby)).toEqual([]);
  });

  it('bez produktu w barku podaje ilość z przepisu, bez liczby opakowań', () => {
    const skladniki = [skladnik('cukier', 1, 'lyzeczki'), skladnik('kawa', 30, 'ml'), skladnik('mieta', 10, 'listki')];

    expect(teksty(skladniki, [], 6)).toEqual([
      'Cukier: potrzebujesz 6 łyżeczek — Cukier',
      'Kawa: potrzebujesz 180 ml — Kawa',
      'Mięta: potrzebujesz 60 listków — Mięta',
    ]);
  });

  it('przy „do uzupełnienia” jest sam składnik i produkt, bez liczby butelek', () => {
    const skladniki = [skladnik('lod', null, 'do_uzupelnienia'), skladnik('woda', null, 'do_uzupelnienia')];

    expect(teksty(skladniki, [], 6)).toEqual(['Lód — Lód', 'Woda gazowana — Woda gazowana 1,5 l']);
    expect(lista(skladniki, [sztuki('lod', 1), butelka('woda', 1500, 1)], 6)).toEqual([]);
  });
});

describe('zdanie po wyborze', () => {
  it('wita po imieniu i odmienia liczbę osób', () => {
    expect(gratulacje('Ania', 6)).toBe('Ania, świetny wybór na 6 osób!');
    expect(gratulacje('Ania', 2)).toBe('Ania, świetny wybór na 2 osoby!');
    expect(gratulacje(null, 1)).toBe('Świetny wybór na 1 osobę!');
  });
});
