// Pomniejszenie zdjęcia do dwóch rozmiarów w formacie WebP (D-A5).
// Proporcje zostają, małych zdjęć nie powiększamy, a dane z aparatu (metadane) nie są kopiowane.
import sharp from 'sharp';
import { ROZMIAR_MINIATURY, ROZMIAR_WIDOKU } from '../../src/domena/zdjecia-produktow.ts';

export interface Obrazy {
  miniatura: Uint8Array;
  widok: Uint8Array;
}

export async function przygotujObrazy(dane: Uint8Array): Promise<Obrazy> {
  const wRozmiarze = (bok: number) =>
    sharp(dane)
      // Obrót zgodnie z informacją z aparatu, zanim zniknie razem z metadanymi.
      .rotate()
      .resize({ width: bok, height: bok, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

  const [miniatura, widok] = await Promise.all([wRozmiarze(ROZMIAR_MINIATURY), wRozmiarze(ROZMIAR_WIDOKU)]);
  return { miniatura, widok };
}
