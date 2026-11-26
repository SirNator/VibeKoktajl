import { describe, expect, it, vi } from 'vitest';
import { komunikatStartowy } from '../../src/dane/stan-startowy.ts';
import { sprawdzPolaczenie } from '../../src/dane/polaczenie.ts';
import { brakujaceZmienne } from '../../src/domena/konfiguracja.ts';

const POPRAWNE = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://przyklad.invalid',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_przyklad',
};

describe('brak ustawień', () => {
  it('zgłasza zmienne puste, ze spacjami i nieobecne', () => {
    expect(brakujaceZmienne({ A: 'x', B: '', C: '  ' }, ['A', 'B', 'C', 'D'])).toEqual(['B', 'C', 'D']);
  });

  it('pokazuje nazwę brakującej zmiennej i nie łączy się z bazą', async () => {
    const polacz = vi.fn();
    const komunikat = await komunikatStartowy(
      { ...POPRAWNE, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: '' },
      polacz,
    );
    expect(komunikat).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(komunikat).not.toContain(POPRAWNE.NEXT_PUBLIC_SUPABASE_URL);
    expect(polacz).not.toHaveBeenCalled();
  });

  it('nie łączy się, gdy klucz secret trafił do publicznej zmiennej, i nie pokazuje go', async () => {
    const polacz = vi.fn();
    const komunikat = await komunikatStartowy(
      { ...POPRAWNE, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_przyklad' },
      polacz,
    );
    expect(komunikat).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(komunikat).not.toContain('sb_secret_przyklad');
    expect(polacz).not.toHaveBeenCalled();
  });

  // Zmyślone wartości: stary klucz service_role ma format JWT (trzy części oddzielone kropkami).
  const STARY_KLUCZ = `zmyslony.${Buffer.from('{"role":"service_role"}').toString('base64url')}.podpis`;

  it.each([
    ['stary klucz service_role (JWT)', STARY_KLUCZ],
    ['nieznany format', 'zmyslona-wartosc'],
  ])('jako klucz publiczny nie przyjmuje: %s, i nie pokazuje wartości', async (_opis, wartosc) => {
    const polacz = vi.fn();
    const komunikat = await komunikatStartowy(
      { ...POPRAWNE, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: wartosc },
      polacz,
    );
    expect(komunikat).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(komunikat).not.toContain(wartosc);
    expect(polacz).not.toHaveBeenCalled();
  });
});

describe('połączenie z bazą', () => {
  it('przy błędnych kluczach pokazuje ogólny komunikat bez szczegółów', async () => {
    await expect(komunikatStartowy(POPRAWNE, async () => false)).resolves.toBe(
      'Nie można połączyć się z bazą danych',
    );
  });

  it('przy działającym połączeniu nie pokazuje komunikatu', async () => {
    await expect(komunikatStartowy(POPRAWNE, async () => true)).resolves.toBeNull();
  });

  it('wysyła klucz publiczny w nagłówku, nie w adresie', async () => {
    const pobierz = vi.fn<typeof fetch>(async () => new Response('{}', { status: 200 }));
    await expect(sprawdzPolaczenie('https://przyklad.invalid', 'klucz', pobierz)).resolves.toBe(true);
    const [adres, opcje] = pobierz.mock.calls[0];
    expect(String(adres)).toBe('https://przyklad.invalid/auth/v1/settings');
    expect(opcje?.headers).toEqual({ apikey: 'klucz' });
  });

  it.each([
    ['odmowa usługi', async () => new Response('{}', { status: 401 })],
    [
      'brak sieci',
      async (): Promise<Response> => {
        throw new TypeError('fetch failed');
      },
    ],
  ])('zwraca fałsz: %s', async (_opis, pobierz) => {
    await expect(sprawdzPolaczenie('https://przyklad.invalid', 'klucz', pobierz)).resolves.toBe(false);
  });

  it('zwraca fałsz dla niepoprawnego adresu', async () => {
    await expect(sprawdzPolaczenie('to nie jest adres', 'klucz', vi.fn())).resolves.toBe(false);
  });
});
