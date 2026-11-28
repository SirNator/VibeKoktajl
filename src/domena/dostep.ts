// Kto może zobaczyć który adres. Domyślnie brak dostępu: publiczne są tylko adresy z listy,
// więc ekrany z kolejnych kart są chronione bez dopisywania ich tutaj.
import { TRASA_USUWANIA_KONTA } from './usuwanie-konta.ts';

export const EKRAN_LOGOWANIA = '/';
export const EKRAN_PO_ZALOGOWANIU = '/powitanie';
export const EKRAN_BARKU = '/barek';
/** Z kluczem produktu z katalogu. */
export const EKRAN_PRODUKTU = '/produkt';
export const EKRAN_OKAZJI = '/okazja';
export const EKRAN_PROPOZYCJI = '/propozycje';
/** Bez klucza przepisu: ostatnio oglądany drink. */
export const EKRAN_DRINKA = '/drink';
/** Ostatni wybrany drink i lista zakupów. */
export const EKRAN_WYBORU = '/wybor';
export const EKRAN_KONTA = '/konto';
export const EKRAN_O_DANYCH = '/dane';

const PUBLICZNE = new Set<string>([EKRAN_LOGOWANIA, EKRAN_O_DANYCH]);

// Nie są publiczne: same sprawdzają sesję i niezalogowanemu odpowiadają kodem 401,
// więc przeglądarka odróżnia brak sesji od nieudanej operacji.
const Z_WLASNA_KONTROLA = new Set<string>([TRASA_USUWANIA_KONTA]);

/** Dokąd odesłać odwiedzającego albo null, gdy może zostać pod tym adresem. */
export function przekierowanie(sciezka: string, zalogowany: boolean): string | null {
  if (zalogowany) return sciezka === EKRAN_LOGOWANIA ? EKRAN_PO_ZALOGOWANIU : null;
  return PUBLICZNE.has(sciezka) || Z_WLASNA_KONTROLA.has(sciezka) ? null : EKRAN_LOGOWANIA;
}
