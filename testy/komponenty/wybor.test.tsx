// F12: wybór drinka i lista zakupów. Treści i barek są wymyślone, a usługę udają atrapy.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Ladowanie from '../../src/app/wybor/loading.tsx';
import EkranWyboru from '../../src/app/wybor/page.tsx';
import { zapiszWersje } from '../../src/dane/drink.ts';
import { odczytajImie } from '../../src/dane/profil.ts';
import { odczytajWybor, zapiszWybor, type Wybor } from '../../src/dane/wybor.ts';
import { BEZ_DOPASOWANIA } from '../../src/domena/dopasowanie.ts';
import type { DaneDrinka, ProduktPolecany } from '../../src/domena/drink.ts';
import { ListaZakupow } from '../../src/komponenty/ListaZakupow.tsx';
import { SzczegolyDrinka } from '../../src/komponenty/SzczegolyDrinka.tsx';
import { wstrzymana } from './pomoc.ts';

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/drink.ts', () => ({ zapiszDopasowanie: vi.fn(), zapiszWersje: vi.fn() }));
vi.mock('../../src/dane/wybor.ts', () => ({ odczytajWybor: vi.fn(), zapiszWybor: vi.fn() }));
vi.mock('../../src/dane/profil.ts', () => ({ odczytajImie: vi.fn() }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));
vi.mock('../../src/dane/serwer.ts', () => ({ klientSerwera: async () => ({}), wymagajUzytkownika: vi.fn() }));

const produkt = (nazwa: string, pojemnoscStandardowa: number, siec: string | null = null): ProduktPolecany => ({
  nazwa,
  marka: 'Marka',
  siec,
  miniatura: null,
  pojemnoscStandardowa,
});

const DRINK: DaneDrinka = {
  id: 'id-przepisu',
  klucz: 'koktajl',
  nazwa: 'Koktajl próbny',
  opis: 'Opis próbnego drinka.',
  obraz: null,
  kroki: ['Zamieszaj.'],
  zamiennikBezalkoholowy: 'Woda.',
  skladniki: [
    { rodzaj: 'rum', ilosc: 60, jednostka: 'ml', rola: 'baza', alkohol: true },
    { rodzaj: 'likier', ilosc: 20, jednostka: 'ml', rola: 'slodki', alkohol: true },
  ],
  rodzaje: {
    rum: {
      nazwa: 'Rum',
      kategoria: 'mocne_alkohole',
      jednostka: 'ml',
      premium: produkt('Drogi', 700),
      dyskont: produkt('Tani', 500, 'Sklep Testowy'),
      zamiennikAlkoholowy: 'Cachaça.',
      zamiennikBezalkoholowy: null,
    },
    likier: {
      nazwa: 'Likier',
      kategoria: 'mocne_alkohole',
      jednostka: 'ml',
      premium: produkt('Jedyny', 700),
      dyskont: null,
      zamiennikAlkoholowy: null,
      zamiennikBezalkoholowy: null,
    },
  },
  barek: [],
  wersja: 'premium',
  dopasowanie: BEZ_DOPASOWANIA,
};

const WYBOR: Wybor = {
  drink: DRINK,
  osoby: 6,
  wersja: 'dyskont',
  data: '2026-11-27T18:00:00+00:00',
  odjetoZBarku: false,
};

const przycisk = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;
const kliknij = async (nazwa: string) => {
  await act(async () => {
    fireEvent.click(przycisk(nazwa));
  });
};
const zapisane = () => vi.mocked(zapiszWybor).mock.calls.map(([, ...reszta]) => reszta);

beforeEach(() => {
  vi.mocked(zapiszWersje).mockResolvedValue(true);
  vi.mocked(zapiszWybor).mockResolvedValue(true);
  vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: 'Ania' });
});

describe('„Wybieram ten drink” na ekranie drinka', () => {
  const pokaz = async (zmiany: Partial<DaneDrinka> = {}) => {
    await act(async () => {
      render(<SzczegolyDrinka drink={{ ...DRINK, ...zmiany }} osoby={6} />);
    });
  };

  it('zapisuje przepis, liczbę osób i wersję, a potem otwiera listę zakupów', async () => {
    await pokaz();

    await kliknij('Wybieram ten drink');

    expect(zapisane()).toEqual([['id-przepisu', 6, 'premium']]);
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/wybor');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('bierze zapisaną wersję, gdy nikt nie przełączał zakładek', async () => {
    await pokaz({ wersja: 'dyskont' });

    await kliknij('Wybieram ten drink');

    expect(zapisane()).toEqual([['id-przepisu', 6, 'dyskont']]);
  });

  it('bierze ostatnio wybraną zakładkę', async () => {
    await pokaz();

    await kliknij('Produkty Dyskontowe');
    await kliknij('Wybieram ten drink');

    expect(zapisane()).toEqual([['id-przepisu', 6, 'dyskont']]);
  });

  it('przy otwartych zamiennikach bierze wersję sprzed nich', async () => {
    await pokaz();

    await kliknij('Produkty Dyskontowe');
    await kliknij('Zamienniki Produktów');
    await kliknij('Wybieram ten drink');

    expect(zapisane()).toEqual([['id-przepisu', 6, 'dyskont']]);
  });

  it('podwójne kliknięcie daje jeden zapis, a przycisk w trakcie jest nieaktywny', async () => {
    const zapis = wstrzymana<boolean>();
    vi.mocked(zapiszWybor).mockReturnValue(zapis.obietnica);
    await pokaz();

    // Dwa kliknięcia w tej samej chwili, zanim przycisk zdąży się wyłączyć.
    await act(async () => {
      przycisk('Wybieram ten drink').click();
      przycisk('Wybieram ten drink').click();
    });
    await kliknij('Wybieram ten drink');

    expect(zapiszWybor).toHaveBeenCalledOnce();
    expect(przycisk('Wybieram ten drink').disabled).toBe(true);
    expect(router.push).not.toHaveBeenCalled();
    await act(async () => zapis.zakoncz(true));
    expect(router.push).toHaveBeenCalledOnce();
  });

  it('po błędzie zapisu zostaje na ekranie z komunikatem i pozwala spróbować ponownie', async () => {
    vi.mocked(zapiszWybor).mockResolvedValueOnce(false);
    await pokaz();

    await kliknij('Wybieram ten drink');

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się zapisać wyboru. Spróbuj ponownie');
    expect(router.push).not.toHaveBeenCalled();
    expect(router.refresh).not.toHaveBeenCalled();
    expect(przycisk('Wybieram ten drink').disabled).toBe(false);

    await kliknij('Wybieram ten drink');

    expect(screen.queryByRole('alert')).toBeNull();
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/wybor');
  });

  it('K2-Z3: bez sieci mówi o połączeniu i zostaje na ekranie', async () => {
    vi.mocked(zapiszWybor).mockResolvedValueOnce('brak_sieci');
    await pokaz();

    await kliknij('Wybieram ten drink');

    expect(screen.getByRole('alert').textContent).toBe('Brak połączenia z internetem. VibeKoktajl działa online.');
    expect(router.push).not.toHaveBeenCalled();
    expect(przycisk('Wybieram ten drink').disabled).toBe(false);
  });

  it('K2-Z4: po zapisie odświeża ekrany, żeby „Wstecz” nie pokazał starego wyboru', async () => {
    await pokaz();

    await kliknij('Wybieram ten drink');

    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('przed załadowaniem skryptu jest nieaktywny', () => {
    const strona = renderToString(<SzczegolyDrinka drink={DRINK} osoby={6} />);

    expect(strona).toMatch(/<button[^>]*class="przycisk-glowny"[^>]*disabled=""[^>]*>Wybieram ten drink/);
  });
});

describe('E7: lista zakupów', () => {
  const pokaz = (zmiany: Partial<Wybor> = {}) => render(<ListaZakupow wybor={{ ...WYBOR, ...zmiany }} imie="Ania" />);
  const pozycje = () =>
    [...document.querySelectorAll('.lista-zakupow li')].map((li) =>
      [...li.querySelectorAll('p')].map((p) => p.textContent),
    );

  it('mówi, co wybrano i na ile osób', () => {
    pokaz();

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Wybrano: Koktajl próbny');
    expect(screen.getByText('Ania, świetny wybór na 6 osób!')).toBeTruthy();
  });

  it('wymienia zakupy z wybranej wersji, z siecią sklepów', () => {
    pokaz();

    expect(screen.getByRole('heading', { name: 'Do kupienia przed spotkaniem' })).toBeTruthy();
    expect(pozycje()).toEqual([
      ['Rum: dokup 360 ml — Marka Tani 500 ml × 1', 'Sklep Testowy'],
      ['Likier: dokup 120 ml — Marka Jedyny 700 ml × 1', 'Brak tańszego odpowiednika'],
    ]);
    expect(screen.queryByText('Masz wszystko, co potrzeba')).toBeNull();
  });

  it('F12-KA6: gdy niczego nie brakuje, widać „Masz wszystko, co potrzeba”', () => {
    const barek = ['rum', 'likier'].map((rodzaj) => ({ rodzaj, pojemnoscMl: 700, liczbaSztuk: null, stan: 100 }));
    pokaz({ drink: { ...DRINK, barek } });

    expect(screen.getByText('Masz wszystko, co potrzeba').classList.contains('komunikat-ok')).toBe(true);
    expect(screen.queryByRole('heading', { name: 'Do kupienia przed spotkaniem' })).toBeNull();
  });

  it('ma przyciski: odejmowanie z barku, powrót do propozycji i barek', () => {
    pokaz();

    expect(przycisk('Przygotowałem — odejmij z barku').disabled).toBe(false);
    expect(screen.queryByText('wkrótce')).toBeNull();
    expect(screen.getByRole('link', { name: 'Wróć do propozycji' }).getAttribute('href')).toBe('/propozycje');
    expect(screen.getByRole('link', { name: 'Do barku' }).getAttribute('href')).toBe('/barek');
    expect(document.querySelectorAll('.przycisk-glowny')).toHaveLength(1);
  });
});

describe('strona listy zakupów', () => {
  const strona = async () => {
    const element = await EkranWyboru();
    await act(async () => {
      render(element);
    });
  };

  it('pokazuje ostatni wybór, a „Zakupy” w nagłówku są zaznaczone', async () => {
    vi.mocked(odczytajWybor).mockResolvedValue({ ok: true, wybor: WYBOR });

    await strona();

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Wybrano: Koktajl próbny');
    const glowna = within(screen.getByRole('navigation', { name: 'Główna' }));
    const zakupy = glowna.getByRole('link', { name: 'Zakupy' });
    expect(zakupy.getAttribute('href')).toBe('/wybor');
    expect(zakupy.getAttribute('aria-current')).toBe('page');
    expect(glowna.getByRole('link', { name: 'Konto' }).getAttribute('aria-current')).toBeNull();
  });

  it('bez profilu gratuluje bez imienia', async () => {
    vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: null });
    vi.mocked(odczytajWybor).mockResolvedValue({ ok: true, wybor: WYBOR });

    await strona();

    expect(screen.getByText('Świetny wybór na 6 osób!')).toBeTruthy();
  });

  it('bez wyboru: „Nie wybrano jeszcze drinka” i przycisk do propozycji', async () => {
    vi.mocked(odczytajWybor).mockResolvedValue({ ok: true, wybor: null });

    await strona();

    expect(screen.getByRole('heading', { name: 'Nie wybrano jeszcze drinka' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Do propozycji' }).getAttribute('href')).toBe('/propozycje');
  });

  it('błąd odczytu: komunikat i „Odśwież”', async () => {
    vi.mocked(odczytajWybor).mockResolvedValue({ ok: false });

    await strona();
    expect(screen.getByRole('alert').textContent).toBe('Nie udało się wczytać listy zakupów. Spróbuj ponownie');
    await kliknij('Odśwież');

    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('w czasie ładowania ma nagłówek i komunikat', () => {
    render(<Ladowanie />);

    expect(screen.getByRole('link', { name: 'Zakupy' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Wczytujemy listę zakupów…');
  });
});
