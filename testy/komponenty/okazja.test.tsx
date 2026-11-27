// F08: ekran okazji i ekran propozycji. Treści i barek są wymyślone, a bazę udaje atrapa.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EkranOkazji from '../../src/app/okazja/page.tsx';
import EkranPropozycji from '../../src/app/propozycje/page.tsx';
import { odczytajDaneDoboru } from '../../src/dane/dobor.ts';
import { odczytajImie } from '../../src/dane/profil.ts';
import type { DaneDoboru, Przepis, ZapasBarku } from '../../src/domena/dobor.ts';
import type { DanePropozycji } from '../../src/domena/karty.ts';
import { BEZ_WYBORU } from '../../src/domena/wybory.ts';
import { FormularzKonta } from '../../src/komponenty/FormularzKonta.tsx';
import { FormularzOkazji } from '../../src/komponenty/FormularzOkazji.tsx';
import { ListaPropozycji, type Parametry } from '../../src/komponenty/ListaPropozycji.tsx';
import { odczytajPamiec, wyczyscWybory, zapiszPamiec } from '../../src/komponenty/pamiecWyborow.ts';
import { PrzyciskWyloguj } from '../../src/komponenty/PrzyciskWyloguj.tsx';

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }));
const konto = vi.hoisted(() => ({ zaloguj: vi.fn(), zarejestruj: vi.fn(), wyloguj: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));
vi.mock('../../src/dane/serwer.ts', () => ({
  klientSerwera: async () => ({}),
  wymagajUzytkownika: async () => ({}),
}));
vi.mock('../../src/dane/konto.ts', () => konto);
vi.mock('../../src/dane/dobor.ts', () => ({ odczytajDaneDoboru: vi.fn() }));
vi.mock('../../src/dane/profil.ts', () => ({ odczytajImie: vi.fn() }));

function przepis(klucz: string, nazwa: string, reszta: Partial<Przepis> = {}): Przepis {
  return {
    klucz,
    nazwa,
    profileSmaku: ['slodki'],
    moc: 'sredni',
    popularny: false,
    okazje: ['randka'],
    skladniki: [{ rodzaj: 'gin', ilosc: 40, jednostka: 'ml' }],
    ...reszta,
  };
}

const rum = { skladniki: [{ rodzaj: 'rum-ciemny', ilosc: 40, jednostka: 'ml' as const }] };

const butelka = (rodzaj: string, nazwaRodzaju: string, alkohol = true): ZapasBarku => ({
  rodzaj,
  nazwaRodzaju,
  alkohol,
  pojemnoscMl: 700,
  liczbaSztuk: null,
  stan: 100,
});

const WYBOR: DaneDoboru = {
  okazje: [
    { klucz: 'letni-wieczor', nazwa: 'Letni wieczór', slowaKluczowe: ['letni', 'grill'], kolejnosc: 3 },
    { klucz: 'wieczor-filmowy', nazwa: 'Wieczór filmowy', slowaKluczowe: ['film', 'popcorn'], kolejnosc: 4 },
    { klucz: 'randka', nazwa: 'Randka', slowaKluczowe: ['randk'], kolejnosc: 5 },
  ],
  przepisy: [
    ...Array.from({ length: 5 }, (_, i) =>
      przepis(`film-${i}`, `Filmowy ${i + 1}`, { okazje: ['wieczor-filmowy'] }),
    ),
    przepis('rumowy-1', 'Rumowy 1', rum),
    przepis('rumowy-2', 'Rumowy 2', { ...rum, okazje: ['letni-wieczor'] }),
  ],
  barek: [butelka('rum-ciemny', 'Ciemny rum'), butelka('gin', 'Gin'), butelka('tonik', 'Tonik', false)],
};

// Do tego to, co pokazują karty propozycji (F09).
const DANE: DanePropozycji = {
  ...WYBOR,
  drinki: Object.fromEntries(
    WYBOR.przepisy.map((p) => [p.klucz, { opis: 'Opis.', sposobPodania: 'Szklanka.', obraz: null }]),
  ),
  nazwyRodzajow: { gin: 'Gin', 'rum-ciemny': 'Ciemny rum' },
};

const przycisk = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;
const pole = (etykieta: string) => screen.getByLabelText(etykieta) as HTMLSelectElement;
const kliknij = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};
const wpisz = async (etykieta: string, value: string) => {
  await act(async () => {
    fireEvent.change(pole(etykieta), { target: { value } });
  });
};
const OPIS = '…albo opisz sytuację własnymi słowami';
const BAZA = 'Główny alkohol z Twojego barku';
const POKAZ = 'Pokaż propozycje drinków';
const BRAK = 'Wybierz okazję albo opisz sytuację własnymi słowami (sekcja 1)';

beforeEach(() => {
  wyczyscWybory();
});

describe('E4: układ', () => {
  it('ma trzy sekcje, chipy okazji w kolejności z bazy i pole do 300 znaków', () => {
    render(<FormularzOkazji dane={DANE} />);

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      '1. Okazja',
      '2. Szczegóły',
      '3. Baza drinka',
    ]);
    const okazje = within(screen.getByRole('group', { name: '1. Okazja' })).getAllByRole('button');
    expect(okazje.map((o) => o.textContent)).toEqual(['Letni wieczór', 'Wieczór filmowy', 'Randka']);
    expect(pole(OPIS).getAttribute('maxlength')).toBe('300');
    expect(screen.getByText('opcjonalnie')).toBeTruthy();
    expect([...pole('Profil smaku').options].map((o) => o.text)).toEqual([
      'Dowolny',
      'Orzeźwiający',
      'Słodki',
      'Kwaśny',
      'Wytrawny',
      'Gorzkawy',
    ]);
    const moce = within(screen.getByRole('group', { name: 'Moc drinka' })).getAllByRole('button');
    expect(moce.map((m) => m.textContent)).toEqual(['Lekki', 'Średni', 'Mocny']);
    expect(screen.getByText(/^Lekki — do ok\. 10%/)).toBeTruthy();
    expect(screen.getByRole('link', { name: '← Wróć do barku' }).getAttribute('href')).toBe('/barek');
  });

  it('przed załadowaniem skryptu pola i przyciski są nieaktywne', () => {
    const strona = document.createElement('div');
    strona.innerHTML = renderToString(<FormularzOkazji dane={DANE} />);
    const pola = [...strona.querySelectorAll<HTMLButtonElement>('button, select, textarea')];

    // Wyjątek: „Dopasowanie do jedzenia” niczego nie zapisuje.
    expect(pola.filter((p) => !p.disabled).map((p) => p.textContent)).toEqual(['Dopasowanie do jedzenia']);
    expect(strona.querySelector('form')!.getAttribute('method')).toBe('post');
  });

  it('chip zaznacza się i po drugim kliknięciu odznacza', async () => {
    render(<FormularzOkazji dane={DANE} />);

    await kliknij(przycisk('Randka'));
    expect(przycisk('Randka').getAttribute('aria-pressed')).toBe('true');
    await kliknij(przycisk('Letni wieczór'));
    expect(przycisk('Randka').getAttribute('aria-pressed')).toBe('false');
    await kliknij(przycisk('Letni wieczór'));
    expect(odczytajPamiec().wybory.okazja).toBeNull();
  });

  it('„Dopasowanie do jedzenia” wygląda na nieaktywne i mówi, że będzie później', async () => {
    render(<FormularzOkazji dane={DANE} />);
    const jedzenie = przycisk('Dopasowanie do jedzenia');

    expect(jedzenie.getAttribute('aria-disabled')).toBe('true');
    expect(screen.queryByText('Ta funkcja będzie dostępna później')).toBeNull();
    await kliknij(jedzenie);

    // Obszar „status” sprawia, że czytnik ekranu ogłosi komunikat.
    expect(screen.getByText('Ta funkcja będzie dostępna później').closest('[role="status"]')).not.toBeNull();
    expect(router.push).not.toHaveBeenCalled();
  });
});

describe('F08-KA7: licznik osób', () => {
  it('przy 1 nieaktywny jest „−”, a przy 10 „+”', async () => {
    render(<FormularzOkazji dane={DANE} />);
    const wartosc = () => screen.getByRole('group', { name: 'Liczba osób' }).querySelector('output')!.textContent;

    expect(wartosc()).toBe('1 osoba');
    expect(przycisk('Mniej osób').disabled).toBe(true);
    expect(przycisk('Więcej osób').disabled).toBe(false);

    for (let i = 0; i < 9; i += 1) await kliknij(przycisk('Więcej osób'));

    expect(wartosc()).toBe('10 osób');
    expect(przycisk('Więcej osób').disabled).toBe(true);
    expect(przycisk('Mniej osób').disabled).toBe(false);
    // Zaznaczenie nie ginie razem z wyłączonym przyciskiem.
    expect(document.activeElement).toBe(przycisk('Mniej osób'));

    await kliknij(przycisk('Mniej osób'));
    expect(wartosc()).toBe('9 osób');
  });
});

describe('F08-KA6: bez kryteriów', () => {
  it('komunikat stoi nad przyciskiem, a dobór się nie uruchamia', async () => {
    render(<FormularzOkazji dane={DANE} />);
    await kliknij(przycisk('Lekki'));
    await kliknij(przycisk('Więcej osób'));
    await wpisz(OPIS, '   ');

    await kliknij(przycisk(POKAZ));

    const komunikat = screen.getByRole('alert');
    expect(komunikat.textContent).toBe(BRAK);
    expect(komunikat.compareDocumentPosition(przycisk(POKAZ))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(router.push).not.toHaveBeenCalled();

    // Znika, gdy tylko coś się wybierze.
    await kliknij(przycisk('Randka'));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it.each([
    ['okazja', () => kliknij(przycisk('Randka'))],
    ['opis', () => wpisz(OPIS, 'grill')],
    ['smak', () => wpisz('Profil smaku', 'kwasny')],
    ['baza', () => wpisz(BAZA, 'gin')],
  ])('wystarczy sama jedna rzecz: %s', async (_co, wybierz) => {
    render(<FormularzOkazji dane={DANE} />);

    await wybierz();
    await kliknij(przycisk(POKAZ));

    expect(screen.queryByRole('alert')).toBeNull();
    expect(router.push).toHaveBeenCalledOnce();
  });
});

describe('E4: wybory i przejście do propozycji', () => {
  it('adres ma wybory bez opisu, a opis zostaje w pamięci karty', async () => {
    render(<FormularzOkazji dane={DANE} />);
    await wpisz(OPIS, 'tajny opis: popcorn');
    await kliknij(przycisk('Więcej osób'));
    await wpisz('Profil smaku', 'slodki');
    await kliknij(przycisk('Średni'));

    await kliknij(przycisk(POKAZ));

    const adres = '/propozycje?osoby=2&smak=slodki&moc=sredni';
    expect(router.push).toHaveBeenCalledExactlyOnceWith(adres);
    expect(odczytajPamiec().wyslane).toEqual({ adres, opis: 'tajny opis: popcorn' });
  });

  it('dwie zmiany, zanim ekran się odświeży, nie kasują się nawzajem', async () => {
    render(<FormularzOkazji dane={DANE} />);
    const [wiecej, sredni] = [przycisk('Więcej osób'), przycisk('Średni')];

    await act(async () => {
      fireEvent.click(wiecej);
      fireEvent.click(wiecej);
      fireEvent.click(sredni);
    });

    expect(odczytajPamiec().wybory).toMatchObject({ osoby: 3, moc: 'sredni' });
  });

  it('po przejściu na inny ekran i powrocie wybory są na miejscu', async () => {
    const pierwszy = render(<FormularzOkazji dane={DANE} />);
    await kliknij(przycisk('Randka'));
    await wpisz(OPIS, 'kolacja');
    await wpisz(BAZA, 'rum-ciemny');
    await kliknij(przycisk('Więcej osób'));
    pierwszy.unmount();

    render(<FormularzOkazji dane={DANE} />);

    expect(przycisk('Randka').getAttribute('aria-pressed')).toBe('true');
    expect(pole(OPIS).value).toBe('kolacja');
    expect(pole(BAZA).value).toBe('rum-ciemny');
    expect(screen.getByText('2 osoby')).toBeTruthy();
    expect(sessionStorage.getItem('vibekoktajl:wybory')).toContain('kolacja');
  });

  it('bez sieci zostaje na ekranie z komunikatem, a wybory nie giną', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(<FormularzOkazji dane={DANE} />);
    await kliknij(przycisk('Randka'));

    await kliknij(przycisk(POKAZ));

    expect(screen.getByRole('alert').textContent).toContain('Brak połączenia z internetem');
    expect(router.push).not.toHaveBeenCalled();
    expect(przycisk('Randka').getAttribute('aria-pressed')).toBe('true');
    vi.restoreAllMocks();
  });
});

describe('E4: baza drinka', () => {
  it('lista ma tylko alkohole z barku z liczbą przepisów', () => {
    render(<FormularzOkazji dane={DANE} />);

    expect([...pole(BAZA).options].map((o) => o.text)).toEqual([
      'Bez bazy — dobierz za mnie',
      'Ciemny rum — 2 przepisy',
      'Gin — 5 przepisów',
    ]);
  });

  it('bez alkoholi w barku bazy nie ma, a dobór działa', async () => {
    render(<FormularzOkazji dane={{ ...DANE, barek: [butelka('tonik', 'Tonik', false)] }} />);

    expect(screen.getByText('Nie masz alkoholi w barku')).toBeTruthy();
    expect(screen.queryByLabelText(BAZA)).toBeNull();
    await kliknij(przycisk('Randka'));
    await kliknij(przycisk(POKAZ));
    expect(router.push).toHaveBeenCalledOnce();
  });

  it('F08-KA5: po usunięciu alkoholu z barku wraca „Bez bazy”, także w pamięci', async () => {
    const przed = render(<FormularzOkazji dane={DANE} />);
    await wpisz(BAZA, 'rum-ciemny');
    await kliknij(przycisk('Randka'));
    przed.unmount();

    const bezRumu = { ...DANE, barek: DANE.barek.filter((z) => z.rodzaj !== 'rum-ciemny') };
    await act(async () => {
      render(<FormularzOkazji dane={bezRumu} />);
    });

    expect(pole(BAZA).value).toBe('');
    expect(odczytajPamiec().wybory).toMatchObject({ baza: null, okazja: 'randka' });
  });
});

describe('E5: propozycje', () => {
  const pokaz = async (parametry: Parametry, opis = '') => {
    if (opis) zapiszPamiec({ wybory: BEZ_WYBORU, wyslane: { adres: '/propozycje?osoby=1', opis } });
    await act(async () => {
      render(<ListaPropozycji parametry={parametry} dane={DANE} />);
    });
  };
  // Z każdej karty (F09) bierzemy nazwę i znacznik „Podobne”.
  const nazwy = () =>
    screen
      .queryAllByRole('listitem')
      .map((li) => `${li.querySelector('h2')!.textContent}${within(li).queryByText('Podobne') ? ' Podobne' : ''}`);

  it('pokazuje nazwy, a dołożone oznacza „Podobne” na końcu', async () => {
    await pokaz({ osoby: '1', okazja: 'randka' });

    expect(nazwy()).toEqual([
      'Rumowy 1',
      'Filmowy 1 Podobne',
      'Filmowy 2 Podobne',
      'Filmowy 3 Podobne',
      'Filmowy 4 Podobne',
    ]);
    expect(screen.getByRole('link', { name: '← Zmień okazję' }).getAttribute('href')).toBe('/okazja');
  });

  it('F08-KA2: opis bierze z pamięci i rozpoznaje okazję', async () => {
    await pokaz({ osoby: '1' }, 'wieczór filmowy, popcorn');

    expect(nazwy()).toEqual([1, 2, 3, 4, 5].map((i) => `Filmowy ${i}`));
    expect(screen.queryByText('Nie rozpoznaliśmy okazji z opisu')).toBeNull();
  });

  it('F08-KA2: nierozpoznany opis ma informację i wyniki', async () => {
    await pokaz({ osoby: '1' }, 'zwykły wtorek');

    expect(screen.getByText('Nie rozpoznaliśmy okazji z opisu')).toBeTruthy();
    expect(nazwy()).toHaveLength(7);
  });

  it('F08-KA4: baza z 2 przepisami daje 2 pozycje i informację', async () => {
    await pokaz({ osoby: '1', baza: 'rum-ciemny' });

    expect(nazwy()).toEqual(['Rumowy 1', 'Rumowy 2']);
    expect(screen.getByText('Dla tej bazy mamy tylko 2 przepisy')).toBeTruthy();
  });

  it('baza bez przepisów ma osobną informację zamiast pustej listy', async () => {
    await act(async () => {
      render(
        <ListaPropozycji
          parametry={{ osoby: '1', baza: 'wino' }}
          dane={{ ...DANE, barek: [butelka('wino', 'Wino')] }}
        />,
      );
    });

    expect(screen.getByText('Nie mamy jeszcze przepisów na tę bazę')).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it.each([
    ['bez wyborów', {}],
    ['sama moc i liczba osób', { osoby: '4', moc: 'lekki' }],
    ['sama baza, której nie ma już w barku (F08-KA5)', { osoby: '1', baza: 'whisky' }],
  ])('%s: „Nie wybrano jeszcze okazji” z przyciskiem do E4', async (_opis, parametry) => {
    await pokaz(parametry);

    expect(screen.getByRole('heading', { name: 'Nie wybrano jeszcze okazji' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Wybierz okazję' }).getAttribute('href')).toBe('/okazja');
    expect(nazwy()).toEqual([]);
  });

  it('wejście z paska kroków przywraca ostatni dobór', async () => {
    zapiszPamiec({ wybory: BEZ_WYBORU, wyslane: { adres: '/propozycje?okazja=randka&osoby=2', opis: '' } });

    await pokaz({});

    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/propozycje?okazja=randka&osoby=2');
    expect(screen.getByRole('status').textContent).toBe('Dobieramy drinki…');
  });

  it.each(['https://obcy.invalid/', '/konto', '/propozycje?smak=kwasny'])(
    'nie przywraca z pamięci obcego ani niepełnego adresu: %s',
    async (adres) => {
      zapiszPamiec({ wybory: BEZ_WYBORU, wyslane: { adres, opis: '' } });

      await pokaz({});

      expect(router.replace).not.toHaveBeenCalled();
      expect(screen.getByRole('heading', { name: 'Nie wybrano jeszcze okazji' })).toBeTruthy();
    },
  );

  it('w stronie z serwera jest stan ładowania, bez wyników', () => {
    const strona = renderToString(<ListaPropozycji parametry={{ osoby: '1', okazja: 'randka' }} dane={DANE} />);

    expect(strona).toContain('Dobieramy drinki…');
    expect(strona).not.toContain('Rumowy');
  });
});

describe('ekrany z danymi z bazy', () => {
  beforeEach(() => {
    vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: 'Ania' });
    vi.mocked(odczytajDaneDoboru).mockResolvedValue({ ok: true, dane: DANE });
  });
  const propozycje = () =>
    EkranPropozycji({ searchParams: Promise.resolve({ osoby: '1', okazja: 'wieczor-filmowy', smak: ['a', 'b'] }) });

  it('E4 ma nagłówek z imieniem i pasek kroków z zaznaczoną okazją', async () => {
    render(await EkranOkazji());

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Ania, na jaką okazję?');
    expect(screen.getByRole('link', { name: '2 · Okazja' }).getAttribute('aria-current')).toBe('page');
    expect(przycisk(POKAZ).disabled).toBe(false);
  });

  it('E5 bierze wybory z adresu i pomija powtórzony parametr', async () => {
    await act(async () => {
      render(await propozycje());
    });

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Propozycje dla Ciebie');
    expect(within(screen.getByRole('main')).getAllByRole('listitem')).toHaveLength(5);
  });

  it.each([
    ['E4', () => EkranOkazji()],
    ['E5', propozycje],
  ])('%s: przy błędzie wczytania jest komunikat i ponowienie, a wybory zostają', async (_ekran, ekran) => {
    zapiszPamiec({ wybory: { ...BEZ_WYBORU, okazja: 'randka', opis: 'kolacja' }, wyslane: null });
    vi.mocked(odczytajDaneDoboru).mockResolvedValue({ ok: false });
    render(await ekran());

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się dobrać drinków. Spróbuj ponownie');
    expect(screen.queryByRole('button', { name: POKAZ })).toBeNull();
    await kliknij(przycisk('Odśwież'));

    expect(router.refresh).toHaveBeenCalledOnce();
    expect(odczytajPamiec().wybory).toMatchObject({ okazja: 'randka', opis: 'kolacja' });
  });
});

describe('wybory nie przechodzą na inne konto', () => {
  const zapamietaj = () =>
    zapiszPamiec({
      wybory: { ...BEZ_WYBORU, opis: 'cudzy opis' },
      wyslane: { adres: '/propozycje?osoby=1', opis: 'cudzy opis' },
    });
  const czyste = () => {
    expect(odczytajPamiec()).toEqual({ wybory: BEZ_WYBORU, wyslane: null });
    expect(sessionStorage.getItem('vibekoktajl:wybory')).toBeNull();
  };

  beforeEach(() => {
    vi.stubGlobal('location', { replace: vi.fn() });
  });

  it('wylogowanie je czyści', async () => {
    zapamietaj();
    render(<PrzyciskWyloguj />);

    await kliknij(przycisk('Wyloguj się'));

    czyste();
  });

  it('udane logowanie też je czyści', async () => {
    zapamietaj();
    konto.zaloguj.mockResolvedValue({ ok: true });
    render(<FormularzKonta />);

    await act(async () => {
      fireEvent.submit(screen.getByLabelText('Nick').closest('form')!);
    });

    czyste();
  });
});
