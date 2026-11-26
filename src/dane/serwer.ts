// Połączenie z usługą po stronie serwera, w imieniu zalogowanego użytkownika (klucz publiczny
// i sesja z ciasteczek). O dostępie do danych decyduje baza.
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { EKRAN_LOGOWANIA } from '../domena/dostep.ts';

export async function klientSerwera() {
  const magazyn = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
    {
      cookies: {
        getAll: () => magazyn.getAll(),
        setAll: (nowe) => {
          try {
            for (const { name, value, options } of nowe) magazyn.set(name, value, options);
          } catch {
            // Podczas wyświetlania strony ciasteczek zapisać nie można; odświeża je proxy.ts.
          }
        },
      },
    },
  );
}

/** Dla stron tylko dla zalogowanych: druga kontrola poza proxy.ts. */
export async function wymagajUzytkownika() {
  const supabase = await klientSerwera();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(EKRAN_LOGOWANIA);
  return data.user;
}
