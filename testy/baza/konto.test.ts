// F01 na projekcie deweloperskim: rejestracja i logowanie, także z pominięciem formularza.
// Konta z publicznej rejestracji są kasowane po teście. Usługa ogranicza liczbę rejestracji
// z jednego adresu (30 na 5 minut), więc nie uruchamiaj tych testów w pętli.
import { randomBytes } from 'node:crypto';
import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { NextRequest } from 'next/server';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { wszystkieKonta } from '../../skrypty/dane-startowe/zaladuj.ts';
import { wyloguj, zaloguj, zarejestruj } from '../../src/dane/konto.ts';
import { KOMUNIKATY, adresTechniczny } from '../../src/domena/konto.ts';
import { proxy } from '../../src/proxy.ts';
import { administrator, daneStartowe, gosc, kontoTymczasowe, srodowisko } from './pomoc.ts';

// Tylko identyfikatory kont, które na pewno założył ten test.
const doUsuniecia = new Set<string>();

const losowyNick = () => `tmp_${randomBytes(6).toString('hex')}`;
const losoweHaslo8 = () => randomBytes(6).toString('base64url').slice(0, 8);
const formularz = (nick: string, haslo: string) => ({ nick, haslo, powtorzenie: haslo });

/** Rejestracja prosto w usłudze, tak jak mógłby to zrobić ktoś z pominięciem formularza. */
async function rejestracjaZPominieciemFormularza(email: string, password: string) {
  const { data, error } = await gosc().auth.signUp({ email, password });
  if (data.user?.id) doUsuniecia.add(data.user.id);
  return { zalozone: Boolean(data.user), sesja: Boolean(data.session), status: error?.status, kod: error?.code };
}

async function idZSesji(supabase: SupabaseClient): Promise<string> {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(`Brak sesji (kod: ${error.code})`);
  doUsuniecia.add(data.user.id);
  return data.user.id;
}

/** Klient jak w przeglądarce: sesja w ciasteczkach. */
function urzadzenieZCiasteczkami() {
  const env = srodowisko();
  const ciasteczka = new Map<string, string>();
  const klient = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => [...ciasteczka].map(([name, value]) => ({ name, value })),
      setAll: (nowe) => {
        for (const { name, value } of nowe) {
          if (value) ciasteczka.set(name, value);
          else ciasteczka.delete(name);
        }
      },
    },
  });
  return { klient, ciasteczka };
}

beforeAll(async () => {
  await daneStartowe();
});

afterAll(async () => {
  const admin = administrator();
  for (const id of doUsuniecia) {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error && error.code !== 'user_not_found') {
      throw new Error(`Nie usunięto konta tymczasowego (kod: ${error.code})`);
    }
  }
});

describe('F01-KA1: rejestracja, wylogowanie, ponowne logowanie', () => {
  it('nowe konto z hasłem 8-znakowym loguje od razu i po wylogowaniu', async () => {
    const { klient: supabase } = urzadzenieZCiasteczkami();
    const nick = losowyNick();
    const haslo = losoweHaslo8();

    expect(await zarejestruj(supabase, formularz(nick, haslo))).toEqual({ ok: true });
    const id = await idZSesji(supabase);

    await wyloguj(supabase);
    expect((await supabase.auth.getSession()).data.session).toBeNull();

    // Wielkość liter i spacje z brzegów nie mają znaczenia.
    expect(await zaloguj(supabase, { nick: `  ${nick.toUpperCase()} `, haslo })).toEqual({ ok: true });
    expect(await idZSesji(supabase)).toBe(id);
  });

  it('wylogowanie na jednym urządzeniu nie wylogowuje drugiego', async () => {
    const konto = await kontoTymczasowe();
    doUsuniecia.add(konto.id);
    const { data } = await konto.klient.auth.getUser();
    const haslo = losoweHaslo8();
    await administrator().auth.admin.updateUserById(konto.id, { password: haslo });
    const nick = data.user!.email!.split('@')[0];
    const telefon = gosc();
    const komputer = gosc();
    expect(await zaloguj(telefon, { nick, haslo })).toEqual({ ok: true });
    expect(await zaloguj(komputer, { nick, haslo })).toEqual({ ok: true });

    await wyloguj(komputer);

    expect((await komputer.auth.getSession()).data.session).toBeNull();
    expect((await telefon.auth.refreshSession()).error).toBeNull();
  });
});

describe('F01-KA2: format konta pilnowany przez bazę', () => {
  const hex = () => randomBytes(10).toString('hex');

  it.each([
    ['nick 2 znaki', () => `${hex().slice(0, 2)}@vibekoktajl.invalid`],
    ['nick 21 znaków', () => `tmp_${hex().slice(0, 17)}@vibekoktajl.invalid`],
    ['polska litera', () => `tmp_ł${hex().slice(0, 8)}@vibekoktajl.invalid`],
    ['spacja', () => `tmp ${hex().slice(0, 8)}@vibekoktajl.invalid`],
    ['adres spoza domeny technicznej', () => `tmp_${hex().slice(0, 8)}@example.com`],
  ])('odrzuca rejestrację: %s', async (_opis, adres) => {
    const wynik = await rejestracjaZPominieciemFormularza(adres(), losoweHaslo8());
    // 429 oznaczałoby limit usługi, a nie działającą regułę.
    expect(wynik.status).not.toBe(429);
    expect(wynik.zalozone).toBe(false);
    expect(wynik.status).toBeGreaterThanOrEqual(400);
  });

  it.each([3, 20])('przyjmuje nick o długości %i', async (dlugosc) => {
    const nick = `${dlugosc === 3 ? '' : 'tmp_'}${hex()}`.slice(0, dlugosc);
    const supabase = gosc();
    expect(await zarejestruj(supabase, formularz(nick, losoweHaslo8()))).toEqual({ ok: true });
    await idZSesji(supabase);
  });

  it('nie pozwala zmienić adresu konta na niezgodny z regułą', async () => {
    const konto = await kontoTymczasowe();
    doUsuniecia.add(konto.id);
    const admin = administrator();
    const przed = (await admin.auth.admin.getUserById(konto.id)).data.user!.email;

    const { error } = await admin.auth.admin.updateUserById(konto.id, {
      email: `${randomBytes(1).toString('hex')}@vibekoktajl.invalid`,
      email_confirm: true,
    });

    expect(error).not.toBeNull();
    expect((await admin.auth.admin.getUserById(konto.id)).data.user!.email).toBe(przed);
  });
});

describe('F01-KA3: zajęty nick', () => {
  it('„Tester_A” jest zajęty jako „tester_a”, a konto zostaje bez zmian', async () => {
    const wynik = await zarejestruj(gosc(), formularz('Tester_A', losoweHaslo8()));
    expect(wynik).toEqual({ ok: false, bledy: { nick: 'Ten nick jest już zajęty' } });
    expect(await zaloguj(gosc(), { nick: 'tester_a', haslo: srodowisko().TESTER_A_HASLO })).toEqual({ ok: true });
  });

  it('dwie rejestracje naraz dają jedno konto', async () => {
    const nick = losowyNick();
    const haslo = losoweHaslo8();
    const urzadzenia = [gosc(), gosc()];

    const wyniki = await Promise.all(urzadzenia.map((s) => zarejestruj(s, formularz(nick, haslo))));

    const udane = wyniki.findIndex((w) => w.ok);
    if (udane >= 0) await idZSesji(urzadzenia[udane]);
    expect(wyniki.filter((w) => w.ok)).toHaveLength(1);
    const konta = await wszystkieKonta(administrator());
    expect(konta.filter((k) => k.email === adresTechniczny(nick))).toHaveLength(1);
  });
});

describe('F01-KA4: hasło pilnowane przez usługę', () => {
  it('7 znaków z pominięciem formularza: konto nie powstaje', async () => {
    const wynik = await rejestracjaZPominieciemFormularza(adresTechniczny(losowyNick()), losoweHaslo8().slice(0, 7));
    expect(wynik).toMatchObject({ zalozone: false, kod: 'weak_password' });
  });
});

describe('F01-KA5: złe dane logowania', () => {
  it('złe hasło i nieistniejący nick dają ten sam komunikat', async () => {
    const oczekiwane = { ok: false, bledy: { formularz: KOMUNIKATY.zleLogowanie } };
    expect(await zaloguj(gosc(), { nick: 'tester_a', haslo: losoweHaslo8() })).toEqual(oczekiwane);
    expect(await zaloguj(gosc(), { nick: losowyNick(), haslo: losoweHaslo8() })).toEqual(oczekiwane);
  });
});

describe('F01-KA6: dostęp według sesji', () => {
  it('gość nie dostaje żadnej pozycji barku', async () => {
    const { data } = await gosc().from('pozycje_barku').select('*');
    expect(data ?? []).toEqual([]);
  });

  it('proxy wpuszcza z prawdziwą sesją, a po wylogowaniu odsyła na logowanie', async () => {
    const env = srodowisko();
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', env.NEXT_PUBLIC_SUPABASE_URL);
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    const { klient: urzadzenie, ciasteczka } = urzadzenieZCiasteczkami();
    expect(await zaloguj(urzadzenie, { nick: 'tester_a', haslo: env.TESTER_A_HASLO })).toEqual({ ok: true });
    const naglowek = [...ciasteczka].map(([nazwa, wartosc]) => `${nazwa}=${wartosc}`).join('; ');
    const dokad = async (sciezka: string) => {
      const zadanie = new NextRequest(`http://localhost:3000${sciezka}`, { headers: { cookie: naglowek } });
      const cel = (await proxy(zadanie)).headers.get('location');
      return cel ? new URL(cel).pathname : null;
    };

    expect(await dokad('/konto')).toBeNull();
    expect(await dokad('/')).toBe('/powitanie');

    await wyloguj(urzadzenie);
    expect(ciasteczka.size).toBe(0);
    // Nawet zachowana kopia starych ciasteczek nie daje już wejścia.
    expect(await dokad('/konto')).toBe('/');
    vi.unstubAllEnvs();
  });
});
