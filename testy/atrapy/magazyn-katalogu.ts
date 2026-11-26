// Atrapa bazy i magazynu zdjęć: trzyma katalog w pamięci i pilnuje niepowtarzalnych kluczy i kodów.
import { BladZapisu, type MagazynKatalogu, type ZapisProduktu } from '../../skrypty/import/magazyn.ts';
import type { ProduktWBazie, RodzajWBazie, StanKatalogu } from '../../src/domena/import-katalogu.ts';
import { sciezkiZdjecia } from '../../src/domena/zdjecia-produktow.ts';

export class AtrapaMagazynu implements MagazynKatalogu {
  readonly rodzaje: RodzajWBazie[] = [];
  readonly produkty: ProduktWBazie[] = [];
  readonly pliki = new Map<string, Uint8Array>();
  /** Liczba wywołań, które coś zapisują. */
  zapisy = 0;
  /** Klucze produktów, których zapis ma się nie udać. */
  readonly odmowy = new Set<string>();
  private numer = 0;

  async odczytaj(): Promise<StanKatalogu> {
    const stan = structuredClone({ rodzaje: this.rodzaje, produkty: this.produkty });
    for (const produkt of stan.produkty) {
      if (!produkt.zdjecie && sciezkiZdjecia(produkt.id).some((s) => this.pliki.has(s))) {
        produkt.pozostale_pliki = true;
      }
    }
    return stan;
  }

  async zwolnijKod(id: string) {
    this.zapisy += 1;
    Object.assign(this.produkty.find((p) => p.id === id)!, {
      zdjecie: null, kod_kreskowy: null, licencja_zdjecia: null,
    });
  }

  async czyPoprawiony(id: string) {
    return this.produkty.find((p) => p.id === id)?.poprawiony_recznie ?? false;
  }

  async dodajRodzaj(pola: Parameters<MagazynKatalogu['dodajRodzaj']>[0]) {
    this.zapisy += 1;
    if (this.rodzaje.some((r) => r.klucz === pola.klucz || r.nazwa === pola.nazwa)) throw new BladZapisu('23505');
    const id = `rodzaj-${(this.numer += 1)}`;
    this.rodzaje.push({ ...pola, id, produkt_premium_id: null, produkt_dyskont_id: null });
    return id;
  }

  async zmienRodzaj(id: string, zmiana: Parameters<MagazynKatalogu['zmienRodzaj']>[1]) {
    this.zapisy += 1;
    Object.assign(this.rodzaje.find((r) => r.id === id)!, zmiana);
  }

  async dodajProdukt(zapis: ZapisProduktu) {
    this.zapisy += 1;
    this.sprawdz(null, zapis);
    const id = `produkt-${(this.numer += 1)}`;
    this.produkty.push({
      ...structuredClone(zapis.pola),
      id,
      rodzaj_id: zapis.rodzaj_id,
      kod_kreskowy: zapis.kod_kreskowy,
      zrodlo: zapis.zrodlo,
      zdjecie: null,
      licencja_zdjecia: null,
      poprawiony_recznie: false,
    });
    return id;
  }

  async zmienProdukt(id: string, zapis: ZapisProduktu) {
    this.zapisy += 1;
    this.sprawdz(id, zapis);
    const produkt = this.produkty.find((p) => p.id === id)!;
    Object.assign(produkt, structuredClone(zapis.pola), {
      rodzaj_id: zapis.rodzaj_id,
      kod_kreskowy: zapis.kod_kreskowy,
      zrodlo: zapis.zrodlo,
      ...(zapis.usunZdjecie ? { zdjecie: null, licencja_zdjecia: null } : {}),
      ...(zapis.licencja_zdjecia ? { licencja_zdjecia: zapis.licencja_zdjecia } : {}),
    });
  }

  async zapiszPlik(sciezka: string, dane: Uint8Array) {
    this.zapisy += 1;
    this.pliki.set(sciezka, dane);
  }

  async usunPliki(sciezki: string[]) {
    this.zapisy += 1;
    for (const sciezka of sciezki) this.pliki.delete(sciezka);
  }

  async ustawZdjecie(idProduktu: string, sciezka: string, licencja: string) {
    this.zapisy += 1;
    Object.assign(this.produkty.find((p) => p.id === idProduktu)!, { zdjecie: sciezka, licencja_zdjecia: licencja });
  }

  produkt(klucz: string): ProduktWBazie {
    const produkt = this.produkty.find((p) => p.klucz === klucz);
    if (!produkt) throw new Error(`Brak produktu ${klucz}`);
    return produkt;
  }

  private sprawdz(id: string | null, zapis: ZapisProduktu) {
    if (this.odmowy.has(zapis.pola.klucz)) throw new BladZapisu('23514');
    const kolizja = this.produkty.some(
      (p) =>
        p.id !== id &&
        (p.klucz === zapis.pola.klucz || (zapis.kod_kreskowy !== null && p.kod_kreskowy === zapis.kod_kreskowy)),
    );
    if (kolizja) throw new BladZapisu('23505');
  }
}
