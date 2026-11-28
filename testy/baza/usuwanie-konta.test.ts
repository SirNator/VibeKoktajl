// F14 na projekcie deweloperskim: prawdziwa trasa, prawdziwa usługa logowania i baza.
// Usuwane są WYŁĄCZNIE konta tymczasowe; tester_a i tester_b test tylko liczy.
// Rolę „tester_a” z kryteriów karty gra konto tymczasowe „usuwane”, a drugiego konta „sąsiad”.
import { createServerClient } from '@supabase/ssr';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { DELETE } from '../../src/app/api/konto/route.ts';
import { adresTechniczny, nickZAdresu } from '../../src/domena/konto.ts';
import {
  TABELE_UZYTKOWNIKA,
  administrator,
  bezBledu,
  daneStartowe,
  gosc,
  kolumnaWlasciciela,
  kontoTymczasowe,
  srodowisko,
  wypelnijDane,
  type KontoTymczasowe,
} from './pomoc.ts';

/** Ciasteczka „przeglądarki”, z której idzie zapytanie do trasy. */
const przegladarka = vi.hoisted(() => ({ ciasteczka: new Map<string, string>() }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    getAll: () => [...przegladarka.ciasteczka].map(([name, value]) => ({ name, value })),
    set: (name: string, value: string) => {
      if (value) przegladarka.ciasteczka.set(name, value);
      else przegladarka.ciasteczka.delete(name);
    },
  }),
  // Serwer czyta z nagłówków, czy połączenie jest szyfrowane; tu „przeglądarka” działa po „http”.
  headers: async () => new Headers(),
}));

interface Konto extends KontoTymczasowe {
  nick: string;
}

const zalozone: Konto[] = [];

async function noweKonto(): Promise<Konto> {
  const konto = await kontoTymczasowe();
  const { data } = await konto.klient.auth.getUser();
  const gotowe = { ...konto, nick: nickZAdresu(data.user!.email) };
  zalozone.push(gotowe);
  await wypelnijDane(konto.id);
  return gotowe;
}

/** Jak bezBledu, dla odpowiedzi usługi logowania. */
function sprawdz({ error }: { error: { code?: string } | null }) {
  expect(error?.code).toBeUndefined();
  expect(error).toBeNull();
}

/** Loguje „przeglądarkę” na podane konto: sesja trafia do ciasteczek, jak w aplikacji. */
async function zalogujPrzegladarke(konto: Konto) {
  przegladarka.ciasteczka.clear();
  const env = srodowisko();
  const klient = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => [],
      setAll: (nowe) => {
        for (const { name, value } of nowe) if (value) przegladarka.ciasteczka.set(name, value);
      },
    },
  });
  const { session } = (await (await konto.nowaSesja()).auth.getSession()).data;
  sprawdz(await klient.auth.setSession(session!));
  await vi.waitFor(() => expect(przegladarka.ciasteczka.size).toBeGreaterThan(0));
}

async function usunPrzezTrase(tresc: unknown, origin = 'http://localhost:3000') {
  const odpowiedz = await DELETE(
    new Request('http://localhost:3000/api/konto', {
      method: 'DELETE',
      headers: { host: 'localhost:3000', origin, 'Content-Type': 'application/json' },
      body: JSON.stringify(tresc),
    }),
  );
  return { status: odpowiedz.status, tresc: (await odpowiedz.json()) as { wynik: string } };
}

/** Liczba rekordów konta w każdej tabeli użytkownika (widok z pełnymi uprawnieniami). */
async function rekordy(id: string) {
  const wynik: Record<string, number> = {};
  for (const tabela of TABELE_UZYTKOWNIKA) {
    const odpowiedz = await administrator()
      .from(tabela)
      .select('*', { count: 'exact', head: true })
      .eq(kolumnaWlasciciela(tabela), id);
    bezBledu({ data: odpowiedz.count, error: odpowiedz.error });
    wynik[tabela] = odpowiedz.count!;
  }
  return wynik;
}

const JEDEN_W_KAZDEJ = { profile: 1, pozycje_barku: 1, ustawienia_drinka: 1, wybory_drinka: 1 };
const PUSTO = { profile: 0, pozycje_barku: 0, ustawienia_drinka: 0, wybory_drinka: 0 };

const kontoIstnieje = async (id: string) => Boolean((await administrator().auth.admin.getUserById(id)).data.user);

/** Rekordy tester_b czytane jego własną sesją; test niczego mu nie zmienia. */
async function rekordyTesteraB() {
  const klient = gosc();
  sprawdz(
    await klient.auth.signInWithPassword({
      email: adresTechniczny('tester_b'),
      password: srodowisko().TESTER_B_HASLO,
    }),
  );
  const wynik: Record<string, unknown[]> = {};
  for (const tabela of TABELE_UZYTKOWNIKA) {
    wynik[tabela] = bezBledu(await klient.from(tabela).select('*').order(kolumnaWlasciciela(tabela))) as unknown[];
  }
  await klient.auth.signOut({ scope: 'local' });
  return wynik;
}

beforeAll(async () => {
  await daneStartowe();
});

afterAll(async () => {
  // Konta usunięte przez test już nie istnieją, więc błąd przy sprzątaniu pomijamy,
  // a na końcu sprawdzamy, że żadne nie zostało.
  for (const konto of zalozone) await konto.usun().catch(() => {});
  for (const konto of zalozone) expect(await kontoIstnieje(konto.id)).toBe(false);
});

describe('usunięcie konta', () => {
  let usuwane: Konto;
  let sasiad: Konto;
  let testerPrzed: Record<string, unknown[]>;
  let drugieUrzadzenie: Awaited<ReturnType<Konto['nowaSesja']>>;
  let wynik: Awaited<ReturnType<typeof usunPrzezTrase>>;

  beforeAll(async () => {
    usuwane = await noweKonto();
    sasiad = await noweKonto();
    testerPrzed = await rekordyTesteraB();
    drugieUrzadzenie = await usuwane.nowaSesja();
    expect(await rekordy(usuwane.id)).toEqual(JEDEN_W_KAZDEJ);

    await zalogujPrzegladarke(usuwane);
    wynik = await usunPrzezTrase({ nick: usuwane.nick });
  });

  it('F14-KA1: konto i wszystkie jego rekordy znikają', async () => {
    expect(wynik).toEqual({ status: 200, tresc: { wynik: 'usuniete' } });
    expect(await kontoIstnieje(usuwane.id)).toBe(false);
    expect(await rekordy(usuwane.id)).toEqual(PUSTO);
  });

  it('F14-KA1: logowanie tym nickiem się nie udaje', async () => {
    await expect(usuwane.nowaSesja()).rejects.toThrow('invalid_credentials');
  });

  it('sesja w przeglądarce znika z ciasteczek', () => {
    expect([...przegladarka.ciasteczka.keys()].filter((nazwa) => nazwa.includes('auth-token'))).toEqual([]);
  });

  it('sesja na drugim urządzeniu niczego już nie czyta ani nie zapisze', async () => {
    expect((await drugieUrzadzenie.auth.getUser()).data.user).toBeNull();
    // Stary żeton może być jeszcze ważny dla bazy, ale konta nie ma, więc nie ma czego czytać.
    expect((await drugieUrzadzenie.from('pozycje_barku').select('*')).data ?? []).toEqual([]);
    const zapis = await drugieUrzadzenie.from('profile').insert({ id: usuwane.id, imie: 'Zmyslone' });
    expect(zapis.error).not.toBeNull();
    expect(await rekordy(usuwane.id)).toEqual(PUSTO);
  });

  it('F14-KA2: dane drugiego konta i tester_b są nienaruszone', async () => {
    expect(await rekordy(sasiad.id)).toEqual(JEDEN_W_KAZDEJ);
    expect(await rekordyTesteraB()).toEqual(testerPrzed);
    expect(testerPrzed.pozycje_barku.length).toBeGreaterThan(0);
  });

  it('F14-KA6: ten sam nick zakłada nowe, puste konto', async () => {
    const haslo = `tmp-${crypto.randomUUID()}`;
    const klient = gosc();
    const nowe = await administrator().auth.admin.createUser({
      email: adresTechniczny(usuwane.nick),
      password: haslo,
      email_confirm: true,
    });
    expect(nowe.error?.code).toBeUndefined();
    const id = nowe.data.user!.id;
    zalozone.push({
      ...usuwane,
      id,
      async usun() {
        sprawdz(await administrator().auth.admin.deleteUser(id));
      },
    });

    expect(id).not.toBe(usuwane.id);
    expect(await rekordy(id)).toEqual(PUSTO);
    sprawdz(await klient.auth.signInWithPassword({ email: adresTechniczny(usuwane.nick), password: haslo }));
    expect(bezBledu(await klient.from('pozycje_barku').select('*'))).toEqual([]);
  });
});

describe('F14-KA4: próby usunięcia cudzego konta', () => {
  let swoje: Konto;
  let cudze: Konto;

  beforeAll(async () => {
    swoje = await noweKonto();
    cudze = await noweKonto();
  });

  async function obaZostaly() {
    for (const konto of [swoje, cudze]) {
      expect(await kontoIstnieje(konto.id)).toBe(true);
      expect(await rekordy(konto.id)).toEqual(JEDEN_W_KAZDEJ);
    }
  }

  it('trasa: nick cudzego konta z własną sesją', async () => {
    await zalogujPrzegladarke(swoje);

    expect(await usunPrzezTrase({ nick: cudze.nick })).toEqual({ status: 400, tresc: { wynik: 'zly_nick' } });
    await obaZostaly();
  });

  it('trasa: identyfikator cudzego konta obok własnego nicku', async () => {
    await zalogujPrzegladarke(swoje);

    expect((await usunPrzezTrase({ nick: swoje.nick, id: cudze.id })).status).toBe(400);
    await obaZostaly();
  });

  it('trasa: bez logowania', async () => {
    przegladarka.ciasteczka.clear();

    expect(await usunPrzezTrase({ nick: cudze.nick })).toEqual({ status: 401, tresc: { wynik: 'brak_sesji' } });
    await obaZostaly();
  });

  it('trasa: zapytanie z obcej strony z sesją właściciela', async () => {
    await zalogujPrzegladarke(swoje);

    expect((await usunPrzezTrase({ nick: swoje.nick }, 'http://obca.test')).status).toBe(403);
    await obaZostaly();
  });

  it('usługa logowania: funkcja administratora z sesją zwykłego użytkownika', async () => {
    for (const klient of [swoje.klient, gosc()]) {
      const proba = await klient.auth.admin.deleteUser(cudze.id);
      expect([401, 403]).toContain(proba.error?.status);
    }
    await obaZostaly();
  });

  it('usługa logowania: bezpośrednie zapytanie z kluczem publicznym i sesją', async () => {
    const env = srodowisko();
    const { session } = (await swoje.klient.auth.getSession()).data;
    for (const id of [cudze.id, swoje.id]) {
      const odpowiedz = await fetch(new URL(`/auth/v1/admin/users/${id}`, env.NEXT_PUBLIC_SUPABASE_URL), {
        method: 'DELETE',
        headers: {
          apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${session!.access_token}`,
        },
      });
      expect([401, 403]).toContain(odpowiedz.status);
    }
    await obaZostaly();
  });

  it('baza: usunięcie cudzych rekordów z sesją innego użytkownika nic nie kasuje', async () => {
    for (const tabela of TABELE_UZYTKOWNIKA) {
      await swoje.klient.from(tabela).delete().eq(kolumnaWlasciciela(tabela), cudze.id);
    }
    await obaZostaly();
  });
});

describe('F14-KA5: usługa logowania odmawia usunięcia', () => {
  it('dane zostają, odpowiedź to błąd, a użytkownik nadal jest zalogowany', async () => {
    const konto = await noweKonto();
    await zalogujPrzegladarke(konto);
    const prawdziwy = process.env.SUPABASE_SECRET_KEY;
    let wynik;
    try {
      // Prawdziwa odmowa usługi: serwer ma zły klucz, więc usunięcie się nie udaje.
      process.env.SUPABASE_SECRET_KEY = 'sb_secret_zmyslony_klucz_testu_KA5';
      wynik = await usunPrzezTrase({ nick: konto.nick });
    } finally {
      process.env.SUPABASE_SECRET_KEY = prawdziwy;
    }

    expect(wynik).toEqual({ status: 500, tresc: { wynik: 'blad' } });
    expect(await kontoIstnieje(konto.id)).toBe(true);
    expect(await rekordy(konto.id)).toEqual(JEDEN_W_KAZDEJ);
    expect(przegladarka.ciasteczka.size).toBeGreaterThan(0);
    await expect(konto.nowaSesja()).resolves.toBeTruthy();
  });
});

describe('dwa zapytania naraz', () => {
  it('konto znika raz, a żadna odpowiedź nie jest błędem usługi', async () => {
    const konto = await noweKonto();
    await zalogujPrzegladarke(konto);

    const wyniki = await Promise.all([
      usunPrzezTrase({ nick: konto.nick }),
      usunPrzezTrase({ nick: konto.nick }),
    ]);

    expect(wyniki.map((w) => w.tresc.wynik)).toContain('usuniete');
    for (const { tresc } of wyniki) expect(['usuniete', 'brak_sesji']).toContain(tresc.wynik);
    expect(await rekordy(konto.id)).toEqual(PUSTO);
  });
});
