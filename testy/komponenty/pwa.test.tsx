// F13-KA1: zbudowana aplikacja włącza skrypt działający w tle. F13-KA5: odpowiedzi usługi nie zostają
// w pamięci podręcznej przeglądarki. Bez sieci.
import { render } from '@testing-library/react';
import { Children, isValidElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Uklad from '../../src/app/layout.tsx';
import { klientPrzegladarki } from '../../src/dane/przegladarka.ts';
import { RejestracjaSerwisu } from '../../src/komponenty/RejestracjaSerwisu.tsx';

function udawanaRejestracja(wynik: Promise<unknown> = Promise.resolve({})) {
  const register = vi.fn(() => wynik);
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { register } });
  return register;
}

afterEach(() => {
  vi.unstubAllEnvs();
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

describe('włączanie skryptu działającego w tle', () => {
  it('w zbudowanej aplikacji rejestruje /sw.js dla całej aplikacji', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const register = udawanaRejestracja();

    const { container } = render(<RejestracjaSerwisu />);

    expect(register).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledWith('/sw.js', { scope: '/', updateViaCache: 'none' });
    expect(container.innerHTML).toBe('');
  });

  it.each(['development', 'test'])('przy pracy nad kodem (%s) nie rejestruje niczego', (tryb) => {
    vi.stubEnv('NODE_ENV', tryb);
    const register = udawanaRejestracja();

    render(<RejestracjaSerwisu />);

    expect(register).not.toHaveBeenCalled();
  });

  it('w przeglądarce bez takiej możliwości aplikacja działa dalej', () => {
    vi.stubEnv('NODE_ENV', 'production');

    expect(() => render(<RejestracjaSerwisu />)).not.toThrow();
  });

  it('nieudana rejestracja nie kończy się błędem', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const nieudana = Promise.reject(new Error('tryb prywatny'));
    const obsluga = vi.spyOn(nieudana, 'catch');
    udawanaRejestracja(nieudana);

    render(<RejestracjaSerwisu />);

    expect(obsluga).toHaveBeenCalled();
  });

  it('układ wszystkich stron zawiera to włączenie', () => {
    // Układ to <html> z <body>; oglądamy jego elementy bez wyświetlania całej strony.
    const body = Uklad({ children: null }).props.children;
    const rodzaje = Children.toArray(body.props.children).map((element) => isValidElement(element) && element.type);

    expect(body.type).toBe('body');
    expect(rodzaje).toContain(RejestracjaSerwisu);
  });
});

describe('zapytania z przeglądarki do usługi', () => {
  it('odczyt profilu nie trafia do pamięci podręcznej przeglądarki', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://usluga.test');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_zmyslony');
    const siec = vi.fn<typeof fetch>(
      async () => new Response('[]', { headers: { 'Content-Type': 'application/json' } }),
    );
    vi.stubGlobal('fetch', siec);

    await klientPrzegladarki().from('profile').select('imie');

    expect(siec).toHaveBeenCalled();
    for (const [, opcje] of siec.mock.calls) expect(opcje?.cache).toBe('no-store');
  });
});
