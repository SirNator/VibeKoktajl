// Wspólne dla dwóch testów ciasteczka sesji w przeglądarce (każdy działa pod innym adresem).
import { vi } from 'vitest';
import { klientPrzegladarki } from '../../src/dane/przegladarka.ts';
import { zaloguj } from '../../src/dane/konto.ts';

const base64url = (tekst: string) => Buffer.from(tekst).toString('base64url');

/** Loguje zmyślone konto na udawanej usłudze i zwraca to, co strona wpisała do ciasteczek. */
export async function zalogujIOdczytajZapisy(): Promise<string[]> {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://usluga.test');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_zmyslony');
  const exp = Math.floor(Date.now() / 1000) + 3600;
  vi.stubGlobal('fetch', async () =>
    Response.json({
      access_token: `${base64url('{"alg":"HS256"}')}.${base64url(JSON.stringify({ exp }))}.podpis`,
      refresh_token: 'zmyslony',
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: exp,
      user: { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated' },
    }),
  );
  const zapis = vi.spyOn(Document.prototype, 'cookie', 'set');

  const wynik = await zaloguj(klientPrzegladarki(), { nick: 'tester_a', haslo: 'zmyslone-haslo' });
  if (!wynik.ok) throw new Error('Logowanie na udawanej usłudze się nie udało');
  await vi.waitFor(() => {
    if (!document.cookie.includes('auth-token')) throw new Error('Brak ciasteczka sesji');
  });

  return zapis.mock.calls.map(([wartosc]) => wartosc).filter((w) => w.includes('auth-token=base64-'));
}
