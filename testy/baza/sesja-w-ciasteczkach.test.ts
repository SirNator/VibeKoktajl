// Próba z planu (F00): klucz publiczny działa z @supabase/ssr, czyli sesją trzymaną w ciasteczkach.
import { createServerClient } from '@supabase/ssr';
import { beforeAll, describe, expect, it } from 'vitest';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { daneStartowe, srodowisko } from './pomoc.ts';

beforeAll(async () => {
  await daneStartowe();
});

describe('sesja w ciasteczkach', () => {
  it('po zalogowaniu drugi klient z tymi samymi ciasteczkami czyta tylko swój barek', async () => {
    const env = srodowisko();
    const ciasteczka = new Map<string, string>();
    const klientSsr = () =>
      createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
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

    const logowanie = await klientSsr().auth.signInWithPassword({
      email: adresTechniczny('tester_a'),
      password: env.TESTER_A_HASLO,
    });
    expect(logowanie.error?.code).toBeUndefined();
    expect(ciasteczka.size).toBeGreaterThan(0);

    const drugi = klientSsr();
    const uzytkownik = await drugi.auth.getUser();
    expect(uzytkownik.error?.code).toBeUndefined();

    const { data, error } = await drugi.from('pozycje_barku').select('wlasciciel');
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    expect(data!.every((p) => p.wlasciciel === uzytkownik.data.user!.id)).toBe(true);
  });
});
