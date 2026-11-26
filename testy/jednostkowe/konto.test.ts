// F01: reguły nicku i hasła oraz komunikaty. Bez sieci: usługę logowania udaje podstawione „fetch”.
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { wyloguj, zaloguj, zarejestruj } from '../../src/dane/konto.ts';
import {
  KOMUNIKATY,
  bladZUslugi,
  bledyLogowania,
  bledyRejestracji,
  nickZAdresu,
  poprawnyNick,
} from '../../src/domena/konto.ts';
import { pojedynczo } from '../../src/domena/pojedynczo.ts';

const HASLO = 'osiemzn8';
const dane = (zmiany: Partial<{ nick: string; haslo: string; powtorzenie: string }> = {}) => ({
  nick: 'nowy_tester',
  haslo: HASLO,
  powtorzenie: HASLO,
  ...zmiany,
});

/** Klient z podstawioną odpowiedzią usługi. */
function klientZOdpowiedzia(status: number, tresc: object) {
  const pobierz = vi.fn(async () => new Response(JSON.stringify(tresc), { status }));
  const supabase = createClient('http://usluga.test', 'sb_publishable_zmyslony', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: pobierz as unknown as typeof fetch },
  });
  return { supabase, pobierz };
}

const blad = (status: number, kod: string) => klientZOdpowiedzia(status, { code: status, error_code: kod, msg: 'x' });

describe('F01-KA2: nick', () => {
  it.each([
    ['2 znaki', 'ab'],
    ['21 znaków', 'a'.repeat(21)],
    ['polska litera', 'michał'],
    ['spacja w środku', 'nowy tester'],
    ['myślnik', 'nowy-tester'],
    ['obcy znak, który po zmianie na małe litery wygląda jak łaciński', '\u212Aelvin'],
    ['same spacje', '    '],
  ])('odrzuca: %s', (_opis, nick) => {
    expect(poprawnyNick(nick)).toBeNull();
    expect(bledyRejestracji(dane({ nick }))).toEqual({ nick: KOMUNIKATY.zlyNick });
  });

  it.each([
    ['3 znaki', 'abc'],
    ['20 znaków', 'a'.repeat(20)],
    ['cyfry i podkreślenie', 'ania_88'],
  ])('przyjmuje: %s', (_opis, nick) => {
    expect(bledyRejestracji(dane({ nick }))).toEqual({});
  });

  it('usuwa spacje z brzegów przed sprawdzeniem i zamienia na małe litery', () => {
    expect(poprawnyNick('  Nowy_Tester  ')).toBe('nowy_tester');
    expect(poprawnyNick(` ${'a'.repeat(20)} `)).toBe('a'.repeat(20));
  });

  it('nick zalogowanego bierze z technicznego adresu', () => {
    expect(nickZAdresu('ania_88@vibekoktajl.invalid')).toBe('ania_88');
    expect(nickZAdresu('ktos@example.com')).toBe('');
    expect(nickZAdresu(undefined)).toBe('');
  });
});

describe('F01-KA4: hasło', () => {
  it('odrzuca 7 znaków, przyjmuje 8', () => {
    expect(bledyRejestracji(dane({ haslo: 'siedem7', powtorzenie: 'siedem7' }))).toEqual({
      haslo: KOMUNIKATY.krotkieHaslo,
    });
    expect(bledyRejestracji(dane())).toEqual({});
  });

  it('liczy znaki, a nie bajty ani połówki emoji', () => {
    const emoji = '🍋'.repeat(7);
    expect(bledyRejestracji(dane({ haslo: emoji, powtorzenie: emoji })).haslo).toBe(KOMUNIKATY.krotkieHaslo);
    const polskie = 'ą'.repeat(8);
    expect(bledyRejestracji(dane({ haslo: polskie, powtorzenie: polskie }))).toEqual({});
  });

  it('odrzuca hasło dłuższe, niż przyjmuje usługa', () => {
    const najdluzsze = 'a'.repeat(72);
    expect(bledyRejestracji(dane({ haslo: najdluzsze, powtorzenie: najdluzsze }))).toEqual({});
    const dlugie = 'a'.repeat(73);
    expect(bledyRejestracji(dane({ haslo: dlugie, powtorzenie: dlugie })).haslo).toBe(KOMUNIKATY.dlugieHaslo);
  });

  it('odrzuca różne powtórzenie', () => {
    expect(bledyRejestracji(dane({ powtorzenie: `${HASLO}x` }))).toEqual({ powtorzenie: KOMUNIKATY.rozneHasla });
  });

  it('przy błędach w formularzu nic nie wysyła', async () => {
    const { supabase, pobierz } = blad(500, 'x');
    const wynik = await zarejestruj(supabase, dane({ haslo: 'krotkie', powtorzenie: 'inne' }));
    expect(wynik.ok).toBe(false);
    expect(pobierz).not.toHaveBeenCalled();
  });
});

describe('komunikaty z usługi', () => {
  it('F01-KA3: zajęty nick', async () => {
    const { supabase } = blad(422, 'user_already_exists');
    expect(await zarejestruj(supabase, dane())).toEqual({
      ok: false,
      bledy: { nick: 'Ten nick jest już zajęty' },
    });
  });

  it('F01-KA5: złe hasło daje jeden ogólny komunikat', async () => {
    const { supabase } = blad(400, 'invalid_credentials');
    expect(await zaloguj(supabase, dane())).toEqual({
      ok: false,
      bledy: { formularz: 'Nieprawidłowy nick lub hasło' },
    });
  });

  it('F01-KA5: nick spoza reguły daje ten sam komunikat bez wysyłania hasła', async () => {
    const { supabase, pobierz } = blad(400, 'invalid_credentials');
    expect(await zaloguj(supabase, dane({ nick: 'michał' }))).toEqual({
      ok: false,
      bledy: { formularz: KOMUNIKATY.zleLogowanie },
    });
    expect(pobierz).not.toHaveBeenCalled();
  });

  it('puste pola przy logowaniu', () => {
    expect(bledyLogowania({ nick: ' ', haslo: '' })).toEqual({
      nick: KOMUNIKATY.brakNicku,
      haslo: KOMUNIKATY.brakHasla,
    });
  });

  it('zbyt wiele prób', async () => {
    const { supabase } = blad(429, 'over_request_rate_limit');
    expect(await zaloguj(supabase, dane())).toEqual({
      ok: false,
      bledy: { formularz: 'Zbyt wiele prób. Spróbuj za chwilę.' },
    });
  });

  it('nieznany błąd nie pokazuje treści z usługi', () => {
    expect(bladZUslugi({ status: 500, code: 'unexpected_failure' })).toEqual({
      formularz: KOMUNIKATY.nieUdaloSie,
    });
  });

  it.each([
    ['rejestracja', zarejestruj],
    ['logowanie', zaloguj],
  ])('brak sieci: %s', async (_opis, akcja) => {
    const supabase = createClient('http://usluga.test', 'sb_publishable_zmyslony', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: () => Promise.reject(new TypeError('fetch failed')) },
    });
    expect(await akcja(supabase, dane())).toEqual({
      ok: false,
      bledy: { formularz: 'Brak połączenia z internetem. VibeKoktajl działa online.' },
    });
  });

  it('żaden komunikat nie zawiera wpisanego nicku ani hasła', async () => {
    const { supabase } = blad(422, 'cos_nowego');
    const wyniki = [await zarejestruj(supabase, dane()), await zaloguj(supabase, dane())];
    expect(JSON.stringify(wyniki)).not.toContain('nowy_tester');
    expect(JSON.stringify(wyniki)).not.toContain(HASLO);
  });

  it('wylogowanie bez sieci nie kończy się błędem', async () => {
    const supabase = createClient('http://usluga.test', 'sb_publishable_zmyslony', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: () => Promise.reject(new TypeError('fetch failed')) },
    });
    await expect(wyloguj(supabase)).resolves.toBeUndefined();
  });
});

describe('podwójne kliknięcie', () => {
  it('druga akcja w trakcie pierwszej jest pomijana, po zakończeniu znów działa', async () => {
    const raz = pojedynczo();
    let zakoncz!: () => void;
    const akcja = vi.fn(() => new Promise<void>((gotowe) => (zakoncz = gotowe)));

    const pierwsza = raz(akcja);
    expect(await raz(akcja)).toBe(false);
    expect(akcja).toHaveBeenCalledTimes(1);

    zakoncz();
    expect(await pierwsza).toBe(true);
    const trzecia = raz(akcja);
    zakoncz();
    expect(await trzecia).toBe(true);
    expect(akcja).toHaveBeenCalledTimes(2);
  });

  it('po błędzie można spróbować ponownie', async () => {
    const raz = pojedynczo();
    await expect(raz(() => Promise.reject(new Error('x')))).rejects.toThrow();
    expect(await raz(async () => {})).toBe(true);
  });
});
