// Zapis ilości składnika po polsku (karta F10; docs/plan.md, sekcja 6): mililitry i litry,
// odmiana łyżeczek, kropli i listków oraz części owoców. Czysta logika: bez bazy i bez
// przeglądarki.
import { pojemnosc } from './barek.ts';
import type { JednostkaSkladnika } from './braki.ts';
import { iloscNaOsoby } from './skalowanie.ts';

// Zapas na błąd zapisu liczb zmiennoprzecinkowych.
const TOLERANCJA = 1e-9;

const LICZBA = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2, useGrouping: false });
const ODMIANA = new Intl.PluralRules('pl-PL');

/** „other” to forma przy ułamkach: 1,5 łyżeczki. */
type Formy = Record<'one' | 'few' | 'many' | 'other', string>;

const SLOWA: Record<'lyzeczki' | 'krople' | 'listki', Formy> = {
  lyzeczki: { one: 'łyżeczka', few: 'łyżeczki', many: 'łyżeczek', other: 'łyżeczki' },
  krople: { one: 'kropla', few: 'krople', many: 'kropli', other: 'kropli' },
  listki: { one: 'listek', few: 'listki', many: 'listków', other: 'listka' },
};

/** Mililitry zawsze w górę do pełnych; od 1000 ml w litrach z przecinkiem. */
export const mililitry = (ml: number) => pojemnosc(Math.ceil(ml - TOLERANCJA));

/** Sztuki do kupienia zawsze w górę do pełnych: 1,5 limonki to „2 szt.”. */
export const pelneSztuki = (ile: number) => `${Math.ceil(ile - TOLERANCJA)} szt.`;

// Części owoców z przepisów: nazwa części według ilości na 1 drink, owoc w dopełniaczu według
// klucza rodzaju z plików treści.
const CZESCI = new Map([
  [0.1, 'Pasek skórki'],
  [0.25, 'Ćwiartka'],
  [0.5, 'Połówka'],
]);
const OWOCE: Record<string, string> = { limonka: 'limonki', cytryna: 'cytryny', pomarancza: 'pomarańczy' };

export interface IloscSkladnika {
  /** Nazwa rodzaju przed ilością; null, gdy sama ilość ją zawiera („Ćwiartka limonki × 6”). */
  nazwa: string | null;
  ilosc: string;
}

/** Ilość do wyświetlenia dla jednej linijki przepisu, na podaną liczbę osób. */
export function iloscSkladnika(
  { rodzaj, ilosc, jednostka }: { rodzaj: string; ilosc: number | null; jednostka: JednostkaSkladnika },
  nazwa: string,
  osoby: number,
): IloscSkladnika {
  if (jednostka === 'do_uzupelnienia' || ilosc === null) return { nazwa, ilosc: 'do uzupełnienia' };

  if (jednostka === 'szt') {
    const czesc = CZESCI.get(ilosc);
    const owoc = OWOCE[rodzaj];
    if (czesc && owoc) return { nazwa: null, ilosc: `${czesc} ${owoc}${osoby > 1 ? ` × ${osoby}` : ''}` };
    return { nazwa, ilosc: `${LICZBA.format(iloscNaOsoby(ilosc, osoby))} szt.` };
  }

  const razem = iloscNaOsoby(ilosc, osoby);
  if (jednostka === 'ml') return { nazwa, ilosc: mililitry(razem) };

  // Najpierw zaokrąglenie do tego, co widać, żeby liczba i odmiana się zgadzały.
  const widoczna = Math.round(razem * 100) / 100;
  const forma = ODMIANA.select(widoczna);
  const slowo = SLOWA[jednostka][forma === 'one' || forma === 'few' || forma === 'many' ? forma : 'other'];
  return { nazwa, ilosc: `${LICZBA.format(widoczna)} ${slowo}` };
}
