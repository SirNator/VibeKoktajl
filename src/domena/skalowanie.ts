// Ile składnika potrzeba na podaną liczbę osób: 1 drink na osobę (docs/plan.md, sekcja 6).
// Liczone na liczbach dokładnych; zaokrągla dopiero domena/format.ts przy wyświetlaniu.
// Czysta logika: bez bazy i bez przeglądarki.

export const iloscNaOsoby = (iloscNaDrink: number, osoby: number) => iloscNaDrink * osoby;
