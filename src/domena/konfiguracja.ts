// Nazwy zmiennych środowiskowych i ich sprawdzanie. Czysta logika: bez bazy i bez przeglądarki.
// Funkcje zwracają wyłącznie NAZWY zmiennych, nigdy ich wartości.

export const ZMIENNE_APLIKACJI = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
] as const;

export const ZMIENNE_SKRYPTOW = ['SRODOWISKO', ...ZMIENNE_APLIKACJI, 'SUPABASE_SECRET_KEY'] as const;

export const ZMIENNE_DANYCH_STARTOWYCH = [...ZMIENNE_SKRYPTOW, 'TESTER_A_HASLO', 'TESTER_B_HASLO'] as const;

export const KOMUNIKAT_BRAK_POLACZENIA = 'Nie można połączyć się z bazą danych';

export type Srodowisko = Record<string, string | undefined>;

export function brakujaceZmienne(srodowisko: Srodowisko, nazwy: readonly string[]): string[] {
  return nazwy.filter((nazwa) => !srodowisko[nazwa]?.trim());
}

// Zmienne NEXT_PUBLIC_ mogą trafić do przeglądarki, więc nie wolno w nich trzymać klucza secret.
export function publiczneZmienneZKluczemSecret(srodowisko: Srodowisko): string[] {
  return Object.keys(srodowisko).filter(
    (nazwa) => nazwa.startsWith('NEXT_PUBLIC_') && srodowisko[nazwa]?.trim().startsWith('sb_secret_'),
  );
}
