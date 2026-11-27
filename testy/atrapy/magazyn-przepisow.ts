// Atrapa bazy i magazynu obrazów dla importu przepisów: trzyma dane w pamięci i pilnuje
// tego, czego pilnuje baza (niepowtarzalne klucze i nazwy, istniejące odwołania, zapis w całości).
import type { MagazynPrzepisow, ZapisPrzepisu } from '../../skrypty/import/magazyn-przepisow.ts';
import { BladZapisu } from '../../skrypty/import/magazyn.ts';
import type {
  OkazjaWBazie,
  PolaOkazji,
  PrzepisWBazie,
  StanPrzepisow,
  Zamienniki,
} from '../../src/domena/import-przepisow.ts';
import type { AtrapaMagazynu } from './magazyn-katalogu.ts';

export class AtrapaPrzepisow implements MagazynPrzepisow {
  readonly okazje: OkazjaWBazie[] = [];
  readonly przepisy: Omit<PrzepisWBazie, 'pliki'>[] = [];
  /** Zamienniki według identyfikatora rodzaju. */
  readonly zamienniki = new Map<string, Zamienniki>();
  readonly pliki = new Map<string, Uint8Array>();
  /** Liczba wywołań, które coś zapisują. */
  zapisy = 0;
  /** Klucze przepisów, których zapis ma się nie udać. */
  readonly odmowy = new Set<string>();
  /** Ile kolejnych zapisów plików ma się nie udać. */
  awariePlikow = 0;
  private numer = 0;
  private readonly katalog: AtrapaMagazynu;

  /** Rodzaje składników są w atrapie katalogu, tak jak w bazie w jednej tabeli. */
  constructor(katalog: AtrapaMagazynu) {
    this.katalog = katalog;
  }

  async odczytaj(): Promise<StanPrzepisow> {
    return structuredClone({
      rodzaje: this.katalog.rodzaje.map(({ id, klucz }) => ({
        id,
        klucz,
        ...(this.zamienniki.get(id) ?? { zamiennik_alkoholowy: null, zamiennik_bezalkoholowy: null }),
      })),
      okazje: this.okazje,
      przepisy: this.przepisy.map((przepis) => ({
        ...przepis,
        pliki: [...this.pliki.keys()].filter((sciezka) => sciezka.startsWith(`${przepis.id}/`)),
      })),
    });
  }

  async dodajOkazje(pola: PolaOkazji) {
    this.zapisy += 1;
    this.bezPowtorzen(this.okazje, null, pola);
    const id = `okazja-${(this.numer += 1)}`;
    this.okazje.push({ ...structuredClone(pola), id });
    return id;
  }

  async zmienOkazje(id: string, pola: PolaOkazji) {
    this.zapisy += 1;
    this.bezPowtorzen(this.okazje, id, pola);
    Object.assign(this.okazje.find((o) => o.id === id)!, structuredClone(pola));
  }

  async ustawZamienniki(idRodzaju: string, zamienniki: Zamienniki) {
    this.zapisy += 1;
    this.zamienniki.set(idRodzaju, { ...zamienniki });
  }

  async zapiszPrzepis(id: string | null, { pola, skladniki, okazje }: ZapisPrzepisu) {
    this.zapisy += 1;
    if (this.odmowy.has(pola.klucz)) throw new BladZapisu('23514');
    this.bezPowtorzen(this.przepisy, id, pola);
    if (skladniki.length === 0 || okazje.length === 0) throw new BladZapisu('23514');
    const znaneRodzaje = skladniki.every((s) => this.katalog.rodzaje.some((r) => r.id === s.rodzaj_id));
    const znaneOkazje = okazje.every((o) => this.okazje.some((znana) => znana.id === o));
    if (!znaneRodzaje || !znaneOkazje) throw new BladZapisu('23503');
    if (skladniki.some((s) => s.ilosc === null && s.jednostka !== 'do_uzupelnienia')) throw new BladZapisu('23514');
    const tresc = structuredClone({ ...pola, skladniki, okazje });
    if (id) {
      Object.assign(this.przepisy.find((p) => p.id === id)!, tresc);
      return id;
    }
    const nowy = `przepis-${(this.numer += 1)}`;
    this.przepisy.push({ ...tresc, id: nowy, zdjecie: null, licencja_zdjecia: null });
    return nowy;
  }

  async zapiszPlik(sciezka: string, dane: Uint8Array) {
    this.zapisy += 1;
    if (this.awariePlikow > 0) {
      this.awariePlikow -= 1;
      throw new BladZapisu('503');
    }
    this.pliki.set(sciezka, dane);
  }

  async usunPliki(sciezki: string[]) {
    this.zapisy += 1;
    for (const sciezka of sciezki) this.pliki.delete(sciezka);
  }

  async ustawObraz(idPrzepisu: string, sciezka: string, licencja: string) {
    this.zapisy += 1;
    Object.assign(this.przepis(idPrzepisu), { zdjecie: sciezka, licencja_zdjecia: licencja });
  }

  async usunObraz(idPrzepisu: string) {
    this.zapisy += 1;
    Object.assign(this.przepis(idPrzepisu), { zdjecie: null, licencja_zdjecia: null });
  }

  /** Przepis według klucza albo identyfikatora. */
  przepis(kluczLubId: string) {
    const przepis = this.przepisy.find((p) => p.klucz === kluczLubId || p.id === kluczLubId);
    if (!przepis) throw new Error(`Brak przepisu ${kluczLubId}`);
    return przepis;
  }

  private bezPowtorzen(
    zbior: { id: string; klucz: string; nazwa: string }[],
    id: string | null,
    pola: { klucz: string; nazwa: string },
  ) {
    if (zbior.some((r) => r.id !== id && (r.klucz === pola.klucz || r.nazwa === pola.nazwa))) {
      throw new BladZapisu('23505');
    }
  }
}
