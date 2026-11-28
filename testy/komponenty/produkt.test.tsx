// F07: ekran szczegółów produktu. Treści i barek są wymyślone, a usługę udają atrapy.
import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Ladowanie from '../../src/app/produkt/[klucz]/loading.tsx';
import EkranProduktu from '../../src/app/produkt/[klucz]/page.tsx';
import { odczytajProdukt } from '../../src/dane/produkt.ts';
import { odczytajImie } from '../../src/dane/profil.ts';
import { wymagajUzytkownika } from '../../src/dane/serwer.ts';
import type { Kategoria } from '../../src/domena/barek.ts';
import type { DaneProduktu } from '../../src/domena/produkt.ts';
import { SzczegolyProduktu } from '../../src/komponenty/SzczegolyProduktu.tsx';

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/produkt.ts', () => ({ odczytajProdukt: vi.fn() }));
vi.mock('../../src/dane/profil.ts', () => ({ odczytajImie: vi.fn() }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));
vi.mock('../../src/dane/serwer.ts', () => ({ klientSerwera: async () => ({}), wymagajUzytkownika: vi.fn() }));

const ZDJECIE = 'https://usluga.invalid/gin/480.webp';
const GIN: DaneProduktu = {
  nazwa: 'London Dry Gin',
  marka: 'Marka',
  rodzaj: { klucz: 'gin', nazwa: 'Gin', kategoria: 'mocne_alkohole' },
  opis: 'Wytrawny gin próbny.',
  cechySmaku: ['jałowiec', 'wytrawny'],
  moc: 43.1,
  pochodzenie: 'Szkocja',
  pojemnoscStandardowa: 700,
  zdjecie: ZDJECIE,
  wycofany: false,
  wBarku: { pojemnoscMl: 500, liczbaSztuk: null, stan: 35 },
  drinki: [
    { klucz: 'gimlet', nazwa: 'Gimlet' },
    { klucz: 'negroni', nazwa: 'Negroni' },
  ],
};

const pokaz = (reszta: Partial<DaneProduktu> = {}) => render(<SzczegolyProduktu produkt={{ ...GIN, ...reszta }} />);
const tekst = () => document.body.textContent;
const linki = () => screen.queryAllByRole('link').map((l) => [l.textContent, l.getAttribute('href')]);
const ekran = async () => {
  render(await EkranProduktu({ params: Promise.resolve({ klucz: 'gin-probny' }) }));
};

beforeEach(() => {
  vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: null });
  vi.mocked(odczytajProdukt).mockResolvedValue({ ok: true, produkt: GIN });
});

describe('szczegóły produktu', () => {
  it('pokazuje po kolei kategorię, nazwę, rodzaj, opis, cechy, ilości, moc, pochodzenie i drinki', () => {
    pokaz();

    const kolejno = [
      'Mocne alkohole',
      'Marka London Dry Gin',
      'Gin',
      'Wytrawny gin próbny.',
      'jałowiec',
      'wytrawny',
      'Pojemność: 500 ml',
      'Stan w Twoim barku: 35%',
      'Moc: 43,1% obj.',
      'Pochodzenie: Szkocja',
      'Pasuje do drinków',
      'Gimlet',
      'Negroni',
    ];
    let od = 0;
    for (const fragment of kolejno) {
      const gdzie = tekst().indexOf(fragment, od);
      expect(gdzie, fragment).toBeGreaterThanOrEqual(0);
      od = gdzie + fragment.length;
    }
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Marka London Dry Gin');
    expect([...document.querySelectorAll('.cechy-smaku .znacznik')].map((z) => z.textContent)).toEqual(
      GIN.cechySmaku,
    );
    expect(tekst()).not.toContain('wycofany');
  });

  it('zdjęcie nie ma podpisu (DEC-11) i stoi w ramce', () => {
    pokaz();
    const ramka = document.querySelector('.ramka-zdjecia')!;

    expect(ramka.querySelector('img')!.getAttribute('src')).toBe(ZDJECIE);
    expect(ramka.querySelector('img')!.getAttribute('alt')).toBe('');
    expect(ramka.textContent).toBe('');
    expect(tekst()).not.toContain('Open Food Facts');
  });

  it('F07-KA5: drinki z listy to linki do ekranu drinka', () => {
    pokaz();

    expect(linki()).toEqual([
      ['Gimlet', '/drink/gimlet'],
      ['Negroni', '/drink/negroni'],
    ]);
  });

  it('rodzaj, którego nie ma w przepisach: informacja zamiast listy', () => {
    pokaz({ drinki: [] });

    expect(screen.getByText('Brak w aktualnych przepisach')).toBeTruthy();
    expect(linki()).toEqual([]);
  });

  it('produkt wycofany ma oznaczenie przy opisie (A20)', () => {
    pokaz({ wycofany: true });

    expect(screen.getByText('wycofany').parentElement!.textContent).toContain('Wytrawny gin próbny.');
  });

  it('sztuki: liczba bez procentu', () => {
    pokaz({ wBarku: { pojemnoscMl: null, liczbaSztuk: 6, stan: null }, pojemnoscStandardowa: 0, moc: 0 });

    expect(tekst()).toContain('Stan w Twoim barku: 6 szt.');
    expect(document.querySelector('.cechy-produktu')!.textContent).not.toContain('%');
  });

  it('F07-KA4: bez produktu w barku są dane katalogowe i informacja, że go nie masz', () => {
    pokaz({ wBarku: null });

    expect(tekst()).toContain('Wytrawny gin próbny.');
    expect(tekst()).toContain('Pojemność: 700 ml (standardowa butelka)');
    expect(tekst()).toContain('Stan w Twoim barku: nie masz tego produktu');
    expect(tekst()).not.toContain('35%');
  });
});

describe('F07-KA2: grafika zastępcza', () => {
  it.each(['mocne_alkohole', 'wino', 'piwo', 'inne'] as Kategoria[])(
    'produkt bez zdjęcia (%s) ma sylwetkę swojej kategorii',
    (kategoria) => {
      pokaz({ zdjecie: null, rodzaj: { ...GIN.rodzaj, kategoria } });
      const grafika = screen.getByRole('img', { name: 'Brak zdjęcia produktu' });

      expect(grafika.querySelector('svg')!.getAttribute('data-kategoria')).toBe(kategoria);
      expect(grafika.querySelector('path')!.getAttribute('d')).toBeTruthy();
      expect(document.querySelector('.ramka-zdjecia img')).toBeNull();
    },
  );

  it('każda kategoria ma inny kształt', () => {
    const ksztalty = (['mocne_alkohole', 'wino', 'piwo', 'inne'] as Kategoria[]).map((kategoria) => {
      const { unmount } = pokaz({ zdjecie: null, rodzaj: { ...GIN.rodzaj, kategoria } });
      const ksztalt = document.querySelector('.ramka-zdjecia path')!.getAttribute('d');
      unmount();
      return ksztalt;
    });

    expect(new Set(ksztalty).size).toBe(4);
  });

  it('zdjęcie, które się nie wczyta, zamienia się w grafikę zastępczą', async () => {
    pokaz();
    expect(screen.queryByRole('img', { name: 'Brak zdjęcia produktu' })).toBeNull();

    await act(async () => {
      fireEvent.error(document.querySelector('img.zdjecie-produktu')!);
    });

    expect(screen.getByRole('img', { name: 'Brak zdjęcia produktu' })).toBeTruthy();
    expect(document.querySelector('.ramka-zdjecia img')).toBeNull();
  });

  it('bez zdjęcia grafika jest już w stronie z serwera', () => {
    const strona = renderToString(<SzczegolyProduktu produkt={{ ...GIN, zdjecie: null }} />);

    expect(strona).toContain('aria-label="Brak zdjęcia produktu"');
    expect(strona).not.toContain('<img');
  });

  it('style: ciemna ramka w kwadracie, całe zdjęcie przygaszone do 90% (DESIGN)', () => {
    const style = readFileSync('src/style/globalne.css', 'utf8');

    expect(style).toMatch(/\.ramka-zdjecia \{[^}]*max-width: 320px;\s*aspect-ratio: 1;[^}]*background: var\(--surface2\);/);
    expect(style).toMatch(/\.zdjecie-produktu \{[^}]*object-fit: contain;/);
    expect(style).toMatch(/img\.miniatura,\s*img\.zdjecie-produktu \{\s*filter: brightness\(0\.9\);\s*\}/);
  });

  // Udawana przeglądarka nie układa strony, więc pilnujemy samej linii; wymiary sprawdza się na ekranie.
  it('style: pionowe zdjęcie nie może rozciągnąć ramki ponad kwadrat', () => {
    const style = readFileSync('src/style/globalne.css', 'utf8');

    expect(style).toMatch(/\.ramka-zdjecia \{[^}]*min-height: 0;/);
  });
});

describe('ekran produktu', () => {
  it('czyta produkt z adresu dopiero po sprawdzeniu sesji i ma powrót do barku', async () => {
    await ekran();

    expect(wymagajUzytkownika).toHaveBeenCalled();
    expect(odczytajProdukt).toHaveBeenCalledWith({}, 'gin-probny');
    expect(screen.getByRole('link', { name: '← Wróć do barku' }).getAttribute('href')).toBe('/barek');
  });

  it('F07-KA3: nieznany produkt to „Nie znaleziono produktu” i przycisk powrotu', async () => {
    vi.mocked(odczytajProdukt).mockResolvedValue({ ok: true, produkt: null });
    await ekran();

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Nie znaleziono produktu');
    const powrot = screen.getByRole('link', { name: '← Wróć do barku' });
    expect(powrot.getAttribute('href')).toBe('/barek');
    expect(powrot.className).toBe('przycisk-glowny');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('błąd wczytania: komunikat z karty, ponowienie i powrót', async () => {
    vi.mocked(odczytajProdukt).mockResolvedValue({ ok: false });
    await ekran();

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się wczytać produktu. Spróbuj ponownie');
    expect(screen.queryByText('Nie znaleziono produktu')).toBeNull();
    expect(screen.getByRole('link', { name: '← Wróć do barku' })).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Odśwież' }));
    });
    expect(router.refresh).toHaveBeenCalledTimes(1);
  });

  it('podczas wczytywania mówi, co robi', () => {
    render(<Ladowanie />);

    expect(screen.getByRole('status').textContent).toBe('Wczytujemy produkt…');
  });
});
