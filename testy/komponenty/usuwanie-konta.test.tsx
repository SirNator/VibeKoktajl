// F14: ekran usuwania konta, potwierdzenie na ekranie logowania i sekcje konta.
// Serwer i usługę logowania udają atrapy; nicki są zmyślone.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EkranLogowania from '../../src/app/page.tsx';
import { UsuwanieKonta } from '../../src/komponenty/UsuwanieKonta.tsx';
import { ZbieraneDane } from '../../src/komponenty/ZbieraneDane.tsx';
import { ZrodlaDanych } from '../../src/komponenty/ZrodlaDanych.tsx';
import { odczytajPamiec, zapiszPamiec } from '../../src/komponenty/pamiecWyborow.ts';
import { BEZ_WYBORU } from '../../src/domena/wybory.ts';
import { wstrzymana } from './pomoc.ts';

const auth = vi.hoisted(() => ({ signOut: vi.fn() }));
vi.mock('../../src/dane/przegladarka.ts', () => ({ klientPrzegladarki: () => ({ auth }) }));
vi.mock('../../src/dane/stan-startowy.ts', () => ({ komunikatStartowy: async () => null }));

const przejdz = vi.fn();
const pobierz = vi.fn();
const odpowiedz = (status: number, wynik: string) => new Response(JSON.stringify({ wynik }), { status });

const przycisk = (nazwa: string) => screen.getByRole('button', { name: nazwa }) as HTMLButtonElement;
const pole = () => screen.getByLabelText('Wpisz swój nick, żeby potwierdzić') as HTMLInputElement;
const wpisz = (tekst: string) => fireEvent.change(pole(), { target: { value: tekst } });
const kliknij = async (element: Element) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

async function otworz() {
  render(<UsuwanieKonta nick="probny_1" />);
  await kliknij(przycisk('Usuń konto'));
}

beforeEach(() => {
  vi.stubGlobal('location', { replace: przejdz });
  vi.stubGlobal('fetch', pobierz);
  pobierz.mockResolvedValue(odpowiedz(200, 'usuniete'));
  auth.signOut.mockResolvedValue({ error: null });
});

describe('potwierdzenie usunięcia', () => {
  it('najpierw jest tylko przycisk „Usuń konto”, a kliknięcie niczego nie usuwa', async () => {
    render(<UsuwanieKonta nick="probny_1" />);
    expect(screen.queryByRole('button', { name: 'Usuń na zawsze' })).toBeNull();

    await kliknij(przycisk('Usuń konto'));

    expect(screen.getByText('Usuniemy Twoje konto, imię, barek i ustawienia. Tego nie da się cofnąć.')).toBeTruthy();
    expect(pole().value).toBe('');
    expect(document.activeElement).toBe(pole());
    expect(pobierz).not.toHaveBeenCalled();
  });

  it('F14-KA3: przycisk jest nieaktywny, dopóki wpisany nick się nie zgadza', async () => {
    await otworz();
    expect(przycisk('Usuń na zawsze').disabled).toBe(true);

    for (const tekst of ['probny', 'probny_2', 'probny_12', 'próbny_1']) {
      wpisz(tekst);
      expect(przycisk('Usuń na zawsze').disabled, tekst).toBe(true);
    }

    wpisz('probny_1');
    expect(przycisk('Usuń na zawsze').disabled).toBe(false);
    wpisz('probny_');
    expect(przycisk('Usuń na zawsze').disabled).toBe(true);
  });

  it('F14-KA3: Enter przy niezgodnym nicku niczego nie wysyła', async () => {
    await otworz();
    wpisz('probny_2');

    await act(async () => {
      fireEvent.submit(pole().form!);
    });

    expect(pobierz).not.toHaveBeenCalled();
  });

  it('wielkość liter nie ma znaczenia, a formularz nie wysyła nicku w adresie', async () => {
    await otworz();
    wpisz('Probny_1');

    expect(przycisk('Usuń na zawsze').disabled).toBe(false);
    expect(pole().form!.getAttribute('method')).toBe('post');
  });

  it('„Anuluj” zamyka potwierdzenie, czyści pole i oddaje zaznaczenie przyciskowi', async () => {
    await otworz();
    wpisz('probny_1');

    await kliknij(przycisk('Anuluj'));

    expect(screen.queryByRole('button', { name: 'Usuń na zawsze' })).toBeNull();
    expect(document.activeElement).toBe(przycisk('Usuń konto'));
    await kliknij(przycisk('Usuń konto'));
    expect(pole().value).toBe('');
    expect(pobierz).not.toHaveBeenCalled();
  });

  it('po usunięciu czyści wybory, kończy sesję i otwiera logowanie z komunikatem', async () => {
    zapiszPamiec({ wybory: { ...BEZ_WYBORU, opis: 'zmyślony opis' }, wyslane: null });
    await otworz();
    wpisz('probny_1');

    await kliknij(przycisk('Usuń na zawsze'));

    expect(auth.signOut).toHaveBeenCalledExactlyOnceWith({ scope: 'local' });
    expect(odczytajPamiec().wybory.opis).toBe('');
    expect(przejdz).toHaveBeenCalledExactlyOnceWith('/?konto=usuniete');
    expect(przycisk('Usuń na zawsze').disabled).toBe(true);
    expect(przycisk('Anuluj').disabled).toBe(true);
  });

  it('podwójne kliknięcie to jedna operacja', async () => {
    const serwer = wstrzymana<Response>();
    pobierz.mockReturnValue(serwer.obietnica);
    await otworz();
    wpisz('probny_1');

    await act(async () => {
      fireEvent.submit(pole().form!);
      fireEvent.submit(pole().form!);
    });

    expect(pobierz).toHaveBeenCalledOnce();
    expect(przycisk('Usuń na zawsze').disabled).toBe(true);
    // Dopóki serwer nie odpowie, nic nie wylogowuje i nie zmienia ekranu.
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(przejdz).not.toHaveBeenCalled();

    await act(async () => serwer.zakoncz(odpowiedz(200, 'usuniete')));
    expect(przejdz).toHaveBeenCalledOnce();
  });

  it('F14-KA5: nieudane usunięcie pokazuje komunikat i zostawia użytkownika zalogowanego', async () => {
    pobierz.mockResolvedValue(odpowiedz(500, 'blad'));
    await otworz();
    wpisz('probny_1');

    await kliknij(przycisk('Usuń na zawsze'));

    expect(screen.getByRole('alert').textContent).toBe('Nie udało się usunąć konta. Spróbuj ponownie');
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(przejdz).not.toHaveBeenCalled();
    expect(pole().value).toBe('probny_1');
    expect(przycisk('Usuń na zawsze').disabled).toBe(false);
    expect(document.activeElement).toBe(przycisk('Usuń na zawsze'));
  });

  it('brak sieci: komunikat o połączeniu, a ponowna próba się udaje', async () => {
    pobierz.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await otworz();
    wpisz('probny_1');

    await kliknij(przycisk('Usuń na zawsze'));
    expect(screen.getByRole('alert').textContent).toBe(
      'Brak połączenia z internetem. VibeKoktajl działa online.',
    );
    expect(przejdz).not.toHaveBeenCalled();

    await kliknij(przycisk('Usuń na zawsze'));
    expect(przejdz).toHaveBeenCalledExactlyOnceWith('/?konto=usuniete');
  });

  it('bez ważnej sesji wraca na logowanie bez komunikatu o usunięciu', async () => {
    pobierz.mockResolvedValue(odpowiedz(401, 'brak_sesji'));
    await otworz();
    wpisz('probny_1');

    await kliknij(przycisk('Usuń na zawsze'));

    expect(przejdz).toHaveBeenCalledExactlyOnceWith('/');
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it('ponowienie chowa poprzedni komunikat błędu na czas czekania', async () => {
    const serwer = wstrzymana<Response>();
    pobierz.mockResolvedValueOnce(odpowiedz(500, 'blad')).mockReturnValueOnce(serwer.obietnica);
    await otworz();
    wpisz('probny_1');
    await kliknij(przycisk('Usuń na zawsze'));
    expect(screen.queryByRole('alert')).not.toBeNull();

    await kliknij(przycisk('Usuń na zawsze'));

    expect(screen.queryByRole('alert')).toBeNull();
    await act(async () => serwer.zakoncz(odpowiedz(500, 'blad')));
    expect(screen.getByRole('alert').textContent).toBe('Nie udało się usunąć konta. Spróbuj ponownie');
  });

  it('„Anuluj” po błędzie usuwa też komunikat', async () => {
    pobierz.mockResolvedValue(odpowiedz(500, 'blad'));
    await otworz();
    wpisz('probny_1');
    await kliknij(przycisk('Usuń na zawsze'));

    await kliknij(przycisk('Anuluj'));
    await kliknij(przycisk('Usuń konto'));

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('w czasie usuwania wpisanego nicku nie można zmienić, po błędzie znów można', async () => {
    const serwer = wstrzymana<Response>();
    pobierz.mockReturnValue(serwer.obietnica);
    await otworz();
    wpisz('probny_1');
    expect(pole().readOnly).toBe(false);

    await kliknij(przycisk('Usuń na zawsze'));
    expect(pole().readOnly).toBe(true);

    await act(async () => serwer.zakoncz(odpowiedz(500, 'blad')));
    expect(pole().readOnly).toBe(false);
  });
});

describe('ekran logowania po usunięciu', () => {
  const wejdz = async (parametry: Record<string, string | string[]>) =>
    render(await EkranLogowania({ searchParams: Promise.resolve(parametry) }));

  it('pokazuje „Konto zostało usunięte” nad formularzem', async () => {
    await wejdz({ konto: 'usuniete' });

    expect(screen.getByRole('status').textContent).toBe('Konto zostało usunięte');
    expect(przycisk('Załóż konto')).toBeTruthy();
  });

  it.each([[{}], [{ konto: 'inne' }], [{ konto: ['usuniete', 'usuniete'] }]])(
    'przy parametrach %j nie ma komunikatu',
    async (parametry) => {
      await wejdz(parametry);

      expect(screen.queryByText('Konto zostało usunięte')).toBeNull();
    },
  );
});

describe('sekcje ekranu konta', () => {
  it('„Twoje dane” wymienia nick, imię, barek i ustawienia oraz mówi, co zostaje po usunięciu', () => {
    const { container } = render(<ZbieraneDane />);

    for (const slowo of ['Nick', 'Imię', 'Barek, ustawienia drinków', 'dziennikach', 'kopiach']) {
      expect(container.textContent).toContain(slowo);
    }
  });

  it('„Twoje dane” mówią, że usunięcie konta jest trwałe, i co wtedy znika', () => {
    const { container } = render(<ZbieraneDane />);

    expect(container.textContent).toContain(
      'usuwa trwale konto, imię, barek, ustawienia drinków i wybrany drink',
    );
  });

  it('„Źródła danych”: licencjonowane widać od razu, pozostałe w rozwijanej liście', () => {
    const { container } = render(
      <ZrodlaDanych
        zrodla={[
          {
            klucz: 'z-licencja',
            nazwa: 'Baza próbna',
            adres: 'https://baza.test',
            uzycie: 'zdjęcia',
            licencja: { opis: 'CC BY-SA 3.0', adres: 'https://baza.test/licencja' },
          },
          { klucz: 'inne', nazwa: 'Sklep próbny', adres: 'https://sklep.test', uzycie: 'dane' },
        ]}
      />,
    );
    const zwiniete = container.querySelector('details')!;

    expect(screen.getByRole('link', { name: 'Baza próbna' }).closest('details')).toBeNull();
    expect(screen.getByRole('link', { name: 'Warunki licencji Baza próbna' }).getAttribute('href')).toBe(
      'https://baza.test/licencja',
    );
    expect(container.textContent).toContain('Licencja: CC BY-SA 3.0.');
    expect(zwiniete.querySelector('summary')!.textContent).toBe('Pozostałe źródła (1)');
    expect(zwiniete.textContent).toContain('Sklep próbny');
    expect(screen.getByRole('link', { name: 'Baza próbna' }).getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('bez listy pokazuje komunikat zamiast psuć ekran', () => {
    render(<ZrodlaDanych zrodla={null} />);

    expect(screen.getByText('Nie udało się wczytać listy źródeł.')).toBeTruthy();
  });
});
