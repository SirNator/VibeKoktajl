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

// Zmienne NEXT_PUBLIC_ mogą trafić do przeglądarki. W żadnej nie wolno trzymać klucza secret,
// a zmienna klucza publicznego przyjmuje wyłącznie klucz publishable. Dzięki temu nie przejdzie
// też stary klucz service_role (JWT) ani żaden inny nieznany format.
export function publiczneZmienneZNiedozwolonymKluczem(srodowisko: Srodowisko): string[] {
  return Object.keys(srodowisko).filter((nazwa) => {
    const wartosc = srodowisko[nazwa]?.trim();
    // Pustą zmienną zgłasza brakujaceZmienne.
    if (!nazwa.startsWith('NEXT_PUBLIC_') || !wartosc) return false;
    if (nazwa === 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') return !wartosc.startsWith('sb_publishable_');
    return wartosc.startsWith('sb_secret_');
  });
}
