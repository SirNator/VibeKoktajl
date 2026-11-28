// Połączenie z kluczem o pełnych uprawnieniach (omija reguły bazy). Tylko po stronie serwera:
// „server-only” przerywa budowanie, gdyby ten plik trafił do kodu przeglądarki (N3).
// Do tego folderu sięga wyłącznie trasa usuwania konta (karta F14).
import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/** Null, gdy na serwerze brakuje adresu usługi albo klucza. */
export function klientPelnychUprawnien(): SupabaseClient | null {
  const adres = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const klucz = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!adres || !klucz) return null;
  return createClient(adres, klucz, { auth: { persistSession: false, autoRefreshToken: false } });
}
