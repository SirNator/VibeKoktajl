// Ekran szczegółów produktu (karta F07). Czysta logika: bez bazy i bez przeglądarki.
import { ilosc, pojemnosc, stanWProcentach, type Kategoria, type PozycjaBarku } from './barek.ts';
import { EKRAN_PRODUKTU } from './dostep.ts';

export interface PasujacyDrink {
  klucz: string;
  nazwa: string;
}

/** To, co zapisano w pozycji barku zalogowanego użytkownika. */
export type IloscWBarku = Pick<PozycjaBarku, 'pojemnoscMl' | 'liczbaSztuk' | 'stan'>;

export interface DaneProduktu {
  nazwa: string;
  marka: string;
  rodzaj: { klucz: string; nazwa: string; kategoria: Kategoria };
  opis: string;
  cechySmaku: string[];
  /** Zawartość alkoholu w % obj. */
  moc: number;
  pochodzenie: string | null;
  /** Typowa butelka w ml; 0 przy produktach liczonych w sztukach. */
  pojemnoscStandardowa: number;
  /** Adres zdjęcia; null, gdy produkt go nie ma. */
  zdjecie: string | null;
  wycofany: boolean;
  /** Null, gdy użytkownik nie ma tego produktu. */
  wBarku: IloscWBarku | null;
  /** Drinki, w których przepisie jest rodzaj tego produktu. */
  drinki: PasujacyDrink[];
}

export const KOMUNIKATY_PRODUKTU = {
  brakProduktu: 'Nie znaleziono produktu',
  bladOdczytu: 'Nie udało się wczytać produktu. Spróbuj ponownie',
  ladowanie: 'Wczytujemy produkt…',
  nieMaszProduktu: 'nie masz tego produktu',
  brakDrinkow: 'Brak w aktualnych przepisach',
  brakZdjecia: 'Brak zdjęcia produktu',
  powrot: '← Wróć do barku',
} as const;

/** Adres ekranu produktu. Klucz pochodzi z treści katalogu, nie z danych użytkownika. */
export const adresProduktu = (klucz: string) => `${EKRAN_PRODUKTU}/${klucz}`;

const PROCENT = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 });

export const mocProduktu = (moc: number) => (moc > 0 ? `${PROCENT.format(moc)}% obj.` : 'bezalkoholowy');

/**
 * Wiersze „etykieta: wartość”: ilość z barku, moc i pochodzenie. Czy to butelka, czy sztuki,
 * mówi zapisana pozycja (F03-Z7); sztuki nie mają procentu (DEC-16).
 */
export function cechyProduktu(produkt: DaneProduktu): { etykieta: string; wartosc: string }[] {
  const { wBarku, pojemnoscStandardowa } = produkt;
  const wiersze: { etykieta: string; wartosc: string }[] = [];
  const dodaj = (etykieta: string, wartosc: string) => wiersze.push({ etykieta, wartosc });

  if (wBarku) {
    const pozycja = { ...wBarku, rodzaj: produkt.rodzaj } as PozycjaBarku;
    const stan = stanWProcentach(pozycja);
    if (wBarku.liczbaSztuk !== null) {
      dodaj('Stan w Twoim barku', ilosc(pozycja));
    } else {
      dodaj('Pojemność', ilosc(pozycja));
      if (stan !== null) dodaj('Stan w Twoim barku', `${stan}%`);
    }
  } else {
    if (pojemnoscStandardowa > 0) dodaj('Pojemność', `${pojemnosc(pojemnoscStandardowa)} (standardowa butelka)`);
    dodaj('Stan w Twoim barku', KOMUNIKATY_PRODUKTU.nieMaszProduktu);
  }
  dodaj('Moc', mocProduktu(produkt.moc));
  if (produkt.pochodzenie) dodaj('Pochodzenie', produkt.pochodzenie);
  return wiersze;
}

/** Każdy drink raz (rodzaj bywa w przepisie dwa razy, np. sok i dekoracja), alfabetycznie. */
export function pasujaceDrinki(drinki: PasujacyDrink[]): PasujacyDrink[] {
  return [...new Map(drinki.map((d) => [d.klucz, d])).values()].sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
}
