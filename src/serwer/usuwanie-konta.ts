// Trwałe usunięcie konta zalogowanego użytkownika (karta F14, N4).
// O tym, które konto znika, decyduje wyłącznie sesja logowania. Nick z potwierdzenia tylko
// porównujemy z nickiem z sesji. Usuwamy samo konto w usłudze logowania, a profil, barek,
// ustawienia i wybór kasuje baza w tej samej operacji („on delete cascade”): wszystko albo nic.
// Niczego nie zapisujemy w logach.
import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { nickZAdresu, nickZgodny } from '../domena/konto.ts';
import type { WynikUsuwania } from '../domena/usuwanie-konta.ts';

/** Odpowiedzi usługi, które znaczą „ta sesja nie jest ważna”; inne błędy to kłopot z usługą. */
const STATUSY_BEZ_SESJI = new Set([400, 401, 403, 404]);

export async function usunKonto(
  sesja: SupabaseClient,
  pelneUprawnienia: () => SupabaseClient | null,
  wpisanyNick: string,
): Promise<WynikUsuwania> {
  try {
    // getUser pyta usługę logowania, więc nie wystarczy podrobione ciasteczko.
    const { data, error } = await sesja.auth.getUser();
    if (error) {
      const bezSesji = error.name === 'AuthSessionMissingError' || STATUSY_BEZ_SESJI.has(error.status ?? 0);
      return bezSesji ? 'brak_sesji' : 'blad';
    }
    if (!data.user) return 'brak_sesji';
    if (!nickZgodny(wpisanyNick, nickZAdresu(data.user.email))) return 'zly_nick';

    const admin = pelneUprawnienia();
    if (!admin) return 'blad';
    // false: usunięcie trwałe, nie samo ukrycie konta.
    const usuniecie = await admin.auth.admin.deleteUser(data.user.id, false);
    // Konta już nie ma (np. usunięte przed chwilą w drugiej karcie): cel jest osiągnięty.
    if (usuniecie.error && usuniecie.error.code !== 'user_not_found') return 'blad';
  } catch {
    return 'blad';
  }

  try {
    // Kasuje ciasteczka sesji. Konta już nie ma, więc błąd tutaj niczego nie zmienia.
    await sesja.auth.signOut({ scope: 'local' });
  } catch {
    // Sesji usuniętego konta serwer i tak nie przyjmie.
  }
  return 'usuniete';
}
