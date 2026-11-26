// Źródło danych o produktach z zewnętrznej bazy (np. Open Food Facts), używane przez import (F03).
// Testy korzystają z atrapy i nie łączą się z zewnętrznymi bazami.

export interface ProduktZeZrodla {
  /** Tekst, żeby zachować zera na początku. */
  kodKreskowy: string;
  nazwa: string;
  marka: string | null;
  adresZdjecia: string | null;
  licencjaZdjecia: string | null;
}

export interface ZrodloProduktow {
  /** Zwraca null, gdy źródło nie zna produktu o tym kodzie. */
  pobierzPoKodzie(kodKreskowy: string): Promise<ProduktZeZrodla | null>;
}
