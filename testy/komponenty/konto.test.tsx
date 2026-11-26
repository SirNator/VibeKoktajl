// F01-Z1: zachowanie ekranu logowania i wylogowania. Usługę logowania udaje atrapa,
// a nicki i hasła są zmyślone.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FormularzKonta } from '../../src/komponenty/FormularzKonta.tsx';
import { PrzyciskWyloguj } from '../../src/komponenty/PrzyciskWyloguj.tsx';
import { wstrzymana } from './pomoc.ts';

const auth = vi.hoisted(() => ({ signInWithPassword: vi.fn(), signUp: vi.fn(), signOut: vi.fn() }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({ auth }) }));

const przejdz = vi.fn();
const HASLO = 'zmyslone-haslo';

const pole = (etykieta: string) => screen.getByLabelText(etykieta, { exact: true }) as HTMLInputElement;
const wpisz = (etykieta: string, tekst: string) => fireEvent.change(pole(etykieta), { target: { value: tekst } });
const przyciskFormularza = () => document.querySelector('button[type="submit"]') as HTMLButtonElement;
const zakladka = (nazwa: string) =>
  screen.getAllByRole('button', { name: nazwa }).find((b) => b.getAttribute('type') === 'button')!;
const wyslij = async () => {
  await act(async () => {
    fireEvent.submit(przyciskFormularza().form!);
  });
};
/** Komunikat powiązany z polem, tak jak odczyta go czytnik ekranu. */
const bladPrzy = (etykieta: string) => {
  const id = pole(etykieta).getAttribute('aria-describedby');
  return id ? document.getElementById(id)!.textContent : null;
};

beforeEach(() => {
  vi.stubGlobal('location', { replace: przejdz });
  auth.signInWithPassword.mockResolvedValue({ error: null });
  auth.signUp.mockResolvedValue({ data: { session: {} }, error: null });
  auth.signOut.mockResolvedValue({ error: null });
});

describe('logowanie', () => {
  it('po udanym logowaniu otwiera ekran powitalny i zostawia przycisk zablokowany', async () => {
    render(<FormularzKonta />);
    wpisz('Nick', 'Probny_1');
    wpisz('Hasło', HASLO);
    await wyslij();

    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'probny_1@vibekoktajl.invalid',
      password: HASLO,
    });
    expect(przejdz).toHaveBeenCalledExactlyOnceWith('/powitanie');
    expect(przyciskFormularza().disabled).toBe(true);
  });

  it('puste pola: komunikaty pod polami i nic nie jest wysyłane', async () => {
    render(<FormularzKonta />);
    await wyslij();

    expect(bladPrzy('Nick')).toBe('Wpisz nick.');
    expect(bladPrzy('Hasło')).toBe('Wpisz hasło.');
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
    expect(przejdz).not.toHaveBeenCalled();
  });

  it('złe hasło: ogólny komunikat, nick i hasło zostają, przycisk znów działa', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: 'invalid_credentials', status: 400 } });
    render(<FormularzKonta />);
    wpisz('Nick', 'probny_1');
    wpisz('Hasło', HASLO);
    await wyslij();

    expect(screen.getByRole('alert').textContent).toBe('Nieprawidłowy nick lub hasło');
    expect(pole('Nick').value).toBe('probny_1');
    expect(pole('Hasło').value).toBe(HASLO);
    expect(przyciskFormularza().disabled).toBe(false);
    expect(przejdz).not.toHaveBeenCalled();
  });

  it('brak sieci: komunikat, nick zostaje, hasło znika', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { status: 0 } });
    render(<FormularzKonta />);
    wpisz('Nick', 'probny_1');
    wpisz('Hasło', HASLO);
    await wyslij();

    expect(screen.getByRole('alert').textContent).toBe(
      'Brak połączenia z internetem. VibeKoktajl działa online.',
    );
    expect(pole('Nick').value).toBe('probny_1');
    expect(pole('Hasło').value).toBe('');
  });

  it('w trakcie wysyłania przycisk i zakładki są zablokowane, a drugie wysłanie jest pomijane', async () => {
    const odpowiedz = wstrzymana<{ error: null }>();
    auth.signInWithPassword.mockReturnValue(odpowiedz.obietnica);
    render(<FormularzKonta />);
    wpisz('Nick', 'probny_1');
    wpisz('Hasło', HASLO);

    await wyslij();
    await wyslij();

    expect(auth.signInWithPassword).toHaveBeenCalledOnce();
    expect(przyciskFormularza().disabled).toBe(true);
    expect((zakladka('Załóż konto') as HTMLButtonElement).disabled).toBe(true);

    await act(async () => odpowiedz.zakoncz({ error: null }));
  });

  it('formularz wysyłany metodą post, więc dane nie trafią do adresu', () => {
    const { container } = render(<FormularzKonta />);

    expect(container.querySelector('form')!.getAttribute('method')).toBe('post');
    expect(pole('Hasło').type).toBe('password');
  });
});

describe('rejestracja', () => {
  it('ma trzecie pole i zdanie o haśle, a po sukcesie otwiera ekran powitalny', async () => {
    render(<FormularzKonta />);
    fireEvent.click(zakladka('Załóż konto'));

    expect(screen.getByText('Zapamiętaj hasło — nie da się go odzyskać e-mailem')).toBeTruthy();
    wpisz('Nick', 'probny_2');
    wpisz('Hasło', HASLO);
    wpisz('Powtórz hasło', HASLO);
    await wyslij();

    expect(auth.signUp).toHaveBeenCalledOnce();
    expect(przejdz).toHaveBeenCalledExactlyOnceWith('/powitanie');
  });

  it('zajęty nick: komunikat pod polem „Nick”', async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: { code: 'user_already_exists', status: 422 } });
    render(<FormularzKonta />);
    fireEvent.click(zakladka('Załóż konto'));
    wpisz('Nick', 'probny_2');
    wpisz('Hasło', HASLO);
    wpisz('Powtórz hasło', HASLO);
    await wyslij();

    expect(bladPrzy('Nick')).toBe('Ten nick jest już zajęty');
    expect(przejdz).not.toHaveBeenCalled();
  });

  it('krótkie hasło i różne powtórzenie: komunikaty pod polami', async () => {
    render(<FormularzKonta />);
    fireEvent.click(zakladka('Załóż konto'));
    wpisz('Nick', 'probny_2');
    wpisz('Hasło', 'krotkie');
    wpisz('Powtórz hasło', 'inne');
    await wyslij();

    expect(bladPrzy('Hasło')).toBe('Hasło musi mieć co najmniej 8 znaków.');
    expect(bladPrzy('Powtórz hasło')).toBe('Hasła nie są takie same.');
    expect(auth.signUp).not.toHaveBeenCalled();
  });

  it('zmiana zakładki czyści hasło i komunikaty, a zostawia nick', async () => {
    render(<FormularzKonta />);
    wpisz('Nick', 'probny_1');
    await wyslij();
    wpisz('Hasło', HASLO);

    fireEvent.click(zakladka('Załóż konto'));

    expect(pole('Nick').value).toBe('probny_1');
    expect(pole('Hasło').value).toBe('');
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('wylogowanie', () => {
  const przycisk = () => screen.getByRole('button', { name: 'Wyloguj się' }) as HTMLButtonElement;

  it('kończy sesję tylko na tym urządzeniu i wraca na logowanie', async () => {
    const koniec = wstrzymana<{ error: null }>();
    auth.signOut.mockReturnValue(koniec.obietnica);
    render(<PrzyciskWyloguj />);

    await act(async () => {
      fireEvent.click(przycisk());
      fireEvent.click(przycisk());
    });

    expect(auth.signOut).toHaveBeenCalledExactlyOnceWith({ scope: 'local' });
    expect(przycisk().disabled).toBe(true);
    // Na ekran logowania dopiero po zakończeniu sesji.
    expect(przejdz).not.toHaveBeenCalled();

    await act(async () => koniec.zakoncz({ error: null }));
    expect(przejdz).toHaveBeenCalledExactlyOnceWith('/');
  });

  it('wraca na logowanie także bez sieci', async () => {
    auth.signOut.mockRejectedValue(new Error('brak sieci'));
    render(<PrzyciskWyloguj />);

    await act(async () => {
      fireEvent.click(przycisk());
    });

    expect(przejdz).toHaveBeenCalledExactlyOnceWith('/');
  });
});
