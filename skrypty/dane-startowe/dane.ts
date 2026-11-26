// TYMCZASOWE dane startowe (F00): konta testowe, kilka produktów i 2 przepisy.
// Wszystko jest wymyślone. Klucze zaczynają się od „tymcz-”, a nazwy mają dopisek „(testowy)”,
// żeby nie zderzyły się z prawdziwymi treściami z F03 i F04, które te rekordy zastąpią.

export const OKAZJE = [
  { klucz: 'tymcz-okazja', nazwa: 'Okazja testowa', slowa_kluczowe: ['test'], kolejnosc: 999 },
];

export const RODZAJE = [
  {
    klucz: 'tymcz-rum-bialy', nazwa: 'Biały rum (testowy)', kategoria: 'mocne_alkohole', jednostka: 'ml',
    alkohol: true, rodzina_bazy: 'rum', premium: 'tymcz-rum', dyskont: null,
  },
  {
    klucz: 'tymcz-gin', nazwa: 'Gin (testowy)', kategoria: 'mocne_alkohole', jednostka: 'ml',
    alkohol: true, rodzina_bazy: 'gin', premium: 'tymcz-gin', dyskont: null,
  },
  {
    klucz: 'tymcz-tonik', nazwa: 'Tonik (testowy)', kategoria: 'inne', jednostka: 'ml',
    alkohol: false, rodzina_bazy: null, premium: 'tymcz-tonik', dyskont: null,
  },
  {
    klucz: 'tymcz-woda-gazowana', nazwa: 'Woda gazowana (testowa)', kategoria: 'inne', jednostka: 'ml',
    alkohol: false, rodzina_bazy: null, premium: 'tymcz-woda', dyskont: 'tymcz-woda',
  },
  {
    klucz: 'tymcz-limonka', nazwa: 'Limonka (testowa)', kategoria: 'inne', jednostka: 'szt',
    alkohol: false, rodzina_bazy: null, premium: 'tymcz-limonka', dyskont: 'tymcz-limonka',
  },
];

const OPIS = 'Tymczasowy produkt do prób. Zastąpi go prawdziwy katalog.';

export const PRODUKTY = [
  {
    klucz: 'tymcz-rum', nazwa: 'Biały rum (testowy)', marka: 'Marka testowa', rodzaj: 'tymcz-rum-bialy',
    pojemnosc_standardowa: 700, moc: 37.5, cechy_smaku: ['neutralny'], poziom: 'premium', siec_sklepow: null,
  },
  {
    klucz: 'tymcz-gin', nazwa: 'Gin (testowy)', marka: 'Marka testowa', rodzaj: 'tymcz-gin',
    pojemnosc_standardowa: 700, moc: 40, cechy_smaku: ['jałowiec'], poziom: 'premium', siec_sklepow: null,
  },
  {
    klucz: 'tymcz-tonik', nazwa: 'Tonik (testowy)', marka: 'Marka testowa', rodzaj: 'tymcz-tonik',
    pojemnosc_standardowa: 500, moc: 0, cechy_smaku: ['gorzkawy'], poziom: 'premium', siec_sklepow: null,
  },
  {
    klucz: 'tymcz-woda', nazwa: 'Woda gazowana (testowa)', marka: 'bez marki', rodzaj: 'tymcz-woda-gazowana',
    pojemnosc_standardowa: 1000, moc: 0, cechy_smaku: ['neutralny'], poziom: 'standard',
    siec_sklepow: 'dowolny sklep',
  },
  {
    klucz: 'tymcz-limonka', nazwa: 'Limonka (testowa)', marka: 'bez marki', rodzaj: 'tymcz-limonka',
    pojemnosc_standardowa: 0, moc: 0, cechy_smaku: ['kwaśny'], poziom: 'standard', siec_sklepow: 'dowolny sklep',
  },
].map((produkt) => ({ ...produkt, opis: OPIS }));

export const ZRODLO_TYMCZASOWE = 'dane wymyślone na potrzeby prób (F00)';

export const PRZEPISY = [
  {
    klucz: 'tymcz-rum-z-limonka',
    nazwa: 'Rum z limonką (testowy)',
    opis: 'Tymczasowy przepis do prób.',
    sposob_podania: 'Wysoka szklanka z lodem.',
    profile_smaku: ['orzezwiajacy', 'kwasny'],
    moc: 'lekki',
    moc_procent: 10,
    kroki: ['Wlej rum i dodaj ćwiartkę limonki.', 'Dopełnij wodą gazowaną i zamieszaj.'],
    zamiennik_bezalkoholowy: 'Zamiast rumu dodaj więcej wody gazowanej i sok z limonki.',
    popularny: false,
  },
  {
    klucz: 'tymcz-gin-z-tonikiem',
    nazwa: 'Gin z tonikiem (testowy)',
    opis: 'Tymczasowy przepis do prób.',
    sposob_podania: 'Wysoka szklanka z lodem i limonką.',
    profile_smaku: ['orzezwiajacy', 'gorzkawy'],
    moc: 'sredni',
    moc_procent: 12,
    kroki: ['Wlej gin na lód.', 'Dopełnij tonikiem i delikatnie zamieszaj.'],
    zamiennik_bezalkoholowy: 'Zamiast ginu dodaj więcej toniku i plaster limonki.',
    popularny: true,
  },
];

// Stałe identyfikatory składników sprawiają, że kolejne ładowanie niczego nie dubluje.
export const SKLADNIKI = [
  { id: '00000000-0000-4000-8000-000000000101', przepis: 'tymcz-rum-z-limonka', rodzaj: 'tymcz-rum-bialy', ilosc: 40, jednostka: 'ml', rola: 'baza' },
  { id: '00000000-0000-4000-8000-000000000102', przepis: 'tymcz-rum-z-limonka', rodzaj: 'tymcz-limonka', ilosc: 0.25, jednostka: 'szt', rola: 'kwasny' },
  { id: '00000000-0000-4000-8000-000000000103', przepis: 'tymcz-rum-z-limonka', rodzaj: 'tymcz-woda-gazowana', ilosc: null, jednostka: 'do_uzupelnienia', rola: 'dodatek' },
  { id: '00000000-0000-4000-8000-000000000201', przepis: 'tymcz-gin-z-tonikiem', rodzaj: 'tymcz-gin', ilosc: 40, jednostka: 'ml', rola: 'baza' },
  { id: '00000000-0000-4000-8000-000000000202', przepis: 'tymcz-gin-z-tonikiem', rodzaj: 'tymcz-tonik', ilosc: 120, jednostka: 'ml', rola: 'dodatek' },
  { id: '00000000-0000-4000-8000-000000000203', przepis: 'tymcz-gin-z-tonikiem', rodzaj: 'tymcz-limonka', ilosc: 0.25, jednostka: 'szt', rola: 'dekoracja' },
];

// Imiona są wymyślone. Hasła pochodzą z pliku .env.
export const KONTA_TESTOWE = [
  {
    nick: 'tester_a',
    zmiennaHasla: 'TESTER_A_HASLO',
    imie: 'Alina',
    barek: [
      { produkt: 'tymcz-rum', pojemnosc_ml: 700, liczba_sztuk: null, stan: 100 },
      { produkt: 'tymcz-limonka', pojemnosc_ml: null, liczba_sztuk: 6, stan: null },
      { produkt: 'tymcz-woda', pojemnosc_ml: 1000, liczba_sztuk: null, stan: 60 },
    ],
  },
  {
    nick: 'tester_b',
    zmiennaHasla: 'TESTER_B_HASLO',
    imie: 'Bartek',
    barek: [
      { produkt: 'tymcz-gin', pojemnosc_ml: 700, liczba_sztuk: null, stan: 35 },
      { produkt: 'tymcz-tonik', pojemnosc_ml: 500, liczba_sztuk: null, stan: 100 },
    ],
  },
] as const;
