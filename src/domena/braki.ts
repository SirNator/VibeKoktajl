// Czego brakuje do drinka na podaną liczbę osób (docs/plan.md, sekcja 6; karta F09).
// Czysta logika: bez bazy i bez przeglądarki. Korzystają z niej dobór (F08) i karty drinków (F09).

export type JednostkaSkladnika = 'ml' | 'szt' | 'listki' | 'krople' | 'lyzeczki' | 'do_uzupelnienia';

/** Rola smakowa składnika w przepisie; po niej działają suwaki (F11). */
export type Rola = 'baza' | 'kwasny' | 'slodki' | 'dodatek' | 'dekoracja';

export interface Skladnik {
  /** Klucz rodzaju składnika. */
  rodzaj: string;
  /** Ilość na 1 drink; pusta przy „do uzupełnienia”. */
  ilosc: number | null;
  jednostka: JednostkaSkladnika;
}

/** Pozycja w barku: butelka (pojemność i stan w %) albo sztuki. */
export interface Zapas {
  rodzaj: string;
  pojemnoscMl: number | null;
  liczbaSztuk: number | null;
  stan: number | null;
}

export type Status = 'mam' | 'za_malo' | 'brakuje';

/**
 * Ile mililitrów to jedna jednostka (PA-8, decyzja właściciela 27.11.2026). Pozostałych
 * jednostek nie przeliczamy: „szt.” porównujemy z liczbą sztuk w barku, a przy „listkach”
 * i „do uzupełnienia” liczy się sama obecność.
 */
export const ML_NA_JEDNOSTKE: Partial<Record<JednostkaSkladnika, number>> = {
  ml: 1,
  lyzeczki: 5,
  krople: 0.05,
};

// Zapas na błąd zapisu liczb zmiennoprzecinkowych.
const TOLERANCJA = 1e-9;

/** Ile mililitrów danego rodzaju jest w barku: suma pojemności × stan. */
export const dostepneMl = (zapasy: Zapas[], rodzaj: string) =>
  zapasy
    .filter((z) => z.rodzaj === rodzaj)
    .reduce((suma, z) => suma + ((z.pojemnoscMl ?? 0) * (z.stan ?? 0)) / 100, 0);

/**
 * Ile mililitrów danego rodzaju potrzeba na podaną liczbę osób. Ten sam rodzaj bywa w przepisie
 * dwa razy, więc potrzeby się sumują; jednostki bez przeliczenia nie dokładają nic.
 */
export const potrzebneMl = (skladniki: Skladnik[], rodzaj: string, osoby: number) =>
  skladniki
    .filter((s) => s.rodzaj === rodzaj)
    .reduce((suma, s) => suma + (s.ilosc ?? 0) * (ML_NA_JEDNOSTKE[s.jednostka] ?? 0) * osoby, 0);

/** Czy ten rodzaj leży w barku jako sztuki, a nie butelki. */
export const wBarkuWSztukach = (zapasy: Zapas[], rodzaj: string) =>
  zapasy.some((z) => z.rodzaj === rodzaj && z.liczbaSztuk !== null);

/** Ile sztuk danego rodzaju jest w barku. */
export const dostepneSzt = (zapasy: Zapas[], rodzaj: string) =>
  zapasy.filter((z) => z.rodzaj === rodzaj).reduce((suma, z) => suma + (z.liczbaSztuk ?? 0), 0);

/**
 * Ile sztuk potrzeba na podaną liczbę osób. Liczą się tylko linijki przepisu w „szt.”: inne
 * jednostki (łyżeczki, ml, listki) nie dokładają nic (DEC-24).
 */
export const potrzebneSzt = (skladniki: Skladnik[], rodzaj: string, osoby: number) =>
  skladniki
    .filter((s) => s.rodzaj === rodzaj && s.jednostka === 'szt')
    .reduce((suma, s) => suma + (s.ilosc ?? 0) * osoby, 0);

/** Stan każdego rodzaju składnika, którego wymaga przepis. */
export function statusyRodzajow(skladniki: Skladnik[], zapasy: Zapas[], osoby: number): Map<string, Status> {
  const wynik = new Map<string, Status>();
  for (const rodzaj of new Set(skladniki.map((s) => s.rodzaj))) {
    const pozycje = zapasy.filter((z) => z.rodzaj === rodzaj);
    if (pozycje.length === 0) {
      wynik.set(rodzaj, 'brakuje');
      continue;
    }
    // Przy sztukach w barku i innej jednostce w przepisie potrzeba wychodzi 0, więc wystarcza
    // sama obecność (DEC-24, karta F09).
    const wSztukach = wBarkuWSztukach(pozycje, rodzaj);
    const potrzeba = (wSztukach ? potrzebneSzt : potrzebneMl)(skladniki, rodzaj, osoby);
    const dostepne = (wSztukach ? dostepneSzt : dostepneMl)(pozycje, rodzaj);
    wynik.set(rodzaj, potrzeba > dostepne + TOLERANCJA ? 'za_malo' : 'mam');
  }
  return wynik;
}

/** Ile rodzajów składników trzeba dokupić: brakujące i te, których jest za mało. */
export function liczbaBrakow(skladniki: Skladnik[], zapasy: Zapas[], osoby: number): number {
  return [...statusyRodzajow(skladniki, zapasy, osoby).values()].filter((status) => status !== 'mam').length;
}
