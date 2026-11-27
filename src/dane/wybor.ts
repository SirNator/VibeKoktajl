// Wybór drinka (karta F12): jeden aktualny wybór na konto (A19). Czyj to wybór, wynika
// z sesji; pilnują tego reguły w bazie (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { DaneDrinka, Wersja } from '../domena/drink.ts';
import { odczytajDrinka } from './drink.ts';

export interface Wybor {
  drink: DaneDrinka;
  osoby: number;
  wersja: Wersja;
  /** Chwila wyboru w zapisie bazy; odróżnia ten wybór od następnego. */
  data: string;
  /** Czy z barku odjęto już zużyte ilości (F16). */
  odjetoZBarku: boolean;
}

/** `wybor: null` oznacza, że to konto nie wybrało jeszcze drinka. */
export type OdczytWyboru = { ok: true; wybor: Wybor | null } | { ok: false };

interface WierszWyboru {
  liczba_osob: number;
  wersja_produktow: Wersja;
  data: string;
  odjeto_z_barku: boolean;
  przepisy: { klucz: string };
}

export async function odczytajWybor(supabase: SupabaseClient): Promise<OdczytWyboru> {
  // Bez filtra po koncie: reguły bazy pokazują tylko własny wiersz.
  const odpowiedz = await supabase
    .from('wybory_drinka')
    .select('liczba_osob, wersja_produktow, data, odjeto_z_barku, przepisy ( klucz )')
    .maybeSingle();
  if (odpowiedz.error) return { ok: false };
  if (!odpowiedz.data) return { ok: true, wybor: null };

  // Klient bez wygenerowanych typów nie wie, że przepis jest pojedynczym rekordem.
  const wiersz = odpowiedz.data as unknown as WierszWyboru;
  const odczyt = await odczytajDrinka(supabase, wiersz.przepisy.klucz);
  if (!odczyt.ok) return { ok: false };
  const wybor = odczyt.drink && {
    drink: odczyt.drink,
    osoby: wiersz.liczba_osob,
    wersja: wiersz.wersja_produktow,
    data: wiersz.data,
    odjetoZBarku: wiersz.odjeto_z_barku,
  };
  return { ok: true, wybor };
}

/** `false`: usługa nie przyjęła zapisu; „brak_sieci”: zapytanie w ogóle do niej nie dotarło. */
export type ZapisWyboru = boolean | 'brak_sieci';

/**
 * Zastępuje wybór nowym. Właściciela nadaje baza z sesji. „now” to dla bazy chwila zapisu, więc
 * data nie zależy od zegara urządzenia.
 */
export async function zapiszWybor(
  supabase: SupabaseClient,
  przepisId: string,
  osoby: number,
  wersja: Wersja,
): Promise<ZapisWyboru> {
  try {
    const { error, status } = await supabase.from('wybory_drinka').upsert(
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
    if (!error) return true;
    return status === 0 ? 'brak_sieci' : false;
  } catch {
    return false;
  }
}
