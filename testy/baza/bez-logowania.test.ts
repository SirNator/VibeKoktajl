// F00-KA5: bez zalogowania nie ma dostępu do danych. Każda tabela ma włączone RLS.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  TABELE_TRESCI,
  TABELE_UZYTKOWNIKA,
  TABELE_WEWNETRZNE,
  administrator,
  daneStartowe,
  gosc,
  kontoTymczasowe,
  wypelnijDane,
  type KontoTymczasowe,
} from './pomoc.ts';

let konto: KontoTymczasowe;

beforeAll(async () => {
  await daneStartowe();
  konto = await kontoTymczasowe();
  await wypelnijDane(konto.id);
});

afterAll(async () => {
  await konto?.usun();
});

describe('zapytania bez zalogowania', () => {
  it.each(TABELE_UZYTKOWNIKA)('nie odczytują tabeli z danymi użytkowników: %s', async (tabela) => {
    // Kontrola: tabela istnieje i coś w niej jest, więc pusty wynik gościa coś znaczy.
    const pelny = await administrator().from(tabela).select('*', { count: 'exact', head: true });
    expect(pelny.error).toBeNull();
    expect(pelny.count).toBeGreaterThan(0);

    const { data, error } = await gosc().from(tabela).select('*');
    expect(data ?? []).toEqual([]);
    if (error) expect(error.code).toBe('42501');
  });

  it.each([...TABELE_TRESCI, ...TABELE_WEWNETRZNE])('nie odczytują tabeli: %s', async (tabela) => {
    const { data, error } = await gosc().from(tabela).select('*');
    expect(data ?? []).toEqual([]);
    expect(error?.code).toBe('42501');
  });

  it('nie dodają danych', async () => {
    const { error } = await gosc().from('profile').insert({ id: konto.id, imie: 'Obcy' });
    expect(error?.code).toBe('42501');
  });

  it('nie wywołują funkcji pomocniczych', async () => {
    const { error } = await gosc().rpc('tabele_bez_rls');
    expect(error).not.toBeNull();
  });
});

describe('Row Level Security', () => {
  it('jest włączone dla każdej tabeli', async () => {
    const { data, error } = await administrator().rpc('tabele_bez_rls');
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
