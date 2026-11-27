// F10: ilości na liczbę osób, banner z brakami, produkty premium i dyskontowe, zamienniki
// i ponawianie zapisu zakładki. Dane są wymyślone.
import { describe, expect, it, vi } from 'vitest';
import {
  doDokupienia,
  naglowekBannera,
  naglowekSkladnikow,
  polecany,
  zamienniki,
  type DaneDrinka,
  type RodzajDrinka,
  type Wersja,
} from '../../src/domena/drink.ts';
import { iloscSkladnika, mililitry } from '../../src/domena/format.ts';
import { adresDrinka } from '../../src/domena/wybory.ts';
import { zapisywanieWersji } from '../../src/domena/zapis-wersji.ts';
import type { JednostkaSkladnika } from '../../src/domena/braki.ts';

const linia = (ilosc: number | null, jednostka: JednostkaSkladnika, osoby: number, rodzaj = 'rum-bialy') =>
  iloscSkladnika({ rodzaj, ilosc, jednostka }, 'Nazwa', osoby);

describe('F10-KA1: mililitry i litry', () => {
  it('60 ml na 6 osób to „360 ml”', () => {
    expect(linia(60, 'ml', 6)).toEqual({ nazwa: 'Nazwa', ilosc: '360 ml' });
  });

  it('od 1000 ml zapis jest w litrach z przecinkiem', () => {
    expect(linia(120, 'ml', 10).ilosc).toBe('1,2 l');
    expect(linia(100, 'ml', 10).ilosc).toBe('1 l');
    expect(linia(125, 'ml', 10).ilosc).toBe('1,25 l');
    expect(linia(111, 'ml', 9).ilosc).toBe('999 ml');
  });

  it('ułamek mililitra zaokrągla w górę, a błąd liczb zmiennoprzecinkowych pomija', () => {
    expect(linia(12.5, 'ml', 3).ilosc).toBe('38 ml');
    expect(linia(0.1, 'ml', 3).ilosc).toBe('1 ml');
    expect(mililitry(360.0000000001)).toBe('360 ml');
  });
});

describe('F10-KA6: odmiana', () => {
  it('1 łyżeczka na 4 osoby to „4 łyżeczki”, 2 krople na 4 — „8 kropli”', () => {
    expect(linia(1, 'lyzeczki', 4).ilosc).toBe('4 łyżeczki');
    expect(linia(2, 'krople', 4).ilosc).toBe('8 kropli');
  });

  it.each([
    [1, 'lyzeczki', 1, '1 łyżeczka'],
    [1, 'lyzeczki', 5, '5 łyżeczek'],
    [2, 'lyzeczki', 6, '12 łyżeczek'],
    [2, 'lyzeczki', 2, '4 łyżeczki'],
    [1.5, 'lyzeczki', 1, '1,5 łyżeczki'],
    [1, 'krople', 1, '1 kropla'],
    [1, 'krople', 3, '3 krople'],
    [10, 'listki', 1, '10 listków'],
    [1, 'listki', 2, '2 listki'],
    [1.5, 'listki', 1, '1,5 listka'],
  ] as const)('%s × %s na %s os. to „%s”', (ilosc, jednostka, osoby, oczekiwane) => {
    expect(linia(ilosc, jednostka, osoby).ilosc).toBe(oczekiwane);
  });
});

describe('sztuki i „do uzupełnienia”', () => {
  it('część owocu ma nazwę z owocem i mnożnik', () => {
    expect(linia(0.25, 'szt', 6, 'limonka')).toEqual({ nazwa: null, ilosc: 'Ćwiartka limonki × 6' });
    expect(linia(0.25, 'szt', 1, 'pomarancza').ilosc).toBe('Ćwiartka pomarańczy');
    expect(linia(0.5, 'szt', 2, 'limonka').ilosc).toBe('Połówka limonki × 2');
    expect(linia(0.1, 'szt', 4, 'cytryna').ilosc).toBe('Pasek skórki cytryny × 4');
  });

  it('inna ilość albo nieznany rodzaj to suma w sztukach', () => {
    expect(linia(0.75, 'szt', 2, 'limonka')).toEqual({ nazwa: 'Nazwa', ilosc: '1,5 szt.' });
    expect(linia(0.25, 'szt', 6, 'jablko').ilosc).toBe('1,5 szt.');
    expect(linia(1, 'szt', 3, 'jajko').ilosc).toBe('3 szt.');
  });

  it('„do uzupełnienia” nie ma liczby', () => {
    expect(linia(null, 'do_uzupelnienia', 6)).toEqual({ nazwa: 'Nazwa', ilosc: 'do uzupełnienia' });
  });
});

const rodzaj = (nazwa: string, reszta: Partial<RodzajDrinka> = {}): RodzajDrinka => ({
  nazwa,
  jednostka: 'ml',
  premium: { nazwa: `${nazwa} premium`, marka: 'Marka', siec: null, miniatura: null, pojemnoscStandardowa: 700 },
  dyskont: { nazwa: `${nazwa} tani`, marka: 'Marka', siec: 'Sklep', miniatura: null, pojemnoscStandardowa: 500 },
  zamiennikAlkoholowy: null,
  zamiennikBezalkoholowy: null,
  ...reszta,
});

const DRINK: Pick<DaneDrinka, 'skladniki' | 'rodzaje' | 'barek'> = {
  skladniki: [
    { rodzaj: 'rum', ilosc: 60, jednostka: 'ml' },
    { rodzaj: 'sok', ilosc: 20, jednostka: 'ml' },
    { rodzaj: 'cukier', ilosc: 1, jednostka: 'lyzeczki' },
    { rodzaj: 'lod', ilosc: null, jednostka: 'do_uzupelnienia' },
    { rodzaj: 'limonka', ilosc: 0.25, jednostka: 'szt' },
  ],
  rodzaje: {
    rum: rodzaj('Rum', { zamiennikAlkoholowy: 'Cachaça' }),
    sok: rodzaj('Sok'),
    cukier: rodzaj('Cukier', { zamiennikBezalkoholowy: 'Syrop' }),
    lod: rodzaj('Lód'),
    limonka: rodzaj('Limonka', { zamiennikAlkoholowy: 'Cytryna', zamiennikBezalkoholowy: 'Cytryna' }),
  },
  barek: [
    { rodzaj: 'rum', pojemnoscMl: 700, liczbaSztuk: null, stan: 33 },
    { rodzaj: 'limonka', pojemnoscMl: null, liczbaSztuk: 1, stan: null },
  ],
};

describe('banner i nagłówki', () => {
  it('odmienia liczbę osób i drinków', () => {
    expect([1, 2, 5].map(naglowekSkladnikow)).toEqual([
      'Składniki na 1 drinka',
      'Składniki na 2 drinki',
      'Składniki na 5 drinków',
    ]);
    expect(naglowekBannera(2, 1)).toBe('Do dokupienia na 1 osobę:');
    expect(naglowekBannera(0, 6)).toBe('Masz wszystkie składniki na 6 osób');
  });

  it('wymienia brakujące i te, których jest za mało, z potrzebną ilością', () => {
    expect(doDokupienia(DRINK, 6)).toEqual([
      // W barku jest 33% z 700 ml, czyli 231 ml.
      { rodzaj: 'rum', nazwa: 'Rum', opis: 'za mało: potrzebujesz 360 ml, masz ok. 231 ml' },
      { rodzaj: 'sok', nazwa: 'Sok', opis: 'potrzebujesz 120 ml' },
      { rodzaj: 'cukier', nazwa: 'Cukier', opis: 'potrzebujesz 6 łyżeczek' },
      { rodzaj: 'lod', nazwa: 'Lód', opis: null },
      // Potrzeba 1,5 limonki, w barku 1.
      { rodzaj: 'limonka', nazwa: 'Limonka', opis: 'za mało: potrzebujesz 2 szt., masz 1 szt.' },
    ]);
  });

  it('K2-Z4: „masz ok.” zaokrągla w dół do pełnych ml', () => {
    // 33% z 750 ml to 247,5 ml.
    const barek = [{ rodzaj: 'rum', pojemnoscMl: 750, liczbaSztuk: null, stan: 33 }];

    expect(doDokupienia({ ...DRINK, barek }, 6)[0].opis).toBe('za mało: potrzebujesz 360 ml, masz ok. 247 ml');
  });

  it('brakujące sztuki wymienia samą nazwą', () => {
    const bez = { ...DRINK, barek: [] };

    expect(doDokupienia(bez, 6)).toContainEqual({ rodzaj: 'limonka', nazwa: 'Limonka', opis: null });
  });

  it('przy jednej osobie rumu wystarcza', () => {
    expect(doDokupienia(DRINK, 1).map((b) => b.rodzaj)).toEqual(['sok', 'cukier', 'lod']);
  });

  it('rodzaj dwa razy w przepisie ma jedną linijkę z obiema ilościami', () => {
    const dwa = {
      ...DRINK,
      skladniki: [
        { rodzaj: 'sok', ilosc: 20, jednostka: 'ml' as const },
        { rodzaj: 'sok', ilosc: 2, jednostka: 'lyzeczki' as const },
      ],
    };
    expect(doDokupienia(dwa, 2)).toEqual([
      { rodzaj: 'sok', nazwa: 'Sok', opis: 'potrzebujesz 40 ml + 4 łyżeczki' },
    ]);
  });
});

describe('F10-KA3: produkt w zakładce', () => {
  const bezTanszego = rodzaj('Likier', { dyskont: null });

  it('bez tańszego odpowiednika dyskontowa pokazuje produkt premium z informacją', () => {
    expect(polecany(bezTanszego, 'dyskont')).toEqual({ produkt: bezTanszego.premium, brakTanszego: true });
  });

  it('z odpowiednikiem pokazuje go, a premium zawsze produkt premium', () => {
    const rum = DRINK.rodzaje.rum;
    expect(polecany(rum, 'dyskont')).toEqual({ produkt: rum.dyskont, brakTanszego: false });
    expect(polecany(rum, 'premium')).toEqual({ produkt: rum.premium, brakTanszego: false });
    expect(polecany(bezTanszego, 'premium').brakTanszego).toBe(false);
  });
});

describe('zamienniki', () => {
  it('daje tylko rodzaje z zamiennikiem i mówi, czy produkt jest w barku (bez ilości)', () => {
    expect(zamienniki(DRINK).map((z) => [z.nazwa, z.masz])).toEqual([
      ['Rum', true],
      ['Cukier', false],
      ['Limonka', true],
    ]);
  });
});

describe('adres drinka', () => {
  it('ma klucz przepisu i liczbę osób', () => {
    expect(adresDrinka('mojito', 6)).toBe('/drink/mojito?osoby=6');
  });
});

describe('zapis wybranej zakładki', () => {
  const atrapa = (...wyniki: boolean[]) => {
    const zapisy: Wersja[] = [];
    const zapisz = vi.fn(async (wersja: Wersja) => {
      zapisy.push(wersja);
      return wyniki.shift() ?? true;
    });
    return { zapisy, zapisz };
  };

  it('zapisuje tylko zmianę', async () => {
    const { zapisy, zapisz } = atrapa();
    const zmien = zapisywanieWersji(zapisz, 'premium');

    await zmien('premium');
    await zmien('dyskont');
    await zmien('dyskont');
    await zmien();

    expect(zapisy).toEqual(['dyskont']);
  });

  it('nieudany zapis ponawia przy następnej zmianie, także na zamienniki', async () => {
    const { zapisy, zapisz } = atrapa(false);
    const zmien = zapisywanieWersji(zapisz, 'premium');

    await zmien('dyskont');
    expect(zapisy).toEqual(['dyskont']);
    await zmien();
    await zmien();

    expect(zapisy).toEqual(['dyskont', 'dyskont']);
  });

  it('po nieudanym zapisie powrót do poprzedniej wersji też jest zapisywany', async () => {
    const { zapisy, zapisz } = atrapa(false);
    const zmien = zapisywanieWersji(zapisz, 'premium');

    await zmien('dyskont');
    await zmien('premium');

    expect(zapisy).toEqual(['dyskont', 'premium']);
  });

  it('wyjątek przy zapisie traktuje jak nieudany zapis', async () => {
    const zapisz = vi.fn().mockRejectedValueOnce(new Error('sieć')).mockResolvedValue(true);
    const zmien = zapisywanieWersji(zapisz, 'premium');

    await expect(zmien('dyskont')).resolves.toBeUndefined();
    await zmien();

    expect(zapisz).toHaveBeenCalledTimes(2);
  });

  it('zapisy idą po kolei, a szybkie zmiany kończą się ostatnim wyborem', async () => {
    const zapisy: Wersja[] = [];
    let wTrakcie = 0;
    const zapisz = async (wersja: Wersja) => {
      expect(++wTrakcie).toBe(1);
      await Promise.resolve();
      zapisy.push(wersja);
      wTrakcie -= 1;
      return true;
    };
    const zmien = zapisywanieWersji(zapisz, 'premium');

    const pierwsza = zmien('dyskont');
    await Promise.resolve();
    zmien('premium');
    zmien('dyskont');
    await Promise.all([pierwsza, zmien('premium')]);

    expect(zapisy.at(-1)).toBe('premium');
    expect(zapisy.length).toBeLessThanOrEqual(2);
  });
});
