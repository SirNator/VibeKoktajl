// F14: ekrany „Konto” i „Informacja o danych” w całości. Sesję i usługę logowania udają atrapy,
// lista źródeł pochodzi z prawdziwego pliku treści; nicki są zmyślone.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EkranODanych from '../../src/app/dane/page.tsx';
import EkranKonta from '../../src/app/konto/page.tsx';

vi.mock('../../src/dane/serwer.ts', () => ({
  wymagajUzytkownika: async () => ({ email: 'probny_1@vibekoktajl.invalid' }),
}));
// Nagłówek czyta imię z bazy po stronie serwera; mają go własne testy.
vi.mock('../../src/komponenty/NaglowekZImieniem.tsx', () => ({ NaglowekZImieniem: () => null }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({ auth: {} }) }));

/** Pozycje listy danych, które aplikacja zbiera. */
const ZBIERANE = [
  'Nick i hasło — żeby się zalogować.',
  'Imię — żeby Cię przywitać.',
  'Barek, ustawienia drinków i wybrany drink',
];

const przycisk = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;

describe('ekran „Konto”', () => {
  const wejdz = async () => render(await EkranKonta());

  it('pokazuje nick, „Wyloguj się” i „Usuń konto”', async () => {
    await wejdz();

    expect(screen.getByText('Twój nick').nextElementSibling!.textContent).toBe('probny_1');
    expect(przycisk('Wyloguj się').disabled).toBe(false);
    expect(przycisk('Usuń konto').disabled).toBe(false);
  });

  it('ma „Twoje dane” z listą zbieranych danych i linkiem do pełnej informacji', async () => {
    await wejdz();
    const sekcja = within(screen.getByRole('region', { name: 'Twoje dane' }));

    for (const [numer, pozycja] of sekcja.getAllByRole('listitem').entries()) {
      expect(pozycja.textContent).toContain(ZBIERANE[numer]);
    }
    expect(sekcja.getAllByRole('listitem')).toHaveLength(ZBIERANE.length);
    expect(sekcja.getByRole('link', { name: 'Informacja o danych' }).getAttribute('href')).toBe('/dane');
  });

  it('ma „Źródła danych” wczytane z pliku treści', async () => {
    await wejdz();
    const sekcja = within(screen.getByRole('region', { name: 'Źródła danych' }));

    expect(sekcja.getByRole('link', { name: 'Open Food Facts' }).getAttribute('href')).toBe(
      'https://world.openfoodfacts.org',
    );
    expect(sekcja.queryByText('Nie udało się wczytać listy źródeł.')).toBeNull();
  });

  it('potwierdzenie usunięcia przyjmuje nick zalogowanego', async () => {
    await wejdz();
    await act(async () => {
      fireEvent.click(przycisk('Usuń konto'));
    });
    expect(przycisk('Usuń na zawsze').disabled).toBe(true);

    fireEvent.change(screen.getByLabelText('Wpisz swój nick, żeby potwierdzić'), {
      target: { value: 'probny_1' },
    });

    expect(przycisk('Usuń na zawsze').disabled).toBe(false);
  });
});

describe('ekran „Informacja o danych”', () => {
  it('wymienia zbierane dane i mówi o trwałym usunięciu konta', () => {
    const { container } = render(<EkranODanych />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Informacja o danych');
    for (const pozycja of ZBIERANE) expect(container.textContent).toContain(pozycja);
    expect(container.textContent).toContain('Przycisk „Usuń konto” (ekran „Konto”) usuwa trwale konto');
  });
});
