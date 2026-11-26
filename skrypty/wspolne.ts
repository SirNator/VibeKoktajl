// Wspólne dla skryptów i testów bazy: wczytanie .env i połączenie z projektem deweloperskim.
// Wartości zmiennych nigdy nie są wypisywane.
import { fileURLToPath } from 'node:url';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  brakujaceZmienne,
  publiczneZmienneZNiedozwolonymKluczem,
} from '../src/domena/konfiguracja.ts';

/** Błąd, którego komunikat można bezpiecznie pokazać (bez kluczy i danych kont). */
export class BladSkryptu extends Error {}

function wczytajPlikEnv(): void {
  try {
    process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
  } catch (blad) {
    // Brak pliku: za chwilę zgłosimy, których zmiennych brakuje.
    if ((blad as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw new BladSkryptu('Nie można odczytać pliku .env');
    }
  }
}

export function wymagajSrodowiska<N extends string>(nazwy: readonly N[]): Record<N, string> {
  wczytajPlikEnv();

  const braki = brakujaceZmienne(process.env, nazwy);
  if (braki.length > 0) {
    throw new BladSkryptu(`Brakuje ustawień w pliku .env: ${braki.join(', ')}`);
  }
  const zle = publiczneZmienneZNiedozwolonymKluczem(process.env);
  if (zle.length > 0) {
    throw new BladSkryptu(
      `Publiczna zmienna ma niedozwolony klucz (dozwolony zaczyna się od sb_publishable_): ${zle.join(', ')}`,
    );
  }
  if ((nazwy as readonly string[]).includes('SRODOWISKO') && process.env.SRODOWISKO!.trim() !== 'dev') {
    throw new BladSkryptu('To polecenie działa tylko na projekcie deweloperskim (SRODOWISKO=dev).');
  }

  return Object.fromEntries(nazwy.map((nazwa) => [nazwa, process.env[nazwa]!.trim()])) as Record<N, string>;
}

/** Klient bez zapamiętywania sesji (skrypty i testy). */
export function klient(adres: string, klucz: string): SupabaseClient {
  return createClient(adres, klucz, { auth: { persistSession: false, autoRefreshToken: false } });
}
