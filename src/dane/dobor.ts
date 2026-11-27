// Dane do doboru drinków i kart propozycji (karty F08 i F09): okazje, przepisy ze składnikami
// i barek zalogowanego użytkownika. Tylko odczyt; czyj to barek, wynika z sesji (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { JednostkaSkladnika } from '../domena/braki.ts';
import type { DanePropozycji } from '../domena/karty.ts';
import type { Moc, Smak } from '../domena/wybory.ts';
import { KUBELEK_PRZEPISOW } from '../domena/zdjecia-przepisow.ts';

export type OdczytDoboru = { ok: true; dane: DanePropozycji } | { ok: false };

const PRZEPISY = `klucz, nazwa, opis, sposob_podania, zdjecie, profile_smaku, moc, popularny,
  skladniki_przepisu ( ilosc, jednostka, rola, rodzaje_skladnikow ( klucz, nazwa ) ),
  przepisy_okazje ( okazje ( klucz ) )`;
const ROLE = ['baza', 'kwasny', 'slodki', 'dodatek', 'dekoracja'] as const;
export type Rola = (typeof ROLE)[number];
// Produkt wiążą z rodzajami trzy klucze obce, więc trzeba wskazać właściwy.
const BAREK = `pojemnosc_ml, liczba_sztuk, stan,
  produkty ( rodzaje_skladnikow!produkty_rodzaj_id_fkey ( klucz, nazwa, alkohol ) )`;

interface WierszOkazji {
  klucz: string;
  nazwa: string;
  slowa_kluczowe: string[];
  kolejnosc: number;
}

interface WierszPrzepisu {
  klucz: string;
  nazwa: string;
  opis: string;
  sposob_podania: string;
  zdjecie: string | null;
  profile_smaku: Smak[];
  moc: Moc;
  popularny: boolean;
  skladniki_przepisu: {
    ilosc: number | null;
    jednostka: JednostkaSkladnika;
    rola: Rola;
    rodzaje_skladnikow: { klucz: string; nazwa: string };
  }[];
  przepisy_okazje: { okazje: { klucz: string } }[];
}

interface DoUlozenia {
  rola: Rola;
  rodzaje_skladnikow: { nazwa: string };
}

/** Baza nie pamięta kolejności składników z pliku, więc układamy je według roli, potem nazwy. */
export const wKolejnosci = (a: DoUlozenia, b: DoUlozenia) =>
  ROLE.indexOf(a.rola) - ROLE.indexOf(b.rola) ||
  a.rodzaje_skladnikow.nazwa.localeCompare(b.rodzaje_skladnikow.nazwa, 'pl');

interface WierszBarku {
  pojemnosc_ml: number | null;
  liczba_sztuk: number | null;
  stan: number | null;
  produkty: { rodzaje_skladnikow: { klucz: string; nazwa: string; alkohol: boolean } };
}

export async function odczytajDaneDoboru(supabase: SupabaseClient): Promise<OdczytDoboru> {
  const [okazje, przepisy, barek] = await Promise.all([
    supabase.from('okazje').select('klucz, nazwa, slowa_kluczowe, kolejnosc').order('kolejnosc'),
    supabase.from('przepisy').select(PRZEPISY),
    // Bez filtra po koncie: reguły bazy pokazują tylko własne wiersze.
    supabase.from('pozycje_barku').select(BAREK),
  ]);
  if (okazje.error || przepisy.error || barek.error) return { ok: false };

  // Klient bez wygenerowanych typów nie wie, które powiązania są pojedynczymi rekordami.
  const wiersze = przepisy.data as unknown as WierszPrzepisu[];
  const adresObrazu = (sciezka: string) =>
    supabase.storage.from(KUBELEK_PRZEPISOW).getPublicUrl(sciezka).data.publicUrl;

  return {
    ok: true,
    dane: {
      okazje: (okazje.data as unknown as WierszOkazji[]).map((o) => ({
        klucz: o.klucz,
        nazwa: o.nazwa,
        slowaKluczowe: o.slowa_kluczowe,
        kolejnosc: o.kolejnosc,
      })),
      drinki: Object.fromEntries(
        wiersze.map((p) => [
          p.klucz,
          { opis: p.opis, sposobPodania: p.sposob_podania, obraz: p.zdjecie ? adresObrazu(p.zdjecie) : null },
        ]),
      ),
      nazwyRodzajow: Object.fromEntries(
        wiersze.flatMap((p) =>
          p.skladniki_przepisu.map(({ rodzaje_skladnikow: r }) => [r.klucz, r.nazwa]),
        ),
      ),
      przepisy: wiersze.map((p) => ({
        klucz: p.klucz,
        nazwa: p.nazwa,
        profileSmaku: p.profile_smaku,
        moc: p.moc,
        popularny: p.popularny,
        okazje: p.przepisy_okazje.map((powiazanie) => powiazanie.okazje.klucz),
        skladniki: [...p.skladniki_przepisu].sort(wKolejnosci).map((s) => ({
          rodzaj: s.rodzaje_skladnikow.klucz,
          ilosc: s.ilosc,
          jednostka: s.jednostka,
        })),
      })),
      barek: (barek.data as unknown as WierszBarku[]).map(({ produkty, ...pozycja }) => ({
        rodzaj: produkty.rodzaje_skladnikow.klucz,
        nazwaRodzaju: produkty.rodzaje_skladnikow.nazwa,
        alkohol: produkty.rodzaje_skladnikow.alkohol,
        pojemnoscMl: pozycja.pojemnosc_ml,
        liczbaSztuk: pozycja.liczba_sztuk,
        stan: pozycja.stan,
      })),
    },
  };
}
