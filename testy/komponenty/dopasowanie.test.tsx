// F11: karta „Dostosuj do swojego gustu” na ekranie drinka oraz skutki suwaków na liście zakupów
// i przy odejmowaniu z barku. Treści i barek są wymyślone, a usługę udają atrapy.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { odczytajDopasowanie, zapiszDopasowanie, zapiszWersje } from '../../src/dane/drink.ts';
import { zapiszWybor, type Wybor } from '../../src/dane/wybor.ts';
import { odczytajDoOdjecia, odejmijZBarku } from '../../src/dane/zuzycie.ts';
import type { PozycjaBarku } from '../../src/domena/barek.ts';
import { BEZ_DOPASOWANIA, type Dopasowanie } from '../../src/domena/dopasowanie.ts';
import type { DaneDrinka, RodzajDrinka } from '../../src/domena/drink.ts';
import { ListaZakupow } from '../../src/komponenty/ListaZakupow.tsx';
import { SzczegolyDrinka } from '../../src/komponenty/SzczegolyDrinka.tsx';
import { wstrzymana } from './pomoc.ts';

const router = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/drink.ts', () => ({
  odczytajDopasowanie: vi.fn(),
  zapiszDopasowanie: vi.fn(),
  zapiszWersje: vi.fn(),
}));
vi.mock('../../src/dane/wybor.ts', () => ({ zapiszWybor: vi.fn() }));
vi.mock('../../src/dane/zuzycie.ts', () => ({ odczytajDoOdjecia: vi.fn(), odejmijZBarku: vi.fn() }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));

const BRAK_SIECI = 'Brak połączenia z internetem. VibeKoktajl działa online.';
const BLAD_USTAWIEN = 'Nie udało się zapisać ustawień';
const ZAMIENNIK = 'Koktajl 0%: sok jabłkowy zamiast alkoholu.';

const rodzaj = (nazwa: string, reszta: Partial<RodzajDrinka> = {}): RodzajDrinka => ({
  nazwa,
  kategoria: 'inne',
  jednostka: 'ml',
  premium: { nazwa, marka: 'Marka', siec: null, miniatura: null, pojemnoscStandardowa: 700 },
  dyskont: null,
  zamiennikAlkoholowy: null,
  zamiennikBezalkoholowy: null,
  ...reszta,
});

const DRINK: DaneDrinka = {
  id: 'id-przepisu',
  klucz: 'koktajl',
  nazwa: 'Koktajl próbny',
  opis: 'Opis próbnego drinka.',
  obraz: null,
  kroki: ['Zamieszaj.'],
  zamiennikBezalkoholowy: ZAMIENNIK,
  skladniki: [
    { rodzaj: 'rum', ilosc: 40, jednostka: 'ml', rola: 'baza', alkohol: true },
    { rodzaj: 'sok', ilosc: 25, jednostka: 'ml', rola: 'kwasny', alkohol: false },
    { rodzaj: 'likier', ilosc: 20, jednostka: 'ml', rola: 'slodki', alkohol: true },
    { rodzaj: 'syrop', ilosc: 15, jednostka: 'ml', rola: 'slodki', alkohol: false },
  ],
  rodzaje: {
    rum: rodzaj('Rum', { zamiennikAlkoholowy: 'Cachaça.', zamiennikBezalkoholowy: 'Woda.' }),
    sok: rodzaj('Sok', { zamiennikAlkoholowy: 'Likier cytrynowy.', zamiennikBezalkoholowy: 'Cytryna.' }),
    likier: rodzaj('Likier', { zamiennikBezalkoholowy: 'Sok pomarańczowy.' }),
    syrop: rodzaj('Syrop', { zamiennikAlkoholowy: 'Likier trzcinowy.' }),
  },
  barek: ['rum', 'sok', 'likier', 'syrop'].map((r) => ({ rodzaj: r, pojemnoscMl: 700, liczbaSztuk: null, stan: 100 })),
  wersja: 'premium',
  dopasowanie: BEZ_DOPASOWANIA,
};

const z = (zmiany: Partial<Dopasowanie>): Dopasowanie => ({ ...BEZ_DOPASOWANIA, ...zmiany });

const pokaz = async (zmiany: Partial<DaneDrinka> = {}, osoby = 1) => {
  let widok!: ReturnType<typeof render>;
  await act(async () => {
    widok = render(<SzczegolyDrinka drink={{ ...DRINK, ...zmiany }} osoby={osoby} />);
  });
  return widok;
};
const suwak = (nazwa: 'Kwaśność' | 'Słodycz' | 'Moc') =>
  screen.getByRole('slider', { name: new RegExp(`^${nazwa}`) }) as HTMLInputElement;
const przesun = async (nazwa: 'Kwaśność' | 'Słodycz' | 'Moc', stopien: number) => {
  await act(async () => {
    fireEvent.change(suwak(nazwa), { target: { value: String(stopien) } });
  });
};
const przycisk = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;
const kliknij = async (nazwa: string) => {
  await act(async () => {
    fireEvent.click(przycisk(nazwa));
  });
};
/** Ilości przy składnikach otwartej zakładki: „Rum · 40 ml”. */
const ilosci = () =>
  [...document.querySelectorAll('.skladnik .wyroznienie')].map((p) => p.textContent);
const blok = () => document.querySelector('.blok-bez-alkoholu')?.textContent ?? null;
const banner = () => document.querySelector('.banner-brakow')!.textContent;
const zapisane = () => vi.mocked(zapiszDopasowanie).mock.calls.map(([, id, d]) => [id, d]);
const PRZEPIS = ['Rum · 40 ml', 'Sok · 25 ml', 'Likier · 20 ml', 'Syrop · 15 ml'];

beforeEach(() => {
  vi.mocked(zapiszDopasowanie).mockReset().mockResolvedValue(true);
  vi.mocked(zapiszWersje).mockResolvedValue(true);
  vi.mocked(zapiszWybor).mockReset().mockResolvedValue(true);
  vi.mocked(odczytajDopasowanie).mockResolvedValue({ ok: true, dopasowanie: BEZ_DOPASOWANIA });
  vi.mocked(odejmijZBarku).mockResolvedValue({ ok: true });
  router.refresh.mockClear();
  router.push.mockClear();
});

describe('karta „Dostosuj do swojego gustu”', () => {
  it('ma trzy suwaki od −2 do +2 z opisem skali i przycisk „Przywróć przepis”', async () => {
    await pokaz();

    expect(screen.getByRole('heading', { name: 'Dostosuj do swojego gustu' })).toBeTruthy();
    for (const nazwa of ['Kwaśność', 'Słodycz', 'Moc'] as const) {
      expect([suwak(nazwa).min, suwak(nazwa).max, suwak(nazwa).step, suwak(nazwa).value]).toEqual(['-2', '2', '1', '0']);
      expect(suwak(nazwa).getAttribute('aria-valuetext')).toBe('jak w przepisie');
      expect(suwak(nazwa).disabled).toBe(false);
    }
    expect([...document.querySelectorAll('.suwak-skala')][0].textContent).toBe('mniejjak w przepisiewięcej');
    expect(przycisk('Przywróć przepis').disabled).toBe(false);
    expect(zapiszDopasowanie).not.toHaveBeenCalled();
  });

  it('KA4: pokazuje zapisane ustawienia i od razu liczy z nich ilości', async () => {
    await pokaz({ dopasowanie: z({ kwasnosc: -1 }) });

    expect(suwak('Kwaśność').value).toBe('-1');
    expect(suwak('Kwaśność').getAttribute('aria-valuetext')).toBe('−1');
    expect(ilosci()).toContain('Sok · 19 ml');
  });

  it('KA1: ruch suwaka przelicza ilości w obu zakładkach i zapisuje ustawienia', async () => {
    await pokaz();

    await przesun('Kwaśność', -1);
    expect(ilosci()).toContain('Sok · 19 ml');
    await kliknij('Produkty Dyskontowe');
    expect(ilosci()).toContain('Sok · 19 ml');
    await przesun('Kwaśność', -2);

    expect(ilosci()).toContain('Sok · 13 ml');
    expect(zapisane()).toEqual([
      ['id-przepisu', z({ kwasnosc: -1 })],
      ['id-przepisu', z({ kwasnosc: -2 })],
    ]);
    // Zapamiętane ekrany (przycisk „Wstecz”) dostają świeże dane.
    expect(router.refresh).toHaveBeenCalled();
  });

  // Bez zmiany zakładki, która odświeża ekran sama.
  it('sam zapis suwaków też odświeża zapamiętane ekrany', async () => {
    await pokaz();

    await przesun('Kwaśność', -1);

    expect(zapiszWersje).not.toHaveBeenCalled();
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('banner z brakami przelicza się od razu', async () => {
    // Na 10 osób rumu trzeba 400 ml, a w barku jest 500 ml; po +2 trzeba już 600 ml.
    await pokaz({ barek: [{ rodzaj: 'rum', pojemnoscMl: 500, liczbaSztuk: null, stan: 100 }] }, 10);
    expect(banner()).not.toContain('Rum');

    await przesun('Moc', 2);

    expect(banner()).toContain('Rum — za mało: potrzebujesz 600 ml, masz ok. 500 ml');
    await przesun('Moc', 0);
    expect(banner()).not.toContain('Rum');
  });

  it('KA3: moc −1 daje 75% bazy i banner z zamiennikiem', async () => {
    await pokaz();
    expect(screen.queryByText(ZAMIENNIK)).toBeNull();

    await przesun('Moc', -1);

    expect(ilosci()).toEqual(['Rum · 30 ml', ...PRZEPIS.slice(1)]);
    expect(screen.getByRole('heading', { name: 'Zamiennik bezalkoholowy' })).toBeTruthy();
    expect(screen.getByText(ZAMIENNIK)).toBeTruthy();
    expect(przycisk('Użyj zamiennika')).toBeTruthy();
  });

  it('przy mocy 0 i większej bannera nie ma', async () => {
    await pokaz({ dopasowanie: z({ moc: 1 }) });

    expect(screen.queryByRole('button', { name: 'Użyj zamiennika' })).toBeNull();
  });

  it('„Użyj zamiennika”: jeden blok zamiast składników z alkoholem w obu zakładkach', async () => {
    await pokaz({ dopasowanie: z({ moc: -1 }) });

    await kliknij('Użyj zamiennika');

    for (const zakladka of ['Produkty Premium', 'Produkty Dyskontowe']) {
      await kliknij(zakladka);
      expect(ilosci()).toEqual(['Sok · 25 ml', 'Syrop · 15 ml']);
      expect(blok()).toBe(`Zamiast alkoholu${ZAMIENNIK}`);
    }
    expect(zapisane()).toEqual([['id-przepisu', z({ moc: -1, bezAlkoholu: true })]]);
    expect(screen.queryByRole('button', { name: 'Użyj zamiennika' })).toBeNull();
    expect(suwak('Moc').getAttribute('aria-valuetext')).toBe('bez alkoholu');
    expect(suwak('Moc').disabled).toBe(false);
    const komunikat = screen.getByRole('status');
    expect(komunikat.textContent).toBe('Pokazujemy wersję bez alkoholu.');
    expect(document.activeElement).toBe(komunikat);
  });

  it('w zamiennikach w wersji bez alkoholu nie ma składników z alkoholem ani alkoholowych alternatyw', async () => {
    await pokaz({ dopasowanie: z({ moc: -1, bezAlkoholu: true }) });

    await kliknij('Zamienniki Produktów');

    const pozycje = [...document.querySelectorAll('.lista-zamiennikow li')].map((li) => li.textContent);
    // Syrop ma tylko alternatywę z alkoholem, więc nie ma czego pokazać.
    expect(pozycje).toEqual(['Sok ✓ maszBez alkoholu: Cytryna.']);
    expect(screen.getByRole('heading', { name: 'Cały drink bez alkoholu' })).toBeTruthy();
    expect(screen.getByText(ZAMIENNIK)).toBeTruthy();
  });

  it('banner z brakami w wersji bez alkoholu pomija alkohol', async () => {
    await pokaz({ barek: [], dopasowanie: z({ bezAlkoholu: true }) });

    expect(banner()).not.toMatch(/Rum|Likier/);
    expect(banner()).toContain('Sok — potrzebujesz 25 ml');
  });

  it('ruch suwaka mocy wraca do wersji z alkoholem', async () => {
    await pokaz({ dopasowanie: z({ moc: -1, bezAlkoholu: true }) });

    await przesun('Moc', -2);

    expect(blok()).toBeNull();
    expect(ilosci()[0]).toBe('Rum · 20 ml');
    expect(zapisane()).toEqual([['id-przepisu', z({ moc: -2 })]]);
    expect(przycisk('Użyj zamiennika')).toBeTruthy();
  });

  it('KA5: „Przywróć przepis” zeruje suwaki, wyłącza wersję bez alkoholu i wraca do ilości z przepisu', async () => {
    await pokaz({ dopasowanie: { kwasnosc: -2, slodycz: 2, moc: -1, bezAlkoholu: true } });

    await kliknij('Przywróć przepis');

    expect(['Kwaśność', 'Słodycz', 'Moc'].map((n) => suwak(n as 'Moc').value)).toEqual(['0', '0', '0']);
    expect(ilosci()).toEqual(PRZEPIS);
    expect(blok()).toBeNull();
    expect(zapisane()).toEqual([['id-przepisu', BEZ_DOPASOWANIA]]);
  });

  it('przepis bez kwaśnych składników: suwak nieaktywny z opisem', async () => {
    await pokaz({ skladniki: DRINK.skladniki.filter((s) => s.rola !== 'kwasny') });

    expect(suwak('Kwaśność').disabled).toBe(true);
    const opis = screen.getByText('Ten drink nie ma kwaśnych składników');
    expect(suwak('Kwaśność').getAttribute('aria-describedby')).toBe(opis.id);
    expect(suwak('Słodycz').disabled).toBe(false);
  });

  it('przepis bez słodkich składników: tak samo', async () => {
    await pokaz({ skladniki: DRINK.skladniki.filter((s) => s.rola !== 'slodki') });

    expect(suwak('Słodycz').disabled).toBe(true);
    expect(screen.getByText('Ten drink nie ma słodkich składników')).toBeTruthy();
  });

  it('przed załadowaniem skryptu suwaków i przycisków nie da się ruszyć', () => {
    document.body.innerHTML = renderToString(
      <SzczegolyDrinka drink={{ ...DRINK, dopasowanie: z({ moc: -1 }) }} osoby={1} />,
    );

    expect([...document.querySelectorAll<HTMLInputElement>('input[type="range"]')].map((s) => s.disabled)).toEqual([
      true,
      true,
      true,
    ]);
    const karta = within(document.querySelector<HTMLElement>('[aria-labelledby="dopasowanie"]')!);
    expect(karta.getAllByRole('button').every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    document.body.innerHTML = '';
  });
});

describe('błąd zapisu ustawień', () => {
  it('ustawienie działa na ekranie, a następna zmiana ponawia zapis i chowa komunikat', async () => {
    vi.mocked(zapiszDopasowanie).mockResolvedValueOnce(false);
    await pokaz();

    await przesun('Kwaśność', -1);

    expect(screen.getByRole('alert').textContent).toBe(BLAD_USTAWIEN);
    expect(ilosci()).toContain('Sok · 19 ml');
    expect(suwak('Kwaśność').value).toBe('-1');
    expect(router.refresh).not.toHaveBeenCalled();

    await przesun('Słodycz', 1);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(zapisane().at(-1)).toEqual(['id-przepisu', z({ kwasnosc: -1, slodycz: 1 })]);
  });

  it('powrót do poprzedniej wartości po błędzie też jest zapisywany', async () => {
    vi.mocked(zapiszDopasowanie).mockResolvedValueOnce(false);
    await pokaz();

    await przesun('Kwaśność', -1);
    await przesun('Kwaśność', 0);

    expect(zapisane()).toHaveLength(2);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('bez sieci mówi o połączeniu', async () => {
    vi.mocked(zapiszDopasowanie).mockResolvedValue('brak_sieci');
    await pokaz();

    await przesun('Moc', 1);

    expect(screen.getByRole('alert').textContent).toBe(BRAK_SIECI);
  });
});

describe('„Wybieram ten drink” a niezapisane ustawienia', () => {
  it('czeka na trwający zapis suwaków, zanim zapisze wybór', async () => {
    const zapis = wstrzymana<true>();
    vi.mocked(zapiszDopasowanie).mockReturnValue(zapis.obietnica);
    await pokaz();
    await przesun('Moc', 1);

    await kliknij('Wybieram ten drink');
    expect(zapiszWybor).not.toHaveBeenCalled();
    await act(async () => zapis.zakoncz(true));

    expect(zapiszWybor).toHaveBeenCalledOnce();
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/wybor');
    expect(zapiszDopasowanie).toHaveBeenCalledOnce();
  });

  it('po nieudanym zapisie ponawia go i zapisuje wybór, gdy się uda', async () => {
    vi.mocked(zapiszDopasowanie).mockResolvedValueOnce(false);
    await pokaz();
    await przesun('Moc', 1);

    await kliknij('Wybieram ten drink');

    expect(zapiszDopasowanie).toHaveBeenCalledTimes(2);
    expect(zapiszWybor).toHaveBeenCalledOnce();
  });

  it.each([
    ['odmowa usługi', false as const, 'Nie udało się zapisać wyboru. Spróbuj ponownie'],
    ['bez sieci', 'brak_sieci' as const, BRAK_SIECI],
  ])('gdy ustawień nadal nie da się zapisać (%s), zostaje na ekranie drinka', async (_opis, wynik, komunikat) => {
    vi.mocked(zapiszDopasowanie).mockResolvedValue(wynik);
    await pokaz();
    await przesun('Moc', 1);

    await kliknij('Wybieram ten drink');

    expect(zapiszWybor).not.toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
    expect(screen.getAllByRole('alert').map((a) => a.textContent)).toContain(komunikat);
    expect(przycisk('Wybieram ten drink').disabled).toBe(false);
  });
});

const WYBOR: Wybor = {
  drink: { ...DRINK, barek: [] },
  osoby: 6,
  wersja: 'premium',
  data: '2026-11-27T18:00:00+00:00',
  odjetoZBarku: false,
};
const pokazListe = async (dopasowanie = BEZ_DOPASOWANIA) => {
  await act(async () => {
    render(<ListaZakupow wybor={{ ...WYBOR, drink: { ...WYBOR.drink, dopasowanie } }} imie="Ania" />);
  });
};
const zakupy = () => [...document.querySelectorAll('.lista-zakupow li .wyroznienie')].map((p) => p.textContent);

describe('lista zakupów (F12) z ustawieniami drinka', () => {
  it('liczy dopasowane ilości', async () => {
    await pokazListe(z({ slodycz: 2, moc: -2 }));

    expect(zakupy()).toEqual([
      'Rum: dokup 120 ml — Marka Rum 700 ml × 1',
      'Sok: dokup 150 ml — Marka Sok 700 ml × 1',
      'Likier: dokup 180 ml — Marka Likier 700 ml × 1',
      'Syrop: dokup 135 ml — Marka Syrop 700 ml × 1',
    ]);
  });

  it('w wersji bez alkoholu nie ma na niej alkoholu', async () => {
    await pokazListe(z({ bezAlkoholu: true }));

    expect(zakupy().map((t) => t!.split(':')[0])).toEqual(['Sok', 'Syrop']);
  });
});

describe('odejmowanie z barku (F16) z ustawieniami drinka', () => {
  const pozycja = (rodzajSkladnika: string): PozycjaBarku => ({
    id: rodzajSkladnika,
    produktId: rodzajSkladnika,
    produktKlucz: rodzajSkladnika,
    nazwa: rodzajSkladnika,
    marka: 'bez marki',
    wycofany: false,
    rodzaj: { klucz: rodzajSkladnika, nazwa: rodzajSkladnika, kategoria: 'inne' },
    pojemnoscMl: 700,
    liczbaSztuk: null,
    stan: 100,
    dodano: '2026-11-01T10:00:00Z',
  });
  const PRZYGOTOWALEM = 'Przygotowałem — odejmij z barku';
  const podsumowanie = () => [...document.querySelectorAll('.karta-odejmowania li')].map((li) => li.textContent);

  beforeEach(() => {
    vi.mocked(odczytajDoOdjecia).mockResolvedValue({
      ok: true,
      pozycje: [pozycja('rum'), pozycja('sok')],
      wybor: { data: WYBOR.data, odjeto: false },
    });
  });

  it('podsumowanie liczy się z ustawień odczytanych w chwili kliknięcia', async () => {
    // Ekran otwarto z ilościami z przepisu, a potem suwaki zmieniono na innym urządzeniu.
    vi.mocked(odczytajDopasowanie).mockResolvedValue({ ok: true, dopasowanie: z({ moc: 2 }) });
    await pokazListe();
    expect(odczytajDopasowanie).not.toHaveBeenCalled();

    await kliknij(PRZYGOTOWALEM);

    expect(vi.mocked(odczytajDopasowanie).mock.calls[0][1]).toBe('id-przepisu');
    // 40 ml × 1,5 × 6 = 360 ml.
    expect(podsumowanie()[0]).toBe('rum: −360 ml (stan 100% → 49%)');

    await kliknij('Odejmij');
    expect(vi.mocked(odejmijZBarku).mock.calls[0][2][0]).toMatchObject({ pozycja: 'rum', przed: 100, po: 49 });
  });

  it('w wersji bez alkoholu nie odejmuje alkoholu i nie pisze, że go nie było', async () => {
    vi.mocked(odczytajDopasowanie).mockResolvedValue({ ok: true, dopasowanie: z({ bezAlkoholu: true }) });
    await pokazListe(z({ bezAlkoholu: true }));

    await kliknij(PRZYGOTOWALEM);

    expect(podsumowanie()).toEqual(['sok: −150 ml (stan 100% → 79%)', 'Syrop: nie było w barku']);
  });

  it.each([
    [false, 'Nie udało się zaktualizować barku. Spróbuj ponownie'],
    [true, BRAK_SIECI],
  ])('błąd odczytu ustawień (bez sieci: %s): komunikat i brak podsumowania', async (brakSieci, komunikat) => {
    vi.mocked(odczytajDopasowanie).mockResolvedValue({ ok: false, brakSieci });
    await pokazListe();

    await kliknij(PRZYGOTOWALEM);

    expect(screen.getByRole('alert').textContent).toBe(komunikat);
    expect(podsumowanie()).toEqual([]);
    expect(odejmijZBarku).not.toHaveBeenCalled();
  });
});
