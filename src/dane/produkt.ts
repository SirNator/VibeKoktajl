// Dane ekranu szczegółów produktu (karta F07): produkt z katalogu, pozycja w barku zalogowanego
// użytkownika i drinki z jego rodzajem. Tylko odczyt; czyj to barek, wynika z sesji (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Kategoria } from '../domena/barek.ts';
import { pasujaceDrinki, type DaneProduktu, type PasujacyDrink } from '../domena/produkt.ts';
import { KUBELEK_ZDJEC } from '../domena/zdjecia-produktow.ts';

/** `produkt: null` oznacza, że takiego produktu nie ma w katalogu. */
export type OdczytProduktu = { ok: true; produkt: DaneProduktu | null } | { ok: false };

// Produkt wiążą z rodzajami trzy klucze obce, więc trzeba wskazać właściwy. Bez filtra po koncie:
// z pozycji barku reguły bazy pokazują tylko własną.
const KOLUMNY = `nazwa, marka, moc, pochodzenie, opis, cechy_smaku, zdjecie, pojemnosc_standardowa, wycofany,
  rodzaje_skladnikow!produkty_rodzaj_id_fkey ( klucz, nazwa, kategoria,
    skladniki_przepisu ( przepisy ( klucz, nazwa ) ) ),
  pozycje_barku ( pojemnosc_ml, liczba_sztuk, stan )`;

interface Wiersz {
  nazwa: string;
  marka: string;
  moc: number;
  pochodzenie: string | null;
  opis: string;
  cechy_smaku: string[];
  zdjecie: string | null;
  pojemnosc_standardowa: number;
  wycofany: boolean;
  rodzaje_skladnikow: {
    klucz: string;
    nazwa: string;
    kategoria: Kategoria;
    skladniki_przepisu: { przepisy: PasujacyDrink }[];
  };
  pozycje_barku: { pojemnosc_ml: number | null; liczba_sztuk: number | null; stan: number | null }[];
}

export async function odczytajProdukt(supabase: SupabaseClient, klucz: string): Promise<OdczytProduktu> {
  // Adres z niedozwolonymi znakami nie może być kluczem produktu.
  if (!/^[a-z0-9-]+$/.test(klucz)) return { ok: true, produkt: null };

  const { data, error } = await supabase.from('produkty').select(KOLUMNY).eq('klucz', klucz).maybeSingle();
  if (error) return { ok: false };
  if (!data) return { ok: true, produkt: null };

  // Klient bez wygenerowanych typów nie wie, które powiązania są pojedynczymi rekordami.
  const wiersz = data as unknown as Wiersz;
  const { skladniki_przepisu, ...rodzaj } = wiersz.rodzaje_skladnikow;
  // Produkt jest w barku najwyżej raz (unikalność w bazie).
  const pozycja = wiersz.pozycje_barku.at(0);

  return {
    ok: true,
    produkt: {
      nazwa: wiersz.nazwa,
      marka: wiersz.marka,
      rodzaj,
      opis: wiersz.opis,
      cechySmaku: wiersz.cechy_smaku,
      moc: wiersz.moc,
      pochodzenie: wiersz.pochodzenie,
      pojemnoscStandardowa: wiersz.pojemnosc_standardowa,
      zdjecie: wiersz.zdjecie
        ? supabase.storage.from(KUBELEK_ZDJEC).getPublicUrl(wiersz.zdjecie).data.publicUrl
        : null,
      wycofany: wiersz.wycofany,
      wBarku: pozycja
        ? { pojemnoscMl: pozycja.pojemnosc_ml, liczbaSztuk: pozycja.liczba_sztuk, stan: pozycja.stan }
        : null,
      drinki: pasujaceDrinki(skladniki_przepisu.map((s) => s.przepisy)),
    },
  };
}
