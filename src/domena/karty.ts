// Teksty i dane kart drinków na ekranie propozycji (karta F09). Czysta logika: bez bazy i bez
// przeglądarki. Statusy składników liczy domena/braki.ts.
import type { Status } from './braki.ts';
import { bazyZBarku, type DaneDoboru } from './dobor.ts';
import { forma, MOCE, osoby, SMAKI, type Kryteria } from './wybory.ts';

/** To, co karta pokazuje o drinku, a czego dobór nie potrzebuje. */
export interface OpisDrinka {
  opis: string;
  sposobPodania: string;
  /** Adres obrazu; null, gdy przepis go nie ma. */
  obraz: string | null;
}

export interface DanePropozycji extends DaneDoboru {
  /** Według klucza przepisu. */
  drinki: Record<string, OpisDrinka>;
  /** Według klucza rodzaju składnika. */
  nazwyRodzajow: Record<string, string>;
}

const ZNACZNIKI: Record<Status, string> = { mam: '✓', za_malo: 'za mało:', brakuje: 'brakuje:' };

export const znacznikSkladnika = (status: Status, nazwa: string) => `${ZNACZNIKI[status]} ${nazwa}`;

// „Na 1 osobę”: po „na” stoi biernik.
export const naOsoby = (liczba: number) => `na ${forma(liczba, 'osobę', 'osoby', 'osób')}`;

/** Zdanie pod znacznikami: ile rodzajów składników trzeba dokupić. */
export function podsumowanie(braki: number, liczbaOsob: number): string {
  const naIle = naOsoby(liczbaOsob);
  return braki === 0
    ? `Masz wszystko ${naIle}`
    : `Do dokupienia ${naIle}: ${forma(braki, 'składnik', 'składniki', 'składników')}`;
}

/** Linia pod nagłówkiem: okazja (wybrana albo rozpoznana), opis, osoby, smak, moc i baza. */
export function liniaKryteriow(kryteria: Kryteria, okazja: string | null, dane: DaneDoboru): string {
  const baza = bazyZBarku(dane.barek, dane.przepisy).find((b) => b.rodzaj === kryteria.baza);
  const czesci = [
    dane.okazje.find((o) => o.klucz === okazja)?.nazwa,
    // Samego opisu nie powtarzamy: bywa długi (jak w prototypie).
    kryteria.opis.trim() ? 'opis własny' : null,
    osoby(kryteria.osoby),
    SMAKI.find((s) => s.id === kryteria.smak)?.nazwa,
    MOCE.find((m) => m.id === kryteria.moc)?.nazwa,
    baza ? `baza: ${baza.nazwa}` : null,
  ];
  return `Kryteria: ${czesci.filter(Boolean).join(' · ')}`;
}
