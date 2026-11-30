// Prawdziwy plik źródeł: Open Food Facts ma link do licencji CC BY-SA 3.0 i informację, że zdjęcia
// są zmniejszone.
import { describe, expect, it } from 'vitest';
import { czytajZrodla } from '../../src/dane/zrodla.ts';

describe('licencja zdjęć Open Food Facts', () => {
  it('ma link do samej licencji i mówi o zmniejszeniu zdjęć', async () => {
    const off = (await czytajZrodla())!.find((z) => z.klucz === 'open-food-facts')!;

    expect(off.licencja?.zdjecia).toEqual({
      nazwa: 'CC BY-SA 3.0',
      adres: 'https://creativecommons.org/licenses/by-sa/3.0/',
    });
    expect(off.licencja?.opis).toContain('pokazujemy je zmniejszone');
  });
});
