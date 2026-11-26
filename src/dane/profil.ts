// Odczyt i zapis profilu zalogowanego użytkownika. Czyj to profil, wynika z sesji; pilnuje tego baza.
import type { SupabaseClient } from '@supabase/supabase-js';
import { KOMUNIKATY } from '../domena/konto.ts';
import { KOMUNIKATY_PROFILU, bladImienia } from '../domena/profil.ts';

/** `imie: null` oznacza brak profilu. Błąd odczytu to co innego: nie wolno wtedy pytać o imię od nowa. */
export type OdczytProfilu = { ok: true; imie: string | null } | { ok: false };

export async function odczytajImie(supabase: SupabaseClient): Promise<OdczytProfilu> {
  // Bez filtra po koncie: reguły bazy pokazują tylko własny wiersz.
  const { data, error } = await supabase.from('profile').select('imie').maybeSingle();
  if (error) return { ok: false };
  return { ok: true, imie: (data?.imie as string | undefined) ?? null };
}

export type ZapisImienia = { ok: true; imie: string } | { ok: false; blad: string };

export async function zapiszImie(supabase: SupabaseClient, imie: string): Promise<ZapisImienia> {
  const blad = bladImienia(imie);
  if (blad) return { ok: false, blad };

  try {
    // Identyfikatora konta nie wysyłamy: baza bierze go z sesji. Drugi zapis zmienia ten sam profil.
    const odpowiedz = await supabase
      .from('profile')
      .upsert({ imie: imie.trim() }, { onConflict: 'id' })
      .select('imie')
      .single();
    if (odpowiedz.error) {
      // Status 0: zapytanie w ogóle nie dotarło do usługi.
      return { ok: false, blad: odpowiedz.status === 0 ? KOMUNIKATY.brakSieci : KOMUNIKATY_PROFILU.bladZapisu };
    }
    // Pokazujemy to, co zapisała baza.
    return { ok: true, imie: odpowiedz.data.imie as string };
  } catch {
    return { ok: false, blad: KOMUNIKATY_PROFILU.bladZapisu };
  }
}
