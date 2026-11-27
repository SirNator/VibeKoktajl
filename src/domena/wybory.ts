// Wybory z ekranu okazji (karta F08): wartości, komunikaty i zapis w adresie ekranu
// propozycji. Opisu okazji nie ma w adresie: zostaje tylko w pamięci karty przeglądarki
// (docs/plan.md, U-10).
import { EKRAN_DRINKA, EKRAN_PROPOZYCJI } from './dostep.ts';

export const MIN_OSOB = 1;
export const MAKS_OSOB = 10;
export const MAKS_ZNAKOW_OPISU = 300;

export const SMAKI = [
  { id: 'orzezwiajacy', nazwa: 'Orzeźwiający' },
  { id: 'slodki', nazwa: 'Słodki' },
  { id: 'kwasny', nazwa: 'Kwaśny' },
  { id: 'wytrawny', nazwa: 'Wytrawny' },
  { id: 'gorzkawy', nazwa: 'Gorzkawy' },
] as const;

// Progi jak przy szacowaniu mocy przepisów (F15, porcja 3).
export const MOCE = [
  {
    id: 'lekki',
    nazwa: 'Lekki',
    opis: 'do ok. 10% alkoholu w drinku. Wino musujące, aperitify albo niewiele mocnego alkoholu z dużą ilością soku, toniku czy coli (np. Aperol Spritz, Cuba Libre).',
  },
  {
    id: 'sredni',
    nazwa: 'Średni',
    opis: 'ok. 11–20% alkoholu. Zwykle porcja mocnego alkoholu uzupełniona sokiem, tonikiem albo wodą gazowaną (np. Mojito, Gin z tonikiem).',
  },
  {
    id: 'mocny',
    nazwa: 'Mocny',
    opis: 'powyżej 20% alkoholu. Głównie mocne alkohole z niewielką ilością dodatków (np. Old Fashioned).',
  },
] as const;

export type Smak = (typeof SMAKI)[number]['id'];
export type Moc = (typeof MOCE)[number]['id'];

export interface Kryteria {
  /** Klucz okazji. */
  okazja: string | null;
  opis: string;
  osoby: number;
  smak: Smak | null;
  moc: Moc | null;
  /** Klucz rodzaju składnika z barku. */
  baza: string | null;
}

export const BEZ_WYBORU: Kryteria = { okazja: null, opis: '', osoby: 1, smak: null, moc: null, baza: null };

const ODMIANA = new Intl.PluralRules('pl-PL');
/** Liczba z odmienionym słowem: 1 osoba, 2 osoby, 5 osób. */
export const forma = (liczba: number, jedna: string, kilka: string, wiele: string) => {
  const ktora = ODMIANA.select(liczba);
  return `${liczba} ${ktora === 'one' ? jedna : ktora === 'few' ? kilka : wiele}`;
};

export const osoby = (liczba: number) => forma(liczba, 'osoba', 'osoby', 'osób');
export const przepisy = (liczba: number) => forma(liczba, 'przepis', 'przepisy', 'przepisów');

export const KOMUNIKATY_OKAZJI = {
  brakKryteriow: 'Wybierz okazję albo opisz sytuację własnymi słowami (sekcja 1)',
  pozniej: 'Ta funkcja będzie dostępna później',
  brakAlkoholi: 'Nie masz alkoholi w barku',
  bladDoboru: 'Nie udało się dobrać drinków. Spróbuj ponownie',
  ladowanie: 'Dobieramy drinki…',
  nierozpoznanyOpis: 'Nie rozpoznaliśmy okazji z opisu',
  maloNaBaze: (liczba: number) => `Dla tej bazy mamy tylko ${przepisy(liczba)}`,
  brakNaBaze: 'Nie mamy jeszcze przepisów na tę bazę',
  bezOkazji: 'Nie wybrano jeszcze okazji',
} as const;

const jednaZ = <T extends string>(lista: readonly { id: T }[], wartosc: unknown): T | null =>
  lista.find((element) => element.id === wartosc)?.id ?? null;

const klucz = (wartosc: unknown) =>
  typeof wartosc === 'string' && /^[a-z0-9-]+$/.test(wartosc) ? wartosc : null;

/** Dowolne dane (adres, pamięć przeglądarki) zamienia na poprawne kryteria. */
export function oczyscKryteria(surowe: Partial<Record<keyof Kryteria, unknown>>): Kryteria {
  const liczba = Number(surowe.osoby);
  return {
    okazja: klucz(surowe.okazja),
    opis: typeof surowe.opis === 'string' ? surowe.opis.slice(0, MAKS_ZNAKOW_OPISU) : '',
    osoby: Number.isInteger(liczba) && liczba >= MIN_OSOB && liczba <= MAKS_OSOB ? liczba : MIN_OSOB,
    smak: jednaZ(SMAKI, surowe.smak),
    moc: jednaZ(MOCE, surowe.moc),
    baza: klucz(surowe.baza),
  };
}

/** Adres szczegółów drinka: klucz przepisu i liczba osób (karta F10). */
export const adresDrinka = (przepis: string, liczbaOsob: number) =>
  `${EKRAN_DRINKA}/${przepis}?osoby=${liczbaOsob}`;

/** Adres ekranu propozycji. Liczba osób jest w nim zawsze, opisu nie ma nigdy. */
export function adresPropozycji({ okazja, osoby: liczba, smak, moc, baza }: Kryteria): string {
  const parametry = new URLSearchParams();
  if (okazja) parametry.set('okazja', okazja);
  parametry.set('osoby', String(liczba));
  if (smak) parametry.set('smak', smak);
  if (moc) parametry.set('moc', moc);
  if (baza) parametry.set('baza', baza);
  return `${EKRAN_PROPOZYCJI}?${parametry}`;
}
