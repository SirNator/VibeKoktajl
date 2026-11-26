// Decyduje, co pokazać na ekranie startowym: wszystko w porządku albo jaki jest problem z konfiguracją.
import {
  KOMUNIKAT_BRAK_POLACZENIA,
  ZMIENNE_APLIKACJI,
  brakujaceZmienne,
  publiczneZmienneZNiedozwolonymKluczem,
  type Srodowisko,
} from '../domena/konfiguracja.ts';
import { sprawdzPolaczenie } from './polaczenie.ts';

/** Zwraca komunikat dla użytkownika albo null, gdy aplikacja jest gotowa. */
export async function komunikatStartowy(
  srodowisko: Srodowisko,
  polacz: typeof sprawdzPolaczenie = sprawdzPolaczenie,
): Promise<string | null> {
  const braki = brakujaceZmienne(srodowisko, ZMIENNE_APLIKACJI);
  if (braki.length > 0) {
    return `Brakuje ustawień w pliku .env: ${braki.join(', ')}. Uzupełnij je i uruchom aplikację ponownie.`;
  }

  const zle = publiczneZmienneZNiedozwolonymKluczem(srodowisko);
  if (zle.length > 0) {
    return `W pliku .env publiczna zmienna ma niedozwolony klucz: ${zle.join(', ')}. Wpisz tam klucz publiczny (zaczyna się od sb_publishable_).`;
  }

  const polaczono = await polacz(
    srodowisko.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    srodowisko.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
  );
  return polaczono ? null : KOMUNIKAT_BRAK_POLACZENIA;
}
