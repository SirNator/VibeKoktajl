// Połączenie dla poleceń właściciela, które działają także na produkcji (D-A7): import i zmiana
// hasła. Wartości kluczy nie są wypisywane.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { ZMIENNE_SKRYPTOW, brakujaceZmienne } from '../src/domena/konfiguracja.ts';
import { PLIK_SRODOWISKA, odmowaSrodowiska, type Tryb } from './import/srodowisko.ts';
import { BladSkryptu, klient } from './wspolne.ts';

function plikEnv(tryb: Tryb): Record<string, string | undefined> | null {
  const sciezka = fileURLToPath(new URL(`../${PLIK_SRODOWISKA[tryb]}`, import.meta.url));
  return existsSync(sciezka) ? parseEnv(readFileSync(sciezka, 'utf8')) : null;
}

/** Ustawienia tylko z pliku wybranego środowiska, więc zmienne z terminala ich nie podmienią. */
export function polaczenie(tryb: Tryb) {
  const zmienne = plikEnv(tryb);
  if (!zmienne) throw new BladSkryptu(`Brak pliku ${PLIK_SRODOWISKA[tryb]} (wzór: .env.example).`);
  const braki = brakujaceZmienne(zmienne, ZMIENNE_SKRYPTOW);
  if (braki.length > 0) {
    throw new BladSkryptu(`Brakuje ustawień w pliku ${PLIK_SRODOWISKA[tryb]}: ${braki.join(', ')}`);
  }
  const adres = zmienne.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const drugi = plikEnv(tryb === 'dev' ? 'prod' : 'dev')?.NEXT_PUBLIC_SUPABASE_URL;
  const odmowa = odmowaSrodowiska(tryb, zmienne.SRODOWISKO, adres, drugi);
  if (odmowa) throw new BladSkryptu(odmowa);
  return {
    adres,
    baza: klient(adres, zmienne.SUPABASE_SECRET_KEY!.trim()),
    kluczPubliczny: zmienne.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
  };
}
