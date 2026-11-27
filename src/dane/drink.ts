// Dane ekranu szczegółów drinka (karta F10): jeden przepis z polecanymi produktami, barek
// i ustawienia drinka zalogowanego użytkownika. Czyje to dane, wynika z sesji; pilnują tego
// reguły w bazie (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { JednostkaSkladnika } from '../domena/braki.ts';
import type { DaneDrinka, ProduktPolecany, Wersja } from '../domena/drink.ts';
import { KUBELEK_ZDJEC, sciezkaMiniatury } from '../domena/zdjecia-produktow.ts';
import { KUBELEK_PRZEPISOW } from '../domena/zdjecia-przepisow.ts';
import { wKolejnosci, type Rola } from './dobor.ts';

/** `drink: null` oznacza, że takiego przepisu nie ma. */
export type OdczytDrinka = { ok: true; drink: DaneDrinka | null } | { ok: false };

const POLECANY = 'nazwa, marka, siec_sklepow, zdjecie, pojemnosc_standardowa';
// Rodzaj wiążą z produktami trzy klucze obce, więc trzeba wskazać właściwe.
const PRZEPIS = `id, klucz, nazwa, opis, zdjecie, kroki, zamiennik_bezalkoholowy,
  skladniki_przepisu ( ilosc, jednostka, rola, rodzaje_skladnikow (
    klucz, nazwa, jednostka, zamiennik_alkoholowy, zamiennik_bezalkoholowy,
    premium:produkty!rodzaje_produkt_premium ( ${POLECANY} ),
    dyskont:produkty!rodzaje_produkt_dyskont ( ${POLECANY} ) ) )`;
const BAREK = `pojemnosc_ml, liczba_sztuk, stan,
  produkty ( rodzaje_skladnikow!produkty_rodzaj_id_fkey ( klucz ) )`;

interface WierszProduktu {
  nazwa: string;
  marka: string;
  siec_sklepow: string | null;
  zdjecie: string | null;
  pojemnosc_standardowa: number;
}

interface WierszPrzepisu {
  id: string;
  klucz: string;
  nazwa: string;
  opis: string;
  zdjecie: string | null;
  kroki: string[];
  zamiennik_bezalkoholowy: string;
  skladniki_przepisu: {
    ilosc: number | null;
    jednostka: JednostkaSkladnika;
    rola: Rola;
    rodzaje_skladnikow: {
      klucz: string;
      nazwa: string;
      jednostka: 'ml' | 'szt';
      zamiennik_alkoholowy: string | null;
      zamiennik_bezalkoholowy: string | null;
      premium: WierszProduktu | null;
      dyskont: WierszProduktu | null;
    };
  }[];
}

interface WierszBarku {
  pojemnosc_ml: number | null;
  liczba_sztuk: number | null;
  stan: number | null;
  produkty: { rodzaje_skladnikow: { klucz: string } };
}

export async function odczytajDrinka(supabase: SupabaseClient, klucz: string): Promise<OdczytDrinka> {
  // Adres z niedozwolonymi znakami nie może być kluczem przepisu.
  if (!/^[a-z0-9-]+$/.test(klucz)) return { ok: true, drink: null };

  const [przepis, barek, ustawienia] = await Promise.all([
    supabase.from('przepisy').select(PRZEPIS).eq('klucz', klucz).maybeSingle(),
    // Bez filtra po koncie: reguły bazy pokazują tylko własne wiersze.
    supabase.from('pozycje_barku').select(BAREK),
    supabase
      .from('ustawienia_drinka')
      .select('wersja_produktow, przepisy!inner ( klucz )')
      .eq('przepisy.klucz', klucz)
      .maybeSingle(),
  ]);
  if (przepis.error || barek.error || ustawienia.error) return { ok: false };
  if (!przepis.data) return { ok: true, drink: null };

  // Klient bez wygenerowanych typów nie wie, które powiązania są pojedynczymi rekordami.
  const wiersz = przepis.data as unknown as WierszPrzepisu;
  const adres = (kubelek: string, sciezka: string) =>
    supabase.storage.from(kubelek).getPublicUrl(sciezka).data.publicUrl;
  const polecany = (produkt: WierszProduktu | null): ProduktPolecany | null =>
    produkt && {
      nazwa: produkt.nazwa,
      marka: produkt.marka,
      siec: produkt.siec_sklepow,
      miniatura: produkt.zdjecie ? adres(KUBELEK_ZDJEC, sciezkaMiniatury(produkt.zdjecie)) : null,
      pojemnoscStandardowa: produkt.pojemnosc_standardowa,
    };
  const skladniki = [...wiersz.skladniki_przepisu].sort(wKolejnosci);

  return {
    ok: true,
    drink: {
      id: wiersz.id,
      klucz: wiersz.klucz,
      nazwa: wiersz.nazwa,
      opis: wiersz.opis,
      obraz: wiersz.zdjecie ? adres(KUBELEK_PRZEPISOW, wiersz.zdjecie) : null,
      kroki: wiersz.kroki,
      zamiennikBezalkoholowy: wiersz.zamiennik_bezalkoholowy,
      skladniki: skladniki.map((s) => ({
        rodzaj: s.rodzaje_skladnikow.klucz,
        ilosc: s.ilosc,
        jednostka: s.jednostka,
      })),
      rodzaje: Object.fromEntries(
        skladniki.map(({ rodzaje_skladnikow: r }) => [
          r.klucz,
          {
            nazwa: r.nazwa,
            jednostka: r.jednostka,
            premium: polecany(r.premium),
            dyskont: polecany(r.dyskont),
            zamiennikAlkoholowy: r.zamiennik_alkoholowy,
            zamiennikBezalkoholowy: r.zamiennik_bezalkoholowy,
          },
        ]),
      ),
      barek: (barek.data as unknown as WierszBarku[]).map(({ produkty, ...pozycja }) => ({
        rodzaj: produkty.rodzaje_skladnikow.klucz,
        pojemnoscMl: pozycja.pojemnosc_ml,
        liczbaSztuk: pozycja.liczba_sztuk,
        stan: pozycja.stan,
      })),
      wersja: (ustawienia.data as { wersja_produktow: Wersja } | null)?.wersja_produktow ?? 'premium',
    },
  };
}

/**
 * Zapisuje wybraną wersję produktów. Wysyła tylko przepis i wersję: właściciela nadaje baza
 * z sesji, a pozostałe pola ustawień (suwaki z F11) zostają bez zmian. Fałsz: nie zapisano.
 */
export async function zapiszWersje(supabase: SupabaseClient, przepisId: string, wersja: Wersja): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('ustawienia_drinka')
      .upsert({ przepis_id: przepisId, wersja_produktow: wersja }, { onConflict: 'wlasciciel,przepis_id' });
    return !error;
  } catch {
    return false;
  }
}
