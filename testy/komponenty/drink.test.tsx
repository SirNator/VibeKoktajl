// F10: ekran szczegółów drinka. Treści i barek są wymyślone, a usługę udają atrapy.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Ladowanie from '../../src/app/drink/[klucz]/loading.tsx';
import EkranDrinka from '../../src/app/drink/[klucz]/page.tsx';
import EkranOstatniegoDrinka from '../../src/app/drink/page.tsx';
import { odczytajDrinka, zapiszWersje } from '../../src/dane/drink.ts';
import { odczytajImie } from '../../src/dane/profil.ts';
import { BEZ_DOPASOWANIA } from '../../src/domena/dopasowanie.ts';
import type { DaneDrinka, ProduktPolecany } from '../../src/domena/drink.ts';
import { BEZ_WYBORU } from '../../src/domena/wybory.ts';
import { OstatniDrink } from '../../src/komponenty/OstatniDrink.tsx';
import {
  odczytajPamiec,
  wyczyscWybory,
  zapamietajDrinka,
  zapiszPamiec,
} from '../../src/komponenty/pamiecWyborow.ts';
import { SzczegolyDrinka } from '../../src/komponenty/SzczegolyDrinka.tsx';
import { wstrzymana } from './pomoc.ts';

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/drink.ts', () => ({
  odczytajDrinka: vi.fn(),
  zapiszDopasowanie: vi.fn(),
  zapiszWersje: vi.fn(),
}));
vi.mock('../../src/dane/profil.ts', () => ({ odczytajImie: vi.fn() }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));
vi.mock('../../src/dane/serwer.ts', () => ({ klientSerwera: async () => ({}), wymagajUzytkownika: vi.fn() }));

const produkt = (nazwa: string, marka: string, siec: string | null = null): ProduktPolecany => ({
  nazwa,
  marka,
  siec,
  miniatura: `https://usluga.invalid/${marka}.webp`,
  pojemnoscStandardowa: 700,
});
const bezMarki = (nazwa: string): ProduktPolecany => ({
  nazwa,
  marka: 'bez marki',
  siec: 'dowolny sklep',
  miniatura: null,
  pojemnoscStandardowa: 0,
});
const LIMONKA = bezMarki('Limonka');

const DRINK: DaneDrinka = {
  id: 'id-przepisu',
  klucz: 'koktajl',
  nazwa: 'Koktajl próbny',
  opis: 'Opis próbnego drinka.',
  obraz: 'https://usluga.invalid/koktajl.webp',
  kroki: ['Wlej rum.', 'Zamieszaj.'],
  zamiennikBezalkoholowy: 'Koktajl 0%: woda zamiast rumu.',
  skladniki: [
    { rodzaj: 'rum-bialy', ilosc: 60, jednostka: 'ml', rola: 'baza', alkohol: true },
    { rodzaj: 'likier', ilosc: 120, jednostka: 'ml', rola: 'slodki', alkohol: true },
    { rodzaj: 'cukier', ilosc: 1, jednostka: 'lyzeczki', rola: 'slodki', alkohol: false },
    { rodzaj: 'limonka', ilosc: 0.25, jednostka: 'szt', rola: 'dekoracja', alkohol: false },
  ],
  rodzaje: {
    'rum-bialy': {
      nazwa: 'Biały rum',
      kategoria: 'mocne_alkohole',
      jednostka: 'ml',
      premium: produkt('Carta Droga', 'Wytwórnia'),
      dyskont: produkt('Rum Tani', 'Marka Sklepu', 'Sklep Testowy'),
      zamiennikAlkoholowy: 'Cachaça w tej samej ilości.',
      zamiennikBezalkoholowy: 'Woda gazowana.',
    },
    likier: {
      nazwa: 'Likier',
      kategoria: 'mocne_alkohole',
      jednostka: 'ml',
      premium: produkt('Likier Jedyny', 'Destylarnia', 'Sklep Premium'),
      dyskont: null,
      zamiennikAlkoholowy: null,
      zamiennikBezalkoholowy: null,
    },
    cukier: {
      nazwa: 'Cukier',
      kategoria: 'inne',
      jednostka: 'szt',
      premium: bezMarki('Cukier'),
      dyskont: bezMarki('Cukier'),
      zamiennikAlkoholowy: null,
      zamiennikBezalkoholowy: 'Miód.',
    },
    limonka: {
      nazwa: 'Limonka',
      kategoria: 'inne',
      jednostka: 'szt',
      premium: LIMONKA,
      dyskont: LIMONKA,
      zamiennikAlkoholowy: null,
      zamiennikBezalkoholowy: null,
    },
  },
  barek: [
    { rodzaj: 'rum-bialy', pojemnoscMl: 700, liczbaSztuk: null, stan: 100 },
    { rodzaj: 'limonka', pojemnoscMl: null, liczbaSztuk: 2, stan: null },
  ],
  wersja: 'premium',
  dopasowanie: BEZ_DOPASOWANIA,
};

const pokaz = async (osoby = 6, zmiany: Partial<DaneDrinka> = {}) => {
  let wynik!: ReturnType<typeof render>;
  await act(async () => {
    wynik = render(<SzczegolyDrinka drink={{ ...DRINK, ...zmiany }} osoby={osoby} />);
  });
  return wynik;
};
const zakladka = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;
const kliknij = async (nazwa: string) => {
  await act(async () => {
    fireEvent.click(zakladka(nazwa));
  });
};
const wybrane = () =>
  within(screen.getByRole('group', { name: 'Wersja składników' }))
    .getAllByRole('button')
    .filter((b) => b.getAttribute('aria-pressed') === 'true')
    .map((b) => b.textContent);
/** Linijki składników: tekst każdego akapitu osobno. */
const skladniki = () =>
  [...document.querySelectorAll('.skladnik')].map((li) => [...li.querySelectorAll('p')].map((p) => p.textContent));
const banner = () => document.querySelector('.banner-brakow') as HTMLElement;

beforeEach(() => {
  wyczyscWybory();
  vi.mocked(zapiszWersje).mockResolvedValue(true);
  vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: 'Ania' });
});

describe('E6: nagłówek i banner', () => {
  it('ma obraz, nazwę, opis, kroki przygotowania i powrót do propozycji', async () => {
    await pokaz();

    expect(document.querySelector('.obraz-drinka')!.getAttribute('src')).toBe('https://usluga.invalid/koktajl.webp');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Koktajl próbny');
    expect(screen.getByText('Opis próbnego drinka.')).toBeTruthy();
    const przygotowanie = within(screen.getByRole('region', { name: 'Przygotowanie' }));
    expect(przygotowanie.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Wlej rum.', 'Zamieszaj.']);
    expect(screen.getByRole('link', { name: '← Wróć do propozycji' }).getAttribute('href')).toBe('/propozycje');
  });

  it('wymienia, co dokupić na podaną liczbę osób', async () => {
    await pokaz(6);

    expect(banner().querySelector('p')!.textContent).toBe('Do dokupienia na 6 osób:');
    expect([...banner().querySelectorAll('li')].map((li) => li.textContent)).toEqual([
      'Likier — potrzebujesz 720 ml',
      'Cukier — potrzebujesz 6 łyżeczek',
    ]);
    expect(banner().classList.contains('komunikat-ok')).toBe(false);
  });

  it('gdy niczego nie brakuje, mówi, że masz wszystko', async () => {
    await pokaz(1, {
      barek: DRINK.skladniki.map((s) => ({ rodzaj: s.rodzaj, pojemnoscMl: 700, liczbaSztuk: null, stan: 100 })),
    });

    expect(banner().textContent).toBe('Masz wszystkie składniki na 1 osobę');
    expect(banner().classList.contains('komunikat-ok')).toBe(true);
  });

  it('ma nagłówek składników i link do zmiany liczby osób', async () => {
    await pokaz(6);

    expect(screen.getByRole('heading', { name: 'Składniki na 6 drinków' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'zmień liczbę osób' }).getAttribute('href')).toBe('/okazja');
  });

  it('„Wybieram ten drink” jest aktywny (F12) i są trzy suwaki (F11)', async () => {
    await pokaz();

    expect(zakladka('Wybieram ten drink').disabled).toBe(false);
    expect(screen.queryByText('wkrótce')).toBeNull();
    expect(screen.getAllByRole('slider')).toHaveLength(3);
  });
});

describe('zakładki ze składnikami', () => {
  it('przy pierwszym wejściu wybrana jest premium: ilości na 6 osób i produkty z marką', async () => {
    await pokaz(6);

    expect(wybrane()).toEqual(['Produkty Premium']);
    expect(skladniki()).toEqual([
      ['Biały rum · 360 ml', 'Wytwórnia Carta Droga'],
      ['Likier · 720 ml', 'Destylarnia Likier Jedyny'],
      ['Cukier · 6 łyżeczek', 'Cukier'],
      ['Ćwiartka limonki × 6', 'Limonka'],
    ]);
  });

  it('F10-KA1, KA2: w dyskontowej te same ilości, tańszy produkt i sieć sklepów', async () => {
    await pokaz(6);
    await kliknij('Produkty Dyskontowe');

    expect(wybrane()).toEqual(['Produkty Dyskontowe']);
    expect(skladniki()[0]).toEqual(['Biały rum · 360 ml', 'Marka Sklepu Rum Tani', 'Sklep Testowy']);
    expect(skladniki()[3]).toEqual(['Ćwiartka limonki × 6', 'Limonka', 'dowolny sklep']);
  });

  it('F10-KA1: od 1000 ml w obu zakładkach są litry', async () => {
    await pokaz(10);

    expect(skladniki()[1][0]).toBe('Likier · 1,2 l');
    await kliknij('Produkty Dyskontowe');
    expect(skladniki()[1][0]).toBe('Likier · 1,2 l');
  });

  it('F10-KA3: bez tańszego odpowiednika jest informacja i produkt premium', async () => {
    await pokaz(6);
    await kliknij('Produkty Dyskontowe');

    expect(skladniki()[1]).toEqual(['Likier · 720 ml', 'Brak tańszego odpowiednika', 'Destylarnia Likier Jedyny']);
    // Artykuł bez marki ma ten sam produkt w obu zakładkach, więc informacji przy nim nie ma.
    expect(screen.getAllByText('Brak tańszego odpowiednika')).toHaveLength(1);
  });

  it('miniatura bez zdjęcia albo niewczytana to grafika zastępcza', async () => {
    await pokaz(1);
    const miniatury = () => [...document.querySelectorAll('.miniatura')].map((m) => m.tagName);

    expect(miniatury()).toEqual(['IMG', 'IMG', 'DIV', 'DIV']);
    await act(async () => {
      fireEvent.error(document.querySelector('img.miniatura')!);
    });
    expect(miniatury()).toEqual(['DIV', 'IMG', 'DIV', 'DIV']);
    // Od F07 zastępcza miniatura to sylwetka według kategorii rodzaju.
    expect(screen.getAllByRole('img', { name: 'Brak zdjęcia produktu' })).toHaveLength(3);
    expect(
      [...document.querySelectorAll('.miniatura svg')].map((s) => s.getAttribute('data-kategoria')),
    ).toEqual(['mocne_alkohole', 'inne', 'inne']);
  });

  it('bez obrazu drinka jest grafika zastępcza', async () => {
    await pokaz(1, { obraz: null });

    expect(document.querySelector('.obraz-drinka.obraz-zastepczy svg')).not.toBeNull();
  });

  it('zamienniki: z alkoholem i bez, „✓ masz” albo „brakuje” i cały drink bez alkoholu', async () => {
    await pokaz(6);
    await kliknij('Zamienniki Produktów');

    expect(
      [...document.querySelectorAll('.lista-zamiennikow li')].map((li) =>
        [...li.querySelectorAll('p')].map((p) => p.textContent),
      ),
    ).toEqual([
      ['Biały rum ✓ masz', 'Alternatywa z alkoholem: Cachaça w tej samej ilości.', 'Bez alkoholu: Woda gazowana.'],
      ['Cukier brakuje', 'Bez alkoholu: Miód.'],
    ]);
    expect(screen.getByRole('heading', { name: 'Cały drink bez alkoholu' })).toBeTruthy();
    expect(screen.getByText('Koktajl 0%: woda zamiast rumu.')).toBeTruthy();
    expect(document.querySelector('.skladnik')).toBeNull();
  });

  it('przed załadowaniem skryptu zakładki są nieaktywne', () => {
    const strona = renderToString(<SzczegolyDrinka drink={DRINK} osoby={6} />);

    expect(strona.match(/<button[^>]*class="chip"[^>]*disabled/g)).toHaveLength(3);
  });
});

describe('zapis wybranej zakładki', () => {
  it('F10-KA4: otwiera się na zapisanej zakładce', async () => {
    await pokaz(6, { wersja: 'dyskont' });

    expect(wybrane()).toEqual(['Produkty Dyskontowe']);
    expect(skladniki()[0][1]).toBe('Marka Sklepu Rum Tani');
    expect(zapiszWersje).not.toHaveBeenCalled();
  });

  it('F10-KA4: wybór premium albo dyskontu zapisuje się dla tego przepisu', async () => {
    await pokaz();

    await kliknij('Produkty Dyskontowe');
    await kliknij('Produkty Premium');

    expect(vi.mocked(zapiszWersje).mock.calls.map(([, id, wersja]) => [id, wersja])).toEqual([
      ['id-przepisu', 'dyskont'],
      ['id-przepisu', 'premium'],
    ]);
  });

  it('zakładka zamienników nie jest zapisywana', async () => {
    await pokaz();

    await kliknij('Zamienniki Produktów');

    expect(zapiszWersje).not.toHaveBeenCalled();
  });

  it('zakładka zmienia się od razu, zanim zapis się skończy', async () => {
    const zapis = wstrzymana<boolean>();
    vi.mocked(zapiszWersje).mockReturnValue(zapis.obietnica);
    await pokaz();

    await kliknij('Produkty Dyskontowe');

    expect(wybrane()).toEqual(['Produkty Dyskontowe']);
    expect(zakladka('Produkty Premium').disabled).toBe(false);
    await act(async () => zapis.zakoncz(true));
  });

  it('po błędzie nie ma komunikatu, a zapis jest ponawiany przy następnej zmianie', async () => {
    vi.mocked(zapiszWersje).mockResolvedValueOnce(false);
    await pokaz();

    await kliknij('Produkty Dyskontowe');

    expect(wybrane()).toEqual(['Produkty Dyskontowe']);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(zapiszWersje).toHaveBeenCalledOnce();
    expect(router.refresh).not.toHaveBeenCalled();

    await kliknij('Zamienniki Produktów');

    expect(vi.mocked(zapiszWersje).mock.calls.map(([, , wersja]) => wersja)).toEqual(['dyskont', 'dyskont']);
  });

  it('po udanym zapisie odświeża dane, żeby „Wstecz” nie pokazało starej zakładki', async () => {
    await pokaz();

    await kliknij('Produkty Dyskontowe');

    expect(router.refresh).toHaveBeenCalledOnce();
    expect(wybrane()).toEqual(['Produkty Dyskontowe']);
  });
});

describe('krok „Drink” na pasku', () => {
  it('ekran drinka zapamiętuje go bez zmiany reszty pamięci', async () => {
    zapiszPamiec({ wybory: BEZ_WYBORU, wyslane: { adres: '/propozycje?osoby=3', opis: 'randka' } });

    await pokaz(6);

    expect(odczytajPamiec()).toEqual({
      wybory: BEZ_WYBORU,
      wyslane: { adres: '/propozycje?osoby=3', opis: 'randka' },
      drink: { klucz: 'koktajl', osoby: 6 },
    });
  });

  const otworz = async () => {
    await act(async () => {
      render(<OstatniDrink />);
    });
  };

  it('wraca do ostatniego drinka z liczbą osób z ostatniego doboru', async () => {
    zapiszPamiec({ wybory: BEZ_WYBORU, wyslane: { adres: '/propozycje?osoby=4', opis: '' } });
    zapamietajDrinka({ klucz: 'koktajl', osoby: 6 });

    await otworz();

    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/drink/koktajl?osoby=4');
    expect(screen.getByRole('status').textContent).toBe('Wczytujemy drinka…');
  });

  it('bez doboru zostaje liczba osób z oglądanego drinka', async () => {
    zapamietajDrinka({ klucz: 'koktajl', osoby: 6 });

    await otworz();

    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/drink/koktajl?osoby=6');
  });

  it.each([
    ['bez oglądanego drinka', null],
    ['gdy w pamięci jest obcy adres zamiast klucza', '../konto'],
  ])('%s: „Nie wybrano drinka” i przejście do propozycji', async (_opis, klucz) => {
    if (klucz) zapamietajDrinka({ klucz, osoby: 1 });

    await otworz();

    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Nie wybrano drinka' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Do propozycji' }).getAttribute('href')).toBe('/propozycje');
  });

  it('wyczyszczenie pamięci przy wylogowaniu usuwa ostatniego drinka', () => {
    zapamietajDrinka({ klucz: 'koktajl', osoby: 6 });

    wyczyscWybory();

    expect(odczytajPamiec().drink).toBeUndefined();
  });

  it('ma pasek kroków z zaznaczonym drinkiem', async () => {
    render(<Ladowanie />);

    const kroki = within(screen.getByRole('navigation', { name: 'Kroki' }));
    expect(kroki.getByRole('link', { name: '4 · Drink' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('status').textContent).toBe('Wczytujemy drinka…');
  });

  it('strona bez klucza pokazuje ostatniego drinka', async () => {
    vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: 'Ania' });
    const strona = await EkranOstatniegoDrinka();

    expect(JSON.stringify(strona)).toContain('"krok":"drink"');
  });
});

describe('strona drinka', () => {
  const strona = async (zAdresu: Record<string, string | string[]> = { osoby: '6' }) => {
    const element = await EkranDrinka({
      params: Promise.resolve({ klucz: 'koktajl' }),
      searchParams: Promise.resolve(zAdresu),
    });
    await act(async () => {
      render(element);
    });
  };

  it('czyta przepis z adresu i liczy na podaną liczbę osób', async () => {
    vi.mocked(odczytajDrinka).mockResolvedValue({ ok: true, drink: DRINK });

    await strona();

    expect(vi.mocked(odczytajDrinka).mock.calls[0][1]).toBe('koktajl');
    expect(screen.getByText('Cześć, Ania!')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Składniki na 6 drinków' })).toBeTruthy();
  });

  it.each([{}, { osoby: '0' }, { osoby: '11' }, { osoby: 'dużo' }])(
    'bez poprawnej liczby osób liczy na 1: %o',
    async (zAdresu) => {
      vi.mocked(odczytajDrinka).mockResolvedValue({ ok: true, drink: DRINK });

      await strona(zAdresu as Record<string, string>);

      expect(screen.getByRole('heading', { name: 'Składniki na 1 drinka' })).toBeTruthy();
    },
  );

  it('nieistniejący przepis: „Nie znaleziono drinka” i powrót do propozycji', async () => {
    vi.mocked(odczytajDrinka).mockResolvedValue({ ok: true, drink: null });

    await strona();

    expect(screen.getByRole('heading', { name: 'Nie znaleziono drinka' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Wróć do propozycji' }).getAttribute('href')).toBe('/propozycje');
    expect(odczytajPamiec().drink).toBeUndefined();
  });

  it('błąd odczytu: komunikat i „Odśwież”', async () => {
    vi.mocked(odczytajDrinka).mockResolvedValue({ ok: false });

    await strona();
    expect(screen.getByRole('alert').textContent).toBe('Nie udało się wczytać drinka. Spróbuj ponownie');
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Odśwież' }));
    });

    expect(router.refresh).toHaveBeenCalledOnce();
  });
});
