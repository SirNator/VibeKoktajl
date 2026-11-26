// F02-Z1: ekrany z imieniem — pytanie, powitanie po zapisie, „Zmień imię”, nagłówek
// i błąd odczytu. Bazę udają atrapy, a imiona są zmyślone.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EkranPowitalny from '../../src/app/powitanie/page.tsx';
import { odczytajImie, zapiszImie, type ZapisImienia } from '../../src/dane/profil.ts';
import { Naglowek } from '../../src/komponenty/Naglowek.tsx';
import { NaglowekZImieniem } from '../../src/komponenty/NaglowekZImieniem.tsx';
import { Powitanie } from '../../src/komponenty/Powitanie.tsx';
import { wstrzymana } from './pomoc.ts';

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({}) }));
vi.mock('../../src/dane/serwer.ts', () => ({
  klientSerwera: async () => ({}),
  wymagajUzytkownika: async () => ({}),
}));
vi.mock('../../src/dane/profil.ts', () => ({ odczytajImie: vi.fn(), zapiszImie: vi.fn() }));

const pole = () => screen.getByLabelText('Jak masz na imię?') as HTMLInputElement;
const wpisz = (tekst: string) => fireEvent.change(pole(), { target: { value: tekst } });
const przycisk = () => screen.getByRole('button', { name: 'Zaczynamy' }) as HTMLButtonElement;
const wyslij = async () => {
  await act(async () => {
    fireEvent.submit(przycisk().form!);
  });
};
const powitanie = (imie: string) => screen.queryByRole('heading', { name: `Cześć, ${imie}!` });

describe('ekran powitalny', () => {
  beforeEach(() => {
    vi.mocked(zapiszImie).mockImplementation(async (_klient, imie) => ({ ok: true, imie: imie.trim() }));
  });

  it('bez profilu pyta o imię i nie ustawia sam zaznaczenia w polu', () => {
    render(<Powitanie imie={null} />);

    expect(pole().value).toBe('');
    expect(przycisk()).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Przejdź do barku' })).toBeNull();
    expect(document.activeElement).not.toBe(pole());
  });

  it('powitanie pojawia się dopiero po zapisie i dostaje zaznaczenie', async () => {
    const zapis = wstrzymana<ZapisImienia>();
    vi.mocked(zapiszImie).mockReturnValue(zapis.obietnica);
    render(<Powitanie imie={null} />);
    wpisz('  Ania  ');

    await wyslij();
    await wyslij();

    expect(zapiszImie).toHaveBeenCalledOnce();
    expect(przycisk().disabled).toBe(true);
    expect(powitanie('Ania')).toBeNull();

    await act(async () => zapis.zakoncz({ ok: true, imie: 'Ania' }));

    expect(document.activeElement).toBe(powitanie('Ania'));
    expect(screen.getByRole('link', { name: 'Przejdź do barku' }).getAttribute('href')).toBe('/barek');
    expect(router.refresh).toHaveBeenCalledOnce();
  });

  it('błąd zapisu: komunikat pod polem, imię zostaje, bez powitania', async () => {
    vi.mocked(zapiszImie).mockResolvedValue({
      ok: false,
      blad: 'Nie udało się zapisać imienia. Spróbuj ponownie',
    });
    render(<Powitanie imie={null} />);
    wpisz('Ania');
    await wyslij();

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się zapisać imienia. Spróbuj ponownie');
    expect(pole().getAttribute('aria-describedby')).toBe('imie-blad');
    expect(pole().value).toBe('Ania');
    expect(przycisk().disabled).toBe(false);
    expect(powitanie('Ania')).toBeNull();
    expect(router.refresh).not.toHaveBeenCalled();
  });

  it('z profilem od razu wita, bez pytania', () => {
    render(<Powitanie imie="Ania" />);

    expect(powitanie('Ania')).toBeTruthy();
    expect(screen.queryByLabelText('Jak masz na imię?')).toBeNull();
  });

  it('„Zmień imię” pokazuje pole ze starym imieniem i zaznaczeniem, a zapis zmienia powitanie', async () => {
    render(<Powitanie imie="Ania" />);

    fireEvent.click(screen.getByRole('button', { name: 'Zmień imię' }));

    expect(pole().value).toBe('Ania');
    expect(document.activeElement).toBe(pole());

    wpisz('Ola');
    await wyslij();

    expect(powitanie('Ola')).toBeTruthy();
    expect(powitanie('Ania')).toBeNull();
    expect(router.refresh).toHaveBeenCalledOnce();
  });
});

describe('strona powitalna', () => {
  it('przy błędzie odczytu pokazuje komunikat zamiast pytania o imię', async () => {
    vi.mocked(odczytajImie).mockResolvedValue({ ok: false });
    render(await EkranPowitalny());

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się wczytać Twojego imienia. Odśwież stronę.');
    expect(screen.queryByLabelText('Jak masz na imię?')).toBeNull();
    expect(screen.getByRole('link', { name: 'Konto' })).toBeTruthy();
  });

  it('nie powtarza imienia w nagłówku', async () => {
    vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: 'Ania' });
    render(await EkranPowitalny());

    expect(screen.getAllByText('Cześć, Ania!')).toHaveLength(1);
  });
});

describe('nagłówek', () => {
  it('z imieniem wita i prowadzi do konta', () => {
    render(<Naglowek imie="Ania" />);

    expect(screen.getByText('Cześć, Ania!')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Konto' }).getAttribute('href')).toBe('/konto');
  });

  it('bierze imię z profilu', async () => {
    vi.mocked(odczytajImie).mockResolvedValue({ ok: true, imie: 'Ola' });
    render(await NaglowekZImieniem({ aktywne: 'konto' }));

    expect(screen.getByText('Cześć, Ola!')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Konto' }).getAttribute('aria-current')).toBe('page');
  });

  it.each([
    ['bez profilu', { ok: true, imie: null }],
    ['przy błędzie odczytu', { ok: false }],
  ] as const)('%s jest bez powitania', async (_opis, profil) => {
    vi.mocked(odczytajImie).mockResolvedValue(profil);
    render(await NaglowekZImieniem({}));

    expect(screen.queryByText(/Cześć/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Konto' })).toBeTruthy();
  });
});
