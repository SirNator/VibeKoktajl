// Atrapa zewnętrznej bazy produktów: odpowiada z danych w pamięci, bez sieci.
import sharp from 'sharp';
import type { ProduktZeZrodla, ZrodloProduktow } from '../../src/domena/zrodlo-produktow.ts';
import przykladowe from './produkty-ze-zrodla.json' with { type: 'json' };

/** Mały, poprawny obrazek tworzony w pamięci. */
const obrazek = () =>
  sharp({ create: { width: 4, height: 4, channels: 3, background: '#808080' } })
    .png()
    .toBuffer();

export class AtrapaZrodlaProduktow implements ZrodloProduktow {
  readonly zapytania: string[] = [];
  readonly pobraneZdjecia: string[] = [];
  /** Ile kolejnych wywołań (obu metod) ma się nie udać, jak przy braku sieci. */
  awarie = 0;
  private readonly produkty: ProduktZeZrodla[];

  constructor(produkty: ProduktZeZrodla[] = przykladowe) {
    this.produkty = produkty;
  }

  async pobierzPoKodzie(kodKreskowy: string): Promise<ProduktZeZrodla | null> {
    this.zapytania.push(kodKreskowy);
    this.sprawdzSiec();
    const produkt = this.produkty.find((p) => p.kodKreskowy === kodKreskowy);
    return produkt ? { ...produkt } : null;
  }

  async pobierzZdjecie(adres: string): Promise<Uint8Array> {
    this.pobraneZdjecia.push(adres);
    this.sprawdzSiec();
    return obrazek();
  }

  private sprawdzSiec() {
    if (this.awarie > 0) {
      this.awarie -= 1;
      throw new Error('Brak sieci (atrapa)');
    }
  }
}
