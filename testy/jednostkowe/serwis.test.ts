// F13-KA4 i KA5: skrypt działający w tle (public/sw.js) uruchomiony w udawanej przeglądarce.
// Sprawdzamy, co trafia do pamięci podręcznej i co widać bez sieci.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const KOD = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
const ADRES = 'https://aplikacja.test';
const STRONA = '/offline.html';

type Zapytanie = { url: string; mode: string; method: string; cache?: string };
type Zdarzenie = {
  request?: Zapytanie;
  waitUntil: (praca: Promise<unknown>) => void;
  respondWith: (odpowiedz: Promise<Response>) => void;
};

function przegladarka() {
  /** Nazwa pamięci → adres → treść. */
  const pamieci = new Map<string, Map<string, string>>();
  const stan = { siec: true };

  const siec = vi.fn(async (zapytanie: Zapytanie) => {
    if (!stan.siec) throw new TypeError('brak sieci');
    // Udajemy, że serwer odpowiada danymi użytkownika.
    return new Response(`odpowiedź ${new URL(zapytanie.url, ADRES).pathname} z danymi barku`);
  });

  const caches = {
    open: async (nazwa: string) => {
      if (!pamieci.has(nazwa)) pamieci.set(nazwa, new Map());
      const wpisy = pamieci.get(nazwa)!;
      return {
        add: async (zapytanie: Zapytanie) => {
          const odpowiedz = await siec(zapytanie);
          wpisy.set(zapytanie.url, await odpowiedz.text());
        },
      };
    },
    keys: async () => [...pamieci.keys()],
    delete: async (nazwa: string) => pamieci.delete(nazwa),
    match: async (adres: string, { cacheName }: { cacheName: string }) => {
      const tresc = pamieci.get(cacheName)?.get(adres);
      return tresc === undefined ? undefined : new Response(tresc);
    },
  };

  const nasluchy: Record<string, (zdarzenie: Zdarzenie) => void> = {};
  const self = {
    addEventListener: (nazwa: string, nasluch: (zdarzenie: Zdarzenie) => void) => {
      nasluchy[nazwa] = nasluch;
    },
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
  };

  class Request {
    url: string;
    mode = 'cors';
    method = 'GET';
    cache?: string;
    constructor(url: string, opcje: { cache?: string } = {}) {
      this.url = url;
      this.cache = opcje.cache;
    }
  }

  runInNewContext(KOD, { self, caches, fetch: siec, Request, Response, Promise });

  /** Zdarzenie instalacji albo uruchomienia: czeka na całą pracę skryptu. */
  async function cykl(nazwa: 'install' | 'activate') {
    const prace: Promise<unknown>[] = [];
    nasluchy[nazwa]!({ waitUntil: (praca) => void prace.push(praca), respondWith: () => {} });
    await Promise.all(prace);
  }

  /** Zapytanie ze strony. Wynik null: skrypt się nim nie zajął i poszło zwykłą drogą. */
  function pobierz(adres: string, mode = 'navigate', method = 'GET'): Promise<Response> | null {
    let odpowiedz: Promise<Response> | null = null;
    nasluchy.fetch!({
      request: { url: new URL(adres, ADRES).href, mode, method },
      waitUntil: () => {},
      respondWith: (wynik) => {
        odpowiedz = wynik;
      },
    });
    return odpowiedz;
  }

  const zawartosc = () =>
    Object.fromEntries([...pamieci].map(([nazwa, wpisy]) => [nazwa, [...wpisy.keys()]]));

  return { stan, siec, self, pamieci, cykl, pobierz, zawartosc };
}

const NAZWA = /^vibekoktajl-[0-9a-f]{8}$/;

describe('skrypt działający w tle', () => {
  let p: ReturnType<typeof przegladarka>;

  beforeEach(async () => {
    p = przegladarka();
    await p.cykl('install');
    await p.cykl('activate');
  });

  it('przy instalacji zapisuje tylko ekran „Brak połączenia”, pobrany świeżo z serwera', () => {
    const nazwy = [...p.pamieci.keys()];
    expect(nazwy).toHaveLength(1);
    expect(nazwy[0]).toMatch(NAZWA);
    expect(p.zawartosc()[nazwy[0]!]).toEqual([STRONA]);
    expect(p.siec.mock.calls.map(([zapytanie]) => [zapytanie.url, zapytanie.cache])).toEqual([[STRONA, 'reload']]);
  });

  it('nowa wersja działa od razu', () => {
    expect(p.self.skipWaiting).toHaveBeenCalled();
    expect(p.self.clients.claim).toHaveBeenCalled();
  });

  it('nowa wersja usuwa wszystkie starsze pamięci', async () => {
    p.pamieci.set('vibekoktajl-stara', new Map([[STRONA, 'stary ekran']]));
    p.pamieci.set('cos-innego', new Map([['/barek', 'dane']]));

    await p.cykl('activate');

    expect([...p.pamieci.keys()]).toEqual([expect.stringMatching(NAZWA)]);
  });

  it.each(['/barek', '/konto', '/powitanie', '/produkt/rum', '/drink/mojito', '/wybor'])(
    'z siecią strona %s przychodzi z serwera i nie jest zapisywana',
    async (adres) => {
      const przed = p.zawartosc();

      const odpowiedz = await p.pobierz(adres);

      expect(await odpowiedz!.text()).toBe(`odpowiedź ${adres} z danymi barku`);
      expect(p.zawartosc()).toEqual(przed);
    },
  );

  it.each([
    ['dane barku z usługi', 'https://usluga.test/rest/v1/pozycje_barku?select=*', 'cors', 'GET'],
    ['profil z usługi', 'https://usluga.test/rest/v1/profile?select=imie', 'cors', 'GET'],
    ['sesja', 'https://usluga.test/auth/v1/user', 'cors', 'GET'],
    ['ekran pobierany w tle przez aplikację', '/barek?_rsc=abc', 'same-origin', 'GET'],
    ['zapis', 'https://usluga.test/rest/v1/profile', 'cors', 'PATCH'],
    ['usunięcie konta', '/api/konto', 'same-origin', 'DELETE'],
    ['obrazek', 'https://usluga.test/storage/v1/object/public/zdjecia/a.webp', 'no-cors', 'GET'],
  ])('nie zajmuje się: %s', (_opis, adres, mode, method) => {
    const ile = p.siec.mock.calls.length;

    expect(p.pobierz(adres, mode, method)).toBeNull();
    expect(p.siec.mock.calls.length).toBe(ile);
  });

  it('bez sieci zamiast strony pokazuje zapisany ekran', async () => {
    const ekran = p.pamieci.get([...p.pamieci.keys()][0]!)!.get(STRONA);
    await p.pobierz('/barek');
    p.stan.siec = false;

    const odpowiedz = await p.pobierz('/barek');

    expect(await odpowiedz!.text()).toBe(ekran);
  });

  it('po powrocie sieci ponowne otwarcie daje stronę z serwera', async () => {
    p.stan.siec = false;
    await p.pobierz('/barek');
    p.stan.siec = true;

    const odpowiedz = await p.pobierz('/barek');

    expect(await odpowiedz!.text()).toBe('odpowiedź /barek z danymi barku');
  });

  it('po całym korzystaniu, także bez sieci, w pamięci nadal jest tylko ten ekran', async () => {
    for (const adres of ['/barek', '/konto', '/powitanie']) await p.pobierz(adres);
    p.stan.siec = false;
    await p.pobierz('/barek');

    expect(Object.values(p.zawartosc())).toEqual([[STRONA]]);
  });

  it('gdy zapisanego ekranu brakuje, przeglądarka pokazuje własny błąd', async () => {
    p.pamieci.clear();
    p.stan.siec = false;

    const odpowiedz = await p.pobierz('/barek');

    expect(odpowiedz!.type).toBe('error');
  });

  it('bez sieci nie instaluje się z pustą pamięcią', async () => {
    const nowa = przegladarka();
    nowa.stan.siec = false;

    await expect(nowa.cykl('install')).rejects.toThrow('brak sieci');
    expect(nowa.self.skipWaiting).not.toHaveBeenCalled();
  });
});
