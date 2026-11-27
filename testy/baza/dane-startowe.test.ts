// F00-KA4: dwukrotne ładowanie danych startowych daje dokładnie dwa konta testowe i barki bez duplikatów.
// Treści (katalog i przepisy) pochodzą z importu; dane startowe ich nie tworzą.
import { beforeAll, describe, expect, it } from 'vitest';
import { KONTA_TESTOWE } from '../../skrypty/dane-startowe/dane.ts';
import { wszystkieKonta } from '../../skrypty/dane-startowe/zaladuj.ts';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { TABELE_TRESCI, administrator, bezBledu, daneStartowe } from './pomoc.ts';

interface Obraz {
  konta: number;
  barki: Record<string, string[]>;
  tresci: Record<string, number | null>;
}

async function liczbyTresci(): Promise<Obraz['tresci']> {
  const tresci: Obraz['tresci'] = {};
  for (const tabela of TABELE_TRESCI) {
    const { count, error } = await administrator().from(tabela).select('*', { count: 'exact', head: true });
    bezBledu({ data: true, error });
    tresci[tabela] = count;
  }
  return tresci;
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

  return { konta: konta.length, barki, tresci: await liczbyTresci() };
}

describe('dane startowe ładowane dwa razy', () => {
  let przed: Obraz['tresci'];
  let pierwszy: Obraz;
  let drugi: Obraz;

  beforeAll(async () => {
    przed = await liczbyTresci();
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

  it('nie tworzą ani nie dublują treści', () => {
    expect(drugi).toEqual(pierwszy);
    expect(drugi.tresci).toEqual(przed);
  });

  it('nie ma już tymczasowych treści „tymcz-…”', async () => {
    for (const tabela of ['rodzaje_skladnikow', 'produkty', 'przepisy', 'okazje']) {
      expect(bezBledu(await administrator().from(tabela).select('id').like('klucz', 'tymcz-%')), tabela).toEqual([]);
    }
  });
});
