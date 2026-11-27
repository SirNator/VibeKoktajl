// Lista zakupów do wybranego drinka (karta F12): co dokupić, który produkt i ile butelek.
// Czysta logika: bez bazy i bez przeglądarki. Statusy składników liczy domena/braki.ts.
import { nazwaZMarka, pojemnosc } from './barek.ts';
import { dostepneMl, dostepneSzt, potrzebneMl, potrzebneSzt, statusyRodzajow, type Skladnik } from './braki.ts';
import { KOMUNIKATY_DRINKA, polecany, type DaneDrinka, type Wersja } from './drink.ts';
import { iloscSkladnika, mililitry, pelneSztuki } from './format.ts';
import { naOsoby } from './karty.ts';

// Zapas na błąd zapisu liczb zmiennoprzecinkowych.
const TOLERANCJA = 1e-9;

export const KOMUNIKATY_ZAKUPOW = {
  bladZapisu: 'Nie udało się zapisać wyboru. Spróbuj ponownie',
  bladOdczytu: 'Nie udało się wczytać listy zakupów. Spróbuj ponownie',
  ladowanie: 'Wczytujemy listę zakupów…',
  niewybrany: 'Nie wybrano jeszcze drinka',
  wszystkoJest: 'Masz wszystko, co potrzeba',
  naglowekListy: 'Do kupienia przed spotkaniem',
} as const;

export const naglowekWyboru = (nazwa: string) => `Wybrano: ${nazwa}`;

export const gratulacje = (imie: string | null, osoby: number) =>
  `${imie ? `${imie}, świetny` : 'Świetny'} wybór ${naOsoby(osoby)}!`;

export interface PozycjaZakupow {
  /** Klucz rodzaju składnika. */
  rodzaj: string;
  /** Linijka listy: składnik, ilość, produkt i liczba butelek. */
  tekst: string;
  /** Sieć sklepów produktu, jeśli jest znana. */
  siec: string | null;
  /** W wersji dyskontowej pokazujemy produkt premium, bo tańszego nie ma. */
  brakTanszego: boolean;
}

/**
 * Ile dokupić: potrzeba minus to, co jest w barku. Sztuki zaokrąglamy w górę do pełnych. Gdy jednostka przepisu nie pasuje do barku (DEC-24), nie zgadujemy liczby opakowań,
 * tylko podajemy ilość z przepisu; „do uzupełnienia” nie ma żadnej (decyzja właściciela
 * 27.11.2026).
 */
function ileDokupic(
  { skladniki, rodzaje, barek }: Pick<DaneDrinka, 'skladniki' | 'rodzaje' | 'barek'>,
  rodzaj: string,
  osoby: number,
): { opis: string | null; ml: number } {
  const { jednostka, nazwa } = rodzaje[rodzaj];
  const wPrzepisie = skladniki.filter((s) => s.rodzaj === rodzaj);

  if (jednostka === 'ml') {
    const ml = potrzebneMl(skladniki, rodzaj, osoby) - dostepneMl(barek, rodzaj);
    if (ml > TOLERANCJA) return { opis: `dokup ${mililitry(ml)}`, ml };
  } else {
    const sztuk = potrzebneSzt(skladniki, rodzaj, osoby) - dostepneSzt(barek, rodzaj);
    if (sztuk > TOLERANCJA) return { opis: `dokup ${pelneSztuki(sztuk)}`, ml: 0 };
  }

  const zPrzepisu = wPrzepisie
    .filter((s): s is Skladnik & { ilosc: number } => s.ilosc !== null && s.jednostka !== 'do_uzupelnienia')
    .map((s) => iloscSkladnika(s, nazwa, osoby).ilosc);
  return { opis: zPrzepisu.length ? `potrzebujesz ${zPrzepisu.join(' + ')}` : null, ml: 0 };
}

/** Po jednej pozycji na rodzaj składnika, którego brakuje albo jest za mało. */
export function listaZakupow(
  drink: Pick<DaneDrinka, 'skladniki' | 'rodzaje' | 'barek'>,
  osoby: number,
  wersja: Wersja,
): PozycjaZakupow[] {
  return [...statusyRodzajow(drink.skladniki, drink.barek, osoby)]
    .filter(([, status]) => status !== 'mam')
    .map(([rodzaj]) => {
      const dane = drink.rodzaje[rodzaj];
      const { opis, ml } = ileDokupic(drink, rodzaj, osoby);
      const { produkt, brakTanszego } = polecany(dane, wersja);

      let zakup: string = KOMUNIKATY_DRINKA.brakProduktu;
      if (produkt) {
        const butelka = produkt.pojemnoscStandardowa;
        zakup = nazwaZMarka(produkt);
        if (dane.jednostka === 'ml' && butelka > 0) {
          zakup += ` ${pojemnosc(butelka)}`;
          // Liczba butelek w górę; bez ilości w ml nie ma z czego jej policzyć.
          if (ml > 0) zakup += ` × ${Math.ceil(ml / butelka - TOLERANCJA)}`;
        }
      }

      return {
        rodzaj,
        tekst: `${dane.nazwa}${opis ? `: ${opis}` : ''} — ${zakup}`,
        siec: produkt?.siec ?? null,
        brakTanszego,
      };
    });
}
