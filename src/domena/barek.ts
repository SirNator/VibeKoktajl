// Reguły ekranu barku (karta F05). Czysta logika: bez bazy i bez przeglądarki.

/** Stan produktu w ml poniżej tej wartości to ostrzeżenie. */
export const PROG_NISKIEGO_STANU = 40;

/** Kategorie w kolejności, w jakiej pokazuje je barek. */
export const KATEGORIE = [
  { id: 'mocne_alkohole', nazwa: 'Mocne alkohole' },
  { id: 'wino', nazwa: 'Wino' },
  { id: 'piwo', nazwa: 'Piwo' },
  { id: 'inne', nazwa: 'Inne' },
] as const;

export type Kategoria = (typeof KATEGORIE)[number]['id'];

export interface PozycjaBarku {
  id: string;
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
