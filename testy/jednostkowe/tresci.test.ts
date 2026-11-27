// F15-KA1…KA5: reguły sprawdzamy na zmyślonym, małym zestawie, a na końcu na prawdziwych plikach.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { sprawdzTresci, uprosc, type Rekord, type Tresci } from '../../src/domena/tresci.ts';
import { czytajTresci, czytajYaml } from '../../skrypty/tresci/czytaj.ts';

const BAZY = ['rum', 'wermut', 'prosecco', 'gin', 'whisky'];
const wspolne = { zrodla: [{ adres: 'https://przyklad.test', odczyt: '2026-11-26' }], porcja: '1', status: 'zaakceptowane' };

/** Poprawny zestaw: 5 baz, 40 przepisów (po 8 na bazę) i jedna okazja. */
function zestaw(): Tresci {
  return {
    rodzaje: BAZY.map((baza) => ({
      ...wspolne, klucz: baza, nazwa: baza, kategoria: 'mocne_alkohole', jednostka: 'ml', alkohol: 'tak',
      rodzina_bazy: baza, produkt_premium: `${baza}-premium`,
    })),
    produkty: BAZY.map((baza) => ({
      ...wspolne, klucz: `${baza}-premium`, marka: 'Marka', nazwa: baza, rodzaj: baza, poziom: 'premium',
      pojemnosc_standardowa: '700', moc: '37.5', opis: 'Opis.', cechy_smaku: ['wytrawny'],
    })),
    przepisy: Array.from({ length: 40 }, (_, numer) => ({
      ...wspolne, klucz: `drink-${numer}`, nazwa: `Drink ${numer}`, opis: 'Opis.', sposob_podania: 'Szklanka.',
      okazje: ['urodziny'], profile_smaku: ['kwasny'], moc: 'sredni', moc_procent: '12', popularny: 'tak',
      skladniki: [{ rodzaj: BAZY[numer % 5], ilosc: '50', jednostka: 'ml', rola: 'baza' }],
      kroki: ['Pierwszy.', 'Drugi.'], zamiennik_bezalkoholowy: 'Wersja 0%.',
    })),
    okazje: [{ ...wspolne, klucz: 'urodziny', nazwa: 'Urodziny', slowa_kluczowe: ['urodziny'], kolejnosc: '1' }],
  };
}

const bledyPo = (zmiana: (t: Tresci) => void) => {
  const tresci = zestaw();
  zmiana(tresci);
  return sprawdzTresci(tresci).bledy.join('\n');
};
const skladnik = (przepis: Rekord) => (przepis.skladniki as Rekord[])[0];

describe('sprawdzanie treści', () => {
  it('poprawny zestaw nie ma błędów', () => {
    expect(sprawdzTresci(zestaw()).bledy).toEqual([]);
  });

  it('F15-KA1: za mało przepisów i za mało przepisów z bazą', () => {
    const bledy = bledyPo((t) => {
      t.przepisy = t.przepisy.slice(0, 24);
    });
    expect(bledy).toContain('Przepisów jest 24, potrzeba co najmniej 40');
    expect(bledy).toContain('Baza „whisky”: przepisów 4, potrzeba co najmniej 5');
    expect(bledy).not.toContain('Baza „rum”');
  });

  it('F15-KA2: okazja z mniej niż 5 przepisami', () => {
    const bledy = bledyPo((t) => {
      t.okazje.push({ ...wspolne, klucz: 'randka', nazwa: 'Randka', slowa_kluczowe: ['randka'], kolejnosc: '2' });
      for (const przepis of t.przepisy.slice(0, 4)) przepis.okazje = ['urodziny', 'randka'];
    });
    expect(bledy).toBe('Okazja „randka”: przepisów 4, potrzeba co najmniej 5');
  });

  it('F15-KA3: rodzaj z przepisu bez produktu premium', () => {
    const bledy = bledyPo((t) => {
      delete t.rodzaje[0].produkt_premium;
    });
    expect(bledy).toBe('rodzaj „rum”: jest w przepisie, a nie ma produktu premium');
  });

  it('F15-KA3: produkt dyskontowy bez sieci sklepów', () => {
    const bledy = bledyPo((t) => {
      t.produkty.push({ ...t.produkty[0], klucz: 'rum-tani', nazwa: 'Tani', poziom: 'dyskont' });
      t.rodzaje[0].produkt_dyskont = 'rum-tani';
    });
    expect(bledy).toContain('produkt „rum-tani”: produkt dyskontowy bez sieci sklepów');
    expect(bledy).toContain('rodzaj „rum”: produkt dyskontowy nie ma sieci sklepów');
  });

  it('F15-KA4: produkt i przepis bez źródła', () => {
    const bledy = bledyPo((t) => {
      t.produkty[0].zrodla = [];
      delete t.przepisy[0].zrodla;
      t.przepisy[1].zrodla = [{ adres: 'https://przyklad.test' }];
    });
    expect(bledy).toContain('produkt „rum-premium”: brak źródła');
    expect(bledy).toContain('przepis „drink-0”: brak źródła');
    expect(bledy).toContain('przepis „drink-1”: w polu „zrodla” źródło musi mieć adres i datę odczytu');
  });

  it('F15-KA4: kod kreskowy z zerami na początku zostaje tekstem, także bez cudzysłowu', () => {
    expect(czytajYaml('kod_kreskowy: 0080480000000\nmoc: 37.5\nalkohol: tak')).toEqual({
      kod_kreskowy: '0080480000000', moc: '37.5', alkohol: 'tak',
    });
    const bledy = bledyPo((t) => {
      t.produkty[0].kod_kreskowy = '5,01E+12';
    });
    expect(bledy).toBe('produkt „rum-premium”: kod kreskowy musi być tekstem z 8–14 cyfr');
  });

  it.each([
    ['jednostka spoza listy', { jednostka: 'garsc' }, 'pole „jednostka”'],
    ['ilość słowem', { ilosc: 'trochę' }, 'ilość musi być liczbą'],
    ['ilość z przecinkiem', { ilosc: '0,25' }, 'ilość musi być liczbą'],
    ['ilość zero', { ilosc: '0' }, 'ilość musi być liczbą'],
    ['brak ilości', { ilosc: undefined }, 'ilość musi być liczbą'],
  ])('F15-KA5: %s', (_opis, zmiana, komunikat) => {
    const bledy = bledyPo((t) => {
      Object.assign(skladnik(t.przepisy[0]), zmiana);
    });
    expect(bledy).toContain(komunikat);
  });

  it('F15-KA5: „do uzupełnienia” może być bez ilości', () => {
    const bledy = bledyPo((t) => {
      Object.assign(skladnik(t.przepisy[0]), { ilosc: undefined, jednostka: 'do_uzupelnienia' });
    });
    expect(bledy).toBe('');
  });

  it('odwołania do nieistniejących rekordów', () => {
    const bledy = bledyPo((t) => {
      skladnik(t.przepisy[0]).rodzaj = 'absynt';
      t.przepisy[1].okazje = ['wesele'];
      t.rodzaje[2].produkt_dyskont = 'nie-ma';
    });
    expect(bledy).toContain('nieistniejący rodzaj składnika „absynt”');
    expect(bledy).toContain('nieistniejąca okazja „wesele”');
    expect(bledy).toContain('„produkt_dyskont” wskazuje nieistniejący produkt');
  });

  describe('K1-Z3: poziom wskazanego produktu', () => {
    const zDrugimProduktem = (poziom: string, premium: string, dyskont: string) =>
      bledyPo((t) => {
        // Oba produkty mają sieć sklepów, żeby jedynym możliwym błędem był poziom.
        t.produkty[0].siec_sklepow = 'Sklep';
        t.produkty.push({ ...t.produkty[0], klucz: 'rum-drugi', nazwa: 'Drugi', poziom });
        t.rodzaje[0].produkt_premium = premium;
        t.rodzaje[0].produkt_dyskont = dyskont;
      });

    it('premium i dyskontowy na swoich miejscach są poprawne', () => {
      expect(zDrugimProduktem('dyskont', 'rum-premium', 'rum-drugi')).toBe('');
    });

    it('produkt dyskontowy wskazany jako premium', () => {
      expect(zDrugimProduktem('dyskont', 'rum-drugi', 'rum-drugi')).toBe(
        'rodzaj „rum”: „produkt_premium” wskazuje produkt dyskontowy',
      );
    });

    it('produkt premium wskazany jako dyskontowy', () => {
      expect(zDrugimProduktem('dyskont', 'rum-premium', 'rum-premium')).toBe(
        'rodzaj „rum”: „produkt_dyskont” wskazuje produkt premium',
      );
    });

    it('artykuł bez marki (poziom „standard”) może być w obu miejscach', () => {
      expect(zDrugimProduktem('standard', 'rum-drugi', 'rum-drugi')).toBe('');
    });
  });

  it('pojemność spoza listy kategorii', () => {
    const bledy = bledyPo((t) => {
      t.produkty[0].pojemnosc_standardowa = '750';
    });
    expect(bledy).toBe('produkt „rum-premium”: pojemność 750 ml spoza listy dla kategorii');
  });

  it('A18: w kategorii „inne” pojemność też musi być z listy, nie z przedziału', () => {
    const zPojemnoscia = (ml: string) =>
      bledyPo((t) => {
        t.rodzaje[0].kategoria = 'inne';
        t.produkty[0].pojemnosc_standardowa = ml;
      });

    expect(zPojemnoscia('250')).toBe('');
    expect(zPojemnoscia('700')).toBe('produkt „rum-premium”: pojemność 700 ml spoza listy dla kategorii');
  });

  it('zamiennik: najwyżej 300 znaków i ze źródłem', () => {
    expect(
      bledyPo((t) => {
        t.rodzaje[0].zamiennik_alkoholowy = 'a'.repeat(300);
        t.rodzaje[0].zrodla_zamiennikow = wspolne.zrodla;
      }),
    ).toBe('');
    const bledy = bledyPo((t) => {
      t.rodzaje[0].zamiennik_bezalkoholowy = 'a'.repeat(301);
    });
    expect(bledy).toContain('pole „zamiennik_bezalkoholowy” ma 301 znaków, najwyżej 300');
    expect(bledy).toContain('brak źródła (pole „zrodla_zamiennikow”)');
  });

  it('literówka w nazwie pola nie przechodzi po cichu', () => {
    const bledy = bledyPo((t) => {
      t.rodzaje[0].zamiennik_alkocholowy = 'Tekst.';
    });
    expect(bledy).toBe('rodzaj „rum”: nieznane pole „zamiennik_alkocholowy”');
  });

  it('to samo słowo kluczowe przy dwóch okazjach (bez względu na polskie znaki)', () => {
    expect(uprosc('  Święta  przy Stole ')).toBe('swieta przy stole');
    const bledy = bledyPo((t) => {
      t.okazje.push({ ...wspolne, klucz: 'inna', nazwa: 'Inna', slowa_kluczowe: ['Úrodziny'], kolejnosc: '2' });
      for (const przepis of t.przepisy) przepis.okazje = ['urodziny', 'inna'];
    });
    expect(bledy).toBe('Słowo kluczowe okazji powtarza się: „urodziny”');
  });
});

describe('pliki w katalogu tresci/', () => {
  const { tresci, bledy } = czytajTresci(fileURLToPath(new URL('../../tresci/', import.meta.url)));
  const raport = sprawdzTresci(tresci);

  it('F15-KA1…KA5: wszystkie reguły są spełnione', () => {
    expect([...bledy, ...raport.bledy]).toEqual([]);
  });

  it('okazje to dokładnie 6 okazji z prototypu, w tej kolejności', () => {
    const wKolejnosci = [...tresci.okazje].sort((a, b) => Number(a.kolejnosc) - Number(b.kolejnosc));
    expect(wKolejnosci.map((o) => [o.klucz, o.nazwa])).toEqual([
      ['urodziny', 'Urodziny'],
      ['swieta', 'Święta'],
      ['letni-wieczor', 'Letni wieczór'],
      ['wieczor-filmowy', 'Wieczór filmowy'],
      ['randka', 'Randka'],
      ['impreza-ze-znajomymi', 'Impreza ze znajomymi'],
    ]);
  });
});
