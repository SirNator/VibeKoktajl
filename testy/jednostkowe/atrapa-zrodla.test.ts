import { describe, expect, it } from 'vitest';
import { AtrapaZrodlaProduktow } from '../atrapy/zrodlo-produktow.ts';

describe('atrapa zewnętrznej bazy produktów', () => {
  it('zwraca produkt po kodzie z zerami na początku i zapamiętuje zapytanie', async () => {
    const zrodlo = new AtrapaZrodlaProduktow();
    const produkt = await zrodlo.pobierzPoKodzie('0000000000017');
    expect(produkt?.kodKreskowy).toBe('0000000000017');
    expect(zrodlo.zapytania).toEqual(['0000000000017']);
  });

  it('zwraca null dla nieznanego kodu', async () => {
    await expect(new AtrapaZrodlaProduktow().pobierzPoKodzie('17')).resolves.toBeNull();
  });
});
