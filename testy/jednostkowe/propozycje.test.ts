// F09: braki na karcie drinka, teksty kart i odczyt danych do kart. Dane są wymyślone,
// a bazę udaje atrapa.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { odczytajDaneDoboru } from '../../src/dane/dobor.ts';
import { statusyRodzajow, type Skladnik, type Zapas } from '../../src/domena/braki.ts';
import type { DaneDoboru } from '../../src/domena/dobor.ts';
import { liniaKryteriow, podsumowanie, znacznikSkladnika } from '../../src/domena/karty.ts';
import { BEZ_WYBORU, type Kryteria } from '../../src/domena/wybory.ts';

const butelka = (rodzaj: string, pojemnoscMl: number, stan: number): Zapas => ({
  rodzaj,
  pojemnoscMl,
  liczbaSztuk: null,
  stan,
});
const sztuki = (rodzaj: string, liczbaSztuk: number): Zapas => ({
  rodzaj,
  pojemnoscMl: null,
  liczbaSztuk,
  stan: null,
});
const status = (skladnik: Skladnik, barek: Zapas[], osoby: number) =>
  statusyRodzajow([skladnik], barek, osoby).get(skladnik.rodzaj);

describe('F09-KA1: za mało na podaną liczbę osób', () => {
  const imbirowe: Skladnik = { rodzaj: 'ginger-beer', ilosc: 100, jednostka: 'ml' };
  const barek = [butelka('ginger-beer', 330, 100)];

  it('na 6 osób potrzeba 600 ml, a butelka 330 ml to „za mało”', () => {
    expect(status(imbirowe, barek, 6)).toBe('za_malo');
  });

  it('na 1 osobę ta sama butelka wystarcza', () => {
    expect(status(imbirowe, barek, 1)).toBe('mam');
  });
});

describe('F09-KA2: dostępne liczone ze stanu butelki', () => {
  const gin: Skladnik = { rodzaj: 'gin', ilosc: 50, jednostka: 'ml' };
  // 700 ml × 35% = 245 ml.
  const barek = [butelka('gin', 700, 35)];

  it('200 ml z 245 ml to „✓”', () => {
    expect(status(gin, barek, 4)).toBe('mam');
  });

  it('250 ml (5 osób) to „za mało”', () => {
    expect(status(gin, barek, 5)).toBe('za_malo');
  });
});

describe('F09-KA3: dwa produkty tego samego rodzaju', () => {
  const gin: Skladnik = { rodzaj: 'gin', ilosc: 50, jednostka: 'ml' };
  // 140 ml i 150 ml: razem 290 ml.
  const dwa = [butelka('gin', 700, 20), butelka('gin', 500, 30)];

  it('dostępne to suma obu butelek', () => {
    expect(status(gin, dwa, 5)).toBe('mam');
    expect(status(gin, [dwa[0]], 5)).toBe('za_malo');
    expect(status(gin, [dwa[1]], 5)).toBe('za_malo');
    expect(status(gin, dwa, 6)).toBe('za_malo');
  });
});

describe('F09-KA5: brak pozycji w barku', () => {
  it('daje „brakuje”, także gdy są inne rodzaje', () => {
    const gin: Skladnik = { rodzaj: 'gin', ilosc: 40, jednostka: 'ml' };

    expect(status(gin, [], 1)).toBe('brakuje');
    expect(status(gin, [butelka('wodka', 700, 100)], 1)).toBe('brakuje');
  });
});

describe('F09-KA6: produkt na sztuki w innej jednostce (DEC-24)', () => {
  const cukier: Skladnik = { rodzaj: 'cukier', ilosc: 2, jednostka: 'lyzeczki' };

  it('1 sztuka cukru to „✓” także na 6 osób', () => {
    expect(status(cukier, [sztuki('cukier', 1)], 6)).toBe('mam');
  });

  it('bez cukru w barku jest „brakuje”', () => {
    expect(status(cukier, [], 6)).toBe('brakuje');
  });

  it('składnik „do uzupełnienia” sprawdza tylko obecność, także przy butelce', () => {
    const woda: Skladnik = { rodzaj: 'woda', ilosc: null, jednostka: 'do_uzupelnienia' };

    expect(status(woda, [butelka('woda', 500, 1)], 10)).toBe('mam');
    expect(status(woda, [], 10)).toBe('brakuje');
  });
});

describe('sztuki w jednostce „szt” (decyzja właściciela 27.11.2026, PA-16)', () => {
  const limonka: Skladnik = { rodzaj: 'limonka', ilosc: 0.25, jednostka: 'szt' };

  it('„✓”, dopóki sztuk wystarcza, potem „za mało”', () => {
    expect(status(limonka, [sztuki('limonka', 1)], 4)).toBe('mam');
    expect(status(limonka, [sztuki('limonka', 1)], 5)).toBe('za_malo');
  });

  it('liczy sumę sztuk ze wszystkich pozycji tego rodzaju', () => {
    const dwie = [sztuki('limonka', 1), sztuki('limonka', 1)];

    expect(status(limonka, dwie, 8)).toBe('mam');
    expect(status(limonka, dwie, 9)).toBe('za_malo');
  });

  it('sumuje ten sam owoc z dwóch linijek przepisu', () => {
    const dwie: Skladnik[] = [limonka, { rodzaj: 'limonka', ilosc: 0.5, jednostka: 'szt' }];
    const stan = (osoby: number) => statusyRodzajow(dwie, [sztuki('limonka', 3)], osoby).get('limonka');

    expect(stan(4)).toBe('mam');
    expect(stan(5)).toBe('za_malo');
  });
});

describe('teksty karty', () => {
  it('znaczniki składników', () => {
    expect(znacznikSkladnika('mam', 'Gin')).toBe('✓ Gin');
    expect(znacznikSkladnika('za_malo', 'Gin')).toBe('za mało: Gin');
    expect(znacznikSkladnika('brakuje', 'Gin')).toBe('brakuje: Gin');
  });

  it.each([
    [1, 1, 'Do dokupienia na 1 osobę: 1 składnik'],
    [2, 2, 'Do dokupienia na 2 osoby: 2 składniki'],
    [5, 6, 'Do dokupienia na 6 osób: 5 składników'],
    [0, 1, 'Masz wszystko na 1 osobę'],
    [0, 4, 'Masz wszystko na 4 osoby'],
    [0, 10, 'Masz wszystko na 10 osób'],
  ])('%i braków na %i: „%s”', (braki, osoby, tekst) => {
    expect(podsumowanie(braki, osoby)).toBe(tekst);
  });

  const dane: DaneDoboru = {
    okazje: [{ klucz: 'randka', nazwa: 'Randka', slowaKluczowe: ['randk'], kolejnosc: 1 }],
    przepisy: [],
    barek: [{ ...butelka('gin', 700, 100), nazwaRodzaju: 'Gin', alkohol: true }],
  };
  const kryteria = (zmiany: Partial<Kryteria>): Kryteria => ({ ...BEZ_WYBORU, ...zmiany });

  it('linia kryteriów: okazja, opis, osoby, smak, moc i baza', () => {
    const pelne = kryteria({ opis: 'kolacja', osoby: 2, smak: 'slodki', moc: 'lekki', baza: 'gin' });

    expect(liniaKryteriow(pelne, 'randka', dane)).toBe(
      'Kryteria: Randka · opis własny · 2 osoby · Słodki · Lekki · baza: Gin',
    );
  });

  it('linia kryteriów bez wyborów i bez rozpoznanej okazji ma samo to, co jest', () => {
    expect(liniaKryteriow(kryteria({ smak: 'kwasny' }), null, dane)).toBe('Kryteria: 1 osoba · Kwaśny');
    expect(liniaKryteriow(kryteria({ opis: '   ' }), null, dane)).toBe('Kryteria: 1 osoba');
  });
});

describe('odczyt danych do kart', () => {
  const rodzaj = (klucz: string, nazwa: string) => ({ klucz, nazwa });
  const wiersz = (klucz: string, zdjecie: string | null) => ({
    klucz,
    nazwa: 'Wymyślony',
    opis: 'Opis drinka.',
    sposob_podania: 'Niska szklanka.',
    zdjecie,
    profile_smaku: ['kwasny'],
    moc: 'lekki',
    popularny: false,
    przepisy_okazje: [{ okazje: { klucz: 'randka' } }],
    skladniki_przepisu: [
      { ilosc: 1, jednostka: 'szt', rola: 'dekoracja', rodzaje_skladnikow: rodzaj('limonka', 'Limonka') },
      { ilosc: null, jednostka: 'do_uzupelnienia', rola: 'dodatek', rodzaje_skladnikow: rodzaj('lod', 'Lód') },
      { ilosc: 10, jednostka: 'listki', rola: 'dodatek', rodzaje_skladnikow: rodzaj('bazylia', 'Bazylia') },
      { ilosc: 2, jednostka: 'lyzeczki', rola: 'slodki', rodzaje_skladnikow: rodzaj('cukier', 'Cukier') },
      { ilosc: 20, jednostka: 'ml', rola: 'kwasny', rodzaje_skladnikow: rodzaj('sok', 'Sok') },
      { ilosc: 50, jednostka: 'ml', rola: 'baza', rodzaje_skladnikow: rodzaj('rum', 'Rum') },
    ],
  });

  // Udaje tylko to, z czego korzysta odczyt.
  const usluga = {
    from: (tabela: string) => ({
      select: () => {
        const odpowiedz = {
          data: tabela === 'przepisy' ? [wiersz('z-obrazem', 'abc/skrot-480.webp'), wiersz('bez-obrazu', null)] : [],
          error: null,
        };
        return Object.assign(Promise.resolve(odpowiedz), { order: () => Promise.resolve(odpowiedz) });
      },
    }),
    storage: {
      from: (kubelek: string) => ({
        getPublicUrl: (sciezka: string) => ({ data: { publicUrl: `https://usluga.invalid/${kubelek}/${sciezka}` } }),
      }),
    },
  } as unknown as SupabaseClient;

  const odczytaj = async () => {
    const odczyt = await odczytajDaneDoboru(usluga);
    if (!odczyt.ok) throw new Error('Nie odczytano danych');
    return odczyt.dane;
  };

  it('daje opis, sposób podania i publiczny adres obrazu albo null', async () => {
    const { drinki } = await odczytaj();

    expect(drinki['z-obrazem']).toEqual({
      opis: 'Opis drinka.',
      sposobPodania: 'Niska szklanka.',
      obraz: 'https://usluga.invalid/zdjecia-przepisow/abc/skrot-480.webp',
    });
    expect(drinki['bez-obrazu'].obraz).toBeNull();
  });

  it('daje nazwy rodzajów, a składniki układa według roli i nazwy', async () => {
    const { nazwyRodzajow, przepisy } = await odczytaj();

    expect(przepisy[0].skladniki.map((s) => nazwyRodzajow[s.rodzaj])).toEqual([
      'Rum',
      'Sok',
      'Cukier',
      'Bazylia',
      'Lód',
      'Limonka',
    ]);
  });
});
