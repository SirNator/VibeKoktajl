// Ekran szczegółów drinka (karta F10): banner z brakami, produkty premium i dyskontowe
// oraz zamienniki. Czysta logika: bez bazy i bez przeglądarki. Statusy składników liczy
// domena/braki.ts, a ilości zapisuje domena/format.ts.
import {
  dostepneMl,
  dostepneSzt,
  potrzebneSzt,
  statusyRodzajow,
  wBarkuWSztukach,
  type Skladnik,
  type Zapas,
} from './braki.ts';
import type { Kategoria } from './barek.ts';
import type { Dopasowanie, SkladnikDrinka } from './dopasowanie.ts';
import { iloscSkladnika, mililitry, pelneSztuki } from './format.ts';
import { naOsoby, type OpisDrinka } from './karty.ts';
import { forma } from './wybory.ts';

/** Wersja produktów zapisywana w ustawieniach drinka (DEC-10). */
export type Wersja = 'premium' | 'dyskont';
/** Zakładka zamienników nie jest zapisywana. */
export type Zakladka = Wersja | 'zamienniki';

export const ZAKLADKI: readonly { id: Zakladka; nazwa: string }[] = [
  { id: 'premium', nazwa: 'Produkty Premium' },
  { id: 'dyskont', nazwa: 'Produkty Dyskontowe' },
  { id: 'zamienniki', nazwa: 'Zamienniki Produktów' },
];

export interface ProduktPolecany {
  nazwa: string;
  marka: string;
  /** Sieć sklepów; bywa pusta przy produktach premium. */
  siec: string | null;
  /** Adres miniatury; null, gdy produkt nie ma zdjęcia. */
  miniatura: string | null;
  /** Typowa butelka w ml; 0 przy produktach liczonych w sztukach. */
  pojemnoscStandardowa: number;
}

export interface RodzajDrinka {
  nazwa: string;
  /** Wybiera grafikę zastępczą produktu bez zdjęcia. */
  kategoria: Kategoria;
  /** W czym rodzaj jest liczony w barku. */
  jednostka: 'ml' | 'szt';
  premium: ProduktPolecany | null;
  dyskont: ProduktPolecany | null;
  zamiennikAlkoholowy: string | null;
  zamiennikBezalkoholowy: string | null;
}

export interface DaneDrinka extends Omit<OpisDrinka, 'sposobPodania'> {
  /** Identyfikator przepisu, potrzebny do zapisu ustawień. */
  id: string;
  klucz: string;
  nazwa: string;
  kroki: string[];
  /** Zamiennik bezalkoholowy całego drinka. */
  zamiennikBezalkoholowy: string;
  /** Ilości z przepisu, w kolejności wyświetlania. */
  skladniki: SkladnikDrinka[];
  /** Według klucza rodzaju składnika. */
  rodzaje: Record<string, RodzajDrinka>;
  barek: Zapas[];
  /** Ostatnio zapisana wersja; przy pierwszym wejściu „premium”. */
  wersja: Wersja;
  /** Ostatnio zapisane suwaki i wersja bez alkoholu (F11). */
  dopasowanie: Dopasowanie;
}

/** To, z czego liczą się braki, lista zakupów i zamienniki. */
export interface SkladDrinka {
  skladniki: Skladnik[];
  rodzaje: Record<string, RodzajDrinka>;
  barek: Zapas[];
}

export const KOMUNIKATY_DRINKA = {
  brakDrinka: 'Nie znaleziono drinka',
  niewybrany: 'Nie wybrano drinka',
  bladOdczytu: 'Nie udało się wczytać drinka. Spróbuj ponownie',
  ladowanie: 'Wczytujemy drinka…',
  brakTanszego: 'Brak tańszego odpowiednika',
  brakProduktu: 'Nie mamy jeszcze polecanego produktu',
  zamiennikiWstep:
    'Nie masz składnika albo chcesz zrobić drinka bez alkoholu? Zobacz zamienniki. Smak będzie zbliżony, ale nie identyczny.',
} as const;

export const naglowekSkladnikow = (osoby: number) =>
  `Składniki na ${forma(osoby, 'drinka', 'drinki', 'drinków')}`;

export const naglowekBannera = (braki: number, osoby: number) =>
  braki === 0 ? `Masz wszystkie składniki ${naOsoby(osoby)}` : `Do dokupienia ${naOsoby(osoby)}:`;

/** Linijki bannera: po jednej na rodzaj składnika, którego brakuje albo jest za mało. */
export function doDokupienia(
  { skladniki, rodzaje, barek }: SkladDrinka,
  osoby: number,
): { rodzaj: string; nazwa: string; opis: string | null }[] {
  return [...statusyRodzajow(skladniki, barek, osoby)]
    .filter(([, status]) => status !== 'mam')
    .map(([rodzaj, status]) => {
      const { nazwa } = rodzaje[rodzaj];
      if (status === 'za_malo' && wBarkuWSztukach(barek, rodzaj)) {
        const potrzeba = pelneSztuki(potrzebneSzt(skladniki, rodzaj, osoby));
        const masz = pelneSztuki(dostepneSzt(barek, rodzaj));
        return { rodzaj, nazwa, opis: `za mało: potrzebujesz ${potrzeba}, masz ${masz}` };
      }
      // Przy brakujących sztukach i „do uzupełnienia” wystarczy nazwa (jak w prototypie).
      const potrzeba = skladniki
        .filter((s) => s.rodzaj === rodzaj && s.jednostka !== 'szt' && s.jednostka !== 'do_uzupelnienia')
        .map((s) => iloscSkladnika(s, nazwa, osoby).ilosc)
        .join(' + ');
      const potrzebujesz = potrzeba ? `potrzebujesz ${potrzeba}` : null;
      // W dół, żeby „masz ok.” nigdy nie dorównało temu, czego brakuje.
      const opis =
        status === 'za_malo'
          ? `za mało: ${potrzebujesz}, masz ok. ${mililitry(Math.floor(dostepneMl(barek, rodzaj)))}`
          : potrzebujesz;
      return { rodzaj, nazwa, opis };
    });
}

/** Produkt do pokazania w zakładce. Bez tańszego odpowiednika zostaje produkt premium. */
export function polecany(
  { premium, dyskont }: RodzajDrinka,
  wersja: Wersja,
): { produkt: ProduktPolecany | null; brakTanszego: boolean } {
  if (wersja === 'premium') return { produkt: premium, brakTanszego: false };
  return { produkt: dyskont ?? premium, brakTanszego: dyskont === null };
}

/** Rodzaje składników, które mają zamiennik, z informacją, czy produkt tego rodzaju jest w barku. */
export function zamienniki({ skladniki, rodzaje, barek }: SkladDrinka) {
  return [...new Set(skladniki.map((s) => s.rodzaj))]
    .map((rodzaj) => ({ rodzaj, ...rodzaje[rodzaj], masz: barek.some((z) => z.rodzaj === rodzaj) }))
    .filter((r) => r.zamiennikAlkoholowy || r.zamiennikBezalkoholowy);
}
