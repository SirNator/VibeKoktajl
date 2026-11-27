// Zmyślone treści do testów importu przepisów, czytane tym samym czytnikiem co prawdziwe.
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { czytajTresci, type ObrazZPliku } from '../../skrypty/tresci/czytaj.ts';
import type { Tresci } from '../../src/domena/tresci.ts';

export function trescTestowa(): Tresci {
  const { tresci, bledy } = czytajTresci(fileURLToPath(new URL('./przepisy-importu/', import.meta.url)));
  if (bledy.length > 0) throw new Error(`Błąd plików testowych: ${bledy.join('; ')}`);
  return tresci;
}

/** Mały obraz tworzony w pamięci; inny kolor daje inny plik i inny odcisk. */
export async function obrazTestowy(kolor = '#808080'): Promise<ObrazZPliku> {
  const dane = await sharp({ create: { width: 8, height: 6, channels: 3, background: kolor } })
    .jpeg()
    .toBuffer();
  return { dane, odcisk: createHash('sha256').update(dane).digest('hex').slice(0, 12) };
}
