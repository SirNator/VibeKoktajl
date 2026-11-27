// Dobór propozycji na ekranie okazji (karta F08; A6, A7, A13). Czysta logika: bez bazy
// i bez przeglądarki. Liczy się w przeglądarce, więc opis okazji nie trafia na serwer.
import { liczbaBrakow, type Skladnik, type Zapas } from './braki.ts';
import { uprosc } from './tresci.ts';
import type { Kryteria, Moc, Smak } from './wybory.ts';

/** Poniżej tylu dokładnych trafień dokładamy drinki „Podobne” (A13). */
export const MIN_PROPOZYCJI = 5;

/** Krótsze wyrazy nie rozpoznają okazji (docs/plan.md, sekcja 10). */
const MIN_ZNAKOW_SLOWA = 4;

/** Przed słowem kluczowym: liczy się tylko całe słowo („=świąt” nie łapie „światła”). */
const CALE_SLOWO = '=';

export interface Przepis {
  klucz: string;
  nazwa: string;
  profileSmaku: Smak[];
  moc: Moc;
  popularny: boolean;
  /** Klucze okazji. */
  okazje: string[];
  skladniki: Skladnik[];
}

export interface Okazja {
  klucz: string;
  nazwa: string;
  slowaKluczowe: string[];
  kolejnosc: number;
}

/** Pozycja w barku razem z tym, co potrzebne do listy baz. */
export interface ZapasBarku extends Zapas {
  nazwaRodzaju: string;
  alkohol: boolean;
}

export interface DaneDoboru {
  okazje: Okazja[];
  przepisy: Przepis[];
  barek: ZapasBarku[];
}

export interface Baza {
  /** Klucz rodzaju składnika. */
  rodzaj: string;
  nazwa: string;
  liczbaPrzepisow: number;
}

export interface Propozycja {
  przepis: Przepis;
  /** Nie spełnia wszystkich kryteriów; dołożona, żeby propozycji było co najmniej 5. */
  podobny: boolean;
}

export interface WynikDoboru {
  propozycje: Propozycja[];
  /** Okazja wybrana albo rozpoznana z opisu. */
  okazja: string | null;
  /** Jest opis, nie ma wybranej okazji i żadne słowo kluczowe nie pasuje (A7). */
  nierozpoznanyOpis: boolean;
  /** Liczba przepisów na wybraną bazę, gdy jest ich mniej niż 5. */
  maloPrzepisowNaBaze: number | null;
}

const wyrazy = (tekst: string) => uprosc(tekst).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

// Wyraz z opisu zaczyna się od słowa kluczowego („filmowy” od „film”). Nigdy odwrotnie, bo
// zwykłe „przy” wybierałoby „przyjaci…” (PA-17).
const pasujeWyraz = (zOpisu: string, kluczowy: string, caly: boolean) =>
  kluczowy.length >= MIN_ZNAKOW_SLOWA && (caly ? zOpisu === kluczowy : zOpisu.startsWith(kluczowy));

/** Liczba miejsc w opisie, w których zaczyna się słowo (albo zwrot) kluczowe okazji. */
function liczbaTrafien(opis: string[], slowaKluczowe: string[]): number {
  const zwroty = slowaKluczowe
    .map((slowo) => ({ czesci: wyrazy(slowo), cale: slowo.startsWith(CALE_SLOWO) }))
    .filter(({ czesci }) => czesci.length > 0);
  // Zwrot, np. „star wars”, pasuje tylko, gdy kolejne wyrazy opisu pasują po kolei.
  return opis.filter((_, i) =>
    zwroty.some(({ czesci, cale }) => czesci.every((czesc, j) => pasujeWyraz(opis[i + j] ?? '', czesc, cale))),
  ).length;
}

/** Okazja z największą liczbą trafień; przy remisie wcześniejsza w kolejności. */
export function rozpoznajOkazje(opis: string, okazje: Okazja[]): string | null {
  const slowa = wyrazy(opis);
  let najlepsza: { klucz: string; trafienia: number } | null = null;
  for (const okazja of [...okazje].sort((a, b) => a.kolejnosc - b.kolejnosc)) {
    const trafienia = liczbaTrafien(slowa, okazja.slowaKluczowe);
    if (trafienia > (najlepsza?.trafienia ?? 0)) najlepsza = { klucz: okazja.klucz, trafienia };
  }
  return najlepsza?.klucz ?? null;
}

const zawieraRodzaj = (przepis: Przepis, rodzaj: string) => przepis.skladniki.some((s) => s.rodzaj === rodzaj);

/** Alkohole z barku, po jednym na rodzaj, z liczbą przepisów na każdy. */
export function bazyZBarku(barek: ZapasBarku[], przepisy: Przepis[]): Baza[] {
  const nazwy = new Map(barek.filter((z) => z.alkohol).map((z) => [z.rodzaj, z.nazwaRodzaju]));
  return [...nazwy]
    .map(([rodzaj, nazwa]) => ({
      rodzaj,
      nazwa,
      liczbaPrzepisow: przepisy.filter((p) => zawieraRodzaj(p, rodzaj)).length,
    }))
    .sort((a, b) => a.nazwa.localeCompare(b.nazwa, 'pl'));
}

/**
 * Kryteria zgodne z tym, co teraz jest w bazie: baza, której nie ma już w barku, wraca do
 * „Bez bazy” (W1), a nieistniejąca okazja jest pomijana.
 */
export function aktualneKryteria(kryteria: Kryteria, { okazje, przepisy, barek }: DaneDoboru): Kryteria {
  const bazy = bazyZBarku(barek, przepisy);
  return {
    ...kryteria,
    okazja: okazje.some((o) => o.klucz === kryteria.okazja) ? kryteria.okazja : null,
    baza: bazy.some((b) => b.rodzaj === kryteria.baza) ? kryteria.baza : null,
  };
}

/** Sama moc i liczba osób to za mało, żeby dobierać (F08-KA6). */
export const brakKryteriow = ({ okazja, opis, smak, baza }: Kryteria) =>
  !okazja && !opis.trim() && !smak && !baza;

export function dobierz(wybrane: Kryteria, dane: DaneDoboru): WynikDoboru {
  const kryteria = aktualneKryteria(wybrane, dane);
  const zOpisu = !kryteria.okazja && kryteria.opis.trim() !== '';
  const okazja = zOpisu ? rozpoznajOkazje(kryteria.opis, dane.okazje) : kryteria.okazja;
  const { smak, moc, baza } = kryteria;

  // Baza zawsze obowiązuje, także dla „Podobnych”.
  const naBaze = baza ? dane.przepisy.filter((p) => zawieraRodzaj(p, baza)) : dane.przepisy;

  const oceny = naBaze.map((przepis) => {
    // Od najważniejszego: okazja, smak, moc. Niewybrane kryterium się nie liczy.
    const spelnienia = [
      okazja ? przepis.okazje.includes(okazja) : null,
      smak ? przepis.profileSmaku.includes(smak) : null,
      moc ? przepis.moc === moc : null,
    ];
    const spelnione = spelnienia.filter((s) => s === true).length;
    const waga = spelnienia.reduce((suma, s, i) => suma + (s ? 4 >> i : 0), 0);
    return {
      przepis,
      dokladny: !spelnienia.includes(false),
      // Najpierw liczba spełnionych kryteriów, przy remisie ich ważność.
      bliskosc: spelnione * 8 + waga,
      braki: liczbaBrakow(przepis.skladniki, dane.barek, kryteria.osoby),
    };
  });

  type Ocena = (typeof oceny)[number];
  // Najmniej brakujących składników, potem popularne, na końcu alfabetycznie.
  const wKolejnosci = (a: Ocena, b: Ocena) =>
    a.braki - b.braki ||
    Number(b.przepis.popularny) - Number(a.przepis.popularny) ||
    a.przepis.nazwa.localeCompare(b.przepis.nazwa, 'pl');

  const dokladne = oceny.filter((o) => o.dokladny).sort(wKolejnosci);
  const podobne = oceny
    .filter((o) => !o.dokladny)
    .sort((a, b) => b.bliskosc - a.bliskosc || wKolejnosci(a, b))
    .slice(0, Math.max(0, MIN_PROPOZYCJI - dokladne.length));

  return {
    propozycje: [
      ...dokladne.map(({ przepis }) => ({ przepis, podobny: false })),
      ...podobne.map(({ przepis }) => ({ przepis, podobny: true })),
    ],
    okazja,
    nierozpoznanyOpis: zOpisu && okazja === null,
    maloPrzepisowNaBaze: baza && naBaze.length < MIN_PROPOZYCJI ? naBaze.length : null,
  };
}
