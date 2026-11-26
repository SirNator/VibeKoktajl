// Zmyślony katalog do testów importu, czytany tym samym czytnikiem co prawdziwe treści.
import { fileURLToPath } from 'node:url';
import { czytajKatalog } from '../../skrypty/tresci/czytaj.ts';
import type { PlikiKatalogu } from '../../src/domena/import-katalogu.ts';
import type { ProduktZeZrodla } from '../../src/domena/zrodlo-produktow.ts';

export const KOD_ZE_ZDJECIEM = '0080000099901';
export const KOD_BEZ_ZDJECIA = '0080000099902';

export function katalogTestowy(): PlikiKatalogu {
  const { pliki, bledy } = czytajKatalog(fileURLToPath(new URL('./katalog-importu/', import.meta.url)));
  if (bledy.length > 0) throw new Error(`Błąd plików testowych: ${bledy.join('; ')}`);
  return pliki;
}

/** Źródło zna dwa produkty z katalogu testowego: jeden ze zdjęciem, drugi bez. */
export const PRODUKTY_ZRODLA: ProduktZeZrodla[] = [
  {
    kodKreskowy: KOD_ZE_ZDJECIEM,
    nazwa: 'Rum biały',
    marka: 'Marka testowa F03',
    adresZdjecia: 'https://przyklad.invalid/rum.jpg',
    licencjaZdjecia: 'licencja testowa',
  },
  { kodKreskowy: KOD_BEZ_ZDJECIA, nazwa: 'Rum tani', marka: null, adresZdjecia: null, licencjaZdjecia: null },
];
