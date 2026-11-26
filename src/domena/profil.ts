// Reguły imienia i komunikaty z karty F02. Czysta logika: bez bazy i bez przeglądarki.
// Żaden komunikat nie zawiera wpisanego imienia — to dana osobowa.

export const MAKS_ZNAKOW_IMIENIA = 30;

export const KOMUNIKATY_PROFILU = {
  brakImienia: 'Wpisz imię.',
  dlugieImie: `Imię może mieć najwyżej ${MAKS_ZNAKOW_IMIENIA} znaków.`,
  bladZapisu: 'Nie udało się zapisać imienia. Spróbuj ponownie',
  bladOdczytu: 'Nie udało się wczytać Twojego imienia. Odśwież stronę.',
} as const;

/** Komunikat przy polu albo undefined, gdy imię można zapisać. Spacje z brzegów się nie liczą. */
export function bladImienia(imie: string): string | undefined {
  // Liczymy punkty kodowe, tak jak baza: pojedyncze emoji to jeden znak, nie dwa.
  const dlugosc = [...imie.trim()].length;
  if (dlugosc === 0) return KOMUNIKATY_PROFILU.brakImienia;
  if (dlugosc > MAKS_ZNAKOW_IMIENIA) return KOMUNIKATY_PROFILU.dlugieImie;
  return undefined;
}
