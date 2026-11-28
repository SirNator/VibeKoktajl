// F05: ekran barku i usuwanie. Pozycje są wymyślone, a bazę udaje atrapa.
import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import EkranBarku from '../../src/app/barek/page.tsx';
import type { UsunieciePozycji } from '../../src/dane/barek.ts';
import { odczytajBarek, usunPozycje } from '../../src/dane/barek.ts';
import { odczytajKatalog } from '../../src/dane/katalog.ts';
import { odczytajImie } from '../../src/dane/profil.ts';
import type { Kategoria, PozycjaBarku } from '../../src/domena/barek.ts';
import { ListaBarku } from '../../src/komponenty/ListaBarku.tsx';
import { wstrzymana } from './pomoc.ts';

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));
vi.mock('../../src/dane/serwer.ts', () => ({
  klientSerwera: async () => ({}),
  wymagajUzytkownika: async () => ({}),
}));
vi.mock('../../src/dane/barek.ts', () => ({ odczytajBarek: vi.fn(), usunPozycje: vi.fn(), dodajPozycje: vi.fn() }));
vi.mock('../../src/dane/katalog.ts', () => ({ odczytajKatalog: vi.fn() }));
vi.mock('../../src/dane/profil.ts', () => ({ odczytajImie: vi.fn() }));

function pozycja(
  id: string,
  nazwa: string,
  kategoria: Kategoria,
  reszta: Partial<PozycjaBarku> & { klucz?: string; rodzajNazwa?: string } = {},
): PozycjaBarku {
  const { klucz = 'rodzaj', rodzajNazwa = 'Rodzaj', ...pola } = reszta;
  return {
    id,
    produktId: `produkt-${id}`,
    produktKlucz: `produkt-${id}`,
    nazwa,
    marka: 'Marka',
    wycofany: false,
    rodzaj: { klucz, nazwa: rodzajNazwa, kategoria },
    pojemnoscMl: 700,
    liczbaSztuk: null,
    stan: 100,
    dodano: `2026-11-26T10:00:0${id}Z`,
    ...pola,
  };
}

const SZTUKI = { pojemnoscMl: null, stan: null, marka: 'bez marki' };

// F05-KA1: 5 pozycji w 3 kategoriach.
const PIEC = [
  pozycja('1', 'London Dry Gin', 'mocne_alkohole', { marka: 'Tanqueray', rodzajNazwa: 'Gin', stan: 80 }),
  pozycja('2', 'Rum biały', 'mocne_alkohole', { pojemnoscMl: 1000 }),
  pozycja('3', 'Rosso', 'wino', { marka: 'Martini', pojemnoscMl: 750, stan: 25 }),
  pozycja('4', 'Limonka', 'inne', { ...SZTUKI, klucz: 'limonka', liczbaSztuk: 6 }),
  pozycja('5', 'Mięta', 'inne', { ...SZTUKI, klucz: 'mieta', liczbaSztuk: 1 }),
];

const wiersz = (nazwa: string) => screen.getByText(nazwa).closest('li')!;
const usun = (nazwa: string) => screen.getByRole('button', { name: `Usuń ${nazwa}` });
const kliknij = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

describe('barek: przegląd', () => {
  it('F05-KA1: 3 karty kategorii w stałej kolejności i 5 pozycji', () => {
    render(<ListaBarku pozycje={[...PIEC].reverse()} />);

    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual([
      'Mocne alkohole',
      'Wino',
      'Inne',
    ]);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(wiersz('Tanqueray London Dry Gin').textContent).toContain('Gin · 700 ml');
    expect(wiersz('Tanqueray London Dry Gin').textContent).toContain('80%');
    expect(wiersz('Marka Rum biały').textContent).toContain('1 l');
    expect(wiersz('Martini Rosso').textContent).toContain('750 ml');
  });

  it('F05-KA7: sztuki bez paska stanu i bez procentu', () => {
    const { container } = render(<ListaBarku pozycje={PIEC} />);
    const limonka = screen.getByRole('button', { name: 'Usuń Limonka' }).closest('li')!;

    expect(limonka.textContent).toContain('6 szt.');
    expect(limonka.textContent).not.toContain('%');
    expect(limonka.querySelector('.pasek')).toBeNull();
    expect(screen.getByRole('button', { name: 'Usuń Mięta' }).closest('li')!.textContent).toContain('1 pęczek');
    // Paski mają tylko trzy produkty w ml.
    expect(container.querySelectorAll('.pasek')).toHaveLength(3);
  });

  it.each([
    [39, true],
    [40, false],
    [1, true],
    [100, false],
  ])('F05-KA6: przy stanie %i%% ostrzeżenie to %s', (stan, ostrzezenie) => {
    const { container } = render(<ListaBarku pozycje={[pozycja('1', 'Gin', 'mocne_alkohole', { stan })]} />);
    const pasek = container.querySelector('.pasek-wypelnienie') as HTMLElement;

    expect(pasek.classList.contains('pasek-niski')).toBe(ostrzezenie);
    expect(pasek.style.width).toBe(`${stan}%`);
  });

  it('F05-KA6: klasa ostrzeżenia ma w stylach kolor ostrzeżenia, a zwykły pasek biały', () => {
    const style = readFileSync('src/style/globalne.css', 'utf8');

    expect(style).toMatch(/\.pasek-wypelnienie \{[^}]*background: var\(--text\);/);
    expect(style).toMatch(/\.pasek-wypelnienie\.pasek-niski \{\s*background: var\(--warn\);\s*\}/);
  });

  it('oznacza produkt wycofany (A20)', () => {
    render(<ListaBarku pozycje={[pozycja('1', 'Stary', 'wino', { wycofany: true }), pozycja('2', 'Nowy', 'wino')]} />);

    expect(wiersz('Marka Stary').textContent).toContain('wycofany');
    expect(wiersz('Marka Nowy').textContent).not.toContain('wycofany');
  });

  it('F05-KA5: pusty barek ma opis i wskazówkę', () => {
    render(<ListaBarku pozycje={[]} />);

    expect(screen.getByText('Nie masz jeszcze produktów')).toBeTruthy();
    expect(screen.getByText('Kliknij „Dodaj do barku”, żeby dodać pierwszy produkt.')).toBeTruthy();
    expect(screen.queryByRole('listitem')).toBeNull();
  });

  it('F07: nazwa i „Szczegóły →” prowadzą do ekranu produktu', () => {
    render(<ListaBarku pozycje={PIEC} />);

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      ['1', '2', '3', '4', '5'].map((id) => `/produkt/produkt-${id}`),
    );
    expect(screen.getByText('Tanqueray London Dry Gin').closest('a')!.textContent).toContain('Szczegóły →');
    expect(screen.queryByText('wkrótce')).toBeNull();
  });
});

describe('barek: przed załadowaniem skryptu', () => {
  it('K1-Z2: „+ Dodaj do barku” i „✕” są nieaktywne w stronie z serwera', () => {
    const strona = document.createElement('div');
    strona.innerHTML = renderToString(<ListaBarku pozycje={PIEC} katalog={[]} />);
    const przyciski = [...strona.querySelectorAll('button')];

    expect(przyciski.map((p) => p.textContent)).toContain('+ Dodaj do barku');
    expect(przyciski).toHaveLength(6);
    expect(przyciski.every((p) => p.disabled)).toBe(true);
  });
});

describe('barek: usuwanie', () => {
  beforeEach(() => {
    vi.mocked(usunPozycje).mockResolvedValue({ ok: true, usunieto: true });
  });

  it('usuwa bez potwierdzenia, a „Usunięto” pokazuje dopiero po zapisie', async () => {
    const zapis = wstrzymana<UsunieciePozycji>();
    vi.mocked(usunPozycje).mockReturnValue(zapis.obietnica);
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));

    expect(usunPozycje).toHaveBeenCalledWith(expect.anything(), '3');
    expect(screen.queryByText('Usunięto: Martini Rosso')).toBeNull();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);

    await act(async () => zapis.zakoncz({ ok: true, usunieto: true }));

    const komunikat = within(screen.getByRole('status')).getByText('Usunięto: Martini Rosso');
    expect(document.activeElement).toBe(komunikat);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    // Ostatnia pozycja kategorii zabiera ze sobą kartę.
    expect(screen.queryByRole('heading', { name: 'Wino' })).toBeNull();
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('podwójne kliknięcie „✕” daje jedno usunięcie', async () => {
    const zapis = wstrzymana<UsunieciePozycji>();
    vi.mocked(usunPozycje).mockReturnValue(zapis.obietnica);
    render(<ListaBarku pozycje={PIEC} />);
    const przycisk = usun('Martini Rosso') as HTMLButtonElement;

    await act(async () => {
      fireEvent.click(przycisk);
      fireEvent.click(przycisk);
    });
    await kliknij(przycisk);

    expect(przycisk.disabled).toBe(true);
    expect(usunPozycje).toHaveBeenCalledOnce();
    // Inne pozycje można w tym czasie usuwać.
    expect((usun('Tanqueray London Dry Gin') as HTMLButtonElement).disabled).toBe(false);

    await act(async () => zapis.zakoncz({ ok: true, usunieto: true }));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('przy błędzie pokazuje komunikat, a pozycja zostaje i można ponowić', async () => {
    vi.mocked(usunPozycje).mockResolvedValueOnce({
      ok: false,
      blad: 'Nie udało się usunąć produktu. Spróbuj ponownie',
    });
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się usunąć produktu. Spróbuj ponownie');
    expect(screen.queryByText(/Usunięto/)).toBeNull();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(router.refresh).not.toHaveBeenCalled();

    await kliknij(usun('Martini Rosso'));

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Usunięto: Martini Rosso')).toBeTruthy();
  });

  it('pozycja usunięta wcześniej gdzie indziej znika bez komunikatu', async () => {
    vi.mocked(usunPozycje).mockResolvedValue({ ok: true, usunieto: false });
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));

    expect(screen.queryByText('Martini Rosso')).toBeNull();
    expect(screen.queryByText(/Usunięto/)).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('po usunięciu ostatniej pozycji pokazuje pusty barek', async () => {
    render(<ListaBarku pozycje={[PIEC[2]]} />);

    await kliknij(usun('Martini Rosso'));

    expect(screen.getByText('Nie masz jeszcze produktów')).toBeTruthy();
    expect(screen.getByText('Usunięto: Martini Rosso')).toBeTruthy();
  });
});

describe('barek: komunikaty i zaznaczenie po usuwaniu (poprawki po weryfikacji F05)', () => {
  const BLAD = 'Nie udało się usunąć produktu. Spróbuj ponownie';

  afterEach(() => {
    vi.useRealTimers();
  });

  /** Jak przeglądarka: przycisk, który staje się nieaktywny, traci zaznaczenie. */
  function zgubZaznaczenie() {
    const chwilowy = document.body.appendChild(document.createElement('button'));
    chwilowy.focus();
    chwilowy.remove();
    expect(document.activeElement).toBe(document.body);
  }

  it('F05-Z1: udane usunięcie nie kasuje błędu innej pozycji', async () => {
    const pierwsze = wstrzymana<UsunieciePozycji>();
    const drugie = wstrzymana<UsunieciePozycji>();
    vi.mocked(usunPozycje).mockReturnValueOnce(pierwsze.obietnica).mockReturnValueOnce(drugie.obietnica);
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));
    await kliknij(usun('Limonka'));
    await act(async () => pierwsze.zakoncz({ ok: false, blad: BLAD }));
    await act(async () => drugie.zakoncz({ ok: true, usunieto: true }));

    expect(screen.getByRole('alert').textContent).toBe(BLAD);
    expect(within(screen.getByRole('status')).getByText('Usunięto: Limonka')).toBeTruthy();

    // Także usunięcie rozpoczęte po błędzie go nie kasuje.
    vi.mocked(usunPozycje).mockResolvedValue({ ok: true, usunieto: true });
    await kliknij(usun('Mięta'));
    expect(screen.getByRole('alert').textContent).toBe(BLAD);

    // Znika dopiero, gdy uda się usunąć tę samą pozycję.
    await kliknij(usun('Martini Rosso'));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('F05-Z1: błąd znika razem z pozycją, której już nie ma na liście', async () => {
    vi.mocked(usunPozycje).mockResolvedValue({ ok: false, blad: BLAD });
    const { rerender } = render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));
    rerender(<ListaBarku pozycje={PIEC.filter((p) => p.nazwa !== 'Rosso')} />);

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('F05-Z2: po nieudanym usunięciu zaznaczenie wraca na to samo „✕”', async () => {
    const zapis = wstrzymana<UsunieciePozycji>();
    vi.mocked(usunPozycje).mockReturnValue(zapis.obietnica);
    render(<ListaBarku pozycje={PIEC} />);
    const przycisk = usun('Martini Rosso');

    przycisk.focus();
    await kliknij(przycisk);
    zgubZaznaczenie();
    await act(async () => zapis.zakoncz({ ok: false, blad: BLAD }));

    expect(document.activeElement).toBe(przycisk);
  });

  it('F05-Z2: nie zabiera zaznaczenia, gdy użytkownik przeszedł dalej', async () => {
    const zapis = wstrzymana<UsunieciePozycji>();
    vi.mocked(usunPozycje).mockReturnValue(zapis.obietnica);
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));
    usun('Limonka').focus();
    await act(async () => zapis.zakoncz({ ok: false, blad: BLAD }));

    expect(document.activeElement).toBe(usun('Limonka'));
  });

  it('F05-Z3: komunikat o sukcesie znika po 5 sekundach, zaznaczenie zostaje na jego miejscu', async () => {
    vi.useFakeTimers();
    render(<ListaBarku pozycje={PIEC} />);
    vi.mocked(usunPozycje).mockResolvedValue({ ok: true, usunieto: true });

    await kliknij(usun('Martini Rosso'));
    await act(async () => vi.advanceTimersByTime(4999));
    expect(screen.getByText('Usunięto: Martini Rosso')).toBeTruthy();
    await act(async () => vi.advanceTimersByTime(1));

    expect(screen.queryByText('Usunięto: Martini Rosso')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('status'));
  });

  it('K1-Z1: pusty obszar po komunikacie ma zaznaczenie, ale bez obrysu', async () => {
    vi.useFakeTimers();
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));
    // Z komunikatem obszar nie jest pusty, więc obrys działa jak zwykle.
    expect(screen.getByRole('status').matches('.komunikat-dolny [role="status"]:empty')).toBe(false);
    await act(async () => vi.advanceTimersByTime(5000));

    expect(document.activeElement?.matches('.komunikat-dolny [role="status"]:empty')).toBe(true);
    expect(readFileSync('src/style/globalne.css', 'utf8')).toMatch(
      /\.komunikat-dolny \[role='status'\]:empty:focus-visible \{\s*outline: none;\s*\}/,
    );
  });

  it('K1-Z2: ponowienie usuwania od razu chowa stary błąd tej pozycji', async () => {
    const ponowienie = wstrzymana<UsunieciePozycji>();
    vi.mocked(usunPozycje).mockResolvedValueOnce({ ok: false, blad: BLAD }).mockReturnValue(ponowienie.obietnica);
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));
    expect(screen.getByRole('alert').textContent).toBe(BLAD);
    await kliknij(usun('Martini Rosso'));

    // Zapis jeszcze trwa.
    expect(screen.queryByRole('alert')).toBeNull();
    await act(async () => ponowienie.zakoncz({ ok: true, usunieto: true }));
  });

  it('K1-Z2: przy dwóch błędach widać najnowszy', async () => {
    vi.mocked(usunPozycje)
      .mockResolvedValueOnce({ ok: false, blad: 'pierwszy błąd' })
      .mockResolvedValueOnce({ ok: false, blad: 'drugi błąd' })
      .mockResolvedValue({ ok: false, blad: 'trzeci błąd' });
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));
    await kliknij(usun('Limonka'));
    expect(screen.getByRole('alert').textContent).toBe('drugi błąd');

    // Ponowny błąd pierwszej pozycji staje się najnowszy.
    await kliknij(usun('Martini Rosso'));
    expect(screen.getByRole('alert').textContent).toBe('trzeci błąd');
  });

  it('F05-Z3: następny sukces liczy czas od nowa, a błąd zostaje', async () => {
    vi.useFakeTimers();
    vi.mocked(usunPozycje)
      .mockResolvedValueOnce({ ok: false, blad: BLAD })
      .mockResolvedValue({ ok: true, usunieto: true });
    render(<ListaBarku pozycje={PIEC} />);

    await kliknij(usun('Martini Rosso'));
    await kliknij(usun('Limonka'));
    await act(async () => vi.advanceTimersByTime(4000));
    await kliknij(usun('Mięta'));
    await act(async () => vi.advanceTimersByTime(4000));
    expect(screen.getByText('Usunięto: Mięta')).toBeTruthy();
    await act(async () => vi.advanceTimersByTime(60_000));

    expect(screen.queryByText(/Usunięto/)).toBeNull();
    expect(screen.getByRole('alert').textContent).toBe(BLAD);
  });
});

describe('barek: ekran', () => {
  beforeEach(() => {
    vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: 'Ania' });
    vi.mocked(odczytajBarek).mockResolvedValue({ ok: true, pozycje: PIEC });
    vi.mocked(odczytajKatalog).mockResolvedValue({ ok: true, produkty: [] });
  });

  it('ma nagłówek z imieniem, aktywne dodawanie i „Dalej” do ekranu okazji', async () => {
    render(await EkranBarku());

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Ania, to Twój barek');
    expect(screen.getByText('Cześć, Ania!')).toBeTruthy();
    expect((screen.getByRole('button', { name: '+ Dodaj do barku' }) as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByRole('link', { name: 'Dalej: wybierz okazję →' }).getAttribute('href')).toBe('/okazja');
    expect(within(screen.getByRole('main')).getAllByRole('listitem')).toHaveLength(5);
  });

  it('ma pasek kroków z zaznaczonym barkiem', async () => {
    render(await EkranBarku());
    const kroki = within(screen.getByRole('navigation', { name: 'Kroki' }));

    expect(kroki.getAllByRole('listitem').map((krok) => krok.textContent)).toEqual([
      '1 · Barek',
      '2 · Okazja',
      '3 · Propozycje',
      '4 · Drink',
    ]);
    expect(kroki.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/barek',
      '/okazja',
      '/propozycje',
      '/drink',
    ]);
    expect(kroki.getByRole('link', { name: '1 · Barek' }).getAttribute('aria-current')).toBe('page');
  });

  it('przy błędzie odczytu listy produktów barek zostaje, a zamiast dodawania jest komunikat', async () => {
    vi.mocked(odczytajKatalog).mockResolvedValue({ ok: false });
    render(await EkranBarku());

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się wczytać listy produktów. Spróbuj ponownie');
    expect(screen.getByRole('link', { name: 'Odśwież' }).getAttribute('href')).toBe('/barek');
    expect(screen.queryByRole('button', { name: /Dodaj do barku/ })).toBeNull();
    expect(within(screen.getByRole('main')).getAllByRole('listitem')).toHaveLength(5);
  });

  it.each([
    ['bez profilu', { ok: true, imie: null }],
    ['przy błędzie odczytu imienia', { ok: false }],
  ] as const)('%s pokazuje barek bez imienia', async (_opis, profil) => {
    vi.mocked(odczytajImie).mockResolvedValue(profil);
    render(await EkranBarku());

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Twój barek');
    expect(screen.queryByText(/Cześć/)).toBeNull();
    expect(within(screen.getByRole('main')).getAllByRole('listitem')).toHaveLength(5);
  });

  it('przy błędzie odczytu barku nie udaje, że barek jest pusty', async () => {
    vi.mocked(odczytajBarek).mockResolvedValue({ ok: false });
    render(await EkranBarku());

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się wczytać barku. Spróbuj ponownie');
    expect(screen.queryByText('Nie masz jeszcze produktów')).toBeNull();
    expect(screen.getByRole('link', { name: 'Odśwież' }).getAttribute('href')).toBe('/barek');
  });
});
