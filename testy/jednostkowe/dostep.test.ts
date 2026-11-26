// F01-KA6: niezalogowany, który otworzy adres barku (E2) lub innego ekranu, trafia na logowanie (E0).
// Bez sieci: brak ciasteczek oznacza brak sesji, więc usługa nie jest pytana.
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { przekierowanie } from '../../src/domena/dostep.ts';
import { config, proxy } from '../../src/proxy.ts';

const ADRES = 'http://localhost:3000';
const wejdz = (sciezka: string) => proxy(new NextRequest(`${ADRES}${sciezka}`));

describe('kto co widzi', () => {
  it.each(['/barek', '/powitanie', '/konto', '/produkt/rum', '/dane/cos', '/nieznany'])(
    'niezalogowany nie wchodzi na %s',
    (sciezka) => {
      expect(przekierowanie(sciezka, false)).toBe('/');
    },
  );

  it.each(['/', '/dane'])('niezalogowany widzi %s', (sciezka) => {
    expect(przekierowanie(sciezka, false)).toBeNull();
  });

  it('zalogowany z ekranu logowania trafia na ekran powitalny, reszta jest dostępna', () => {
    expect(przekierowanie('/', true)).toBe('/powitanie');
    expect(['/powitanie', '/konto', '/barek', '/dane'].map((s) => przekierowanie(s, true))).toEqual([
      null,
      null,
      null,
      null,
    ]);
  });
});

describe('proxy bez sesji', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://usluga.test');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_zmyslony');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(['/barek', '/konto', '/powitanie'])('F01-KA6: %s przekierowuje na /', async (sciezka) => {
    const odpowiedz = await wejdz(`${sciezka}?x=1`);
    expect(odpowiedz.status).toBe(307);
    // Przekierowanie nie przenosi parametrów z adresu.
    expect(odpowiedz.headers.get('location')).toBe(`${ADRES}/`);
  });

  it.each(['/', '/dane'])('%s otwiera się bez przekierowania', async (sciezka) => {
    const odpowiedz = await wejdz(sciezka);
    expect(odpowiedz.headers.get('location')).toBeNull();
  });

  it('bez ustawień nie przerywa pracy: ekran startowy zostaje, reszta zamknięta', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    expect((await wejdz('/')).headers.get('location')).toBeNull();
    expect((await wejdz('/barek')).headers.get('location')).toBe(`${ADRES}/`);
  });
});

describe('które adresy sprawdza proxy', () => {
  const sprawdza = (url: string) => unstable_doesMiddlewareMatch({ config, url });

  it.each(['/', '/barek', '/konto', '/powitanie', '/dane', '/produkt/rum-bialy'])('sprawdza %s', (url) => {
    expect(sprawdza(url)).toBe(true);
  });

  it.each(['/_next/static/chunks/a.js', '/favicon.ico', '/ikony/ikona-192.png', '/sw.js'])('pomija %s', (url) => {
    expect(sprawdza(url)).toBe(false);
  });
});
