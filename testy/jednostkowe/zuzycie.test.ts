// F16: co ubywa z barku po przygotowaniu drinków. Dane są wymyślone.
import { describe, expect, it } from 'vitest';
import type { PozycjaBarku } from '../../src/domena/barek.ts';
import type { Skladnik } from '../../src/domena/braki.ts';
import { opisBraku, opisZmiany, planZuzycia, type Zmiana } from '../../src/domena/zuzycie.ts';

const NAZWY: Record<string, string> = {
  rum: 'Rum biały',
  limonka: 'Limonka',
  cukier: 'Cukier',
  kawa: 'Kawa',
  mieta: 'Mięta',
  lod: 'Lód',
  angostura: 'Angostura',
};
const RODZAJE = Object.fromEntries(Object.entries(NAZWY).map(([klucz, nazwa]) => [klucz, { nazwa }]));

let numer = 0;
const pozycja = (rodzaj: string, reszta: Partial<PozycjaBarku>): PozycjaBarku => {
  numer += 1;
  return {
    id: `p${numer}`,
    produktId: `produkt-${numer}`,
    produktKlucz: `produkt-${numer}`,
    nazwa: NAZWY[rodzaj],
    marka: 'bez marki',
    wycofany: false,
    rodzaj: { klucz: rodzaj, nazwa: NAZWY[rodzaj], kategoria: 'inne' },
    pojemnoscMl: null,
    liczbaSztuk: null,
    stan: null,
    dodano: '2026-11-01T10:00:00Z',
    ...reszta,
  };
};
const butelka = (rodzaj: string, pojemnoscMl: number, stan = 100, reszta: Partial<PozycjaBarku> = {}) =>
  pozycja(rodzaj, { pojemnoscMl, stan, ...reszta });
const sztuki = (rodzaj: string, liczbaSztuk: number, reszta: Partial<PozycjaBarku> = {}) =>
  pozycja(rodzaj, { liczbaSztuk, ...reszta });
const skladnik = (rodzaj: string, ilosc: number | null, jednostka: Skladnik['jednostka']): Skladnik => ({
  rodzaj,
  ilosc,
  jednostka,
});

const plan = (skladniki: Skladnik[], barek: PozycjaBarku[], osoby: number) =>
  planZuzycia({ skladniki, rodzaje: RODZAJE }, barek, osoby);
const skutki = (zmiany: Zmiana[]) => zmiany.map(({ pozycja: id, przed, po }) => ({ id, przed, po }));

describe('produkty w ml', () => {
  it('F16-KA1: z 700 ml po zużyciu 360 ml zostaje 49%', () => {
    const rum = butelka('rum', 700);
    const { zmiany, brakujace } = plan([skladnik('rum', 60, 'ml')], [rum], 6);

    expect(skutki(zmiany)).toEqual([{ id: rum.id, przed: 100, po: 49 }]);
    expect(zmiany.map(opisZmiany)).toEqual(['Rum biały: −360 ml (stan 100% → 49%)']);
    expect(brakujace).toEqual([]);
  });

  it('F16-KA3: potrzeba 600 ml, jest 330 ml: pozycja znika, bez wartości ujemnych', () => {
    const rum = butelka('rum', 330);
    const { zmiany } = plan([skladnik('rum', 100, 'ml')], [rum], 6);

    expect(zmiany).toEqual([
      { pozycja: rum.id, nazwa: 'Rum biały', sztuki: false, przed: 100, po: 0, ubywa: 330 },
    ]);
    expect(zmiany.map(opisZmiany)).toEqual(['Rum biały: −330 ml (zużyty w całości — zniknie z barku)']);
  });

  it('F16-KA8: po zużyciu 698 z 700 ml zostaje 1%, a po 700 ml pozycja znika', () => {
    expect(plan([skladnik('rum', 698, 'ml')], [butelka('rum', 700)], 1).zmiany[0].po).toBe(1);
    expect(plan([skladnik('rum', 700, 'ml')], [butelka('rum', 700)], 1).zmiany[0].po).toBe(0);
  });

  it('F16-Z1: gdy zostaje 1%, podsumowanie nie mówi o zniknięciu', () => {
    const { zmiany } = plan([skladnik('rum', 698, 'ml')], [butelka('rum', 700)], 1);

    expect(zmiany.map(opisZmiany)).toEqual(['Rum biały: −698 ml (stan 100% → 1%)']);
  });

  it('F16-Z1: połówkę procentu zaokrągla w górę', () => {
    // 37% z 200 ml to 74 ml; po 45 ml zostaje 29 ml, czyli 14,5% (w liczbach
    // zmiennoprzecinkowych odrobinę mniej).
    expect(plan([skladnik('rum', 45, 'ml')], [butelka('rum', 200, 37)], 1).zmiany[0].po).toBe(15);
  });

  it('dokładnie tyle, ile jest, opróżnia pozycję także przy ułamkowym stanie', () => {
    // 33% z 700 ml to 231 ml (w liczbach zmiennoprzecinkowych odrobinę więcej).
    expect(plan([skladnik('rum', 38.5, 'ml')], [butelka('rum', 700, 33)], 6).zmiany[0].po).toBe(0);
  });

  it('przy kilku pozycjach najpierw ta z niższym stanem; opróżniona znika, reszta zostaje', () => {
    const pelna = butelka('rum', 700, 100);
    const napoczeta = butelka('rum', 500, 20);
    const nietknieta = butelka('rum', 1000, 100);

    // 6 × 60 ml: 100 ml z napoczętej, 260 ml z 700 ml (mniejsza z dwóch pełnych).
    const { zmiany } = plan([skladnik('rum', 60, 'ml')], [nietknieta, pelna, napoczeta], 6);

    expect(skutki(zmiany)).toEqual([
      { id: napoczeta.id, przed: 20, po: 0 },
      { id: pelna.id, przed: 100, po: 63 },
    ]);
    expect(zmiany.map((z) => z.ubywa)).toEqual([100, 260]);
  });

  it('liczy się niższy procent, nie mniej mililitrów', () => {
    // 50% z 200 ml to mniej mililitrów niż 30% z 700 ml, ale stan 30% jest niższy.
    const mala = butelka('rum', 200, 50);
    const duza = butelka('rum', 700, 30);

    expect(plan([skladnik('rum', 10, 'ml')], [mala, duza], 1).zmiany.map((z) => z.pozycja)).toEqual([duza.id]);
  });

  it('F16-Z1: przy równym stanie najpierw mniejsza butelka, choć dodana później', () => {
    const wieksza = butelka('rum', 700, 50);
    const mniejsza = butelka('rum', 500, 50, { dodano: '2026-11-02T10:00:00Z' });

    expect(plan([skladnik('rum', 10, 'ml')], [wieksza, mniejsza], 1).zmiany.map((z) => z.pozycja)).toEqual([
      mniejsza.id,
    ]);
  });

  it('przy równym stanie i pojemności najpierw starsza pozycja', () => {
    const nowsza = butelka('rum', 700, 50, { dodano: '2026-11-02T10:00:00Z' });
    const starsza = butelka('rum', 700, 50);

    expect(plan([skladnik('rum', 10, 'ml')], [nowsza, starsza], 1).zmiany.map((z) => z.pozycja)).toEqual([
      starsza.id,
    ]);
  });

  it('sumuje linijki przepisu i przelicza łyżeczki i krople (PA-8)', () => {
    const skladniki = [skladnik('angostura', 2, 'krople'), skladnik('angostura', 1, 'lyzeczki')];

    // 6 × (0,1 ml + 5 ml) = 30,6 ml z 200 ml: zostaje 84,7%, czyli 85%.
    const { zmiany } = plan(skladniki, [butelka('angostura', 200)], 6);

    expect(zmiany[0].po).toBe(85);
    expect(zmiany.map(opisZmiany)).toEqual(['Angostura: −31 ml (stan 100% → 85%)']);
  });

  it('od 1000 ml ilość jest w litrach', () => {
    const { zmiany } = plan([skladnik('rum', 200, 'ml')], [butelka('rum', 1500)], 6);

    expect(zmiany.map(opisZmiany)).toEqual(['Rum biały: −1,2 l (stan 100% → 20%)']);
  });

  it('„listki” i „do uzupełnienia” niczego nie odejmują', () => {
    const skladniki = [skladnik('mieta', 10, 'listki'), skladnik('rum', null, 'do_uzupelnienia')];

    expect(plan(skladniki, [sztuki('mieta', 1), butelka('rum', 700)], 6)).toEqual({ zmiany: [], brakujace: [] });
  });
});

describe('produkty na sztuki', () => {
  it('F16-KA2: 6 limonek, potrzeba 6 × 0,25 = 1,5: zostają 4', () => {
    const limonki = sztuki('limonka', 6);
    const { zmiany } = plan([skladnik('limonka', 0.25, 'szt')], [limonki], 6);

    expect(skutki(zmiany)).toEqual([{ id: limonki.id, przed: 6, po: 4 }]);
    expect(zmiany.map(opisZmiany)).toEqual(['Limonka: −2 szt. (6 szt. → 4 szt.)']);
  });

  it('F16-KA7: z 2 limonek przy potrzebie 1,5 pozycja znika', () => {
    const { zmiany } = plan([skladnik('limonka', 0.25, 'szt')], [sztuki('limonka', 2)], 6);

    expect(zmiany[0].po).toBe(0);
    expect(zmiany.map(opisZmiany)).toEqual(['Limonka: −2 szt. (zużyty w całości — zniknie z barku)']);
  });

  it('F16-KA7: z 6 limonek przy potrzebie 2 zostają 4, bez procentu', () => {
    const { zmiany } = plan([skladnik('limonka', 1, 'szt')], [sztuki('limonka', 6)], 2);

    expect(zmiany[0]).toMatchObject({ sztuki: true, przed: 6, po: 4 });
    expect(opisZmiany(zmiany[0])).not.toContain('%');
  });

  it('zaokrągla w górę sumę wszystkich linijek, nie każdą osobno', () => {
    // Pasek skórki i ćwiartka na 3 osoby: 0,3 + 0,75 = 1,05, czyli 2 sztuki.
    const skladniki = [skladnik('limonka', 0.1, 'szt'), skladnik('limonka', 0.25, 'szt')];

    expect(plan(skladniki, [sztuki('limonka', 6)], 3).zmiany[0].po).toBe(4);
    // 10 razy 0,1 to w liczbach zmiennoprzecinkowych prawie 1: nadal jedna sztuka.
    expect(plan([skladnik('limonka', 0.1, 'szt')], [sztuki('limonka', 6)], 10).zmiany[0].po).toBe(5);
  });

  it('F16-Z1: błąd zapisu liczb nie dokłada całej sztuki', () => {
    // (0,1 + 0,2 + 0,2) × 6 to w liczbach zmiennoprzecinkowych odrobinę więcej niż 3.
    const skladniki = [0.1, 0.2, 0.2].map((ilosc) => skladnik('limonka', ilosc, 'szt'));

    expect(plan(skladniki, [sztuki('limonka', 6)], 6).zmiany[0].po).toBe(3);
  });

  it('F16-KA9: cukier w łyżeczkach i kawa w ml nie ubywają z opakowań (DEC-24)', () => {
    const skladniki = [skladnik('cukier', 2, 'lyzeczki'), skladnik('kawa', 30, 'ml')];

    expect(plan(skladniki, [sztuki('cukier', 1), sztuki('kawa', 1)], 6)).toEqual({ zmiany: [], brakujace: [] });
  });

  it('przy dwóch pozycjach najpierw ta, w której jest mniej sztuk', () => {
    const duzo = sztuki('limonka', 5);
    const malo = sztuki('limonka', 1);

    expect(skutki(plan([skladnik('limonka', 0.5, 'szt')], [duzo, malo], 6).zmiany)).toEqual([
      { id: malo.id, przed: 1, po: 0 },
      { id: duzo.id, przed: 5, po: 3 },
    ]);
  });
});

describe('braki i pozycje po zmianie katalogu', () => {
  it('brakujący składnik jest pominięty i wymieniony jako „nie było w barku”', () => {
    const skladniki = [skladnik('rum', 60, 'ml'), skladnik('lod', null, 'do_uzupelnienia')];

    const wynik = plan(skladniki, [butelka('rum', 700)], 1);

    expect(wynik.zmiany).toHaveLength(1);
    expect(wynik.brakujace.map(opisBraku)).toEqual(['Lód: nie było w barku']);
  });

  it('nazwa pozycji ma markę', () => {
    const rum = butelka('rum', 700, 100, { marka: 'Marka', nazwa: 'Ciemny' });

    expect(plan([skladnik('rum', 60, 'ml')], [rum], 1).zmiany[0].nazwa).toBe('Marka Ciemny');
  });

  it('F03-Z7: butelka rodzaju liczonego dziś w sztukach ubywa według tego, co w niej zapisano', () => {
    expect(plan([skladnik('rum', 350, 'ml')], [butelka('rum', 700)], 1).zmiany[0].po).toBe(50);
  });

  it('nie zmienia podanego barku', () => {
    const barek = [butelka('rum', 700, 100), butelka('rum', 500, 20)];
    const kopia = structuredClone(barek);

    plan([skladnik('rum', 60, 'ml')], barek, 6);

    expect(barek).toEqual(kopia);
  });
});
