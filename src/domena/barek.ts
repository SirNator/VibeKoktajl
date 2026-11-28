// Reguły ekranu barku (karta F05). Czysta logika: bez bazy i bez przeglądarki.

/** Stan produktu w ml poniżej tej wartości to ostrzeżenie. */
export const PROG_NISKIEGO_STANU = 40;

/** Po tym czasie znika komunikat o sukcesie („Dodano”, „Usunięto”); błędy zostają. */
export const CZAS_KOMUNIKATU_MS = 5000;

/** Kategorie w kolejności, w jakiej pokazuje je barek. */
export const KATEGORIE = [
  { id: 'mocne_alkohole', nazwa: 'Mocne alkohole' },
  { id: 'wino', nazwa: 'Wino' },
  { id: 'piwo', nazwa: 'Piwo' },
  { id: 'inne', nazwa: 'Inne' },
] as const;

export type Kategoria = (typeof KATEGORIE)[number]['id'];

/**
 * Pojemności do wyboru przy dodawaniu, w ml (A18; „inne” według decyzji PA-8).
 * Te same listy sprawdza baza (migracja F06).
 */
export const POJEMNOSCI: Record<Kategoria, readonly number[]> = {
  mocne_alkohole: [200, 500, 700, 1000],
  wino: [375, 750, 1500],
  piwo: [330, 500],
  inne: [200, 250, 330, 500, 1000, 1500],
};

export const MAKS_SZTUK = 20;

/** Produkt z katalogu, który można dodać do barku. */
export interface ProduktKatalogu {
  id: string;
  nazwa: string;
  marka: string;
  pojemnoscStandardowa: number;
  rodzaj: { klucz: string; kategoria: Kategoria; jednostka: 'ml' | 'szt' };
}

export interface PozycjaBarku {
  id: string;
  produktId: string;
  /** Klucz produktu w katalogu: z niego powstaje adres ekranu produktu. */
  produktKlucz: string;
  nazwa: string;
  marka: string;
  wycofany: boolean;
  rodzaj: { klucz: string; nazwa: string; kategoria: Kategoria };
  pojemnoscMl: number | null;
  liczbaSztuk: number | null;
  stan: number | null;
  dodano: string;
}

export const KOMUNIKATY_BARKU = {
  pusty: 'Nie masz jeszcze produktów',
  wskazowka: 'Kliknij „Dodaj do barku”, żeby dodać pierwszy produkt.',
  usunieto: (nazwa: string) => `Usunięto: ${nazwa}`,
  bladUsuwania: 'Nie udało się usunąć produktu. Spróbuj ponownie',
  bladOdczytu: 'Nie udało się wczytać barku. Spróbuj ponownie',
  bezProduktu: 'Wybierz kategorię i produkt z listy',
  dodano: (nazwa: string, ilosc: string) => `Dodano: ${nazwa} (${ilosc})`,
  bladDodawania: 'Nie udało się dodać produktu. Spróbuj ponownie',
  bladKatalogu: 'Nie udało się wczytać listy produktów. Spróbuj ponownie',
} as const;

const BEZ_MARKI = 'bez marki';

/** Nazwa z marką, np. „Tanqueray London Dry Gin”. Artykuły bez marki mają samą nazwę. */
export function nazwaZMarka({ marka, nazwa }: { marka: string; nazwa: string }): string {
  if (marka === BEZ_MARKI) return nazwa;
  // Marka bywa już początkiem nazwy: nie powtarzamy jej.
  return `${nazwa} `.toLocaleLowerCase('pl').startsWith(`${marka} `.toLocaleLowerCase('pl'))
    ? nazwa
    : `${marka} ${nazwa}`;
}

const LICZBA = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 3, useGrouping: false });

/** Do 1000 ml w mililitrach, od 1000 ml w litrach z przecinkiem. */
export const pojemnosc = (ml: number) => (ml < 1000 ? `${ml} ml` : `${LICZBA.format(ml / 1000)} l`);

// Rodzaje liczone w czymś innym niż „szt.” (jak w prototypie). Klucz: klucz rodzaju z plików treści.
const OPAKOWANIA: Record<string, { one: string; few: string; many: string }> = {
  mieta: { one: 'pęczek', few: 'pęczki', many: 'pęczków' },
  lod: { one: 'worek', few: 'worki', many: 'worków' },
};

const ODMIANA = new Intl.PluralRules('pl-PL');

export function sztuki(liczba: number, kluczRodzaju: string): string {
  const formy = OPAKOWANIA[kluczRodzaju];
  if (!formy) return `${liczba} szt.`;
  const forma = ODMIANA.select(liczba);
  return `${liczba} ${forma === 'one' ? formy.one : forma === 'few' ? formy.few : formy.many}`;
}

/**
 * Ilość do pokazania: pojemność butelki albo liczba sztuk. Decyduje to, co zapisano w pozycji,
 * bo import może później zmienić jednostkę rodzaju (F03-Z7).
 */
export const ilosc = (pozycja: PozycjaBarku) =>
  pozycja.liczbaSztuk !== null
    ? sztuki(pozycja.liczbaSztuk, pozycja.rodzaj.klucz)
    : pozycja.pojemnoscMl !== null
      ? pojemnosc(pozycja.pojemnoscMl)
      : '';

/** Stan w procentach tylko dla produktów w ml; sztuki nie mają paska (DEC-16). */
export const stanWProcentach = (pozycja: PozycjaBarku) =>
  pozycja.liczbaSztuk === null ? pozycja.stan : null;

export const niskiStan = (stan: number) => stan < PROG_NISKIEGO_STANU;

/** Lista drugiego pola formularza: pojemności kategorii albo liczba sztuk od 1 do 20. */
export function opcjeIlosci({ rodzaj }: ProduktKatalogu): { wartosc: number; etykieta: string }[] {
  if (rodzaj.jednostka === 'szt') {
    return Array.from({ length: MAKS_SZTUK }, (_, i) => ({ wartosc: i + 1, etykieta: sztuki(i + 1, rodzaj.klucz) }));
  }
  return POJEMNOSCI[rodzaj.kategoria].map((ml) => ({ wartosc: ml, etykieta: pojemnosc(ml) }));
}

/** Standardowa pojemność produktu albo 1 sztuka. */
export function domyslnaIlosc({ rodzaj, pojemnoscStandardowa }: ProduktKatalogu): number {
  if (rodzaj.jednostka === 'szt') return 1;
  const lista = POJEMNOSCI[rodzaj.kategoria];
  // Import mógł zmienić kategorię rodzaju (F03-Z7): wtedy pierwsza pojemność z listy.
  return lista.includes(pojemnoscStandardowa) ? pojemnoscStandardowa : lista[0];
}

/** Dodaje się tylko produkt i ilość; właściciela, datę i stan 100% nadaje baza. */
export interface NowaPozycja {
  produktId: string;
  pojemnoscMl: number | null;
  liczbaSztuk: number | null;
}

export function nowaPozycja({ id, rodzaj }: ProduktKatalogu, wartosc: number): NowaPozycja {
  return rodzaj.jednostka === 'szt'
    ? { produktId: id, pojemnoscMl: null, liczbaSztuk: wartosc }
    : { produktId: id, pojemnoscMl: wartosc, liczbaSztuk: null };
}

/** Produkty jednej kategorii, alfabetycznie po nazwie z marką. */
export function produktyKategorii(katalog: ProduktKatalogu[], kategoria: string): ProduktKatalogu[] {
  return katalog
    .filter((p) => p.rodzaj.kategoria === kategoria)
    .sort((a, b) => nazwaZMarka(a).localeCompare(nazwaZMarka(b), 'pl'));
}

/** Tylko kategorie, w których coś jest; wewnątrz od najdawniej dodanej pozycji. */
export function wKategoriach(pozycje: PozycjaBarku[]) {
  const poKolei = [...pozycje].sort(
    (a, b) => a.dodano.localeCompare(b.dodano) || nazwaZMarka(a).localeCompare(nazwaZMarka(b), 'pl'),
  );
  return KATEGORIE.map((kategoria) => ({
    ...kategoria,
    pozycje: poKolei.filter((p) => p.rodzaj.kategoria === kategoria.id),
  })).filter((kategoria) => kategoria.pozycje.length > 0);
}
