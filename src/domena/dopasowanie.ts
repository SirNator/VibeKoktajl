// Dopasowanie smaku i mocy (karta F11; A8): suwaki zmieniają ilości składników o danej roli,
// a wersja bez alkoholu zastępuje składniki z alkoholem opisem zamiennika z przepisu (PA-7,
// decyzja właściciela 27.11.2026). Czysta logika: bez bazy i bez przeglądarki.
import type { Rola, Skladnik } from './braki.ts';

export interface Dopasowanie {
  /** Stopnie suwaków: liczby całkowite od −2 do +2, 0 to ilości z przepisu. */
  kwasnosc: number;
  slodycz: number;
  moc: number;
  /** Wybrano zamiennik bezalkoholowy; suwak mocy zachowuje wtedy ostatnią wartość. */
  bezAlkoholu: boolean;
}

export const BEZ_DOPASOWANIA: Dopasowanie = { kwasnosc: 0, slodycz: 0, moc: 0, bezAlkoholu: false };

/** Składnik przepisu z tym, czego potrzebuje dopasowanie. */
export interface SkladnikDrinka extends Skladnik {
  rola: Rola;
  /** Czy ten składnik zawiera alkohol. */
  alkohol: boolean;
}

export const NAJMNIEJSZY_STOPIEN = -2;
export const NAJWIEKSZY_STOPIEN = 2;

export type PoleSuwaka = 'kwasnosc' | 'slodycz' | 'moc';

export const SUWAKI: readonly {
  pole: PoleSuwaka;
  rola: Rola;
  nazwa: string;
  /** Powód nieaktywnego suwaka: przepis nie ma składników o tej roli. */
  brak: string;
  /** Jak wyżej, gdy takie składniki odpadły razem z alkoholem. */
  brakBezAlkoholu: string | null;
}[] = [
  {
    pole: 'kwasnosc',
    rola: 'kwasny',
    nazwa: 'Kwaśność',
    brak: 'Ten drink nie ma kwaśnych składników',
    brakBezAlkoholu: 'W wersji bez alkoholu nie zmienisz kwaśności tego drinka',
  },
  {
    pole: 'slodycz',
    rola: 'slodki',
    nazwa: 'Słodycz',
    brak: 'Ten drink nie ma słodkich składników',
    brakBezAlkoholu: 'W wersji bez alkoholu nie zmienisz słodyczy tego drinka',
  },
  // Suwak mocy działa też w wersji bez alkoholu, bo nim się z niej wychodzi.
  { pole: 'moc', rola: 'baza', nazwa: 'Moc', brak: 'Ten drink nie ma składnika bazowego', brakBezAlkoholu: null },
];

export const KOMUNIKATY_DOPASOWANIA = {
  naglowek: 'Dostosuj do swojego gustu',
  skala: ['mniej', 'jak w przepisie', 'więcej'],
  przywroc: 'Przywróć przepis',
  zamiennik: 'Zamiennik bezalkoholowy',
  uzyjZamiennika: 'Użyj zamiennika',
  bezAlkoholu: 'bez alkoholu',
  wlaczony: 'Pokazujemy wersję bez alkoholu.',
  zamiastAlkoholu: 'Zamiast alkoholu',
  bladZapisu: 'Nie udało się zapisać ustawień',
} as const;

/** Każdy stopień to 25% ilości w jedną albo drugą stronę (A8). */
export const wspolczynnik = (stopien: number) => 1 + 0.25 * stopien;

/** Napis przy suwaku: „jak w przepisie”, „−1”, „+2”. */
export const opisStopnia = (stopien: number) =>
  stopien === 0 ? KOMUNIKATY_DOPASOWANIA.skala[1] : stopien > 0 ? `+${stopien}` : `−${-stopien}`;

/**
 * Składniki po dopasowaniu: w wersji bez alkoholu bez tych z alkoholem (zastępuje je opis
 * zamiennika, który nie ma ilości), reszta z ilościami przeliczonymi według roli. Liczby
 * zostają dokładne; zaokrągla dopiero wyświetlanie.
 */
export function dopasujSkladniki(skladniki: SkladnikDrinka[], d: Dopasowanie): SkladnikDrinka[] {
  return skladniki
    .filter((s) => !(d.bezAlkoholu && s.alkohol))
    .map((s) => {
      const suwak = SUWAKI.find((x) => x.rola === s.rola);
      return suwak && s.ilosc !== null ? { ...s, ilosc: s.ilosc * wspolczynnik(d[suwak.pole]) } : s;
    });
}

/**
 * Drink z dopasowanymi składnikami. Z takim liczą się braki (F10), lista zakupów (F12)
 * i odejmowanie z barku (F16).
 */
export const dopasujDrink = <T extends { skladniki: SkladnikDrinka[] }>(drink: T, d: Dopasowanie): T => ({
  ...drink,
  skladniki: dopasujSkladniki(drink.skladniki, d),
});

/** Dlaczego suwak jest nieaktywny; null, gdy ma co zmieniać. */
export function powodNieaktywnosci(
  skladniki: SkladnikDrinka[],
  d: Dopasowanie,
  { rola, brak, brakBezAlkoholu }: (typeof SUWAKI)[number],
): string | null {
  const zRola = skladniki.filter((s) => s.rola === rola);
  if (zRola.length === 0) return brak;
  if (d.bezAlkoholu && brakBezAlkoholu && zRola.every((s) => s.alkohol)) return brakBezAlkoholu;
  return null;
}

/** Ustawienia po ruszeniu suwaka; ruch suwaka mocy wraca do wersji z alkoholem. */
export const poRuchuSuwaka = (d: Dopasowanie, pole: PoleSuwaka, stopien: number): Dopasowanie => ({
  ...d,
  [pole]: stopien,
  bezAlkoholu: pole === 'moc' ? false : d.bezAlkoholu,
});

export const takieSameUstawienia = (a: Dopasowanie, b: Dopasowanie) =>
  a.kwasnosc === b.kwasnosc && a.slodycz === b.slodycz && a.moc === b.moc && a.bezAlkoholu === b.bezAlkoholu;
