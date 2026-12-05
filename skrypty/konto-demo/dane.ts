// Konto do nagrywania filmu promocyjnego: jedno fikcyjne konto z bogatym barkiem.
// Osobno od kont testowych (F00), żeby nie ruszać barków tester_a i tester_b, na których opierają się testy.
// Produkty pochodzą z katalogu wgranego importem (F03); imię jest wymyślone.

export const ZMIENNA_HASLA_DEMO = 'DEMO_HASLO';

export const KONTO_DEMO = {
  nick: 'demo_film',
  imie: 'Ola',
  // ml: pojemność i stan w %; szt: sama liczba sztuk (1–20), jak przy dodawaniu w aplikacji (DEC-16).
  // Stany są różne, żeby paski w barku wyglądały naturalnie; tylko jeden produkt jest na wykończeniu.
  barek: [
    // Mocne alkohole
    { produkt: 'bacardi-carta-blanca', pojemnosc_ml: 700, liczba_sztuk: null, stan: 90 },
    { produkt: 'havana-club-7', pojemnosc_ml: 700, liczba_sztuk: null, stan: 100 },
    { produkt: 'tanqueray-london-dry', pojemnosc_ml: 700, liczba_sztuk: null, stan: 65 },
    { produkt: 'olmeca-altos-plata', pojemnosc_ml: 700, liczba_sztuk: null, stan: 100 },
    { produkt: 'makers-mark', pojemnosc_ml: 700, liczba_sztuk: null, stan: 55 },
    { produkt: 'aperol', pojemnosc_ml: 700, liczba_sztuk: null, stan: 80 },
    { produkt: 'campari', pojemnosc_ml: 700, liczba_sztuk: null, stan: 25 },
    { produkt: 'cointreau', pojemnosc_ml: 700, liczba_sztuk: null, stan: 100 },
    { produkt: 'angostura-aromatic-bitters', pojemnosc_ml: 200, liczba_sztuk: null, stan: 70 },
    // Wino
    { produkt: 'mionetto-treviso-brut', pojemnosc_ml: 750, liczba_sztuk: null, stan: 100 },
    { produkt: 'martini-rosso', pojemnosc_ml: 750, liczba_sztuk: null, stan: 60 },
    // Inne: napoje i soki
    { produkt: 'fever-tree-indian-tonic', pojemnosc_ml: 200, liczba_sztuk: null, stan: 100 },
    { produkt: 'fever-tree-ginger-beer', pojemnosc_ml: 200, liczba_sztuk: null, stan: 100 },
    { produkt: 'coca-cola', pojemnosc_ml: 1000, liczba_sztuk: null, stan: 75 },
    { produkt: 'woda-gazowana-bez-marki', pojemnosc_ml: 1000, liczba_sztuk: null, stan: 60 },
    { produkt: 'limmi-limonka', pojemnosc_ml: 200, liczba_sztuk: null, stan: 100 },
    // Inne: świeże
    { produkt: 'limonka-bez-marki', pojemnosc_ml: null, liczba_sztuk: 8, stan: null },
    { produkt: 'cytryna-bez-marki', pojemnosc_ml: null, liczba_sztuk: 4, stan: null },
    { produkt: 'mieta-bez-marki', pojemnosc_ml: null, liczba_sztuk: 20, stan: null },
    { produkt: 'lod-bez-marki', pojemnosc_ml: null, liczba_sztuk: 20, stan: null },
  ],
} as const;
