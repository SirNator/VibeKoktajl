// Zdjęcie produktu ma dwa rozmiary (D-A5). W bazie (produkty.zdjecie) jest ścieżka widoku,
// a miniatura leży obok. Ścieżka zawiera tylko identyfikator produktu: kodu kreskowego
// użytkownicy nie widzą (§6).

/** Magazyn zdjęć w usłudze: odczyt publiczny, zapis tylko skryptem importu (N2). */
export const KUBELEK_ZDJEC = 'zdjecia-produktow';

export const ROZMIAR_MINIATURY = 160;
export const ROZMIAR_WIDOKU = 480;

export const sciezkaWidoku = (idProduktu: string) => `${idProduktu}/${ROZMIAR_WIDOKU}.webp`;

export const sciezkaMiniatury = (widok: string) =>
  widok.replace(new RegExp(`${ROZMIAR_WIDOKU}\\.webp$`), `${ROZMIAR_MINIATURY}.webp`);

/** Oba pliki zdjęcia produktu: widok i miniatura. */
export const sciezkiZdjecia = (idProduktu: string) => {
  const widok = sciezkaWidoku(idProduktu);
  return [widok, sciezkaMiniatury(widok)];
};
