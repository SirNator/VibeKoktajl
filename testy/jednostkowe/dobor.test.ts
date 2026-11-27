// F08: dobór propozycji na danych w pamięci. Przepisy są wymyślone; słowa kluczowe okazji
// pochodzą z plików treści, bo od nich zależy rozpoznawanie opisu.
import { describe, expect, it } from 'vitest';
import { czytajTresci } from '../../skrypty/tresci/czytaj.ts';
import { liczbaBrakow, statusyRodzajow, type Skladnik, type Zapas } from '../../src/domena/braki.ts';
import {
  aktualneKryteria,
  bazyZBarku,
  brakKryteriow,
  dobierz,
  rozpoznajOkazje,
  type DaneDoboru,
  type Okazja,
  type Przepis,
  type ZapasBarku,
} from '../../src/domena/dobor.ts';
import {
  BEZ_WYBORU,
  KOMUNIKATY_OKAZJI,
  adresPropozycji,
  oczyscKryteria,
  osoby,
  type Kryteria,
} from '../../src/domena/wybory.ts';

const TRESCI = czytajTresci('tresci').tresci;
const OKAZJE: Okazja[] = TRESCI.okazje.map((o) => ({
  klucz: String(o.klucz),
  nazwa: String(o.nazwa),
  slowaKluczowe: (o.slowa_kluczowe as unknown[]).map(String),
  kolejnosc: Number(o.kolejnosc),
}));

const ml = (rodzaj: string, ilosc: number): Skladnik => ({ rodzaj, ilosc, jednostka: 'ml' });

function przepis(klucz: string, reszta: Partial<Przepis> = {}): Przepis {
  return {
    klucz,
    nazwa: klucz,
    profileSmaku: ['slodki'],
    moc: 'sredni',
    popularny: false,
    okazje: ['randka'],
    skladniki: [ml('gin', 40)],
    ...reszta,
  };
}

const wiele = (ile: number, przedrostek: string, reszta: Partial<Przepis> = {}) =>
  Array.from({ length: ile }, (_, i) => przepis(`${przedrostek}-${i + 1}`, reszta));

function butelka(rodzaj: string, pojemnoscMl = 700, stan = 100, alkohol = true): ZapasBarku {
  return { rodzaj, nazwaRodzaju: rodzaj, alkohol, pojemnoscMl, liczbaSztuk: null, stan };
}

const dane = (przepisy: Przepis[], barek: ZapasBarku[] = []): DaneDoboru => ({ okazje: OKAZJE, przepisy, barek });
const kryteria = (zmiany: Partial<Kryteria>): Kryteria => ({ ...BEZ_WYBORU, ...zmiany });
const klucze = (wynik: ReturnType<typeof dobierz>) => wynik.propozycje.map((p) => p.przepis.klucz);
const dokladne = (wynik: ReturnType<typeof dobierz>) =>
  wynik.propozycje.filter((p) => !p.podobny).map((p) => p.przepis.klucz);

describe('F08-KA1: sama okazja', () => {
  it('daje co najmniej 5 przepisów, wszystkie z tą okazją', () => {
    const przepisy = [...wiele(7, 'letni', { okazje: ['letni-wieczor', 'randka'] }), ...wiele(6, 'inny')];

    const wynik = dobierz(kryteria({ okazja: 'letni-wieczor' }), dane(przepisy));

    expect(wynik.propozycje).toHaveLength(7);
    expect(wynik.propozycje.every((p) => p.przepis.okazje.includes('letni-wieczor') && !p.podobny)).toBe(true);
    expect(wynik.nierozpoznanyOpis).toBe(false);
  });

  it('na prawdziwych przepisach z plików treści też daje co najmniej 5, bez „Podobnych”', () => {
    const przepisy = TRESCI.przepisy.map((p) =>
      przepis(String(p.klucz), { okazje: (p.okazje as unknown[]).map(String) }),
    );

    for (const { klucz } of OKAZJE) {
      const wynik = dobierz(kryteria({ okazja: klucz }), dane(przepisy));
      expect(wynik.propozycje.length, klucz).toBeGreaterThanOrEqual(5);
      expect(wynik.propozycje.every((p) => !p.podobny && p.przepis.okazje.includes(klucz)), klucz).toBe(true);
    }
  });
});

describe('F08-KA2: opis własnymi słowami', () => {
  const przepisy = [
    ...wiele(5, 'film', { okazje: ['wieczor-filmowy'] }),
    ...wiele(5, 'randka', { okazje: ['randka'], profileSmaku: ['kwasny'] }),
  ];

  it('„wieczór filmowy, popcorn” bez okazji działa jak wybór „Wieczór filmowy”', () => {
    const zOpisu = dobierz(kryteria({ opis: 'wieczór filmowy, popcorn' }), dane(przepisy));
    const zWyboru = dobierz(kryteria({ okazja: 'wieczor-filmowy' }), dane(przepisy));

    expect(zOpisu.okazja).toBe('wieczor-filmowy');
    expect(zOpisu.propozycje).toEqual(zWyboru.propozycje);
    expect(zOpisu.nierozpoznanyOpis).toBe(false);
  });

  it('bez słowa kluczowego wyniki pasują do pozostałych kryteriów i wiadomo, że opisu nie rozpoznano', () => {
    const wynik = dobierz(kryteria({ opis: 'spokojne popołudnie', smak: 'kwasny' }), dane(przepisy));

    expect(wynik.nierozpoznanyOpis).toBe(true);
    expect(wynik.okazja).toBeNull();
    expect(wynik.propozycje).toHaveLength(5);
    expect(wynik.propozycje.every((p) => p.przepis.profileSmaku.includes('kwasny') && !p.podobny)).toBe(true);
    expect(KOMUNIKATY_OKAZJI.nierozpoznanyOpis).toBe('Nie rozpoznaliśmy okazji z opisu');
  });

  it('wybrana okazja ma pierwszeństwo przed opisem', () => {
    const wynik = dobierz(kryteria({ okazja: 'randka', opis: 'popcorn i film' }), dane(przepisy));

    expect(wynik.okazja).toBe('randka');
    expect(wynik.nierozpoznanyOpis).toBe(false);
  });
});

describe('rozpoznawanie okazji ze słów kluczowych (A6)', () => {
  it.each([
    ['wieczór filmowy ze Star Wars', 'wieczor-filmowy'],
    ['maraton STAR WARS', 'wieczor-filmowy'],
    ['Wigilia u rodziców', 'swieta'],
    ['SWIATECZNY obiad', 'swieta'],
    ['grill na działce', 'letni-wieczor'],
    ['kolacja przy świecach we dwoje', 'randka'],
    ['domówka ze znajomymi', 'impreza-ze-znajomymi'],
    ['urodziny kuzyna', 'urodziny'],
  ])('„%s” → %s', (opis, okazja) => {
    expect(rozpoznajOkazje(opis, OKAZJE)).toBe(okazja);
  });

  it.each(['', '   ', 'zwykły wtorek', 'gwiazdy', 'star', 'wars', 'war star', 'lat', 'i na po'])(
    '„%s” nie pasuje do żadnej',
    (opis) => {
      expect(rozpoznajOkazje(opis, OKAZJE)).toBeNull();
    },
  );

  // Do K2-Z1 liczyło się też słowo z opisu będące początkiem słowa kluczowego.
  it.each([
    'wieczór przy kominku',
    'spotkanie przy herbacie',
    'mam plan na sobotę',
    'para na kolację',
    'będzie nas osiem',
    'ma ładne imię',
    'wielka niespodzianka',
    'światło nad stołem',
    'podróż dookoła świata',
    'słońce świeci',
  ])('zwykłe zdanie „%s” nie wybiera okazji (PA-17)', (opis) => {
    expect(rozpoznajOkazje(opis, OKAZJE)).toBeNull();
  });

  it.each([
    ['wielka randka', 'randka'],
    ['grill, będzie nas osiem', 'letni-wieczor'],
    ['czas świąt', 'swieta'],
    ['w ten czas SWIAT', 'swieta'],
    ['spotkanie na Mikołaja i Mikołaj w gościach', 'swieta'],
    ['przy blasku świec', 'randka'],
    ['jedna świeca', 'randka'],
    ['tylko chip i cola', 'wieczor-filmowy'],
  ])('całe słowa i początki: „%s” → %s (PA-17)', (opis, okazja) => {
    expect(rozpoznajOkazje(opis, OKAZJE)).toBe(okazja);
  });

  it('słowo ze znakiem „=” nie jest początkiem dłuższych wyrazów', () => {
    const tylkoCale: Okazja[] = [{ klucz: 'swieta', nazwa: 'Święta', slowaKluczowe: ['=świąt'], kolejnosc: 1 }];

    expect(rozpoznajOkazje('świąt', tylkoCale)).toBe('swieta');
    expect(rozpoznajOkazje('światło świata', tylkoCale)).toBeNull();
  });

  it('wygrywa okazja z największą liczbą trafień', () => {
    // 1 trafienie dla urodzin, 2 dla wieczoru filmowego.
    expect(rozpoznajOkazje('urodziny: seans i popcorn', OKAZJE)).toBe('wieczor-filmowy');
  });

  it('przy remisie wygrywa pierwsza w kolejności, niezależnie od kolejności listy', () => {
    expect(rozpoznajOkazje('popcorn na urodziny', OKAZJE)).toBe('urodziny');
    expect(rozpoznajOkazje('popcorn na urodziny', [...OKAZJE].reverse())).toBe('urodziny');
  });

  it('wyraz pasujący do dwóch słów jednej okazji liczy się raz', () => {
    // „świec” daje randce 1 trafienie, a „grill” i „taras” 2 dla lata.
    expect(rozpoznajOkazje('świec, grill, taras', OKAZJE)).toBe('letni-wieczor');
    // „ogrodzie” pasuje do „ogród” i „ogrodzie” (lato 1), a „popcorn” i „seans” dają 2 filmowi.
    expect(rozpoznajOkazje('ogrodzie, popcorn, seans', OKAZJE)).toBe('wieczor-filmowy');
  });
});

describe('F08-KA3: uzupełnienie „Podobnymi” (A13)', () => {
  const pasuje = { okazje: ['randka'], profileSmaku: ['kwasny' as const] };
  const przepisy = [
    ...wiele(4, 'nic', { okazje: ['urodziny'] }),
    przepis('sam-smak', { okazje: ['urodziny'], profileSmaku: ['kwasny'] }),
    przepis('sama-okazja'),
    przepis('dokladny-1', pasuje),
    przepis('dokladny-2', pasuje),
  ];
  const wynik = dobierz(kryteria({ okazja: 'randka', smak: 'kwasny' }), dane(przepisy));

  it('przy 2 dokładnych daje 5 pozycji: dokładne na górze, 3 „Podobne”', () => {
    expect(wynik.propozycje.map((p) => p.podobny)).toEqual([false, false, true, true, true]);
    expect(dokladne(wynik)).toEqual(['dokladny-1', 'dokladny-2']);
  });

  it('z jednym spełnionym kryterium okazja jest ważniejsza niż smak', () => {
    expect(klucze(wynik).slice(2)).toEqual(['sama-okazja', 'sam-smak', 'nic-1']);
  });

  it('dwa spełnione kryteria są bliżej niż jedno, choćby ważniejsze', () => {
    const trzy = [
      przepis('okazja', { profileSmaku: ['slodki'], moc: 'mocny' }),
      przepis('smak-i-moc', { okazje: ['urodziny'], profileSmaku: ['kwasny'], moc: 'lekki' }),
    ];

    expect(klucze(dobierz(kryteria({ okazja: 'randka', smak: 'kwasny', moc: 'lekki' }), dane(trzy)))).toEqual([
      'smak-i-moc',
      'okazja',
    ]);
  });

  it('moc też zawęża listę', () => {
    const moce = [przepis('lekki', { moc: 'lekki' }), ...wiele(5, 'mocny', { moc: 'mocny' })];

    expect(dokladne(dobierz(kryteria({ okazja: 'randka', moc: 'lekki' }), dane(moce)))).toEqual(['lekki']);
  });
});

describe('kolejność: najmniej braków, potem popularne', () => {
  const przepisy = [
    przepis('a-dwa-braki', { skladniki: [ml('rum', 40), ml('cola', 100)], popularny: true }),
    przepis('b-jeden-brak', { skladniki: [ml('gin', 40), ml('tonik', 100)] }),
    przepis('c-bez-brakow'),
    przepis('d-bez-brakow-popularny', { popularny: true }),
  ];

  it('układa dokładne trafienia', () => {
    const wynik = dobierz(kryteria({ okazja: 'randka' }), dane(przepisy, [butelka('gin')]));

    expect(klucze(wynik)).toEqual(['d-bez-brakow-popularny', 'c-bez-brakow', 'b-jeden-brak', 'a-dwa-braki']);
  });

  it('liczy braki na wybraną liczbę osób', () => {
    // 100 ml ginu: na 1 osobę wystarczy dla obu, na 3 osoby tylko dla mniejszej porcji.
    const dwa = [
      przepis('duza-porcja', { skladniki: [ml('gin', 60)], popularny: true }),
      przepis('mala-porcja', { skladniki: [ml('gin', 20)] }),
    ];
    const barek = [butelka('gin', 200, 50)];
    const dla = (liczba: number) => klucze(dobierz(kryteria({ okazja: 'randka', osoby: liczba }), dane(dwa, barek)));

    expect(dla(1)).toEqual(['duza-porcja', 'mala-porcja']);
    expect(dla(3)).toEqual(['mala-porcja', 'duza-porcja']);
  });

  it('pusty barek: dobór działa, a wszystkie składniki brakują', () => {
    const wynik = dobierz(kryteria({ okazja: 'randka' }), dane(przepisy));

    expect(wynik.propozycje).toHaveLength(4);
    expect([...statusyRodzajow(przepisy[0].skladniki, [], 1).values()]).toEqual(['brakuje', 'brakuje']);
    // Najpierw przepisy z jednym brakiem (popularny przed zwykłym), potem z dwoma.
    expect(klucze(wynik)).toEqual(['d-bez-brakow-popularny', 'c-bez-brakow', 'a-dwa-braki', 'b-jeden-brak']);
  });
});

describe('F08-KA4: baza z barku', () => {
  const przepisy = [
    przepis('mojito', { skladniki: [ml('rum-bialy', 50)] }),
    przepis('dark-n-stormy', { skladniki: [ml('rum-ciemny', 50), ml('piwo-imbirowe', 100)] }),
    przepis('mai-tai', { okazje: ['urodziny'], skladniki: [ml('rum-bialy', 30), ml('rum-ciemny', 30)] }),
    ...wiele(6, 'gin'),
  ];
  const barek = [butelka('rum-ciemny'), butelka('gin'), butelka('tonik', 500, 100, false)];

  it('każdy wynik zawiera bazę; przy 2 przepisach są 2 pozycje i informacja', () => {
    const wynik = dobierz(kryteria({ baza: 'rum-ciemny' }), dane(przepisy, barek));

    expect(klucze(wynik).sort()).toEqual(['dark-n-stormy', 'mai-tai']);
    expect(wynik.maloPrzepisowNaBaze).toBe(2);
    expect(KOMUNIKATY_OKAZJI.maloNaBaze(2)).toBe('Dla tej bazy mamy tylko 2 przepisy');
    expect(KOMUNIKATY_OKAZJI.maloNaBaze(1)).toBe('Dla tej bazy mamy tylko 1 przepis');
  });

  it('baza obowiązuje też przy „Podobnych”: przepis spoza okazji jest dołożony tylko na tej bazie', () => {
    const wynik = dobierz(kryteria({ baza: 'rum-ciemny', okazja: 'randka' }), dane(przepisy, barek));

    expect(wynik.propozycje.map((p) => [p.przepis.klucz, p.podobny])).toEqual([
      ['dark-n-stormy', false],
      ['mai-tai', true],
    ]);
  });

  it('baza z co najmniej 5 przepisami nie ma informacji i uzupełnia tylko swoimi', () => {
    const wynik = dobierz(kryteria({ baza: 'gin', okazja: 'urodziny' }), dane(przepisy, barek));

    expect(wynik.maloPrzepisowNaBaze).toBeNull();
    expect(wynik.propozycje).toHaveLength(5);
    expect(wynik.propozycje.every((p) => p.podobny && p.przepis.klucz.startsWith('gin-'))).toBe(true);
  });

  it('lista baz to alkohole z barku, po jednym na rodzaj, z liczbą przepisów', () => {
    const dwaGiny = [...barek, butelka('gin', 500), butelka('wino', 750)];

    expect(bazyZBarku(dwaGiny, przepisy)).toEqual([
      { rodzaj: 'gin', nazwa: 'gin', liczbaPrzepisow: 6 },
      { rodzaj: 'rum-ciemny', nazwa: 'rum-ciemny', liczbaPrzepisow: 2 },
      { rodzaj: 'wino', nazwa: 'wino', liczbaPrzepisow: 0 },
    ]);
  });
});

describe('F08-KA5: baza usunięta z barku', () => {
  const przepisy = [...wiele(5, 'rum', { skladniki: [ml('rum-ciemny', 40)] }), ...wiele(3, 'gin')];

  it('wraca do „Bez bazy”, a reszta wyborów zostaje', () => {
    const wybrane = kryteria({ baza: 'rum-ciemny', okazja: 'randka', osoby: 4 });

    expect(aktualneKryteria(wybrane, dane(przepisy, [butelka('rum-ciemny')])).baza).toBe('rum-ciemny');
    expect(aktualneKryteria(wybrane, dane(przepisy, [butelka('gin')]))).toEqual({ ...wybrane, baza: null });
    expect(dobierz(wybrane, dane(przepisy, [butelka('gin')])).propozycje).toHaveLength(8);
  });

  it('zostaje, gdy w barku jest druga butelka tego rodzaju', () => {
    const wybrane = kryteria({ baza: 'rum-ciemny' });

    expect(aktualneKryteria(wybrane, dane(przepisy, [butelka('rum-ciemny', 200)])).baza).toBe('rum-ciemny');
  });
});

describe('F08-KA6: bez kryteriów dobór się nie uruchamia', () => {
  it.each([
    [{}, true],
    [{ moc: 'lekki' as const, osoby: 6 }, true],
    [{ opis: '   ' }, true],
    [{ opis: 'grill' }, false],
    [{ okazja: 'randka' }, false],
    [{ smak: 'kwasny' as const }, false],
    [{ baza: 'gin' }, false],
  ])('%j → brak kryteriów: %s', (zmiany, oczekiwany) => {
    expect(brakKryteriow(kryteria(zmiany))).toBe(oczekiwany);
  });

  it('ma komunikat z karty', () => {
    expect(KOMUNIKATY_OKAZJI.brakKryteriow).toBe(
      'Wybierz okazję albo opisz sytuację własnymi słowami (sekcja 1)',
    );
  });
});

describe('braki na liczbę osób (PA-8, DEC-24)', () => {
  const zapas = (pola: Partial<Zapas>): Zapas => ({
    rodzaj: 'x',
    pojemnoscMl: null,
    liczbaSztuk: null,
    stan: null,
    ...pola,
  });
  const status = (skladnik: Omit<Skladnik, 'rodzaj'>, zapasy: Zapas[], liczba: number) =>
    statusyRodzajow([{ rodzaj: 'x', ...skladnik }], zapasy, liczba).get('x');
  const sto = [zapas({ pojemnoscMl: 200, stan: 50 })];

  it('ml: „za mało” dopiero, gdy potrzeba przekracza dostępne', () => {
    expect(status({ ilosc: 20, jednostka: 'ml' }, sto, 5)).toBe('mam');
    expect(status({ ilosc: 20.1, jednostka: 'ml' }, sto, 5)).toBe('za_malo');
  });

  it('łyżeczka to 5 ml, a kropla 0,05 ml', () => {
    expect(status({ ilosc: 2, jednostka: 'lyzeczki' }, sto, 10)).toBe('mam');
    expect(status({ ilosc: 2.1, jednostka: 'lyzeczki' }, sto, 10)).toBe('za_malo');
    const kropelka = [zapas({ pojemnoscMl: 200, stan: 1 })];
    expect(status({ ilosc: 4, jednostka: 'krople' }, kropelka, 10)).toBe('mam');
    expect(status({ ilosc: 4.1, jednostka: 'krople' }, kropelka, 10)).toBe('za_malo');
  });

  it('przy butelce listki, „szt” i „do uzupełnienia” tylko sprawdzają obecność', () => {
    for (const jednostka of ['listki', 'szt', 'do_uzupelnienia'] as const) {
      const ilosc = jednostka === 'do_uzupelnienia' ? null : 1000;
      expect(status({ ilosc, jednostka }, sto, 10), jednostka).toBe('mam');
      expect(status({ ilosc, jednostka }, [], 10), jednostka).toBe('brakuje');
    }
  });

  it('produkt liczony w sztukach ma „za mało” tylko przy jednostce „szt” (DEC-24, PA-16)', () => {
    const sztuka = [zapas({ liczbaSztuk: 1 })];

    for (const jednostka of ['lyzeczki', 'ml', 'listki'] as const) {
      expect(status({ ilosc: 2, jednostka }, sztuka, 10), jednostka).toBe('mam');
    }
    expect(status({ ilosc: 0.1, jednostka: 'szt' }, sztuka, 10)).toBe('mam');
    expect(status({ ilosc: 1, jednostka: 'szt' }, sztuka, 10)).toBe('za_malo');
  });

  it('sumuje butelki tego samego rodzaju i ilości z dwóch wierszy przepisu', () => {
    const dwie = [...sto, ...sto];
    const dwaWiersze = [ml('x', 15), ml('x', 6)];

    expect(statusyRodzajow(dwaWiersze, dwie, 9).get('x')).toBe('mam');
    expect(statusyRodzajow(dwaWiersze, dwie, 10).get('x')).toBe('za_malo');
    expect(liczbaBrakow(dwaWiersze, sto, 5)).toBe(1);
  });
});

describe('wybory w adresie i w pamięci', () => {
  const pelne = kryteria({
    okazja: 'randka',
    opis: 'tajny opis wieczoru',
    osoby: 4,
    smak: 'kwasny',
    moc: 'lekki',
    baza: 'rum-ciemny',
  });

  it('adres ma wszystkie wybory poza opisem', () => {
    const adres = adresPropozycji(pelne);

    expect(adres).toBe('/propozycje?okazja=randka&osoby=4&smak=kwasny&moc=lekki&baza=rum-ciemny');
    expect(adres).not.toContain('opis');
    expect(adresPropozycji(BEZ_WYBORU)).toBe('/propozycje?osoby=1');
  });

  it('odrzuca wartości spoza list i przycina opis do 300 znaków', () => {
    expect(
      oczyscKryteria({ okazja: '<x>', osoby: '11', smak: 'słony', moc: 5, baza: '', opis: 'a'.repeat(400) }),
    ).toEqual({ ...BEZ_WYBORU, opis: 'a'.repeat(300) });
    expect(oczyscKryteria({ osoby: '0' }).osoby).toBe(1);
    expect(oczyscKryteria({ osoby: '2.5' }).osoby).toBe(1);
    expect(oczyscKryteria(pelne)).toEqual(pelne);
  });

  it('odmienia liczbę osób', () => {
    expect([1, 2, 5, 10].map(osoby)).toEqual(['1 osoba', '2 osoby', '5 osób', '10 osób']);
  });
});
