'use client';

// Wybory z ekranu okazji zostają w pamięci karty przeglądarki przy przechodzeniu między
// ekranami (karta F08). Nie trafiają na serwer; logowanie i wylogowanie je czyszczą, żeby
// kolejna osoba przy tym urządzeniu nie zobaczyła cudzego opisu.
import { useMemo, useSyncExternalStore } from 'react';
import { EKRAN_PROPOZYCJI } from '../domena/dostep.ts';
import { BEZ_WYBORU, oczyscKryteria, type Kryteria } from '../domena/wybory.ts';

const KLUCZ = 'vibekoktajl:wybory';

export interface Pamiec {
  wybory: Kryteria;
  /** Ostatni uruchomiony dobór: adres ekranu propozycji i opis, którego w adresie nie ma. */
  wyslane: { adres: string; opis: string } | null;
  /** Ostatnio oglądany drink (karta F10). */
  drink?: { klucz: string; osoby: number };
}

// Kopia na wypadek, gdyby przeglądarka nie pozwalała zapisywać.
let kopia: string | null = null;
const sluchacze = new Set<() => void>();

function odczytajZapis(): string {
  if (kopia === null) {
    try {
      kopia = sessionStorage.getItem(KLUCZ) ?? '';
    } catch {
      kopia = '';
    }
  }
  return kopia;
}

function zapisz(zapis: string) {
  kopia = zapis;
  try {
    if (zapis) sessionStorage.setItem(KLUCZ, zapis);
    else sessionStorage.removeItem(KLUCZ);
  } catch {
    // Zostaje kopia w pamięci strony.
  }
  for (const sluchacz of sluchacze) sluchacz();
}

function rozpakuj(zapis: string): Pamiec {
  try {
    const dane = JSON.parse(zapis) as Partial<Pamiec>;
    const { adres, opis } = dane.wyslane ?? {};
    // Przywracamy tylko adres ekranu propozycji z liczbą osób, nigdy inny.
    const poprawne = typeof adres === 'string' && adres.startsWith(`${EKRAN_PROPOZYCJI}?`) && adres.includes('osoby=');
    const { klucz, osoby } = dane.drink ?? {};
    // Z klucza powstaje adres, więc przyjmujemy tylko znaki kluczy z treści.
    const drink =
      typeof klucz === 'string' && /^[a-z0-9-]+$/.test(klucz)
        ? { klucz, osoby: oczyscKryteria({ osoby }).osoby }
        : null;
    return {
      wybory: oczyscKryteria(dane.wybory ?? {}),
      wyslane: poprawne && typeof opis === 'string' ? { adres, opis } : null,
      ...(drink && { drink }),
    };
  } catch {
    return { wybory: BEZ_WYBORU, wyslane: null };
  }
}

export const odczytajPamiec = (): Pamiec => rozpakuj(odczytajZapis());
export const zapiszPamiec = (pamiec: Pamiec) => zapisz(JSON.stringify(pamiec));
export const wyczyscWybory = () => zapisz('');
export const zapamietajDrinka = (drink: NonNullable<Pamiec['drink']>) =>
  zapiszPamiec({ ...odczytajPamiec(), drink });

/** Liczba osób z ostatniego uruchomionego doboru albo null, gdy go nie było. */
export function osobyZDoboru(pamiec: Pamiec | null): number | null {
  const parametry = pamiec?.wyslane?.adres.split('?')[1];
  if (parametry === undefined) return null;
  return oczyscKryteria({ osoby: new URLSearchParams(parametry).get('osoby') }).osoby;
}

function subskrybuj(sluchacz: () => void) {
  sluchacze.add(sluchacz);
  return () => void sluchacze.delete(sluchacz);
}

/** Null, dopóki kod nie działa w przeglądarce: serwer nie zna zapisanych wyborów. */
export function usePamiec(): Pamiec | null {
  const zapis = useSyncExternalStore(subskrybuj, odczytajZapis, () => null);
  return useMemo(() => (zapis === null ? null : rozpakuj(zapis)), [zapis]);
}
