// MVP-Z2: polecenie właściciela do zmiany zapomnianego hasła. Usługę udają atrapy: bez sieci
// i bez pliku .env. Konta i hasła są zmyślone.
import { PassThrough } from 'node:stream';
import type { SupabaseClient } from '@supabase/supabase-js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pytaniaWTerminalu } from '../../skrypty/haslo/terminal.ts';
import { KOMUNIKATY_ZMIANY, zmienHaslo, type Pytanie } from '../../skrypty/haslo/zmien.ts';
import { BladSkryptu } from '../../skrypty/wspolne.ts';

const NICK = 'tester_a';
const HASLO = 'zmyslone-nowe-haslo';

const listUsers = vi.fn();
const updateUserById = vi.fn();
const admin = { auth: { admin: { listUsers, updateUserById } } } as unknown as SupabaseClient;

beforeEach(() => {
  vi.resetAllMocks();
  listUsers.mockResolvedValue({
    data: {
      users: [
        { id: 'konto-a', email: 'tester_a@vibekoktajl.invalid' },
        { id: 'konto-b', email: 'tester_b@vibekoktajl.invalid' },
      ],
    },
    error: null,
  });
  updateUserById.mockResolvedValue({ error: null });
});

/** Odpowiedzi wpisywane po kolei oraz zadane pytania. */
function rozmowa(...odpowiedzi: string[]) {
  const pytania: { tresc: string; ukryte: boolean }[] = [];
  const zapytaj: Pytanie = async (tresc, ukryte = false) => {
    pytania.push({ tresc, ukryte });
    const odpowiedz = odpowiedzi.shift();
    if (odpowiedz === undefined) throw new Error('Więcej pytań, niż przewidział test');
    return odpowiedz;
  };
  return { zapytaj, pytania };
}

async function komunikatBledu(obietnica: Promise<unknown>): Promise<string> {
  const blad = await obietnica.then(
    () => null,
    (b: unknown) => b,
  );
  expect(blad).toBeInstanceOf(BladSkryptu);
  return (blad as BladSkryptu).message;
}

describe('udana zmiana', () => {
  it('zmienia hasło tylko wskazanemu kontu', async () => {
    const { zapytaj } = rozmowa(NICK, HASLO, HASLO, 'TAK');

    await expect(zmienHaslo(admin, 'dev', zapytaj)).resolves.toBe(KOMUNIKATY_ZMIANY.zmienione);

    expect(updateUserById).toHaveBeenCalledExactlyOnceWith('konto-a', { password: HASLO });
  });

  it('o hasło pyta dwa razy bez pokazywania go, a pytania nie powtarzają nicku', async () => {
    const { zapytaj, pytania } = rozmowa(NICK, HASLO, HASLO, 'TAK');

    await zmienHaslo(admin, 'dev', zapytaj);

    expect(pytania.map((p) => p.ukryte)).toEqual([false, true, true, false]);
    expect(pytania.map((p) => p.tresc).join('')).not.toContain(NICK);
  });

  it('wielkość liter i spacje przy nicku nie mają znaczenia, a hasło idzie dokładnie jak wpisane', async () => {
    const zeSpacjami = ` ${HASLO} `;
    const { zapytaj } = rozmowa('  Tester_B ', zeSpacjami, zeSpacjami, 'tak');

    await zmienHaslo(admin, 'dev', zapytaj);

    expect(updateUserById).toHaveBeenCalledExactlyOnceWith('konto-b', { password: zeSpacjami });
  });

  it('znajduje konto z dalszej strony listy', async () => {
    const pelna = Array.from({ length: 200 }, (_, i) => ({ id: `inne-${i}`, email: `inne${i}@vibekoktajl.invalid` }));
    listUsers.mockResolvedValueOnce({ data: { users: pelna }, error: null });
    const { zapytaj } = rozmowa(NICK, HASLO, HASLO, 'TAK');

    await zmienHaslo(admin, 'dev', zapytaj);

    expect(listUsers).toHaveBeenCalledTimes(2);
    expect(updateUserById).toHaveBeenCalledExactlyOnceWith('konto-a', { password: HASLO });
  });
});

describe('kiedy hasło zostaje bez zmian', () => {
  it.each([
    ['nick spoza reguły', ['x!'], 'Nick: od 3 do 20 znaków'],
    ['konta nie ma', ['nie_ma_mnie'], KOMUNIKATY_ZMIANY.brakKonta],
    ['za krótkie hasło', [NICK, 'siedem7', 'siedem7'], 'co najmniej 8 znaków'],
    ['za długie hasło', [NICK, 'a'.repeat(73), 'a'.repeat(73)], 'za długie'],
    ['różne hasła', [NICK, HASLO, `${HASLO}x`], 'Hasła nie są takie same.'],
    ['brak potwierdzenia', [NICK, HASLO, HASLO, ''], KOMUNIKATY_ZMIANY.bezPotwierdzenia],
  ])('%s', async (_opis, odpowiedzi, oczekiwany) => {
    const { zapytaj } = rozmowa(...odpowiedzi);

    const komunikat = await komunikatBledu(zmienHaslo(admin, 'dev', zapytaj));

    expect(komunikat).toContain(oczekiwany);
    for (const wpisane of odpowiedzi.filter((o) => o.length > 3)) expect(komunikat).not.toContain(wpisane);
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it.each(['TAK', 'produkcja'])('na produkcji nie wystarczy „%s”', async (odpowiedz) => {
    const { zapytaj } = rozmowa(NICK, HASLO, HASLO, odpowiedz);

    await komunikatBledu(zmienHaslo(admin, 'prod', zapytaj));

    expect(updateUserById).not.toHaveBeenCalled();
  });

  it('na produkcji słowo „PRODUKCJA” potwierdza', async () => {
    const { zapytaj } = rozmowa(NICK, HASLO, HASLO, 'PRODUKCJA');

    await zmienHaslo(admin, 'prod', zapytaj);

    expect(updateUserById).toHaveBeenCalledOnce();
  });
});

describe('błędy usługi', () => {
  const TRESC_USLUGI = 'szczegóły z nickiem tester_a';

  it.each([
    ['odrzucone hasło', { status: 422, code: 'weak_password' }, KOMUNIKATY_ZMIANY.odrzucone],
    ['brak połączenia', { status: 0 }, KOMUNIKATY_ZMIANY.niepewne],
    ['inny błąd', { status: 500, code: 'unexpected_failure' }, 'unexpected_failure'],
  ])('%s: komunikat bez treści usługi, nicku i hasła', async (_opis, blad, oczekiwany) => {
    updateUserById.mockResolvedValue({ error: { ...blad, message: TRESC_USLUGI } });
    const { zapytaj } = rozmowa(NICK, HASLO, HASLO, 'TAK');

    const komunikat = await komunikatBledu(zmienHaslo(admin, 'dev', zapytaj));

    expect(komunikat).toContain(oczekiwany);
    expect(komunikat).not.toContain(NICK);
    expect(komunikat).not.toContain(HASLO);
  });

  it('nieudany odczyt listy kont przerywa przed pytaniem o hasło', async () => {
    listUsers.mockResolvedValue({ data: null, error: { status: 500, code: 'unexpected_failure' } });
    const { zapytaj, pytania } = rozmowa(NICK);

    const komunikat = await komunikatBledu(zmienHaslo(admin, 'dev', zapytaj));

    expect(komunikat).not.toContain(NICK);
    expect(pytania).toHaveLength(1);
  });
});

describe('pytania w terminalu', () => {
  function terminal() {
    const wejscie = new PassThrough();
    const wyjscie = new PassThrough();
    let ekran = '';
    wyjscie.on('data', (kawalek) => (ekran += String(kawalek)));
    return { wejscie, zapytaj: pytaniaWTerminalu(wejscie, wyjscie), ekran: () => ekran };
  }

  it('zwykłą odpowiedź widać na ekranie', async () => {
    const { wejscie, zapytaj, ekran } = terminal();

    const odpowiedz = zapytaj('Nick konta: ');
    wejscie.write(`${NICK}\r`);

    await expect(odpowiedz).resolves.toBe(NICK);
    expect(ekran()).toContain('Nick konta: ');
    expect(ekran()).toContain(NICK);
  });

  it('hasła nie widać, także po poprawce klawiszem Backspace', async () => {
    const { wejscie, zapytaj, ekran } = terminal();

    const odpowiedz = zapytaj('Nowe hasło: ', true);
    for (const znak of `${HASLO}x\u007f\r`) wejscie.write(znak);

    await expect(odpowiedz).resolves.toBe(HASLO);
    expect(ekran()).toBe('Nowe hasło: \n');
  });

  it('Ctrl+C przerywa i niczego nie pokazuje', async () => {
    const { wejscie, zapytaj, ekran } = terminal();

    const odpowiedz = zapytaj('Nowe hasło: ', true);
    wejscie.write('tajne');
    wejscie.write('\u0003');

    await expect(odpowiedz).rejects.toThrow('Przerwano');
    expect(ekran()).not.toContain('tajne');
  });
});
