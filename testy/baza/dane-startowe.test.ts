// F00-KA4: dwukrotne ładowanie danych startowych daje dokładnie dwa konta testowe i barki bez duplikatów.
import { beforeAll, describe, expect, it } from 'vitest';
import { KONTA_TESTOWE, PRODUKTY, PRZEPISY, SKLADNIKI } from '../../skrypty/dane-startowe/dane.ts';
import { wszystkieKonta } from '../../skrypty/dane-startowe/zaladuj.ts';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { administrator, bezBledu, daneStartowe } from './pomoc.ts';

interface Obraz {
  konta: number;
  barki: Record<string, string[]>;
  produkty: number;
  przepisy: number;
  skladniki: number;
}

async function obraz(): Promise<Obraz> {
  const admin = administrator();
  const konta = (await wszystkieKonta(admin)).filter((u) => u.email?.startsWith('tester_'));

  const barki: Record<string, string[]> = {};
  for (const konto of KONTA_TESTOWE) {
    const id = konta.find((u) => u.email === adresTechniczny(konto.nick))?.id;
    const pozycje = bezBledu(
      await admin.from('pozycje_barku').select('produkty(klucz)').eq('wlasciciel', id!),
    ) as unknown as { produkty: { klucz: string } }[];
    barki[konto.nick] = pozycje.map((p) => p.produkty.klucz).sort();
  }

  const przepisy = bezBledu(await admin.from('przepisy').select('id').like('klucz', 'tymcz-%'));
  const produkty = bezBledu(await admin.from('produkty').select('id').like('klucz', 'tymcz-%'));
  const skladniki = bezBledu(
    await admin.from('skladniki_przepisu').select('id').in('przepis_id', przepisy.map((p) => p.id)),
  );

  return {
    konta: konta.length,
    barki,
    produkty: produkty.length,
    przepisy: przepisy.length,
    skladniki: skladniki.length,
  };
}

describe('dane startowe ładowane dwa razy', () => {
  let pierwszy: Obraz;
  let drugi: Obraz;

  beforeAll(async () => {
    await daneStartowe();
    pierwszy = await obraz();
    await daneStartowe();
    drugi = await obraz();
  });

  it('dają dokładnie dwa konta testowe', () => {
    expect(drugi.konta).toBe(2);
  });

  it('dają barki bez duplikatów, z pozycjami startowymi', () => {
    for (const konto of KONTA_TESTOWE) {
      const barek = drugi.barki[konto.nick];
      expect(new Set(barek).size).toBe(barek.length);
      expect(barek).toEqual(expect.arrayContaining(konto.barek.map((p) => p.produkt)));
    }
  });

  it('nie dublują treści', () => {
    expect(drugi).toEqual(pierwszy);
    expect(drugi.produkty).toBe(PRODUKTY.length);
    expect(drugi.przepisy).toBe(PRZEPISY.length);
    expect(drugi.skladniki).toBe(SKLADNIKI.length);
  });
});
