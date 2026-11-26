// Atrapa zewnętrznej bazy produktów: odpowiada z danych w pamięci, bez sieci.
import type { ProduktZeZrodla, ZrodloProduktow } from '../../src/domena/zrodlo-produktow.ts';
import przykladowe from './produkty-ze-zrodla.json' with { type: 'json' };

export class AtrapaZrodlaProduktow implements ZrodloProduktow {
  readonly zapytania: string[] = [];
  private readonly produkty: ProduktZeZrodla[];

  constructor(produkty: ProduktZeZrodla[] = przykladowe) {
    this.produkty = produkty;
  }

  async pobierzPoKodzie(kodKreskowy: string): Promise<ProduktZeZrodla | null> {
    this.zapytania.push(kodKreskowy);
    const produkt = this.produkty.find((p) => p.kodKreskowy === kodKreskowy);
    return produkt ? { ...produkt } : null;
  }
}
