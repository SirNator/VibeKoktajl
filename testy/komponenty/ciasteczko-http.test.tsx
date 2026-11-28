// @vitest-environment-options { "url": "http://192.168.0.10:3000/" }
// MVP-Z1: po „http://” w sieci domowej ciasteczko sesji nie ma „Secure”, więc przeglądarka je
// przyjmuje i logowanie działa. Prawdziwa biblioteka logowania, usługę udaje atrapa.
import { describe, expect, it } from 'vitest';
import { zalogujIOdczytajZapisy } from './ciasteczko-pomoc.ts';

describe('ciasteczko sesji po zalogowaniu pod „http://”', () => {
  it('nie ma „Secure” i zostaje w przeglądarce', async () => {
    expect(window.location.protocol).toBe('http:');

    const zapisy = await zalogujIOdczytajZapisy();

    expect(zapisy.length).toBeGreaterThan(0);
    expect(zapisy.some((zapis) => /;\s*secure/i.test(zapis))).toBe(false);
    expect(document.cookie).toContain('sb-usluga-auth-token=');
  });
});
