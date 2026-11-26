// Na który projekt trafi import (D-A7). Czysta logika, bez plików: wartości kluczy nie są wypisywane.

export type Tryb = 'dev' | 'prod';

export const PLIK_SRODOWISKA: Record<Tryb, string> = { dev: '.env', prod: '.env.production' };

const ujednolic = (adres: string) => adres.trim().toLowerCase().replace(/\/+$/, '');

/**
 * Zwraca powód odmowy albo null. `adresDrugiego` to adres z pliku drugiego środowiska,
 * jeśli taki plik istnieje.
 */
export function odmowaSrodowiska(
  tryb: Tryb,
  srodowisko: string | undefined,
  adres: string,
  adresDrugiego: string | undefined,
): string | null {
  const plik = PLIK_SRODOWISKA[tryb];
  if (srodowisko?.trim() !== tryb) {
    return `W pliku ${plik} ustawienie SRODOWISKO musi mieć wartość ${tryb}.`;
  }
  if (adresDrugiego?.trim() && ujednolic(adres) === ujednolic(adresDrugiego)) {
    return 'Plik deweloperski i produkcyjny wskazują ten sam adres projektu. Popraw jeden z nich.';
  }
  return null;
}

export const SLOWO_POTWIERDZENIA: Record<Tryb, string> = { dev: 'TAK', prod: 'PRODUKCJA' };

/** Na bazie deweloperskiej wielkość liter nie ma znaczenia; na produkcji słowo musi być dokładne. */
export function potwierdza(tryb: Tryb, odpowiedz: string): boolean {
  const wpisane = odpowiedz.trim();
  return (tryb === 'dev' ? wpisane.toUpperCase() : wpisane) === SLOWO_POTWIERDZENIA[tryb];
}
