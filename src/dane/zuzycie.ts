// Odejmowanie z barku (karta F16): świeży odczyt przed podsumowaniem i zapis przez funkcję
// bazy, która zmienia wszystko albo nic. Czyje to dane, wynika z sesji; pilnują tego reguły
// w bazie (N1).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { PozycjaBarku } from '../domena/barek.ts';
import { KOMUNIKATY } from '../domena/konto.ts';
import { KOMUNIKATY_ZUZYCIA, type Zmiana } from '../domena/zuzycie.ts';
import { odczytajBarek } from './barek.ts';

export type OdczytDoOdjecia =
  | {
      ok: true;
      pozycje: PozycjaBarku[];
      /** Aktualny wybór tego konta; null, gdy go nie ma. */
      wybor: { data: string; odjeto: boolean } | null;
    }
  | { ok: false; blad: string };

const bladPolaczenia = (brakSieci: boolean | undefined) =>
  brakSieci ? KOMUNIKATY.brakSieci : KOMUNIKATY_ZUZYCIA.blad;

export async function odczytajDoOdjecia(supabase: SupabaseClient): Promise<OdczytDoOdjecia> {
  try {
    const [barek, wybor] = await Promise.all([
      odczytajBarek(supabase),
      supabase.from('wybory_drinka').select('data, odjeto_z_barku').maybeSingle(),
    ]);
    if (!barek.ok) return { ok: false, blad: bladPolaczenia(barek.brakSieci) };
    // Status 0: zapytanie w ogóle nie dotarło do usługi.
    if (wybor.error) return { ok: false, blad: bladPolaczenia(wybor.status === 0) };
    const wiersz = wybor.data as { data: string; odjeto_z_barku: boolean } | null;
    return {
      ok: true,
      pozycje: barek.pozycje,
      wybor: wiersz && { data: wiersz.data, odjeto: wiersz.odjeto_z_barku },
    };
  } catch {
    return { ok: false, blad: KOMUNIKATY_ZUZYCIA.blad };
  }
}

/** `odswiez`: usługa odmówiła, więc barek albo wybór mogły się zmienić. */
export type Odjecie = { ok: true } | { ok: false; blad: string; odswiez: boolean };

/**
 * Wykonuje zmiany z podsumowania dla wyboru o podanej dacie. Powodzeniem jest też „już
 * odjęte”: wcześniejsze kliknięcie się udało, choć odpowiedź mogła nie dotrzeć.
 */
export async function odejmijZBarku(supabase: SupabaseClient, data: string, zmiany: Zmiana[]): Promise<Odjecie> {
  try {
    const odpowiedz = await supabase.rpc('odejmij_z_barku', {
      p_data: data,
      p_zmiany: zmiany.map(({ pozycja, sztuki, przed, po }) => ({ pozycja, sztuki, przed, po })),
    });
    if (odpowiedz.error) {
      const brakSieci = odpowiedz.status === 0;
      return { ok: false, blad: bladPolaczenia(brakSieci), odswiez: !brakSieci };
    }
    if (odpowiedz.data === 'odjete' || odpowiedz.data === 'juz_odjete') return { ok: true };
    return { ok: false, blad: KOMUNIKATY_ZUZYCIA.blad, odswiez: true };
  } catch {
    return { ok: false, blad: KOMUNIKATY_ZUZYCIA.blad, odswiez: false };
  }
}
