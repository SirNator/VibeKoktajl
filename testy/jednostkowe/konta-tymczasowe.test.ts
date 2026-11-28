// F14-Z2: pomocnik testów bazy nie zostawia kont tymczasowych, gdy przygotowanie się nie uda.
// Usługę udają atrapy: bez sieci i bez pliku .env.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { kontoTymczasowe, usunPozostaleKonta } from '../baza/pomoc.ts';

const atrapy = vi.hoisted(() => ({ createUser: vi.fn(), deleteUser: vi.fn(), signInWithPassword: vi.fn() }));

vi.mock('../../skrypty/wspolne.ts', async (oryginal) => ({
  ...(await oryginal<typeof import('../../skrypty/wspolne.ts')>()),
  wymagajSrodowiska: () => ({
    NEXT_PUBLIC_SUPABASE_URL: 'http://atrapa.test',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_zmyslony',
    SUPABASE_SECRET_KEY: 'zmyslony',
  }),
  klient: () => ({
    auth: {
      signInWithPassword: atrapy.signInWithPassword,
      admin: { createUser: atrapy.createUser, deleteUser: atrapy.deleteUser },
    },
  }),
}));

const zalozone = (id: string) => ({ data: { user: { id } }, error: null });
const LIMIT = { error: { code: 'over_request_rate_limit' } };
const usuniete = () => atrapy.deleteUser.mock.calls.map(([id]) => id as string).sort();

beforeEach(() => {
  vi.resetAllMocks();
  atrapy.createUser.mockResolvedValue(zalozone('konto-1'));
  atrapy.signInWithPassword.mockResolvedValue({ error: null });
  atrapy.deleteUser.mockResolvedValue({ error: null });
});

describe('sprzątanie kont tymczasowych', () => {
  it('konto, którego nie udało się zalogować, jest usuwane', async () => {
    atrapy.signInWithPassword.mockResolvedValue(LIMIT);

    await expect(kontoTymczasowe()).rejects.toThrow('over_request_rate_limit');
    await usunPozostaleKonta();

    expect(usuniete()).toEqual(['konto-1']);
  });

  it('z pary kont usuwa także to, które powstaje już po błędzie pierwszego', async () => {
    let dokonczDrugie!: () => void;
    atrapy.createUser.mockResolvedValueOnce(zalozone('konto-1')).mockReturnValueOnce(
      new Promise((spelnij) => {
        dokonczDrugie = () => spelnij(zalozone('konto-2'));
      }),
    );
    atrapy.signInWithPassword.mockResolvedValueOnce(LIMIT);

    await expect(Promise.all([kontoTymczasowe(), kontoTymczasowe()])).rejects.toThrow();
    const sprzatanie = usunPozostaleKonta();
    dokonczDrugie();
    await sprzatanie;

    expect(usuniete()).toEqual(['konto-1', 'konto-2']);
  });

  it('konta usuniętego przez test nie usuwa drugi raz', async () => {
    const konto = await kontoTymczasowe();
    await konto.usun();

    await usunPozostaleKonta();

    expect(atrapy.deleteUser).toHaveBeenCalledOnce();
  });

  it('konto, którego już nie ma, nie jest błędem', async () => {
    await kontoTymczasowe();
    atrapy.deleteUser.mockResolvedValue({ error: { code: 'user_not_found' } });

    await expect(usunPozostaleKonta()).resolves.toBeUndefined();
  });

  it('nieudane usunięcie zgłasza, a następne sprzątanie próbuje ponownie', async () => {
    await kontoTymczasowe();
    atrapy.deleteUser.mockResolvedValueOnce({ error: { code: 'unexpected_failure' } });

    await expect(usunPozostaleKonta()).rejects.toThrow('Nie usunięto kont tymczasowych: 1');
    await usunPozostaleKonta();

    expect(usuniete()).toEqual(['konto-1', 'konto-1']);
  });
});
