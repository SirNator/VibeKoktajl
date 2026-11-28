// Dane ekranu szczegółów drinka (karty F10 i F11): jeden przepis z polecanymi produktami, barek
// i ustawienia drinka zalogowanego użytkownika. Czyje to dane, wynika z sesji; pilnują tego
// reguły w bazie (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Kategoria } from '../domena/barek.ts';
import type { JednostkaSkladnika, Rola } from '../domena/braki.ts';
import { BEZ_DOPASOWANIA, type Dopasowanie } from '../domena/dopasowanie.ts';
import type { DaneDrinka, ProduktPolecany, Wersja } from '../domena/drink.ts';
import { KUBELEK_ZDJEC, sciezkaMiniatury } from '../domena/zdjecia-produktow.ts';
import { KUBELEK_PRZEPISOW } from '../domena/zdjecia-przepisow.ts';
import { wKolejnosci } from './dobor.ts';
import type { ZapisWyboru } from './wybor.ts';

/** `drink: null` oznacza, że takiego przepisu nie ma. */
export type OdczytDrinka = { ok: true; drink: DaneDrinka | null } | { ok: false };

const POLECANY = 'nazwa, marka, siec_sklepow, zdjecie, pojemnosc_standardowa, moc';
// Rodzaj wiążą z produktami trzy klucze obce, więc trzeba wskazać właściwe.
const PRZEPIS = `id, klucz, nazwa, opis, zdjecie, kroki, zamiennik_bezalkoholowy,
  skladniki_przepisu ( ilosc, jednostka, rola, rodzaje_skladnikow (
    klucz, nazwa, kategoria, jednostka, alkohol, zamiennik_alkoholowy, zamiennik_bezalkoholowy,
    premium:produkty!rodzaje_produkt_premium ( ${POLECANY} ),
    dyskont:produkty!rodzaje_produkt_dyskont ( ${POLECANY} ) ) )`;
const BAREK = `pojemnosc_ml, liczba_sztuk, stan,
  produkty ( rodzaje_skladnikow!produkty_rodzaj_id_fkey ( klucz ) )`;
const SUWAKI = 'kwasnosc, slodycz, moc, bez_alkoholu';

interface WierszSuwakow {
  kwasnosc: number;
  slodycz: number;
  moc: number;
  bez_alkoholu: boolean;
}

/** Brak wiersza oznacza, że przy tym drinku nic jeszcze nie zmieniono. */
const dopasowanie = (wiersz: WierszSuwakow | null): Dopasowanie =>
  wiersz
    ? { kwasnosc: wiersz.kwasnosc, slodycz: wiersz.slodycz, moc: wiersz.moc, bezAlkoholu: wiersz.bez_alkoholu }
    : BEZ_DOPASOWANIA;

interface WierszProduktu {
  nazwa: string;
  marka: string;
  siec_sklepow: string | null;
  zdjecie: string | null;
  pojemnosc_standardowa: number;
  moc: number;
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
      kategoria: Kategoria;
      jednostka: 'ml' | 'szt';
      alkohol: boolean;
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

/**
 * Czy składnik odpada w wersji bez alkoholu. Samo oznaczenie rodzaju nie wystarcza: Angostura
 * nie jest oznaczona jako alkohol, a jej produkt ma 44,7%.
 */
const maAlkohol = ({ alkohol, premium, dyskont }: WierszPrzepisu['skladniki_przepisu'][number]['rodzaje_skladnikow']) =>
  alkohol || [premium, dyskont].some((produkt) => (produkt?.moc ?? 0) > 0);

export async function odczytajDrinka(supabase: SupabaseClient, klucz: string): Promise<OdczytDrinka> {
  // Adres z niedozwolonymi znakami nie może być kluczem przepisu.
  if (!/^[a-z0-9-]+$/.test(klucz)) return { ok: true, drink: null };

  const [przepis, barek, ustawienia] = await Promise.all([
    supabase.from('przepisy').select(PRZEPIS).eq('klucz', klucz).maybeSingle(),
    // Bez filtra po koncie: reguły bazy pokazują tylko własne wiersze.
    supabase.from('pozycje_barku').select(BAREK),
    supabase
      .from('ustawienia_drinka')
      .select(`wersja_produktow, ${SUWAKI}, przepisy!inner ( klucz )`)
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
  const zapisane = ustawienia.data as unknown as (WierszSuwakow & { wersja_produktow: Wersja }) | null;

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
        rola: s.rola,
        alkohol: maAlkohol(s.rodzaje_skladnikow),
      })),
      rodzaje: Object.fromEntries(
        skladniki.map(({ rodzaje_skladnikow: r }) => [
          r.klucz,
          {
            nazwa: r.nazwa,
            kategoria: r.kategoria,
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
      wersja: zapisane?.wersja_produktow ?? 'premium',
      dopasowanie: dopasowanie(zapisane),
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

/** `brakSieci`: zapytanie w ogóle nie dotarło do usługi. */
export type OdczytDopasowania = { ok: true; dopasowanie: Dopasowanie } | { ok: false; brakSieci: boolean };

/** Świeży odczyt suwaków jednego drinka: przed odjęciem z barku mogły się zmienić gdzie indziej. */
export async function odczytajDopasowanie(supabase: SupabaseClient, przepisId: string): Promise<OdczytDopasowania> {
  try {
    // Bez filtra po koncie: reguły bazy pokazują tylko własny wiersz.
    const { data, error, status } = await supabase
      .from('ustawienia_drinka')
      .select(SUWAKI)
      .eq('przepis_id', przepisId)
      .maybeSingle();
    if (error) return { ok: false, brakSieci: status === 0 };
    return { ok: true, dopasowanie: dopasowanie(data as unknown as WierszSuwakow | null) };
  } catch {
    return { ok: false, brakSieci: false };
  }
}

/**
 * Zapisuje suwaki i wersję bez alkoholu. Wybranej zakładki nie rusza; właściciela nadaje baza
 * z sesji, a zakresu −2…+2 pilnuje ograniczenie w bazie.
 */
export async function zapiszDopasowanie(
  supabase: SupabaseClient,
  przepisId: string,
  { kwasnosc, slodycz, moc, bezAlkoholu }: Dopasowanie,
): Promise<ZapisWyboru> {
  try {
    const { error, status } = await supabase
      .from('ustawienia_drinka')
      .upsert(
        { przepis_id: przepisId, kwasnosc, slodycz, moc, bez_alkoholu: bezAlkoholu },
        { onConflict: 'wlasciciel,przepis_id' },
      );
    if (!error) return true;
    return status === 0 ? 'brak_sieci' : false;
  } catch {
    return false;
  }
}
