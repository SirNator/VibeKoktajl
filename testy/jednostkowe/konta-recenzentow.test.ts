// Konta recenzentów: sprawdzenie nicków i haseł z .env (bez bazy). Wartości są zmyślone.
import { describe, expect, it } from 'vitest';
import { kontaRecenzentow } from '../../skrypty/konta-recenzentow/dane.ts';

const poprawne = {
  RECENZENT_1_NICK: 'Recenzent_X',
  RECENZENT_1_HASLO: 'zmyslone1haslo',
  RECENZENT_2_NICK: 'recenzent_y',
  RECENZENT_2_HASLO: 'zmyslone2haslo',
};

describe('konta recenzentów', () => {
  it('przyjmuje poprawne dane i zamienia nick na małe litery, jak aplikacja', () => {
    const wynik = kontaRecenzentow(poprawne);
    expect(wynik).toEqual({
      ok: true,
      konta: [
        { numer: 1, nick: 'recenzent_x', haslo: 'zmyslone1haslo' },
        { numer: 2, nick: 'recenzent_y', haslo: 'zmyslone2haslo' },
      ],
    });
  });

  it.each(['tester_a', 'TESTER_B', 'demo_film'])('odrzuca nick %s, żeby nie wyczyścić cudzego barku', (nick) => {
    const wynik = kontaRecenzentow({ ...poprawne, RECENZENT_2_NICK: nick });
    expect(wynik.ok).toBe(false);
  });

  it('odrzuca nick z polskim znakiem i za krótkie hasło', () => {
    const wynik = kontaRecenzentow({ ...poprawne, RECENZENT_1_NICK: 'Łukasz', RECENZENT_1_HASLO: 'krotkie' });
    expect(wynik.ok).toBe(false);
    if (!wynik.ok) expect(wynik.bledy).toHaveLength(2);
  });

  it('odrzuca ten sam nick (bez względu na wielkość liter) i to samo hasło na obu kontach', () => {
    const wynik = kontaRecenzentow({
      ...poprawne,
      RECENZENT_2_NICK: 'RECENZENT_X',
      RECENZENT_2_HASLO: poprawne.RECENZENT_1_HASLO,
    });
    expect(wynik.ok).toBe(false);
    if (!wynik.ok) expect(wynik.bledy).toHaveLength(2);
  });

  it('komunikaty nie zawierają wpisanych nicków ani haseł', () => {
    const wynik = kontaRecenzentow({
      RECENZENT_1_NICK: 'zly nick!',
      RECENZENT_1_HASLO: 'tajne1',
      RECENZENT_2_NICK: 'tester_a',
      RECENZENT_2_HASLO: 'tajne2',
    });
    expect(wynik.ok).toBe(false);
    const tekst = JSON.stringify(wynik);
    for (const wartosc of ['zly nick!', 'tajne1', 'tester_a', 'tajne2']) expect(tekst).not.toContain(wartosc);
  });
});
