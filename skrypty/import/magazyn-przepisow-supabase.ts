// Zapis przepisów, okazji i zamienników do Supabase kluczem z pełnymi uprawnieniami
// (N2, N3: tylko w skrypcie).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { OkazjaWBazie, PrzepisWBazie, StanPrzepisow } from '../../src/domena/import-przepisow.ts';
import { jestMagazynZdjec, sprawdz, wszystko } from './magazyn-supabase.ts';
import { KUBELEK_PRZEPISOW, type MagazynPrzepisow } from './magazyn-przepisow.ts';

const STRONA = 1000;

/** Ścieżki plików w magazynie obrazów, według identyfikatora przepisu (nazwy folderu). */
async function plikiPrzepisow(baza: SupabaseClient, przepisy: string[]): Promise<Map<string, string[]>> {
  const wynik = new Map<string, string[]>();
  // Przed wysłaniem migracji magazynu nie ma, a przebieg próbny ma działać.
  if (!(await jestMagazynZdjec(baza, KUBELEK_PRZEPISOW))) return wynik;
  const magazyn = baza.storage.from(KUBELEK_PRZEPISOW);
  const foldery = new Set<string>();
  for (let od = 0; ; od += STRONA) {
    const { data } = sprawdz(await magazyn.list('', { limit: STRONA, offset: od }));
    for (const wpis of data!) foldery.add(wpis.name);
    if (data!.length < STRONA) break;
  }
  for (const id of przepisy.filter((id) => foldery.has(id))) {
    const { data } = sprawdz(await magazyn.list(id, { limit: STRONA }));
    wynik.set(id, data!.map((plik) => `${id}/${plik.name}`));
  }
  return wynik;
}

export function magazynPrzepisowSupabase(baza: SupabaseClient): MagazynPrzepisow {
  return {
    async odczytaj() {
      const rodzaje = await wszystko<StanPrzepisow['rodzaje'][number]>(baza, 'rodzaje_skladnikow', 'id');
      const okazje = await wszystko<OkazjaWBazie>(baza, 'okazje', 'id');
      const przepisy = await wszystko<PrzepisWBazie>(baza, 'przepisy', 'id');
      const wewnetrzne = await wszystko<{ przepis_id: string; licencja_zdjecia: string | null }>(
        baza,
        'przepisy_wewn',
        'przepis_id',
      );
      const skladniki = await wszystko<PrzepisWBazie['skladniki'][number] & { przepis_id: string }>(
        baza,
        'skladniki_przepisu',
        'id',
      );
      const powiazania = await wszystko<{ przepis_id: string; okazja_id: string }>(
        baza,
        'przepisy_okazje',
        'przepis_id',
        'okazja_id',
      );
      const licencje = new Map(wewnetrzne.map((w) => [w.przepis_id, w.licencja_zdjecia]));
      const pliki = await plikiPrzepisow(baza, przepisy.map((p) => p.id));
      return {
        rodzaje,
        okazje,
        przepisy: przepisy.map((przepis) => ({
          ...przepis,
          moc_procent: Number(przepis.moc_procent),
          licencja_zdjecia: licencje.get(przepis.id) ?? null,
          skladniki: skladniki
            .filter((s) => s.przepis_id === przepis.id)
            .map(({ rodzaj_id, ilosc, jednostka, rola }) => ({
              rodzaj_id,
              ilosc: ilosc === null ? null : Number(ilosc),
              jednostka,
              rola,
            })),
          okazje: powiazania.filter((p) => p.przepis_id === przepis.id).map((p) => p.okazja_id),
          pliki: pliki.get(przepis.id) ?? [],
        })),
      };
    },

    async dodajOkazje(pola) {
      const { data } = sprawdz(await baza.from('okazje').insert(pola).select('id').single());
      return (data as { id: string }).id;
    },

    async zmienOkazje(id, pola) {
      sprawdz(await baza.from('okazje').update(pola).eq('id', id));
    },

    async ustawZamienniki(idRodzaju, zamienniki) {
      sprawdz(await baza.from('rodzaje_skladnikow').update(zamienniki).eq('id', idRodzaju));
    },

    async zapiszPrzepis(id, { pola, skladniki, okazje }) {
      const { data } = sprawdz(
        await baza.rpc('zapisz_przepis', {
          p_id: id,
          p_przepis: pola,
          p_skladniki: skladniki,
          p_okazje: okazje,
        }),
      );
      return data as string;
    },

    async zapiszPlik(sciezka, dane) {
      sprawdz(
        await baza.storage
          .from(KUBELEK_PRZEPISOW)
          .upload(sciezka, dane, { contentType: 'image/webp', upsert: true }),
      );
    },

    async usunPliki(sciezki) {
      sprawdz(await baza.storage.from(KUBELEK_PRZEPISOW).remove(sciezki));
    },

    async ustawObraz(idPrzepisu, sciezka, licencja) {
      // Licencja przed obrazem: obraz nie może być widoczny bez zapisanych warunków użycia.
      sprawdz(
        await baza
          .from('przepisy_wewn')
          .upsert({ przepis_id: idPrzepisu, licencja_zdjecia: licencja }, { onConflict: 'przepis_id' }),
      );
      sprawdz(await baza.from('przepisy').update({ zdjecie: sciezka }).eq('id', idPrzepisu));
    },

    async usunObraz(idPrzepisu) {
      sprawdz(await baza.from('przepisy').update({ zdjecie: null }).eq('id', idPrzepisu));
      sprawdz(
        await baza.from('przepisy_wewn').update({ licencja_zdjecia: null }).eq('przepis_id', idPrzepisu),
      );
    },
  };
}
