// Zapis katalogu do Supabase kluczem z pełnymi uprawnieniami (N2, N3: tylko w skrypcie).
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProduktWBazie, RodzajWBazie } from '../../src/domena/import-katalogu.ts';
import { sciezkiZdjecia } from '../../src/domena/zdjecia-produktow.ts';
import { BladZapisu, KUBELEK_ZDJEC, type MagazynKatalogu, type ZapisProduktu } from './magazyn.ts';

const STRONA = 1000;

interface Odpowiedz {
  error: { code?: string; statusCode?: string; message?: string } | null;
}

export function sprawdz<T extends Odpowiedz>(odpowiedz: T): T {
  const { error } = odpowiedz;
  if (error) throw new BladZapisu(error.code || error.statusCode || 'brak');
  return odpowiedz;
}

/**
 * Odczyt całej tabeli porcjami, bo usługa oddaje najwyżej 1000 wierszy naraz. Kolumny
 * porządkujące muszą razem wskazywać jeden wiersz, żeby porcje się nie nakładały.
 */
export async function wszystko<T>(baza: SupabaseClient, tabela: string, ...kolejnosc: string[]): Promise<T[]> {
  const wiersze: T[] = [];
  for (let od = 0; ; od += STRONA) {
    let zapytanie = baza.from(tabela).select('*');
    for (const kolumna of kolejnosc) zapytanie = zapytanie.order(kolumna);
    const { data } = sprawdz(await zapytanie.range(od, od + STRONA - 1));
    wiersze.push(...(data as T[]));
    if (data!.length < STRONA) return wiersze;
  }
}

/**
 * Które z produktów bez zdjęcia mają w magazynie jego pliki (np. po nieudanym kasowaniu).
 * Zawartość folderu sprawdzamy tylko dla produktów, które w ogóle mają folder.
 */
async function zPozostalymiPlikami(baza: SupabaseClient, bezZdjecia: string[]): Promise<Set<string>> {
  const magazyn = baza.storage.from(KUBELEK_ZDJEC);
  const foldery = new Set<string>();
  for (let od = 0; ; od += STRONA) {
    const { data } = sprawdz(await magazyn.list('', { limit: STRONA, offset: od }));
    for (const wpis of data!) foldery.add(wpis.name);
    if (data!.length < STRONA) break;
  }
  const wynik = new Set<string>();
  for (const id of bezZdjecia.filter((id) => foldery.has(id))) {
    const { data } = sprawdz(await magazyn.list(id));
    const sciezki = sciezkiZdjecia(id);
    if (data!.some((plik) => sciezki.includes(`${id}/${plik.name}`))) wynik.add(id);
  }
  return wynik;
}

const poleWewnetrzne = (id: string, zapis: ZapisProduktu) => ({
  produkt_id: id,
  kod_kreskowy: zapis.kod_kreskowy,
  zrodlo: zapis.zrodlo,
  // Kolumn „poprawiony_recznie” nie wysyłamy, więc przy zmianie zostaje bez zmian.
  ...(zapis.usunZdjecie ? { licencja_zdjecia: null } : {}),
  ...(zapis.licencja_zdjecia ? { licencja_zdjecia: zapis.licencja_zdjecia } : {}),
});

export function magazynSupabase(baza: SupabaseClient): MagazynKatalogu {
  const zapiszWewnetrzne = async (id: string, zapis: ZapisProduktu) => {
    sprawdz(await baza.from('produkty_wewn').upsert(poleWewnetrzne(id, zapis), { onConflict: 'produkt_id' }));
  };

  return {
    async odczytaj() {
      const rodzaje = await wszystko<RodzajWBazie>(baza, 'rodzaje_skladnikow', 'id');
      const produkty = await wszystko<ProduktWBazie>(baza, 'produkty', 'id');
      const wewnetrzne = await wszystko<Partial<ProduktWBazie> & { produkt_id: string }>(
        baza,
        'produkty_wewn',
        'produkt_id',
      );
      const wedlugProduktu = new Map(wewnetrzne.map((w) => [w.produkt_id, w]));
      const pozostale = await zPozostalymiPlikami(
        baza,
        produkty.filter((p) => !p.zdjecie).map((p) => p.id),
      );
      return {
        rodzaje,
        produkty: produkty.map((produkt) => {
          const w = wedlugProduktu.get(produkt.id);
          return {
            ...produkt,
            moc: Number(produkt.moc),
            kod_kreskowy: w?.kod_kreskowy ?? null,
            licencja_zdjecia: w?.licencja_zdjecia ?? null,
            zrodlo: w?.zrodlo ?? null,
            poprawiony_recznie: w?.poprawiony_recznie ?? false,
            ...(pozostale.has(produkt.id) ? { pozostale_pliki: true } : {}),
          };
        }),
      };
    },

    async dodajRodzaj(pola) {
      const { data } = sprawdz(await baza.from('rodzaje_skladnikow').insert(pola).select('id').single());
      return (data as { id: string }).id;
    },

    async zmienRodzaj(id, zmiana) {
      sprawdz(await baza.from('rodzaje_skladnikow').update(zmiana).eq('id', id));
    },

    async dodajProdukt(zapis) {
      const { data } = sprawdz(
        await baza.from('produkty').insert({ ...zapis.pola, rodzaj_id: zapis.rodzaj_id }).select('id').single(),
      );
      const { id } = data as { id: string };
      try {
        await zapiszWewnetrzne(id, zapis);
      } catch (blad) {
        // Produkt bez pól właściciela treści nie dałby się rozpoznać po kodzie, więc go cofamy.
        sprawdz(await baza.from('produkty').delete().eq('id', id));
        throw blad;
      }
      return id;
    },

    async zmienProdukt(id, zapis) {
      // Najpierw produkt: nieaktualne zdjęcie znika, zanim zmieni się kod. Gdyby drugi zapis
      // się nie udał, produkt zostanie bez zdjęcia, a nie ze zdjęciem innego produktu.
      sprawdz(
        await baza
          .from('produkty')
          .update({ ...zapis.pola, rodzaj_id: zapis.rodzaj_id, ...(zapis.usunZdjecie ? { zdjecie: null } : {}) })
          .eq('id', id),
      );
      await zapiszWewnetrzne(id, zapis);
    },

    async zwolnijKod(id) {
      // Najpierw zdjęcie: nie może zostać przy produkcie bez kodu, po którym je pobrano.
      sprawdz(await baza.from('produkty').update({ zdjecie: null }).eq('id', id));
      sprawdz(
        await baza
          .from('produkty_wewn')
          .update({ kod_kreskowy: null, licencja_zdjecia: null })
          .eq('produkt_id', id),
      );
    },

    async czyPoprawiony(id) {
      const { data } = sprawdz(
        await baza.from('produkty_wewn').select('poprawiony_recznie').eq('produkt_id', id).maybeSingle(),
      );
      return (data as { poprawiony_recznie: boolean } | null)?.poprawiony_recznie ?? false;
    },

    async zapiszPlik(sciezka, dane) {
      sprawdz(
        await baza.storage
          .from(KUBELEK_ZDJEC)
          .upload(sciezka, dane, { contentType: 'image/webp', upsert: true }),
      );
    },

    async usunPliki(sciezki) {
      sprawdz(await baza.storage.from(KUBELEK_ZDJEC).remove(sciezki));
    },

    async ustawZdjecie(idProduktu, sciezka, licencja) {
      // Licencja przed zdjęciem: zdjęcie nie może być widoczne bez zapisanych warunków użycia.
      sprawdz(
        await baza.from('produkty_wewn').update({ licencja_zdjecia: licencja }).eq('produkt_id', idProduktu),
      );
      sprawdz(await baza.from('produkty').update({ zdjecie: sciezka }).eq('id', idProduktu));
    },
  };
}

/** Czy migracja utworzyła magazyn plików. Inny błąd niż „nie ma” (np. sieć) jest zgłaszany. */
export async function jestMagazynZdjec(baza: SupabaseClient, kubelek: string = KUBELEK_ZDJEC): Promise<boolean> {
  const { error } = await baza.storage.getBucket(kubelek);
  if (!error) return true;
  const kod = (error as { statusCode?: string }).statusCode;
  if (kod === '404') return false;
  throw new BladZapisu(kod || 'brak');
}
