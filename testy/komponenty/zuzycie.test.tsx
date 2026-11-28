// F16: odejmowanie z barku na liście zakupów. Treści i barek są wymyślone, a usługę udają
// atrapy; samo odejmowanie w bazie sprawdza testy/baza/zuzycie.test.ts.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { odczytajDopasowanie } from '../../src/dane/drink.ts';
import type { Wybor } from '../../src/dane/wybor.ts';
import { odczytajDoOdjecia, odejmijZBarku, type OdczytDoOdjecia, type Odjecie } from '../../src/dane/zuzycie.ts';
import type { PozycjaBarku } from '../../src/domena/barek.ts';
import { BEZ_DOPASOWANIA } from '../../src/domena/dopasowanie.ts';
import { ListaZakupow } from '../../src/komponenty/ListaZakupow.tsx';
import { wstrzymana } from './pomoc.ts';

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/zuzycie.ts', () => ({ odczytajDoOdjecia: vi.fn(), odejmijZBarku: vi.fn() }));
vi.mock('../../src/dane/drink.ts', () => ({ odczytajDopasowanie: vi.fn() }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));

const pozycja = (id: string, rodzaj: string, nazwa: string, reszta: Partial<PozycjaBarku>): PozycjaBarku => ({
  id,
  produktId: `produkt-${id}`,
  produktKlucz: `produkt-${id}`,
  nazwa,
  marka: 'bez marki',
  wycofany: false,
  rodzaj: { klucz: rodzaj, nazwa, kategoria: 'inne' },
  pojemnoscMl: null,
  liczbaSztuk: null,
  stan: null,
  dodano: '2026-11-01T10:00:00Z',
  ...reszta,
});

const RUM = pozycja('p-rum', 'rum', 'Rum', { pojemnoscMl: 700, stan: 100 });
const LIMONKI = pozycja('p-limonka', 'limonka', 'Limonka', { liczbaSztuk: 6 });

const rodzaj = (nazwa: string, jednostka: 'ml' | 'szt' = 'ml') => ({
  nazwa,
  kategoria: 'inne' as const,
  jednostka,
  premium: null,
  dyskont: null,
  zamiennikAlkoholowy: null,
  zamiennikBezalkoholowy: null,
});

const WYBOR: Wybor = {
  drink: {
    id: 'id-przepisu',
    klucz: 'koktajl',
    nazwa: 'Koktajl próbny',
    opis: 'Opis próbnego drinka.',
    obraz: null,
    kroki: ['Zamieszaj.'],
    zamiennikBezalkoholowy: 'Woda.',
    skladniki: [
      { rodzaj: 'rum', ilosc: 60, jednostka: 'ml', rola: 'baza', alkohol: true },
      { rodzaj: 'limonka', ilosc: 0.25, jednostka: 'szt', rola: 'dekoracja', alkohol: false },
      { rodzaj: 'lod', ilosc: null, jednostka: 'do_uzupelnienia', rola: 'dodatek', alkohol: false },
    ],
    rodzaje: { rum: rodzaj('Rum'), limonka: rodzaj('Limonka', 'szt'), lod: rodzaj('Lód', 'szt') },
    barek: [],
    wersja: 'premium',
    dopasowanie: BEZ_DOPASOWANIA,
  },
  osoby: 6,
  wersja: 'premium',
  data: '2026-11-27T18:00:00.123456+00:00',
  odjetoZBarku: false,
};

const odczyt = (pozycje: PozycjaBarku[], odjeto = false, data = WYBOR.data): OdczytDoOdjecia => ({
  ok: true,
  pozycje,
  wybor: { data, odjeto },
});

const PRZYGOTOWALEM = 'Przygotowałem — odejmij z barku';
const BLAD = 'Nie udało się zaktualizować barku. Spróbuj ponownie';
const BRAK_SIECI = 'Brak połączenia z internetem. VibeKoktajl działa online.';

const przycisk = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;
const brakPrzycisku = (nazwa: string) => screen.queryByRole('button', { name: nazwa }) === null;
const kliknij = async (nazwa: string) => {
  await act(async () => {
    fireEvent.click(przycisk(nazwa));
  });
};
const podsumowanie = () =>
  [...document.querySelectorAll('.karta-odejmowania li')].map((li) => li.textContent);
const pokaz = async (zmiany: Partial<Wybor> = {}) => {
  let widok!: ReturnType<typeof render>;
  await act(async () => {
    widok = render(<ListaZakupow wybor={{ ...WYBOR, ...zmiany }} imie="Ania" />);
  });
  return widok;
};

beforeEach(() => {
  vi.mocked(odczytajDopasowanie).mockResolvedValue({ ok: true, dopasowanie: BEZ_DOPASOWANIA });
  vi.mocked(odczytajDoOdjecia).mockResolvedValue(odczyt([RUM, LIMONKI]));
  vi.mocked(odejmijZBarku).mockResolvedValue({ ok: true });
});

describe('podsumowanie przed odjęciem', () => {
  it('kliknięcie niczego nie zmienia, tylko pokazuje, co ubędzie i czego nie było', async () => {
    await pokaz();

    await kliknij(PRZYGOTOWALEM);

    expect(podsumowanie()).toEqual([
      'Rum: −360 ml (stan 100% → 49%)',
      'Limonka: −2 szt. (6 szt. → 4 szt.)',
      'Lód: nie było w barku',
    ]);
    expect(odejmijZBarku).not.toHaveBeenCalled();
    expect(brakPrzycisku(PRZYGOTOWALEM)).toBe(true);
    expect(przycisk('Odejmij').disabled).toBe(false);
    expect(przycisk('Anuluj').disabled).toBe(false);
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Odejmowanie z barku' }));
  });

  it('czyta barek w chwili kliknięcia, a nie przy otwarciu ekranu', async () => {
    await pokaz();
    expect(odczytajDoOdjecia).not.toHaveBeenCalled();

    await kliknij(PRZYGOTOWALEM);

    expect(odczytajDoOdjecia).toHaveBeenCalledOnce();
  });

  it('„Anuluj”: brak zmian, wraca przycisk z zaznaczeniem', async () => {
    await pokaz();
    await kliknij(PRZYGOTOWALEM);

    await kliknij('Anuluj');

    expect(odejmijZBarku).not.toHaveBeenCalled();
    expect(podsumowanie()).toEqual([]);
    expect(document.activeElement).toBe(przycisk(PRZYGOTOWALEM));
    expect(screen.getByRole('heading', { name: 'Do kupienia przed spotkaniem' })).toBeTruthy();
  });

  it('PA-19: gdy nie ma czego odjąć, jest tylko „Anuluj”', async () => {
    vi.mocked(odczytajDoOdjecia).mockResolvedValue(odczyt([]));
    await pokaz();

    await kliknij(PRZYGOTOWALEM);

    expect(screen.getByText('Nie ma czego odjąć z barku')).toBeTruthy();
    expect(podsumowanie()).toEqual([
      'Rum: nie było w barku',
      'Limonka: nie było w barku',
      'Lód: nie było w barku',
    ]);
    expect(brakPrzycisku('Odejmij')).toBe(true);
    await kliknij('Anuluj');
    expect(przycisk(PRZYGOTOWALEM).disabled).toBe(false);
    expect(odejmijZBarku).not.toHaveBeenCalled();
  });

  it('błąd odczytu barku: komunikat, bez podsumowania; można spróbować ponownie', async () => {
    vi.mocked(odczytajDoOdjecia).mockResolvedValueOnce({ ok: false, blad: BRAK_SIECI });
    await pokaz();

    await kliknij(PRZYGOTOWALEM);

    expect(screen.getByRole('alert').textContent).toBe(BRAK_SIECI);
    expect(podsumowanie()).toEqual([]);
    expect(router.refresh).not.toHaveBeenCalled();

    await kliknij(PRZYGOTOWALEM);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(podsumowanie()).toHaveLength(3);
  });

  it('gdy na innym urządzeniu wybrano inny drink, komunikat i świeży ekran', async () => {
    vi.mocked(odczytajDoOdjecia).mockResolvedValue(odczyt([RUM], false, '2026-11-27T19:00:00+00:00'));
    await pokaz();

    await kliknij(PRZYGOTOWALEM);

    expect(screen.getByRole('alert').textContent).toBe(BLAD);
    expect(podsumowanie()).toEqual([]);
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('gdy odjęto już na innym urządzeniu, ekran od razu to pokazuje', async () => {
    vi.mocked(odczytajDoOdjecia).mockResolvedValue(odczyt([RUM], true));
    await pokaz();

    await kliknij(PRZYGOTOWALEM);

    expect(przycisk('Odjęto z barku ✓').disabled).toBe(true);
    expect(odejmijZBarku).not.toHaveBeenCalled();
    expect(router.refresh).toHaveBeenCalledOnce();
  });
});

describe('„Odejmij”', () => {
  const przygotuj = async () => {
    const widok = await pokaz();
    await kliknij(PRZYGOTOWALEM);
    return widok;
  };

  it('wysyła zmiany z podsumowania dla tego wyboru', async () => {
    await przygotuj();

    await kliknij('Odejmij');

    const [[, data, zmiany]] = vi.mocked(odejmijZBarku).mock.calls;
    expect(data).toBe(WYBOR.data);
    expect(zmiany.map(({ pozycja: id, przed, po }) => [id, przed, po])).toEqual([
      ['p-rum', 100, 49],
      ['p-limonka', 6, 4],
    ]);
  });

  it('po zapisie: lista znika, „Zaktualizowano barek” i nieaktywne „Odjęto z barku ✓”', async () => {
    await przygotuj();

    await kliknij('Odejmij');

    const komunikat = screen.getByRole('status');
    expect(komunikat.textContent).toBe('Zaktualizowano barek');
    expect(document.activeElement).toBe(komunikat);
    expect(przycisk('Odjęto z barku ✓').disabled).toBe(true);
    expect(podsumowanie()).toEqual([]);
    expect(screen.queryByRole('heading', { name: 'Do kupienia przed spotkaniem' })).toBeNull();
    expect(screen.queryByText('Ania, świetny wybór na 6 osób!')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Wybrano: Koktajl próbny');
    expect(screen.getByRole('link', { name: 'Wróć do propozycji' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Do barku' })).toBeTruthy();
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('F16-KA4: dwa kliknięcia dają jeden zapis, a przyciski w trakcie są nieaktywne', async () => {
    const zapis = wstrzymana<Odjecie>();
    vi.mocked(odejmijZBarku).mockReturnValue(zapis.obietnica);
    await przygotuj();

    await act(async () => {
      przycisk('Odejmij').click();
      przycisk('Odejmij').click();
    });

    expect(odejmijZBarku).toHaveBeenCalledOnce();
    expect(przycisk('Odejmij').disabled).toBe(true);
    expect(przycisk('Anuluj').disabled).toBe(true);
    // Sukces dopiero po zapisie.
    expect(screen.queryByText('Zaktualizowano barek')).toBeNull();
    await act(async () => zapis.zakoncz({ ok: true }));
    expect(screen.getByText('Zaktualizowano barek')).toBeTruthy();
  });

  it('F16-KA4: po odświeżeniu wybór z „odjęto = tak” nie pozwala odjąć ponownie', async () => {
    await pokaz({ odjetoZBarku: true });

    expect(przycisk('Odjęto z barku ✓').disabled).toBe(true);
    expect(brakPrzycisku(PRZYGOTOWALEM)).toBe(true);
    expect(screen.getByText('Zaktualizowano barek')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Do kupienia przed spotkaniem' })).toBeNull();
    expect(screen.queryByText('Masz wszystko, co potrzeba')).toBeNull();
  });

  it('nowy wybór po odjęciu znów ma listę i aktywny przycisk', async () => {
    const widok = await przygotuj();
    await kliknij('Odejmij');

    await act(async () => {
      widok.rerender(<ListaZakupow wybor={{ ...WYBOR, data: '2026-11-27T20:00:00+00:00' }} imie="Ania" />);
    });

    expect(przycisk(PRZYGOTOWALEM).disabled).toBe(false);
    expect(screen.getByRole('heading', { name: 'Do kupienia przed spotkaniem' })).toBeTruthy();
    expect(screen.queryByText('Zaktualizowano barek')).toBeNull();
  });

  it('zmiana wyboru zamyka otwarte podsumowanie poprzedniego', async () => {
    const widok = await przygotuj();

    await act(async () => {
      widok.rerender(<ListaZakupow wybor={{ ...WYBOR, data: '2026-11-27T20:00:00+00:00' }} imie="Ania" />);
    });

    expect(podsumowanie()).toEqual([]);
    expect(brakPrzycisku('Odejmij')).toBe(true);
    expect(przycisk(PRZYGOTOWALEM).disabled).toBe(false);
  });

  it('odmowa usługi: komunikat z karty, podsumowanie się zamyka, a ekran odświeża', async () => {
    vi.mocked(odejmijZBarku).mockResolvedValue({ ok: false, blad: BLAD, odswiez: true });
    await przygotuj();

    await kliknij('Odejmij');

    expect(screen.getByRole('alert').textContent).toBe(BLAD);
    expect(podsumowanie()).toEqual([]);
    expect(przycisk(PRZYGOTOWALEM).disabled).toBe(false);
    expect(screen.queryByText('Zaktualizowano barek')).toBeNull();
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('bez sieci: komunikat o połączeniu, a podsumowanie zostaje do ponowienia', async () => {
    vi.mocked(odejmijZBarku).mockResolvedValueOnce({ ok: false, blad: BRAK_SIECI, odswiez: false });
    await przygotuj();

    await kliknij('Odejmij');

    expect(screen.getByRole('alert').textContent).toBe(BRAK_SIECI);
    expect(podsumowanie()).toHaveLength(3);
    expect(router.refresh).not.toHaveBeenCalled();

    await kliknij('Odejmij');

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Zaktualizowano barek')).toBeTruthy();
  });

  it('F16-Z1: „Anuluj” po błędzie usuwa też komunikat', async () => {
    vi.mocked(odejmijZBarku).mockResolvedValue({ ok: false, blad: BRAK_SIECI, odswiez: false });
    await przygotuj();
    await kliknij('Odejmij');

    await kliknij('Anuluj');

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('F16-Z1: gdy świeże dane mówią „odjęto”, otwarte podsumowanie i błąd znikają', async () => {
    vi.mocked(odejmijZBarku).mockResolvedValue({ ok: false, blad: BRAK_SIECI, odswiez: false });
    const widok = await przygotuj();
    await kliknij('Odejmij');

    await act(async () => {
      widok.rerender(<ListaZakupow wybor={{ ...WYBOR, odjetoZBarku: true }} imie="Ania" />);
    });

    expect(podsumowanie()).toEqual([]);
    expect(brakPrzycisku('Odejmij')).toBe(true);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(przycisk('Odjęto z barku ✓').disabled).toBe(true);
  });
});

describe('w czasie odczytu i po błędzie', () => {
  // `fireEvent.click` nie przenosi zaznaczenia, więc na początku jest ono „na stronie” — tak
  // jak w przeglądarce po wyłączeniu klikniętego przycisku.
  const zaznaczone = () => document.activeElement;

  it('F16-Z1: w czasie odczytu przycisk jest nieaktywny', async () => {
    const odczytanie = wstrzymana<OdczytDoOdjecia>();
    vi.mocked(odczytajDoOdjecia).mockReturnValue(odczytanie.obietnica);
    await pokaz();

    await kliknij(PRZYGOTOWALEM);

    expect(przycisk(PRZYGOTOWALEM).disabled).toBe(true);
    await act(async () => odczytanie.zakoncz(odczyt([RUM])));
  });

  it('F16-Z2: po błędzie odczytu zaznaczenie wraca na przycisk', async () => {
    const odczytanie = wstrzymana<OdczytDoOdjecia>();
    vi.mocked(odczytajDoOdjecia).mockReturnValue(odczytanie.obietnica);
    await pokaz();
    await kliknij(PRZYGOTOWALEM);

    await act(async () => odczytanie.zakoncz({ ok: false, blad: BRAK_SIECI }));

    expect(zaznaczone()).toBe(przycisk(PRZYGOTOWALEM));
  });

  it('F16-Z2: gdy na innym urządzeniu wybrano inny drink, zaznaczenie wraca na przycisk', async () => {
    vi.mocked(odczytajDoOdjecia).mockResolvedValue(odczyt([RUM], false, '2026-11-27T19:00:00+00:00'));
    await pokaz();

    await kliknij(PRZYGOTOWALEM);

    expect(zaznaczone()).toBe(przycisk(PRZYGOTOWALEM));
  });

  it.each([
    ['odmowie usługi', { ok: false, blad: BLAD, odswiez: true } as const, PRZYGOTOWALEM],
    ['braku sieci', { ok: false, blad: BRAK_SIECI, odswiez: false } as const, 'Odejmij'],
  ])('F16-Z2: po %s przy „Odejmij” zaznaczenie wraca na przycisk', async (_opis, wynik, cel) => {
    const zapis = wstrzymana<Odjecie>();
    vi.mocked(odejmijZBarku).mockReturnValue(zapis.obietnica);
    await pokaz();
    await kliknij(PRZYGOTOWALEM);
    await kliknij('Odejmij');
    // Przeglądarka zdejmuje zaznaczenie z przycisku wyłączonego na czas zapisu.
    (zaznaczone() as HTMLElement).blur();
    expect(zaznaczone()).toBe(document.body);

    await act(async () => zapis.zakoncz(wynik));

    expect(zaznaczone()).toBe(przycisk(cel));
  });

  it('F16-Z2: nie zabiera zaznaczenia, jeśli w czasie czekania przeszło gdzie indziej', async () => {
    const odczytanie = wstrzymana<OdczytDoOdjecia>();
    vi.mocked(odczytajDoOdjecia).mockReturnValue(odczytanie.obietnica);
    await pokaz();
    await kliknij(PRZYGOTOWALEM);
    const doBarku = screen.getByRole('link', { name: 'Do barku' });
    doBarku.focus();

    await act(async () => odczytanie.zakoncz({ ok: false, blad: BRAK_SIECI }));

    expect(zaznaczone()).toBe(doBarku);
  });
});

describe('przed załadowaniem skryptu', () => {
  it('przycisk odejmowania jest nieaktywny', () => {
    const strona = renderToString(<ListaZakupow wybor={WYBOR} imie="Ania" />);

    expect(strona).toMatch(/<button[^>]*disabled=""[^>]*>Przygotowałem — odejmij z barku/);
  });
});
