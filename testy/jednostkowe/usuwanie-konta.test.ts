// F14: reguły trasy usuwania konta na atrapach usługi (bez sieci). Nicki są zmyślone.
// Prawdziwe usuwanie sprawdza testy/baza/usuwanie-konta.test.ts.
import type { SupabaseClient } from '@supabase/supabase-js';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import konfiguracjaNext from '../../next.config.ts';
import { DELETE } from '../../src/app/api/konto/route.ts';
import { czytajZrodla } from '../../src/dane/zrodla.ts';
import { poprosOUsuniecie } from '../../src/dane/usuwanie-konta.ts';
import { przekierowanie } from '../../src/domena/dostep.ts';
import { nickZgodny } from '../../src/domena/konto.ts';
import { zrodlaZPliku } from '../../src/domena/zrodla.ts';

const atrapy = vi.hoisted(() => ({
  getUser: vi.fn(),
  signOut: vi.fn(),
  deleteUser: vi.fn(),
  pelne: vi.fn(),
}));

vi.mock('../../src/dane/serwer.ts', () => ({
  klientSerwera: async () => ({ auth: { getUser: atrapy.getUser, signOut: atrapy.signOut } }),
}));
vi.mock('../../src/serwer/klient-pelny.ts', () => ({ klientPelnychUprawnien: atrapy.pelne }));

const ID = '00000000-0000-4000-8000-000000000001';
const OBCE_ID = '00000000-0000-4000-8000-000000000002';

function zapytanie(tresc: unknown, naglowki: Record<string, string> = {}) {
  return new Request('http://aplikacja.test/api/konto', {
    method: 'DELETE',
    headers: { host: 'aplikacja.test', origin: 'http://aplikacja.test', ...naglowki },
    body: typeof tresc === 'string' ? tresc : JSON.stringify(tresc),
  });
}

async function wyslij(tresc: unknown, naglowki?: Record<string, string>) {
  const odpowiedz = await DELETE(zapytanie(tresc, naglowki));
  return { status: odpowiedz.status, tresc: await odpowiedz.json(), naglowki: odpowiedz.headers };
}

beforeEach(() => {
  vi.resetAllMocks();
  atrapy.getUser.mockResolvedValue({
    data: { user: { id: ID, email: 'probny_1@vibekoktajl.invalid' } },
    error: null,
  });
  atrapy.signOut.mockResolvedValue({ error: null });
  atrapy.deleteUser.mockResolvedValue({ error: null });
  atrapy.pelne.mockImplementation(
    () => ({ auth: { admin: { deleteUser: atrapy.deleteUser } } }) as unknown as SupabaseClient,
  );
});

describe('trasa usuwania konta', () => {
  it('usuwa trwale konto z sesji i kończy sesję', async () => {
    const wynik = await wyslij({ nick: ' Probny_1 ' });

    expect(wynik).toMatchObject({ status: 200, tresc: { wynik: 'usuniete' } });
    expect(atrapy.deleteUser).toHaveBeenCalledExactlyOnceWith(ID, false);
    expect(atrapy.signOut).toHaveBeenCalledExactlyOnceWith({ scope: 'local' });
    expect(wynik.naglowki.get('cache-control')).toBe('no-store');
  });

  it('F14-KA4: nick innego konta niczego nie usuwa', async () => {
    const wynik = await wyslij({ nick: 'probny_2' });

    expect(wynik).toMatchObject({ status: 400, tresc: { wynik: 'zly_nick' } });
    expect(atrapy.pelne).not.toHaveBeenCalled();
    expect(atrapy.deleteUser).not.toHaveBeenCalled();
  });

  it.each([
    ['identyfikator obok nicku', { nick: 'probny_1', id: OBCE_ID }],
    ['sam identyfikator', { id: OBCE_ID }],
    ['nick jako lista', { nick: ['probny_1'] }],
    ['pusta treść', ''],
    ['nie JSON', 'nick=probny_1'],
    ['lista zamiast obiektu', ['probny_1']],
  ])('F14-KA4: %s odrzuca zapytanie przed sprawdzeniem sesji', async (_opis, tresc) => {
    const wynik = await wyslij(tresc);

    expect(wynik.status).toBe(400);
    expect(atrapy.getUser).not.toHaveBeenCalled();
    expect(atrapy.deleteUser).not.toHaveBeenCalled();
  });

  it.each(['http://obca.test', 'null', 'to-nie-adres'])('zapytanie ze strony „%s” jest odrzucone', async (origin) => {
    const wynik = await wyslij({ nick: 'probny_1' }, { origin });

    expect(wynik.status).toBe(403);
    expect(atrapy.deleteUser).not.toHaveBeenCalled();
  });

  it('za pośrednikiem liczy się adres z nagłówka x-forwarded-host', async () => {
    const wynik = await wyslij(
      { nick: 'probny_1' },
      { origin: 'https://vibekoktajl.test', 'x-forwarded-host': 'vibekoktajl.test' },
    );

    expect(wynik.status).toBe(200);
  });

  it('zapytanie bez nagłówka Origin przechodzi: i tak decyduje sesja', async () => {
    const odpowiedz = await DELETE(
      new Request('http://aplikacja.test/api/konto', {
        method: 'DELETE',
        headers: { host: 'aplikacja.test' },
        body: JSON.stringify({ nick: 'probny_1' }),
      }),
    );

    expect(odpowiedz.status).toBe(200);
    expect(atrapy.deleteUser).toHaveBeenCalledExactlyOnceWith(ID, false);
  });

  it.each([
    ['brak ciasteczek', { name: 'AuthSessionMissingError', status: 400 }],
    ['wygasła sesja', { name: 'AuthApiError', status: 401 }],
    ['konto już nie istnieje', { name: 'AuthApiError', status: 403 }],
  ])('bez ważnej sesji (%s): 401 i nic nie jest usuwane', async (_opis, error) => {
    atrapy.getUser.mockResolvedValue({ data: { user: null }, error });

    const wynik = await wyslij({ nick: 'probny_1' });

    expect(wynik).toMatchObject({ status: 401, tresc: { wynik: 'brak_sesji' } });
    expect(atrapy.deleteUser).not.toHaveBeenCalled();
  });

  it.each([
    ['brak sieci przy sprawdzaniu sesji', () => atrapy.getUser.mockResolvedValue({ data: { user: null }, error: { name: 'AuthRetryableFetchError', status: 0 } })],
    ['usługa odmawia usunięcia', () => atrapy.deleteUser.mockResolvedValue({ error: { code: 'unexpected_failure', status: 500 } })],
    ['usunięcie przerywa się wyjątkiem', () => atrapy.deleteUser.mockRejectedValue(new Error('przerwane'))],
    ['brak klucza na serwerze', () => atrapy.pelne.mockReturnValue(null)],
  ])('F14-KA5: %s — błąd bez szczegółów, sesja zostaje', async (_opis, zepsuj) => {
    zepsuj();

    const wynik = await wyslij({ nick: 'probny_1' });

    expect(wynik.status).toBe(500);
    expect(wynik.tresc).toEqual({ wynik: 'blad' });
    expect(atrapy.signOut).not.toHaveBeenCalled();
  });

  it('konto usunięte chwilę wcześniej (druga karta) liczy się jako usunięte', async () => {
    atrapy.deleteUser.mockResolvedValue({ error: { code: 'user_not_found', status: 404 } });

    expect((await wyslij({ nick: 'probny_1' })).status).toBe(200);
  });

  it('błąd przy kończeniu sesji nie zmienia wyniku: konta już nie ma', async () => {
    atrapy.signOut.mockRejectedValue(new Error('przerwane'));

    expect((await wyslij({ nick: 'probny_1' })).tresc).toEqual({ wynik: 'usuniete' });
  });

  it('konto bez technicznego adresu nie ma nicku, więc nic nie pasuje', async () => {
    atrapy.getUser.mockResolvedValue({ data: { user: { id: ID, email: 'ktos@przyklad.test' } }, error: null });

    expect((await wyslij({ nick: '' })).status).toBe(400);
    expect(atrapy.deleteUser).not.toHaveBeenCalled();
  });
});

describe('potwierdzenie nickiem', () => {
  it.each(['probny_1', 'PROBNY_1', '  probny_1  '])('„%s” pasuje', (wpisany) => {
    expect(nickZgodny(wpisany, 'probny_1')).toBe(true);
  });

  it.each(['', 'probny', 'probny_12', 'probny 1', 'próbny_1'])('„%s” nie pasuje', (wpisany) => {
    expect(nickZgodny(wpisany, 'probny_1')).toBe(false);
  });

  it('bez nicku w sesji nie pasuje nic', () => {
    expect(nickZgodny('', '')).toBe(false);
  });
});

describe('prośba z przeglądarki', () => {
  const odpowiada = (status: number, tresc: unknown) =>
    vi.fn(async () => new Response(JSON.stringify(tresc), { status }));

  it('wysyła tylko nick, metodą DELETE, bez nicku w adresie', async () => {
    const pobierz = odpowiada(200, { wynik: 'usuniete' });

    expect(await poprosOUsuniecie('probny_1', pobierz)).toEqual({ stan: 'usuniete' });
    expect(pobierz).toHaveBeenCalledExactlyOnceWith('/api/konto', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: '{"nick":"probny_1"}',
    });
  });

  it('brak sieci: komunikat o połączeniu', async () => {
    const pobierz = vi.fn(async () => Promise.reject(new TypeError('Failed to fetch')));

    expect(await poprosOUsuniecie('probny_1', pobierz)).toEqual({
      stan: 'blad',
      blad: 'Brak połączenia z internetem. VibeKoktajl działa online.',
    });
  });

  it('401: brak sesji', async () => {
    expect(await poprosOUsuniecie('probny_1', odpowiada(401, { wynik: 'brak_sesji' }))).toEqual({
      stan: 'brak_sesji',
    });
  });

  it.each([
    ['błąd serwera', 500, { wynik: 'blad' }],
    ['zły nick', 400, { wynik: 'zly_nick' }],
    ['strona zamiast potwierdzenia', 200, '<html>'],
    ['pusta odpowiedź', 200, null],
  ])('F14-KA5: %s — komunikat o nieudanym usunięciu', async (_opis, status, tresc) => {
    expect(await poprosOUsuniecie('probny_1', odpowiada(status, tresc))).toEqual({
      stan: 'blad',
      blad: 'Nie udało się usunąć konta. Spróbuj ponownie',
    });
  });
});

describe('dostęp do trasy', () => {
  it('proxy nie przekierowuje tylko samej trasy usuwania', () => {
    expect(przekierowanie('/api/konto', false)).toBeNull();
    expect(przekierowanie('/api/konto/inne', false)).toBe('/');
    expect(przekierowanie('/api', false)).toBe('/');
  });
});

describe('klucz z pełnymi uprawnieniami (N3)', () => {
  const KATALOG = fileURLToPath(new URL('../../src/', import.meta.url));
  const pliki = readdirSync(KATALOG, { recursive: true, withFileTypes: true })
    .filter((wpis) => wpis.isFile() && /\.tsx?$/.test(wpis.name))
    .map((wpis) => {
      const sciezka = join(wpis.parentPath, wpis.name);
      return { nazwa: sciezka.slice(KATALOG.length).replaceAll('\\', '/'), tresc: readFileSync(sciezka, 'utf8') };
    });
  const nazwy = (warunek: (tresc: string) => boolean) =>
    pliki.filter((plik) => warunek(plik.tresc)).map((plik) => plik.nazwa).sort();

  it('klucz czyta tylko folder serwer/ (konfiguracja zna samą nazwę zmiennej)', () => {
    expect(nazwy((tresc) => tresc.includes('SUPABASE_SECRET_KEY'))).toEqual([
      'domena/konfiguracja.ts',
      'serwer/klient-pelny.ts',
    ]);
  });

  it('każdy plik w serwer/ jest zamknięty dla przeglądarki', () => {
    const serwerowe = pliki.filter((plik) => plik.nazwa.startsWith('serwer/'));
    expect(serwerowe.length).toBeGreaterThan(0);
    for (const plik of serwerowe) expect(plik.tresc, plik.nazwa).toMatch(/^import 'server-only';$/m);
  });

  it('do folderu serwer/ sięga tylko trasa usuwania konta', () => {
    expect(nazwy((tresc) => /from '[./]*\/serwer\/[^']+'/.test(tresc))).toEqual(['app/api/konto/route.ts']);
  });
});

describe('źródła danych (A16)', () => {
  it('lista z pliku zawiera Open Food Facts z licencją i wszystkie wpisy', async () => {
    const zrodla = (await czytajZrodla())!;
    const wpisyWPliku = readFileSync(new URL('../../tresci/zrodla.yaml', import.meta.url), 'utf8')
      .split(/\r?\n/)
      .filter((linia) => linia.startsWith('- klucz:'));

    expect(zrodla).toHaveLength(wpisyWPliku.length);
    expect(zrodla.find((z) => z.klucz === 'open-food-facts')).toMatchObject({
      nazwa: 'Open Food Facts',
      adres: 'https://world.openfoodfacts.org',
      licencja: {
        opis: expect.stringContaining('CC BY-SA 3.0'),
        adres: 'https://world.openfoodfacts.org/terms-of-use',
      },
    });
  });

  it('plik z listą trafia do wdrożenia razem z ekranem konta', () => {
    expect(konfiguracjaNext.outputFileTracingIncludes?.['/konto']).toContain('./tresci/zrodla.yaml');
    expect(existsSync(new URL('../../tresci/zrodla.yaml', import.meta.url))).toBe(true);
  });

  it.each([
    ['nie lista', { klucz: 'a' }],
    ['pusta lista', []],
    ['wpis bez nazwy', [{ klucz: 'a', adres: 'https://a.test' }]],
    ['adres, który nie jest stroną', [{ klucz: 'a', nazwa: 'A', adres: 'javascript:alert(1)' }]],
  ])('%s: brak listy zamiast listy z dziurami', (_opis, dane) => {
    expect(zrodlaZPliku(dane)).toBeNull();
  });
});
