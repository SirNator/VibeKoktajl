// Połączenie z usługą w przeglądarce: tylko klucz publiczny, sesja w ciasteczkach.
// Przedrostek klucza sprawdza next.config.ts, zanim Next wstawi go do kodu przeglądarki.
import { createBrowserClient } from '@supabase/ssr';

export function klientPrzegladarki() {
  // Pełne nazwy zmiennych są potrzebne: Next podstawia wartości podczas budowania.
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
    {
      // Odpowiedzi z danymi barku i profilu nie zostają w pamięci podręcznej przeglądarki (F13-KA5).
      global: { fetch: (adres, opcje) => fetch(adres, { ...opcje, cache: 'no-store' }) },
    },
  );
}
