// F06: karta dodawania na ekranie barku. Produkty są wymyślone, a bazę udaje atrapa.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DodaniePozycji } from '../../src/dane/barek.ts';
import { dodajPozycje, usunPozycje } from '../../src/dane/barek.ts';
import type { PozycjaBarku, ProduktKatalogu } from '../../src/domena/barek.ts';
import { ListaBarku } from '../../src/komponenty/ListaBarku.tsx';
import { wstrzymana } from './pomoc.ts';

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));
vi.mock('../../src/dane/barek.ts', () => ({ usunPozycje: vi.fn(), dodajPozycje: vi.fn() }));

const KATALOG: ProduktKatalogu[] = [
  {
    id: 'rum',
    marka: 'Marka',
    nazwa: 'Ciemny rum',
    pojemnoscStandardowa: 700,
    rodzaj: { klucz: 'rum-ciemny', kategoria: 'mocne_alkohole', jednostka: 'ml' },
  },
  {
    id: 'gin',
    marka: 'Marka',
    nazwa: 'Gin',
    pojemnoscStandardowa: 500,
    rodzaj: { klucz: 'gin', kategoria: 'mocne_alkohole', jednostka: 'ml' },
  },
  {
    id: 'limonka',
    marka: 'bez marki',
    nazwa: 'Limonka',
    pojemnoscStandardowa: 0,
    rodzaj: { klucz: 'limonka', kategoria: 'inne', jednostka: 'szt' },
  },
  {
    id: 'mieta',
    marka: 'bez marki',
    nazwa: 'Mięta',
    pojemnoscStandardowa: 0,
    rodzaj: { klucz: 'mieta', kategoria: 'inne', jednostka: 'szt' },
  },
];

const GIN_W_BARKU: PozycjaBarku = {
  id: 'poz-gin',
  produktId: 'gin',
  produktKlucz: 'gin',
  marka: 'Marka',
  nazwa: 'Gin',
  wycofany: false,
  rodzaj: { klucz: 'gin', nazwa: 'Gin', kategoria: 'mocne_alkohole' },
  pojemnoscMl: 500,
  liczbaSztuk: null,
  stan: 80,
  dodano: '2026-11-26T10:00:00Z',
};

const RUM_W_BARKU: PozycjaBarku = {
  ...GIN_W_BARKU,
  id: 'poz-rum',
  produktId: 'rum',
  produktKlucz: 'rum',
  nazwa: 'Ciemny rum',
  rodzaj: { klucz: 'rum-ciemny', nazwa: 'Ciemny rum', kategoria: 'mocne_alkohole' },
  pojemnoscMl: 1000,
  stan: 100,
  dodano: '2026-11-26T11:00:00Z',
};

const przycisk = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;
const pole = (etykieta: string) => screen.getByLabelText(etykieta) as HTMLSelectElement;
const opcje = (etykieta: string) => [...pole(etykieta).options];
const wybierz = async (etykieta: string, wartosc: string) => {
  await act(async () => {
    fireEvent.change(pole(etykieta), { target: { value: wartosc } });
  });
};
const kliknij = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

async function otwarta(pozycje: PozycjaBarku[] = [GIN_W_BARKU]) {
  const ekran = render(<ListaBarku pozycje={pozycje} katalog={KATALOG} />);
  await kliknij(przycisk('+ Dodaj do barku'));
  return ekran;
}

beforeEach(() => {
  vi.mocked(dodajPozycje).mockResolvedValue({ ok: true, id: 'poz-rum' });
  vi.mocked(usunPozycje).mockResolvedValue({ ok: true, usunieto: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('dodawanie: karta i pola', () => {
  it('przycisk rozwija kartę z trzema polami; aktywna jest tylko kategoria', async () => {
    await otwarta();

    expect(screen.queryByRole('button', { name: '+ Dodaj do barku' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Dodaj produkt do barku' })).toBeTruthy();
    expect(opcje('Kategoria').map((o) => o.textContent)).toEqual([
      'Wybierz kategorię…',
      'Mocne alkohole',
      'Wino',
      'Piwo',
      'Inne',
    ]);
    expect(document.activeElement).toBe(pole('Kategoria'));
    expect(pole('Produkt').disabled).toBe(true);
    expect(pole('Pojemność / ilość').disabled).toBe(true);
    // Bez pól do wpisywania tekstu.
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('pojemność aktywna dopiero po wyborze produktu, domyślnie standardowa', async () => {
    await otwarta();
    await wybierz('Kategoria', 'mocne_alkohole');

    expect(pole('Produkt').disabled).toBe(false);
    expect(pole('Pojemność / ilość').disabled).toBe(true);

    await wybierz('Produkt', 'rum');

    expect(pole('Pojemność').disabled).toBe(false);
    expect(pole('Pojemność').value).toBe('700');
    expect(opcje('Pojemność').map((o) => o.textContent)).toEqual(['200 ml', '500 ml', '700 ml', '1 l']);
  });

  it('produkt na sztuki: „Ilość” od 1 do 20, domyślnie 1, w opakowaniach według produktu', async () => {
    await otwarta();
    await wybierz('Kategoria', 'inne');
    await wybierz('Produkt', 'limonka');

    expect(pole('Ilość').value).toBe('1');
    expect(opcje('Ilość')).toHaveLength(20);
    expect(opcje('Ilość')[19].textContent).toBe('20 szt.');

    await wybierz('Produkt', 'mieta');
    expect(opcje('Ilość')[0].textContent).toBe('1 pęczek');
  });

  it('produkt, który już mam, jest wyszarzony z dopiskiem; po usunięciu znów można go wybrać', async () => {
    await otwarta();
    await wybierz('Kategoria', 'mocne_alkohole');
    const gin = () => opcje('Produkt').find((o) => o.value === 'gin')!;

    expect([gin().disabled, gin().textContent]).toEqual([true, 'Marka Gin (już w barku)']);
    expect(opcje('Produkt').find((o) => o.value === 'rum')!.disabled).toBe(false);

    await kliknij(przycisk('Usuń Marka Gin'));
    expect([gin().disabled, gin().textContent]).toEqual([false, 'Marka Gin']);
  });

  it('kategoria bez produktów mówi o tym i nie pozwala wybierać', async () => {
    await otwarta();
    await wybierz('Kategoria', 'piwo');

    expect(pole('Produkt').disabled).toBe(true);
    expect(opcje('Produkt').map((o) => o.textContent)).toEqual(['Brak produktów w tej kategorii']);
  });

  it('zmiana kategorii czyści wybór produktu i pojemności', async () => {
    await otwarta();
    await wybierz('Kategoria', 'mocne_alkohole');
    await wybierz('Produkt', 'rum');
    await wybierz('Pojemność', '1000');

    await wybierz('Kategoria', 'inne');
    expect(pole('Produkt').value).toBe('');
    expect(pole('Pojemność / ilość').disabled).toBe(true);

    await wybierz('Kategoria', 'mocne_alkohole');
    expect(pole('Produkt').value).toBe('');
    await wybierz('Produkt', 'rum');
    expect(pole('Pojemność').value).toBe('700');
  });

  it('zmiana produktu przywraca jego domyślną pojemność', async () => {
    await otwarta([]);
    await wybierz('Kategoria', 'mocne_alkohole');
    await wybierz('Produkt', 'rum');
    await wybierz('Pojemność', '1000');
    await wybierz('Produkt', 'gin');

    expect(pole('Pojemność').value).toBe('500');
  });

  it('„Anuluj” zamyka bez zapisu, a ponowne otwarcie zaczyna od nowa', async () => {
    await otwarta();
    await wybierz('Kategoria', 'mocne_alkohole');
    await wybierz('Produkt', 'rum');
    await kliknij(przycisk('Anuluj'));

    expect(dodajPozycje).not.toHaveBeenCalled();
    expect(screen.queryByRole('heading', { name: 'Dodaj produkt do barku' })).toBeNull();
    expect(document.activeElement).toBe(przycisk('+ Dodaj do barku'));

    await kliknij(przycisk('+ Dodaj do barku'));
    expect(pole('Kategoria').value).toBe('');
  });
});

describe('dodawanie: zapis', () => {
  async function wybranyRum() {
    const ekran = await otwarta();
    await wybierz('Kategoria', 'mocne_alkohole');
    await wybierz('Produkt', 'rum');
    await wybierz('Pojemność', '1000');
    return ekran;
  }

  it('F06-KA1: zapisuje 1 l, zamyka kartę, pokazuje komunikat i oznacza nową pozycję', async () => {
    const zapis = wstrzymana<DodaniePozycji>();
    vi.mocked(dodajPozycje).mockReturnValue(zapis.obietnica);
    const { rerender } = await wybranyRum();

    await kliknij(przycisk('Dodaj produkt'));

    expect(dodajPozycje).toHaveBeenCalledWith(expect.anything(), {
      produktId: 'rum',
      pojemnoscMl: 1000,
      liczbaSztuk: null,
    });
    // Przed zapisem nie ma komunikatu o sukcesie.
    expect(screen.queryByText(/Dodano/)).toBeNull();

    await act(async () => zapis.zakoncz({ ok: true, id: 'poz-rum' }));

    const komunikat = within(screen.getByRole('status')).getByText('Dodano: Marka Ciemny rum (1 l)');
    expect(document.activeElement).toBe(komunikat);
    expect(screen.queryByRole('heading', { name: 'Dodaj produkt do barku' })).toBeNull();
    expect(router.refresh).toHaveBeenCalledOnce();

    // Odświeżony barek z bazy.
    rerender(<ListaBarku pozycje={[GIN_W_BARKU, RUM_W_BARKU]} katalog={KATALOG} />);

    const nowa = screen.getByRole('button', { name: 'Usuń Marka Ciemny rum' }).closest('li')!;
    expect(nowa.textContent).toContain('1 l');
    expect(nowa.textContent).toContain('100%');
    expect(nowa.textContent).toContain('nowy');
    expect(nowa.classList.contains('pozycja-nowa')).toBe(true);
    const gin = screen.getByRole('button', { name: 'Usuń Marka Gin' }).closest('li')!;
    expect(gin.textContent).not.toContain('nowy');
    expect(gin.classList.contains('pozycja-nowa')).toBe(false);
  });

  it('F06-KA2: limonki z ilością 6', async () => {
    await otwarta();
    await wybierz('Kategoria', 'inne');
    await wybierz('Produkt', 'limonka');
    await wybierz('Ilość', '6');
    await kliknij(przycisk('Dodaj produkt'));

    expect(dodajPozycje).toHaveBeenCalledWith(expect.anything(), {
      produktId: 'limonka',
      pojemnoscMl: null,
      liczbaSztuk: 6,
    });
    expect(screen.getByText('Dodano: Limonka (6 szt.)')).toBeTruthy();
  });

  it.each([
    ['bez niczego', null],
    ['z samą kategorią', 'mocne_alkohole'],
  ])('F06-KA3: „Dodaj produkt” %s pokazuje komunikat i niczego nie zapisuje', async (_opis, kategoria) => {
    await otwarta();
    if (kategoria) await wybierz('Kategoria', kategoria);

    await kliknij(przycisk('Dodaj produkt'));

    expect(screen.getByRole('alert').textContent).toBe('Wybierz kategorię i produkt z listy');
    expect(dodajPozycje).not.toHaveBeenCalled();
    expect(router.refresh).not.toHaveBeenCalled();

    // Poprawienie wyboru chowa komunikat.
    await wybierz('Kategoria', 'inne');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('podwójne kliknięcie daje jeden zapis, a w trakcie nie da się anulować', async () => {
    const zapis = wstrzymana<DodaniePozycji>();
    vi.mocked(dodajPozycje).mockReturnValue(zapis.obietnica);
    await wybranyRum();
    const dodaj = przycisk('Dodaj produkt');
    const formularz = dodaj.closest('form')!;

    await act(async () => {
      fireEvent.submit(formularz);
      fireEvent.submit(formularz);
    });
    await kliknij(dodaj);

    expect(dodajPozycje).toHaveBeenCalledOnce();
    expect(dodaj.disabled).toBe(true);
    expect(przycisk('Anuluj').disabled).toBe(true);
    expect(['Kategoria', 'Produkt', 'Pojemność'].map((p) => pole(p).disabled)).toEqual([true, true, true]);

    await act(async () => zapis.zakoncz({ ok: true, id: 'poz-rum' }));
  });

  it.each([
    ['baza odrzuca', true, 1],
    ['zapis nie dochodzi', false, 0],
  ])('błąd zapisu (%s): komunikat, a wybór zostaje', async (_opis, odrzucone, odswiezenia) => {
    vi.mocked(dodajPozycje).mockResolvedValueOnce({
      ok: false,
      blad: 'Nie udało się dodać produktu. Spróbuj ponownie',
      odrzucone,
    });
    await wybranyRum();

    await kliknij(przycisk('Dodaj produkt'));

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się dodać produktu. Spróbuj ponownie');
    expect(['Kategoria', 'Produkt', 'Pojemność'].map((p) => pole(p).value)).toEqual([
      'mocne_alkohole',
      'rum',
      '1000',
    ]);
    expect(screen.queryByText(/Dodano/)).toBeNull();
    expect(document.activeElement).toBe(przycisk('Dodaj produkt'));
    // Odświeżenie przy braku sieci mogłoby przeładować stronę i zgubić wybór.
    expect(router.refresh).toHaveBeenCalledTimes(odswiezenia);

    await kliknij(przycisk('Dodaj produkt'));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Dodano: Marka Ciemny rum (1 l)')).toBeTruthy();
  });

  it('F03-Z7: gdy import zmieni jednostkę wybranego produktu, pole pokazuje nową listę', async () => {
    const { rerender } = await wybranyRum();
    const zmieniony = KATALOG.map((p) =>
      p.id === 'rum' ? { ...p, rodzaj: { ...p.rodzaj, jednostka: 'szt' as const } } : p,
    );

    rerender(<ListaBarku pozycje={[GIN_W_BARKU]} katalog={zmieniony} />);

    expect(pole('Ilość').value).toBe('1');
    await kliknij(przycisk('Dodaj produkt'));
    expect(dodajPozycje).toHaveBeenCalledWith(expect.anything(), {
      produktId: 'rum',
      pojemnoscMl: null,
      liczbaSztuk: 1,
    });
  });

  it('gdy wybrany produkt zniknie z listy (wycofany), karta prosi o wybór od nowa', async () => {
    const { rerender } = await wybranyRum();
    rerender(<ListaBarku pozycje={[GIN_W_BARKU]} katalog={KATALOG.filter((p) => p.id !== 'rum')} />);

    await kliknij(przycisk('Dodaj produkt'));

    expect(screen.getByRole('alert').textContent).toBe('Wybierz kategorię i produkt z listy');
    expect(dodajPozycje).not.toHaveBeenCalled();
  });

  it('komunikat „Dodano” znika po 5 sekundach, a błąd usuwania zostaje (F05-Z1, Z3)', async () => {
    vi.useFakeTimers();
    vi.mocked(usunPozycje).mockResolvedValue({ ok: false, blad: 'Nie udało się usunąć produktu. Spróbuj ponownie' });
    await otwarta();
    await kliknij(przycisk('Usuń Marka Gin'));
    await wybierz('Kategoria', 'mocne_alkohole');
    await wybierz('Produkt', 'rum');
    await kliknij(przycisk('Dodaj produkt'));

    expect(screen.getByText('Dodano: Marka Ciemny rum (700 ml)')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('Nie udało się usunąć produktu. Spróbuj ponownie');

    await act(async () => vi.advanceTimersByTime(5000));

    expect(screen.queryByText(/Dodano/)).toBeNull();
    expect(screen.getByRole('alert').textContent).toBe('Nie udało się usunąć produktu. Spróbuj ponownie');
  });
});
