// Wybór drinka (karta F12): jeden aktualny wybór na konto (A19). Czyj to wybór, wynika
// z sesji; pilnują tego reguły w bazie (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { DaneDrinka, Wersja } from '../domena/drink.ts';
import { odczytajDrinka } from './drink.ts';

export interface Wybor {
  drink: DaneDrinka;
  osoby: number;
  wersja: Wersja;
}

/** `wybor: null` oznacza, że to konto nie wybrało jeszcze drinka. */
export type OdczytWyboru = { ok: true; wybor: Wybor | null } | { ok: false };

interface WierszWyboru {
  liczba_osob: number;
  wersja_produktow: Wersja;
  przepisy: { klucz: string };
}

export async function odczytajWybor(supabase: SupabaseClient): Promise<OdczytWyboru> {
  // Bez filtra po koncie: reguły bazy pokazują tylko własny wiersz.
  const odpowiedz = await supabase
    .from('wybory_drinka')
    .select('liczba_osob, wersja_produktow, przepisy ( klucz )')
    .maybeSingle();
  if (odpowiedz.error) return { ok: false };
  if (!odpowiedz.data) return { ok: true, wybor: null };

  // Klient bez wygenerowanych typów nie wie, że przepis jest pojedynczym rekordem.
  const wiersz = odpowiedz.data as unknown as WierszWyboru;
  const odczyt = await odczytajDrinka(supabase, wiersz.przepisy.klucz);
  if (!odczyt.ok) return { ok: false };
  const wybor = odczyt.drink && { drink: odczyt.drink, osoby: wiersz.liczba_osob, wersja: wiersz.wersja_produktow };
  return { ok: true, wybor };
}

/**
 * Zastępuje wybór nowym. Właściciela nadaje baza z sesji. „now” to dla bazy chwila zapisu, więc
 * data nie zależy od zegara urządzenia. Fałsz: nie zapisano.
 */
export async function zapiszWybor(
  supabase: SupabaseClient,
  przepisId: string,
  osoby: number,
  wersja: Wersja,
): Promise<boolean> {
  try {
    const { error } = await supabase.from('wybory_drinka').upsert(
      {
        przepis_id: przepisId,
        liczba_osob: osoby,
        wersja_produktow: wersja,
        // Nowy wybór: z barku nic jeszcze nie odjęto (F16).
        odjeto_z_barku: false,
        data: 'now',
      },
      { onConflict: 'wlasciciel' },
    );
    return !error;
  } catch {
    return false;
  }
}
