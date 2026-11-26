// Polecenie: npm run dane:startowe
import { ZMIENNE_DANYCH_STARTOWYCH } from '../src/domena/konfiguracja.ts';
import { KONTA_TESTOWE, PRODUKTY, PRZEPISY } from './dane-startowe/dane.ts';
import { zaladujDaneStartowe } from './dane-startowe/zaladuj.ts';
import { BladSkryptu, klient, wymagajSrodowiska } from './wspolne.ts';

try {
  const env = wymagajSrodowiska(ZMIENNE_DANYCH_STARTOWYCH);
  await zaladujDaneStartowe(klient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY), env);
  console.log(
    `Dane startowe załadowane. Konta testowe: ${KONTA_TESTOWE.length}, ` +
      `produkty: ${PRODUKTY.length}, przepisy: ${PRZEPISY.length}.`,
  );
} catch (blad) {
  console.error(blad instanceof BladSkryptu ? blad.message : 'Nieoczekiwany błąd ładowania danych startowych.');
  process.exitCode = 1;
}
