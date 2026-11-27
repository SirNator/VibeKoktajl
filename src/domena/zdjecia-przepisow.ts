// Obraz drinka (DEC-25) ma te same dwa rozmiary co zdjęcie produktu (D-A5). W bazie
// (przepisy.zdjecie) jest ścieżka widoku, a miniatura leży obok (sciezkaMiniatury).
// „Odcisk” to skrót zawartości pliku źródłowego: po wymianie obrazu zmienia się adres,
// więc import to zauważa, a przeglądarka nie pokazuje starej kopii.
import { ROZMIAR_WIDOKU, sciezkaMiniatury } from './zdjecia-produktow.ts';

/** Magazyn obrazów w usłudze: odczyt publiczny, zapis tylko skryptem importu (N2). */
export const KUBELEK_PRZEPISOW = 'zdjecia-przepisow';

/** Warunki użycia i źródło obrazów drinków (DEC-25). */
export const LICENCJA_OBRAZU = 'obraz wygenerowany w Gemini';

export const sciezkaObrazu = (idPrzepisu: string, odcisk: string) =>
  `${idPrzepisu}/${odcisk}-${ROZMIAR_WIDOKU}.webp`;

/** Oba pliki obrazu: widok i miniatura. */
export const sciezkiObrazu = (widok: string) => [widok, sciezkaMiniatury(widok)];
