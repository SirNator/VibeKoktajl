// Lista produktów do dodania do barku. Katalog czytają wszyscy zalogowani, zmienia go tylko
// właściciel treści (N2).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProduktKatalogu } from '../domena/barek.ts';

export type OdczytKatalogu = { ok: true; produkty: ProduktKatalogu[] } | { ok: false };

// Produkt wiążą z rodzajami trzy klucze obce, więc trzeba wskazać właściwy.
const KOLUMNY = `id, nazwa, marka, pojemnosc_standardowa,
  rodzaje_skladnikow!produkty_rodzaj_id_fkey ( klucz, kategoria, jednostka )`;

interface Wiersz {
  id: string;
  nazwa: string;
  marka: string;
  pojemnosc_standardowa: number;
  rodzaje_skladnikow: ProduktKatalogu['rodzaj'];
}

export async function odczytajKatalog(supabase: SupabaseClient): Promise<OdczytKatalogu> {
  // Produktów wycofanych nie ma na liście (A20).
  const { data, error } = await supabase.from('produkty').select(KOLUMNY).eq('wycofany', false);
  if (error) return { ok: false };

  return {
    ok: true,
    produkty: (data as unknown as Wiersz[]).map((wiersz) => ({
      id: wiersz.id,
      nazwa: wiersz.nazwa,
      marka: wiersz.marka,
      pojemnoscStandardowa: wiersz.pojemnosc_standardowa,
      rodzaj: wiersz.rodzaje_skladnikow,
    })),
  };
}
