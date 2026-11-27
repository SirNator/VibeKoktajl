// Co ubywa z barku po przygotowaniu drinków (karta F16; docs/plan.md, D-A8 i sekcja 6).
// Czysta logika: bez bazy i bez przeglądarki. Zmiany wykonuje funkcja bazy `odejmij_z_barku`.
import { nazwaZMarka, type PozycjaBarku } from './barek.ts';
import { potrzebneMl, potrzebneSzt, type Skladnik } from './braki.ts';
import type { RodzajDrinka } from './drink.ts';
import { mililitry } from './format.ts';

// Zapas na błąd zapisu liczb zmiennoprzecinkowych.
const TOLERANCJA = 1e-9;

export const KOMUNIKATY_ZUZYCIA = {
  przycisk: 'Przygotowałem — odejmij z barku',
  naglowek: 'Odejmowanie z barku',
  odejmij: 'Odejmij',
  anuluj: 'Anuluj',
  nicDoOdjecia: 'Nie ma czego odjąć z barku',
  zaktualizowano: 'Zaktualizowano barek',
  odjeto: 'Odjęto z barku ✓',
  blad: 'Nie udało się zaktualizować barku. Spróbuj ponownie',
} as const;

/** Zmiana jednej pozycji w barku. */
export interface Zmiana {
  /** Identyfikator pozycji w barku. */
  pozycja: string;
  /** Nazwa produktu z marką. */
  nazwa: string;
  /** Prawda: pozycja liczona w sztukach; fałsz: butelka ze stanem w %. */
  sztuki: boolean;
  /** Liczba sztuk albo stan w % przed odjęciem. */
  przed: number;
  /** Po odjęciu; 0 oznacza, że pozycja znika z barku (DEC-16). */
  po: number;
  /** Ile ubywa z tej pozycji: sztuki albo mililitry. */
  ubywa: number;
}

export interface PlanZuzycia {
  zmiany: Zmiana[];
  /** Nazwy rodzajów składników, których nie ma w barku. */
  brakujace: string[];
}

/** Najpierw niższy stan (przy sztukach mniej sztuk), potem mniejsza butelka i starsza pozycja. */
const odNajnizszego = (a: PozycjaBarku, b: PozycjaBarku) =>
  (a.liczbaSztuk ?? a.stan ?? 0) - (b.liczbaSztuk ?? b.stan ?? 0) ||
  (a.pojemnoscMl ?? 0) - (b.pojemnoscMl ?? 0) ||
  a.dodano.localeCompare(b.dodano) ||
  a.id.localeCompare(b.id);

/** Rozdziela potrzebę jednego rodzaju na jego pozycje: każdą opróżnia, zanim sięgnie dalej. */
function zuzyjRodzaj(skladniki: Skladnik[], pozycje: PozycjaBarku[], rodzaj: string, osoby: number): Zmiana[] {
  // Tak samo jak przy brakach: gdy rodzaj leży w barku jako sztuki, liczą się tylko linijki
  // przepisu w „szt.” (DEC-24). Decyduje to, co zapisano w pozycji (F03-Z7).
  const sztuki = pozycje.some((p) => p.liczbaSztuk !== null);
  // Sztuki ubywają w całości: potrzebę zaokrąglamy w górę.
  let potrzeba = sztuki
    ? Math.ceil(potrzebneSzt(skladniki, rodzaj, osoby) - TOLERANCJA)
    : potrzebneMl(skladniki, rodzaj, osoby);

  const zmiany: Zmiana[] = [];
  for (const pozycja of pozycje.filter((p) => (p.liczbaSztuk !== null) === sztuki).sort(odNajnizszego)) {
    if (potrzeba <= TOLERANCJA) break;
    const pojemnosc = pozycja.pojemnoscMl ?? 0;
    const przed = (sztuki ? pozycja.liczbaSztuk : pozycja.stan) ?? 0;
    const jest = sztuki ? przed : (pojemnosc * przed) / 100;
    const wszystko = potrzeba >= jest - TOLERANCJA;
    const ubywa = wszystko ? jest : potrzeba;
    // Gdy coś zostaje w butelce, stan zaokrąglamy do pełnych %, ale nigdy do 0.
    const po = wszystko
      ? 0
      : sztuki
        ? przed - ubywa
        : Math.max(1, Math.round(((jest - ubywa) / pojemnosc) * 100 + TOLERANCJA));
    zmiany.push({ pozycja: pozycja.id, nazwa: nazwaZMarka(pozycja), sztuki, przed, po, ubywa });
    potrzeba -= ubywa;
  }
  return zmiany;
}

/** Co odjąć z barku po przygotowaniu drinka na podaną liczbę osób. */
export function planZuzycia(
  { skladniki, rodzaje }: { skladniki: Skladnik[]; rodzaje: Record<string, Pick<RodzajDrinka, 'nazwa'>> },
  barek: PozycjaBarku[],
  osoby: number,
): PlanZuzycia {
  const plan: PlanZuzycia = { zmiany: [], brakujace: [] };
  for (const rodzaj of new Set(skladniki.map((s) => s.rodzaj))) {
    const pozycje = barek.filter((p) => p.rodzaj.klucz === rodzaj);
    if (pozycje.length === 0) plan.brakujace.push(rodzaje[rodzaj].nazwa);
    else plan.zmiany.push(...zuzyjRodzaj(skladniki, pozycje, rodzaj, osoby));
  }
  return plan;
}

/** Linijka podsumowania przed odjęciem. */
export function opisZmiany({ nazwa, sztuki, przed, po, ubywa }: Zmiana): string {
  const ile = sztuki ? `${ubywa} szt.` : mililitry(ubywa);
  const skutek =
    po === 0
      ? 'zużyty w całości — zniknie z barku'
      : sztuki
        ? `${przed} szt. → ${po} szt.`
        : `stan ${przed}% → ${po}%`;
  return `${nazwa}: −${ile} (${skutek})`;
}

export const opisBraku = (nazwa: string) => `${nazwa}: nie było w barku`;
