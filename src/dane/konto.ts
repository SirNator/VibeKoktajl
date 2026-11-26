// Rejestracja, logowanie i wylogowanie przez usługę logowania. Hasło idzie z przeglądarki prosto
// do usługi (D-A1): nasz serwer go nie widzi, a aplikacja nigdzie go nie zapisuje.
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  KOMUNIKATY,
  adresTechniczny,
  bladZUslugi,
  bledyLogowania,
  bledyRejestracji,
  type BledyKonta,
  type DaneLogowania,
  type DaneRejestracji,
} from '../domena/konto.ts';

export type WynikKonta = { ok: true } | { ok: false; bledy: BledyKonta };

const porazka = (bledy: BledyKonta): WynikKonta => ({ ok: false, bledy });
const maBledy = (bledy: BledyKonta) => Object.keys(bledy).length > 0;

export async function zarejestruj(supabase: SupabaseClient, dane: DaneRejestracji): Promise<WynikKonta> {
  const bledy = bledyRejestracji(dane);
  if (maBledy(bledy)) return porazka(bledy);

  try {
    const { data, error } = await supabase.auth.signUp({
      email: adresTechniczny(dane.nick),
      password: dane.haslo,
    });
    if (error) return porazka(bladZUslugi(error));
    // Bez sesji oznaczałoby włączone potwierdzanie e-maila, czyli błędne ustawienia usługi.
    return data.session ? { ok: true } : porazka({ formularz: KOMUNIKATY.nieUdaloSie });
  } catch {
    return porazka({ formularz: KOMUNIKATY.nieUdaloSie });
  }
}

export async function zaloguj(supabase: SupabaseClient, dane: DaneLogowania): Promise<WynikKonta> {
  const bledy = bledyLogowania(dane);
  if (maBledy(bledy)) return porazka(bledy);

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: adresTechniczny(dane.nick),
      password: dane.haslo,
    });
    return error ? porazka(bladZUslugi(error)) : { ok: true };
  } catch {
    return porazka({ formularz: KOMUNIKATY.nieUdaloSie });
  }
}

/**
 * Wylogowuje tylko to urządzenie: na pozostałych sesja trwa dalej.
 * Sesja znika z urządzenia także bez sieci, więc nie ma tu nic do zgłaszania użytkownikowi.
 */
export async function wyloguj(supabase: SupabaseClient): Promise<void> {
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // Po powrocie na ekran logowania serwer i tak sprawdzi sesję.
  }
}
