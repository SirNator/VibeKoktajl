// Decyduje, co pokazać na ekranie startowym: wszystko w porządku albo jaki jest problem z konfiguracją.
import {
  KOMUNIKAT_BRAK_POLACZENIA,
  ZMIENNE_APLIKACJI,
  brakujaceZmienne,
  publiczneZmienneZKluczemSecret,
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

  const zle = publiczneZmienneZKluczemSecret(srodowisko);
  if (zle.length > 0) {
    return `W pliku .env klucz z pełnymi uprawnieniami jest w publicznej zmiennej: ${zle.join(', ')}. Wpisz tam klucz publiczny.`;
  }

  const polaczono = await polacz(
    srodowisko.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    srodowisko.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
  );
  return polaczono ? null : KOMUNIKAT_BRAK_POLACZENIA;
}
