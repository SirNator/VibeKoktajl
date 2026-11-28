// @vitest-environment-options { "url": "https://aplikacja.test/" }
// MVP-Z1: logowanie w przeglądarce pod adresem „https://” zapisuje ciasteczko sesji z „Secure”.
// Prawdziwa biblioteka logowania, usługę udaje atrapa: bez sieci i bez pliku .env.
import { describe, expect, it } from 'vitest';
import { zalogujIOdczytajZapisy } from './ciasteczko-pomoc.ts';

describe('ciasteczko sesji po zalogowaniu pod „https://”', () => {
  it('ma „Secure”', async () => {
    expect(window.location.protocol).toBe('https:');

    const zapisy = await zalogujIOdczytajZapisy();

    expect(zapisy.length).toBeGreaterThan(0);
    expect(zapisy.every((zapis) => zapis.split('; ').includes('Secure'))).toBe(true);
  });
});
