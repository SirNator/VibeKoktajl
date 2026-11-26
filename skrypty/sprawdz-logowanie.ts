// Polecenie: npm run sprawdz:logowanie
// Odczytuje (nie zmienia) ustawienia logowania projektu i porównuje z oczekiwanymi.
import { KOMUNIKAT_BRAK_POLACZENIA, ZMIENNE_APLIKACJI } from '../src/domena/konfiguracja.ts';
import { problemyUstawienLogowania } from '../src/domena/ustawienia-logowania.ts';
import { BladSkryptu, wymagajSrodowiska } from './wspolne.ts';

try {
  const env = wymagajSrodowiska(ZMIENNE_APLIKACJI);
  const odpowiedz = await fetch(new URL('/auth/v1/settings', env.NEXT_PUBLIC_SUPABASE_URL), {
    headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!odpowiedz?.ok) throw new BladSkryptu(KOMUNIKAT_BRAK_POLACZENIA);

  const problemy = problemyUstawienLogowania(await odpowiedz.json());
  if (problemy.length === 0) {
    console.log('Ustawienia logowania są poprawne: tylko e-mail, bez potwierdzania adresu.');
    console.log('Minimalnej długości hasła (8) to polecenie nie widzi; sprawdza ją F01.');
  } else {
    console.error(problemy.join('\n'));
    process.exitCode = 1;
  }
} catch (blad) {
  console.error(blad instanceof BladSkryptu ? blad.message : 'Nieoczekiwany błąd sprawdzania ustawień.');
  process.exitCode = 1;
}
