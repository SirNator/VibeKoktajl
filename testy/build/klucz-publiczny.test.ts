// N3: klucz publiczny trafia do przeglądarki, więc zły klucz w tej zmiennej przerywa budowanie.
// Klucze w teście są zmyślone.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const KATALOG = fileURLToPath(new URL('../../', import.meta.url));

describe('budowanie z niedozwolonym kluczem w publicznej zmiennej', () => {
  it.each([
    ['klucz z pełnymi uprawnieniami', 'sb_secret_ZMYSLONY_KLUCZ_TESTU'],
    ['stary format klucza', 'eyJZMYSLONY.eyJyb2xlIjoic2VydmljZV9yb2xlIn0.x'],
  ])('zostaje przerwane: %s', (_opis, klucz) => {
    const wynik = spawnSync(process.execPath, [join(KATALOG, 'node_modules/next/dist/bin/next'), 'build'], {
      cwd: KATALOG,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        NEXT_TELEMETRY_DISABLED: '1',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: klucz,
      },
      encoding: 'utf8',
      timeout: 240_000,
    });
    const komunikaty = `${wynik.stdout}\n${wynik.stderr}`;

    expect(wynik.status).not.toBe(0);
    expect(komunikaty).toContain('Publiczna zmienna ma niedozwolony klucz: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(komunikaty.includes(klucz)).toBe(false);
  });
});
