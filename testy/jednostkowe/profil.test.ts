// F02: reguły imienia i komunikaty. Bez sieci: bazę udaje podstawione „fetch”.
import { createClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { odczytajImie, zapiszImie } from '../../src/dane/profil.ts';
import { bladImienia } from '../../src/domena/profil.ts';

const emoji = (ile: number) => '🍋'.repeat(ile);

function klient(pobierz: typeof fetch) {
  return createClient('http://usluga.test', 'sb_publishable_zmyslony', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: pobierz },
  });
}

const odpowiada = (status: number, tresc: unknown) =>
  vi.fn<typeof fetch>(async () => new Response(JSON.stringify(tresc), { status }));

describe('F02-KA2 i KA3: reguły imienia w formularzu', () => {
  it.each([
    ['puste', ''],
    ['same spacje', '    '],
    ['same spacje nierozdzielające', ' 　'],
  ])('odrzuca: %s', (_opis, imie) => {
    expect(bladImienia(imie)).toBe('Wpisz imię.');
  });

  it.each([
    ['1 znak', 'A'],
    ['30 znaków', 'a'.repeat(30)],
    ['30 znaków i spacje na brzegach', `  ${'a'.repeat(30)}  `],
    ['30 emoji', emoji(30)],
    ['inny alfabet', 'Ольга 佳'],
  ])('przyjmuje: %s', (_opis, imie) => {
    expect(bladImienia(imie)).toBeUndefined();
  });

  it.each([
    ['31 znaków', 'a'.repeat(31)],
    ['31 emoji', emoji(31)],
  ])('odrzuca za długie: %s', (_opis, imie) => {
    expect(bladImienia(imie)).toBe('Imię może mieć najwyżej 30 znaków.');
  });
});

describe('zapis imienia', () => {
  it('przy błędzie w formularzu nic nie wysyła', async () => {
    const pobierz = odpowiada(200, {});
    expect(await zapiszImie(klient(pobierz), '   ')).toEqual({ ok: false, blad: 'Wpisz imię.' });
    expect(pobierz).not.toHaveBeenCalled();
  });

  it('wysyła przycięte imię w treści zapytania, nie w adresie, i bez identyfikatora konta', async () => {
    const pobierz = odpowiada(201, { imie: 'Ania' });

    expect(await zapiszImie(klient(pobierz), '  Ania  ')).toEqual({ ok: true, imie: 'Ania' });

    const [adres, opcje] = pobierz.mock.calls[0];
    expect(decodeURIComponent(String(adres))).not.toContain('Ania');
    expect(JSON.parse(String(opcje?.body))).toEqual({ imie: 'Ania' });
  });

  it('błąd zapisu daje komunikat z karty, bez treści błędu i bez imienia', async () => {
    const pobierz = odpowiada(400, { code: '23514', message: 'szczegóły z bazy: Ania' });
    expect(await zapiszImie(klient(pobierz), 'Ania')).toEqual({
      ok: false,
      blad: 'Nie udało się zapisać imienia. Spróbuj ponownie',
    });
  });

  it('brak sieci', async () => {
    const supabase = klient(() => Promise.reject(new TypeError('fetch failed')));
    expect(await zapiszImie(supabase, 'Ania')).toEqual({
      ok: false,
      blad: 'Brak połączenia z internetem. VibeKoktajl działa online.',
    });
  });
});

describe('odczyt imienia', () => {
  it('brak profilu to nie błąd', async () => {
    expect(await odczytajImie(klient(odpowiada(200, [])))).toEqual({ ok: true, imie: null });
  });

  it('zwraca zapisane imię', async () => {
    expect(await odczytajImie(klient(odpowiada(200, [{ imie: 'Ania' }])))).toEqual({ ok: true, imie: 'Ania' });
  });

  it('błąd odczytu nie udaje braku profilu', async () => {
    expect(await odczytajImie(klient(odpowiada(401, { code: 'x' })))).toEqual({ ok: false });
  });
});
