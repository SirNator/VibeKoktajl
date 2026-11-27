// To, czego import katalogu potrzebuje od bazy i magazynu plików.
// Właściwy zapis jest w magazyn-supabase.ts, a testy lokalne używają atrapy w pamięci.
import type { PolaProduktu, PolaRodzaju, StanKatalogu } from '../../src/domena/import-katalogu.ts';

export { KUBELEK_ZDJEC } from '../../src/domena/zdjecia-produktow.ts';

export type ZmianaRodzaju = Partial<
  PolaRodzaju & { produkt_premium_id: string | null; produkt_dyskont_id: string | null }
>;

export interface ZapisProduktu {
  pola: PolaProduktu;
  rodzaj_id: string;
  kod_kreskowy: string | null;
  zrodlo: string;
  /** Wyczyścić zdjęcie i licencję, bo przestały być aktualne. */
  usunZdjecie: boolean;
  /** Nowy opis licencji zdjęcia, które zostaje; bez tego pola licencja się nie zmienia. */
  licencja_zdjecia?: string;
}

export interface MagazynKatalogu {
  odczytaj(): Promise<StanKatalogu>;
  dodajRodzaj(pola: PolaRodzaju): Promise<string>;
  zmienRodzaj(id: string, zmiana: ZmianaRodzaju): Promise<void>;
  /** Nigdy nie ustawia „poprawiony ręcznie” ani „wycofany” – to należy do właściciela treści. */
  dodajProdukt(zapis: ZapisProduktu): Promise<string>;
  zmienProdukt(id: string, zapis: ZapisProduktu): Promise<void>;
  /** Odbiera produktowi kod kreskowy i pobrane po nim zdjęcie, zanim kod dostanie inny produkt. */
  zwolnijKod(idProduktu: string): Promise<void>;
  /** Czy produkt jest teraz oznaczony „poprawiony ręcznie”. */
  czyPoprawiony(idProduktu: string): Promise<boolean>;
  zapiszPlik(sciezka: string, dane: Uint8Array): Promise<void>;
  usunPliki(sciezki: string[]): Promise<void>;
  ustawZdjecie(idProduktu: string, sciezka: string, licencja: string): Promise<void>;
}

/** Zawiera tylko kod błędu: treść błędu usługi nie trafia do raportu. */
export class BladZapisu extends Error {
  readonly kod: string;
  constructor(kod: string) {
    super(`błąd zapisu (kod: ${kod})`);
    this.kod = kod;
  }
}
