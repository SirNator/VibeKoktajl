// To, czego import przepisów (F04) potrzebuje od bazy i magazynu plików.
// Właściwy zapis jest w magazyn-przepisow-supabase.ts, a testy lokalne używają atrapy w pamięci.
import type {
  PolaOkazji,
  PolaPrzepisu,
  PolaSkladnika,
  StanPrzepisow,
  Zamienniki,
} from '../../src/domena/import-przepisow.ts';

export { KUBELEK_PRZEPISOW } from '../../src/domena/zdjecia-przepisow.ts';

export interface ZapisPrzepisu {
  pola: PolaPrzepisu;
  skladniki: (PolaSkladnika & { rodzaj_id: string })[];
  /** Identyfikatory okazji. */
  okazje: string[];
}

export interface MagazynPrzepisow {
  odczytaj(): Promise<StanPrzepisow>;
  dodajOkazje(pola: PolaOkazji): Promise<string>;
  zmienOkazje(id: string, pola: PolaOkazji): Promise<void>;
  ustawZamienniki(idRodzaju: string, zamienniki: Zamienniki): Promise<void>;
  /** Przepis, jego składniki i okazje w całości albo wcale. `id` puste = nowy przepis. */
  zapiszPrzepis(id: string | null, zapis: ZapisPrzepisu): Promise<string>;
  zapiszPlik(sciezka: string, dane: Uint8Array): Promise<void>;
  usunPliki(sciezki: string[]): Promise<void>;
  /** Zapisuje licencję i wskazuje obraz przepisu. */
  ustawObraz(idPrzepisu: string, sciezka: string, licencja: string): Promise<void>;
  usunObraz(idPrzepisu: string): Promise<void>;
}
