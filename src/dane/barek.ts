// Odczyt i usuwanie pozycji barku zalogowanego użytkownika. Czyje to pozycje, wynika z sesji;
// pilnują tego reguły w bazie (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import { KOMUNIKATY_BARKU, type Kategoria, type PozycjaBarku } from '../domena/barek.ts';
import { KOMUNIKATY } from '../domena/konto.ts';

export type OdczytBarku = { ok: true; pozycje: PozycjaBarku[] } | { ok: false };

// Produkt wiążą z rodzajami trzy klucze obce, więc trzeba wskazać właściwy.
const KOLUMNY = `id, pojemnosc_ml, liczba_sztuk, stan, dodano,
  produkty ( nazwa, marka, wycofany,
    rodzaje_skladnikow!produkty_rodzaj_id_fkey ( klucz, nazwa, kategoria ) )`;

interface Wiersz {
  id: string;
  pojemnosc_ml: number | null;
  liczba_sztuk: number | null;
  stan: number | null;
  dodano: string;
  produkty: {
    nazwa: string;
    marka: string;
    wycofany: boolean;
    rodzaje_skladnikow: { klucz: string; nazwa: string; kategoria: Kategoria };
  };
}

export async function odczytajBarek(supabase: SupabaseClient): Promise<OdczytBarku> {
  // Bez filtra po koncie: reguły bazy pokazują tylko własne wiersze.
  const { data, error } = await supabase.from('pozycje_barku').select(KOLUMNY);
  if (error) return { ok: false };

  return {
    ok: true,
    // Klient bez wygenerowanych typów nie wie, że produkt i rodzaj to pojedyncze rekordy.
    pozycje: (data as unknown as Wiersz[]).map(({ produkty, ...wiersz }) => ({
      id: wiersz.id,
      nazwa: produkty.nazwa,
      marka: produkty.marka,
      wycofany: produkty.wycofany,
      rodzaj: produkty.rodzaje_skladnikow,
      pojemnoscMl: wiersz.pojemnosc_ml,
      liczbaSztuk: wiersz.liczba_sztuk,
      stan: wiersz.stan,
      dodano: wiersz.dodano,
    })),
  };
}

/** `usunieto: false` oznacza, że takiej pozycji w tym barku już nie było. */
export type UsunieciePozycji = { ok: true; usunieto: boolean } | { ok: false; blad: string };

export async function usunPozycje(supabase: SupabaseClient, id: string): Promise<UsunieciePozycji> {
  try {
    const odpowiedz = await supabase.from('pozycje_barku').delete().eq('id', id).select('id');
    if (odpowiedz.error) {
      // Status 0: zapytanie w ogóle nie dotarło do usługi.
      return { ok: false, blad: odpowiedz.status === 0 ? KOMUNIKATY.brakSieci : KOMUNIKATY_BARKU.bladUsuwania };
    }
    return { ok: true, usunieto: odpowiedz.data.length > 0 };
  } catch {
    return { ok: false, blad: KOMUNIKATY_BARKU.bladUsuwania };
  }
}
