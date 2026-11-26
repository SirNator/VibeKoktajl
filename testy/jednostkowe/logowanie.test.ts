import { describe, expect, it } from 'vitest';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { problemyUstawienLogowania } from '../../src/domena/ustawienia-logowania.ts';

describe('adres techniczny z nicku', () => {
  it('zamienia na małe litery i obcina spacje', () => {
    expect(adresTechniczny('  Tester_A ')).toBe('tester_a@vibekoktajl.invalid');
  });

  it.each(['ab', 'a'.repeat(21), 'zażółć', 'ala@dom.pl', 'dwa słowa'])('odrzuca „%s”', (nick) => {
    expect(() => adresTechniczny(nick)).toThrow('Niepoprawny format nicku');
  });
});

describe('ustawienia logowania', () => {
  const POPRAWNE = {
    external: { email: true, phone: false, google: false, anonymous_users: false },
    disable_signup: false,
    mailer_autoconfirm: true,
  };

  it('nie zgłasza nic przy oczekiwanych ustawieniach', () => {
    expect(problemyUstawienLogowania(POPRAWNE)).toEqual([]);
  });

  it('wskazuje dodatkowe metody i potwierdzanie e-maila', () => {
    const problemy = problemyUstawienLogowania({
      ...POPRAWNE,
      external: { ...POPRAWNE.external, anonymous_users: true, google: true },
      mailer_autoconfirm: false,
    });
    expect(problemy).toHaveLength(3);
    expect(problemy.join(' ')).toContain('anonymous_users');
    expect(problemy.join(' ')).toContain('google');
  });

  it('pustą odpowiedź traktuje jako błędne ustawienia', () => {
    expect(problemyUstawienLogowania({}).length).toBeGreaterThan(0);
  });
});
