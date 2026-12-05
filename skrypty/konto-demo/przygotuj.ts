// Wspólne dla kont przygotowywanych poleceniem (konto demo, konta recenzentów):
// założenie albo odświeżenie konta i odtworzenie jego barku od zera. Tylko projekt deweloperski.
// Komunikaty nie zawierają nicku ani imienia (dane osobowe).
import type { SupabaseClient } from '@supabase/supabase-js';
import { wszystkieKonta } from '../dane-startowe/zaladuj.ts';
import { BladSkryptu } from '../wspolne.ts';

export interface PozycjaBarku {
  produkt: string;
  pojemnosc_ml: number | null;
  liczba_sztuk: number | null;
  stan: number | null;
}

interface Odpowiedz {
  data?: unknown;
  error: { code?: string } | null;
}

// Komunikat zawiera tylko etap i kod błędu: treść błędu usługi mogłaby zdradzić dane.
function sprawdz(odpowiedz: Odpowiedz, etap: string): void {
  if (odpowiedz.error) {
    throw new BladSkryptu(`Błąd na etapie „${etap}” (kod: ${odpowiedz.error.code ?? 'brak'})`);
  }
}

/** Identyfikatory produktów z katalogu; błąd, gdy któregoś brakuje (katalog wgrywa import F03). */
export async function idProduktow(admin: SupabaseClient, barek: readonly PozycjaBarku[]): Promise<Map<string, string>> {
  const klucze = barek.map((pozycja) => pozycja.produkt);
  const produkty = await admin.from('produkty').select('id, klucz').in('klucz', klucze);
  sprawdz(produkty, 'odczyt: produkty');
  const id = new Map((produkty.data ?? []).map((w: { id: string; klucz: string }) => [w.klucz, w.id]));
  const brak = klucze.find((klucz) => !id.has(klucz));
  if (brak) {
    throw new BladSkryptu(
      `W katalogu brakuje produktu „${brak}”. Najpierw uruchom import: npm run import:zapisz (patrz README).`,
    );
  }
  return id;
}

export interface KontoDoPrzygotowania {
  email: string;
  haslo: string;
  /** Imię w profilu; null = bez profilu, aplikacja zapyta o imię przy pierwszym wejściu. */
  imie: string | null;
  barek: readonly PozycjaBarku[];
  /**
   * Znacznik w app_metadata konta. Gdy podany, polecenie zakłada konto z tym znacznikiem
   * i odmawia zmiany istniejącego konta bez niego (np. założonego przez kogoś w aplikacji).
   */
  znacznik?: string;
  /** Nazwa konta w komunikatach, bez nicku (np. „konto recenzenta 1”). */
  opis: string;
}

const KLUCZ_ZNACZNIKA = 'konto_skryptu';

export async function przygotujKonto(
  admin: SupabaseClient,
  konto: KontoDoPrzygotowania,
  produkty: Map<string, string>,
): Promise<void> {
  const istniejace = (await wszystkieKonta(admin)).find((u) => u.email === konto.email);
  let id = istniejace?.id;

  if (istniejace) {
    if (konto.znacznik && istniejace.app_metadata?.[KLUCZ_ZNACZNIKA] !== konto.znacznik) {
      throw new BladSkryptu(
        `${konto.opis}: ten nick ma już konto, którego to polecenie nie zakładało. Wybierz w .env inny nick.`,
      );
    }
    // Hasło zawsze odpowiada temu z pliku .env.
    const { error } = await admin.auth.admin.updateUserById(istniejace.id, { password: konto.haslo });
    if (error) throw new BladSkryptu(`${konto.opis}: nie udało się ustawić hasła.`);
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email: konto.email,
      password: konto.haslo,
      email_confirm: true,
      ...(konto.znacznik ? { app_metadata: { [KLUCZ_ZNACZNIKA]: konto.znacznik } } : {}),
    });
    if (error) throw new BladSkryptu(`${konto.opis}: nie udało się założyć konta.`);
    id = data.user.id;
  }

  if (konto.imie === null) {
    sprawdz(await admin.from('profile').delete().eq('id', id), 'czyszczenie: profile');
  } else {
    sprawdz(await admin.from('profile').upsert({ id, imie: konto.imie }, { onConflict: 'id' }), 'profil');
  }

  // Czysty start: kasujemy tylko dane tego jednego konta (barek, ustawienia suwaków, wybrany drink).
  for (const tabela of ['pozycje_barku', 'ustawienia_drinka', 'wybory_drinka']) {
    sprawdz(await admin.from(tabela).delete().eq('wlasciciel', id), `czyszczenie: ${tabela}`);
  }
  sprawdz(
    await admin.from('pozycje_barku').insert(
      konto.barek.map(({ produkt, ...pozycja }) => ({
        ...pozycja,
        wlasciciel: id,
        produkt_id: produkty.get(produkt),
      })),
    ),
    'barek',
  );
}
