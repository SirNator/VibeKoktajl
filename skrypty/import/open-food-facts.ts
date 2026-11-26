// Open Food Facts jako źródło zdjęć produktów (D-A5, DEC-17).
// Nagłówek zapytań zawiera tylko nazwę aplikacji i wersję, bez adresu kontaktowego.
import type { ProduktZeZrodla, ZrodloProduktow } from '../../src/domena/zrodlo-produktow.ts';

const ADRES_API = 'https://world.openfoodfacts.org/api/v2/product';
export const NAGLOWEK_KLIENTA = 'VibeKoktajl/0.1.0';
export const LICENCJA_ZDJEC = 'CC BY-SA 3.0 (Open Food Facts)';
// Limit usługi: 15 odczytów produktu na minutę.
export const ODSTEP_MS = 4100;
const MAKS_BAJTOW = 15 * 1024 * 1024;
const LIMIT_CZASU_MS = 20_000;

export interface UstawieniaZrodla {
  pobierz?: typeof fetch;
  czekaj?(ms: number): Promise<void>;
  teraz?(): number;
}

/** Adres zdjęcia pochodzi z odpowiedzi usługi, więc pobieramy tylko z jej serwerów po HTTPS. */
function adresDozwolony(adres: string): boolean {
  try {
    const { protocol, hostname } = new URL(adres);
    return protocol === 'https:' && (hostname === 'openfoodfacts.org' || hostname.endsWith('.openfoodfacts.org'));
  } catch {
    return false;
  }
}

export function openFoodFacts(ustawienia: UstawieniaZrodla = {}): ZrodloProduktow {
  const pobierz = ustawienia.pobierz ?? fetch;
  const czekaj = ustawienia.czekaj ?? ((ms: number) => new Promise<void>((dalej) => setTimeout(dalej, ms)));
  const teraz = ustawienia.teraz ?? Date.now;
  let ostatnieZapytanie = Number.NEGATIVE_INFINITY;

  const zapytaj = (adres: string) =>
    pobierz(adres, {
      headers: { 'User-Agent': NAGLOWEK_KLIENTA },
      signal: AbortSignal.timeout(LIMIT_CZASU_MS),
    });

  return {
    async pobierzPoKodzie(kodKreskowy): Promise<ProduktZeZrodla | null> {
      if (!/^\d{8,14}$/.test(kodKreskowy)) return null;
      const przerwa = ostatnieZapytanie + ODSTEP_MS - teraz();
      if (przerwa > 0) await czekaj(przerwa);
      ostatnieZapytanie = teraz();

      const odpowiedz = await zapytaj(`${ADRES_API}/${kodKreskowy}.json?fields=product_name,brands,image_front_url`);
      if (odpowiedz.status === 404) return null;
      if (!odpowiedz.ok) throw new Error(`Źródło odpowiedziało kodem ${odpowiedz.status}`);
      const dane = (await odpowiedz.json()) as {
        status?: number;
        product?: { product_name?: string; brands?: string; image_front_url?: string };
      };
      if (dane.status === 0 || !dane.product) return null;

      const adresZdjecia = dane.product.image_front_url;
      const maZdjecie = !!adresZdjecia && adresDozwolony(adresZdjecia);
      return {
        kodKreskowy,
        nazwa: dane.product.product_name ?? '',
        marka: dane.product.brands || null,
        adresZdjecia: maZdjecie ? adresZdjecia : null,
        licencjaZdjecia: maZdjecie ? LICENCJA_ZDJEC : null,
      };
    },

    async pobierzZdjecie(adres) {
      if (!adresDozwolony(adres)) throw new Error('Niedozwolony adres zdjęcia');
      const odpowiedz = await zapytaj(adres);
      if (!odpowiedz.ok) throw new Error(`Źródło odpowiedziało kodem ${odpowiedz.status}`);
      // Przekierowanie nie może wyprowadzić poza serwery źródła.
      if (odpowiedz.url && !adresDozwolony(odpowiedz.url)) throw new Error('Niedozwolony adres zdjęcia');
      if (!odpowiedz.headers.get('content-type')?.startsWith('image/')) throw new Error('To nie jest zdjęcie');
      const dane = new Uint8Array(await odpowiedz.arrayBuffer());
      if (dane.length === 0 || dane.length > MAKS_BAJTOW) throw new Error('Zły rozmiar zdjęcia');
      return dane;
    },
  };
}
