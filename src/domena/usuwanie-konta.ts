// Usuwanie konta (karta F14): adres trasy, wyniki i komunikaty. Czysta logika, wspólna dla
// serwera i przeglądarki. Żaden komunikat ani adres nie zawiera nicku.

/** Trasa serwerowa; wywołuje ją tylko metoda DELETE z potwierdzeniem w treści zapytania. */
export const TRASA_USUWANIA_KONTA = '/api/konto';

export type WynikUsuwania = 'usuniete' | 'brak_sesji' | 'zly_nick' | 'blad';

export const KOMUNIKATY_USUWANIA = {
  ostrzezenie: 'Usuniemy Twoje konto, imię, barek i ustawienia. Tego nie da się cofnąć.',
  usuniete: 'Konto zostało usunięte',
  blad: 'Nie udało się usunąć konta. Spróbuj ponownie',
} as const;

/** Parametr adresu ekranu logowania po usunięciu konta (bez danych osobowych). */
export const PARAMETR_PO_USUNIECIU = { nazwa: 'konto', wartosc: 'usuniete' } as const;

/**
 * Nick z treści zapytania albo null. Przyjmujemy wyłącznie pole „nick”: próba wskazania
 * konta (np. identyfikatorem) odrzuca całe zapytanie.
 */
export function nickZZapytania(tresc: unknown): string | null {
  if (typeof tresc !== 'object' || tresc === null || Array.isArray(tresc)) return null;
  const pola = Object.keys(tresc);
  const { nick } = tresc as { nick?: unknown };
  return pola.length === 1 && typeof nick === 'string' ? nick : null;
}

/** Fałsz, gdy zapytanie wysłała strona spod innego adresu niż aplikacja. */
export function zTegoSamegoAdresu(naglowki: Headers, adresZapytania: string): boolean {
  const pochodzenie = naglowki.get('origin');
  // Przeglądarka dodaje ten nagłówek do każdego zapytania DELETE; bez niego i tak decyduje sesja.
  if (pochodzenie === null) return true;
  const gospodarz = naglowki.get('x-forwarded-host') ?? naglowki.get('host') ?? new URL(adresZapytania).host;
  try {
    return new URL(pochodzenie).host === gospodarz;
  } catch {
    return false;
  }
}
