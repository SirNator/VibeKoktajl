// MVP-Z1 (F01-Z3): ciasteczko sesji ma „Secure” pod adresem „https://”, a po „http://” (sieć
// domowa, localhost) go nie ma, żeby logowanie tam działało. Prawdziwa biblioteka logowania,
// usługę udaje atrapa: bez sieci i bez pliku .env.
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { klientSerwera } from '../../src/dane/serwer.ts';
import { ustawieniaCiasteczek } from '../../src/domena/ciasteczka.ts';
import { proxy } from '../../src/proxy.ts';

const serwer = vi.hoisted(() => ({
  protokol: null as string | null,
  ciasteczka: [] as { name: string; value: string }[],
  zapisane: [] as { name: string; value: string; options: { secure?: boolean; maxAge?: number } }[],
}));
vi.mock('next/headers', () => ({
  headers: async () => new Headers(serwer.protokol ? { 'x-forwarded-proto': serwer.protokol } : {}),
  cookies: async () => ({
    getAll: () => serwer.ciasteczka,
    set: (name: string, value: string, options: { secure?: boolean; maxAge?: number }) => {
      serwer.zapisane.push({ name, value, options });
    },
  }),
}));

const UZYTKOWNIK = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated' };
const NAZWA = 'sb-usluga-auth-token';

const base64url = (tekst: string) => Buffer.from(tekst).toString('base64url');

/** Zmyślona sesja; `wygasa` w sekundach od teraz (ujemne: trzeba ją odświeżyć). */
function sesja(wygasa: number) {
  const exp = Math.floor(Date.now() / 1000) + wygasa;
  return {
    access_token: `${base64url('{"alg":"HS256"}')}.${base64url(JSON.stringify({ exp }))}.podpis`,
    refresh_token: 'zmyslony',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: exp,
    user: UZYTKOWNIK,
  };
}

const ciasteczkoSesji = (wygasa: number) => `base64-${base64url(JSON.stringify(sesja(wygasa)))}`;

beforeEach(() => {
  serwer.protokol = null;
  serwer.ciasteczka = [];
  serwer.zapisane = [];
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://usluga.test');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_zmyslony');
  vi.stubGlobal('fetch', async (adres: string | URL) => {
    const sciezka = new URL(adres).pathname;
    if (sciezka === '/auth/v1/token') return Response.json(sesja(3600));
    if (sciezka === '/auth/v1/user') return Response.json(UZYTKOWNIK);
    return new Response(null, { status: 204 });
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('kiedy ciasteczko sesji ma „Secure”', () => {
  it.each(['https:', 'https', 'HTTPS', 'https, http'])('przy „%s” tak', (protokol) => {
    expect(ustawieniaCiasteczek(protokol)).toEqual({ secure: true });
  });

  it.each(['http:', 'http', 'http, https', '', null, undefined])('przy „%s” nie', (protokol) => {
    expect(ustawieniaCiasteczek(protokol)).toEqual({ secure: false });
  });
});

describe('proxy odświeża sesję', () => {
  async function odswiez(adres: string, naglowki: Record<string, string> = {}) {
    const odpowiedz = await proxy(
      new NextRequest(`${adres}/barek`, {
        headers: { cookie: `${NAZWA}=${ciasteczkoSesji(-60)}`, ...naglowki },
      }),
    );
    // Zalogowany: bez przekierowania, a nowa sesja wraca w ciasteczku.
    expect(odpowiedz.headers.get('location')).toBeNull();
    const zapisane = odpowiedz.headers.getSetCookie().filter((c) => c.startsWith(`${NAZWA}=base64-`));
    expect(zapisane).toHaveLength(1);
    return zapisane[0];
  }

  const maSecure = (naglowek: string) => naglowek.split('; ').includes('Secure');

  it('na wdrożonej aplikacji („https”) z „Secure”', async () => {
    const naglowek = await odswiez('https://aplikacja.test', { 'x-forwarded-proto': 'https' });
    expect(maSecure(naglowek)).toBe(true);
  });

  it('bez nagłówka hostingu decyduje adres zapytania', async () => {
    expect(maSecure(await odswiez('https://aplikacja.test'))).toBe(true);
  });

  it.each(['http://localhost:3000', 'http://192.168.0.10:3000'])('pod %s bez „Secure”', async (adres) => {
    expect(maSecure(await odswiez(adres, { 'x-forwarded-proto': 'http' }))).toBe(false);
    expect(maSecure(await odswiez(adres))).toBe(false);
  });

  it('pozostałe ustawienia ciasteczka są jak dotąd', async () => {
    const naglowek = await odswiez('https://aplikacja.test', { 'x-forwarded-proto': 'https' });
    expect(naglowek).toContain('Path=/');
    expect(naglowek).toContain('Max-Age=34560000');
    expect(naglowek.toLowerCase()).toContain('samesite=lax');
  });
});

describe('serwer kasuje sesję (wylogowanie przy usuwaniu konta)', () => {
  it.each([
    ['https', true],
    ['http', false],
    [null, false],
  ])('przy „x-forwarded-proto: %s” ma „Secure”: %s', async (protokol, secure) => {
    serwer.protokol = protokol;
    serwer.ciasteczka = [{ name: NAZWA, value: ciasteczkoSesji(3600) }];

    await (await klientSerwera()).auth.signOut({ scope: 'local' });

    const skasowane = serwer.zapisane.filter((c) => c.name === NAZWA && c.options.maxAge === 0);
    expect(skasowane.length).toBeGreaterThan(0);
    expect(skasowane.every((c) => c.options.secure === secure)).toBe(true);
  });
});
