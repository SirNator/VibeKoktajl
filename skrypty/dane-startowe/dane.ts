// Dane startowe (F00): dwa konta testowe z wymyślonymi imionami i barkami. Produktów ani
// przepisów tu nie ma: barki wskazują produkty z katalogu wgranego importem (F03).
// Tymczasowe treści „tymcz-…” usunięte przy F08 (decyzja właściciela 27.11.2026).

// Imiona są wymyślone. Hasła pochodzą z pliku .env.
export const KONTA_TESTOWE = [
  {
    nick: 'tester_a',
    zmiennaHasla: 'TESTER_A_HASLO',
    imie: 'Alina',
    barek: [
      { produkt: 'bacardi-carta-blanca', pojemnosc_ml: 700, liczba_sztuk: null, stan: 100 },
      { produkt: 'limonka-bez-marki', pojemnosc_ml: null, liczba_sztuk: 6, stan: null },
      { produkt: 'woda-gazowana-bez-marki', pojemnosc_ml: 1000, liczba_sztuk: null, stan: 60 },
    ],
  },
  {
    nick: 'tester_b',
    zmiennaHasla: 'TESTER_B_HASLO',
    imie: 'Bartek',
    barek: [
      { produkt: 'tanqueray-london-dry', pojemnosc_ml: 700, liczba_sztuk: null, stan: 35 },
      { produkt: 'freeway-tonic', pojemnosc_ml: 500, liczba_sztuk: null, stan: 100 },
    ],
  },
] as const;
