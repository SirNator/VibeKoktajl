// F00-KA6 (N3): w tym, co trafia do przeglądarki, nie ma klucza z pełnymi uprawnieniami.
// Dodatkowo: fonty są w aplikacji, bez odwołań do serwerów Google.
// Test porównuje wartości w pamięci i nigdy ich nie wypisuje.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { beforeAll, describe, expect, it } from 'vitest';

const KATALOG = fileURLToPath(new URL('../../', import.meta.url));
// Zmyślony klucz podstawiony na czas budowania: gdyby kod przeniósł klucz do przeglądarki, tu go widać.
const KLUCZ_KONTROLNY = 'sb_secret_KLUCZ_KONTROLNY_TESTU_N3';
// Szukamy klucza, nie samego przedrostka: biblioteka Supabase w przeglądarce zawiera napis
// „sb_secret_”, żeby rozpoznawać rodzaj klucza (zmiana za zgodą właściciela, F01).
const WZOR_KLUCZA = /sb_secret_[A-Za-z0-9_-]{8,}/;

let pliki: { sciezka: string; tresc: string }[] = [];

function wszystkiePliki(katalog: string): string[] {
  if (!existsSync(katalog)) return [];
  return readdirSync(katalog, { recursive: true, withFileTypes: true })
    .filter((wpis) => wpis.isFile())
    .map((wpis) => join(wpis.parentPath, wpis.name));
}

const plikiZawierajace = (szukane: string) =>
  pliki.filter((plik) => plik.tresc.includes(szukane)).map((plik) => plik.sciezka);

function prawdziwyKluczZEnv(): string | undefined {
  const sciezka = join(KATALOG, '.env');
  if (!existsSync(sciezka)) return undefined;
  return parseEnv(readFileSync(sciezka, 'utf8')).SUPABASE_SECRET_KEY?.trim() || undefined;
}

beforeAll(() => {
  execFileSync(process.execPath, [join(KATALOG, 'node_modules/next/dist/bin/next'), 'build'], {
    cwd: KATALOG,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      NEXT_TELEMETRY_DISABLED: '1',
      SUPABASE_SECRET_KEY: KLUCZ_KONTROLNY,
    },
    stdio: 'pipe',
  });
  pliki = [...wszystkiePliki(join(KATALOG, '.next/static')), ...wszystkiePliki(join(KATALOG, 'public'))].map(
    (sciezka) => ({ sciezka, tresc: readFileSync(sciezka, 'utf8') }),
  );
});

describe('kod wysyłany do przeglądarki', () => {
  it('został zbudowany i przeszukany (kontrola, że test patrzy we właściwe miejsce)', () => {
    expect(pliki.length).toBeGreaterThan(0);
    expect(plikiZawierajace('EB Garamond').length).toBeGreaterThan(0);
  });

  it('wzór klucza rozpoznaje klucz, a nie sam przedrostek (kontrola)', () => {
    expect(WZOR_KLUCZA.test(`x="${KLUCZ_KONTROLNY}"`)).toBe(true);
    expect(WZOR_KLUCZA.test('e.startsWith("sb_secret_")')).toBe(false);
  });

  it('nie zawiera klucza z pełnymi uprawnieniami', () => {
    expect(pliki.filter((plik) => WZOR_KLUCZA.test(plik.tresc)).map((plik) => plik.sciezka)).toEqual([]);
    expect(plikiZawierajace('SUPABASE_SECRET_KEY')).toEqual([]);
    const prawdziwy = prawdziwyKluczZEnv();
    if (prawdziwy) expect(plikiZawierajace(prawdziwy).length).toBe(0);
  });

  // F00-Z-05 i BR-Z6: do przeglądarki trafiają też strony przygotowane z góry, ich dane
  // (.html, .rsc) i gotowe odpowiedzi tras (.body, np. opis aplikacji i ikony).
  it('strony i odpowiedzi przygotowane przy budowaniu też nie zawierają klucza', () => {
    const strony = wszystkiePliki(join(KATALOG, '.next/server/app'))
      .filter((sciezka) => /\.(html|rsc|body)$/.test(sciezka))
      .map((sciezka) => ({ sciezka, tresc: readFileSync(sciezka, 'utf8') }));
    expect(strony.some((strona) => strona.sciezka.endsWith('dane.html'))).toBe(true);
    expect(strony.some((strona) => strona.sciezka.endsWith('.rsc'))).toBe(true);
    expect(strony.some((strona) => strona.sciezka.endsWith('manifest.webmanifest.body'))).toBe(true);

    const prawdziwy = prawdziwyKluczZEnv();
    const zKluczem = strony.filter(
      ({ tresc }) =>
        WZOR_KLUCZA.test(tresc) || tresc.includes('SUPABASE_SECRET_KEY') || Boolean(prawdziwy && tresc.includes(prawdziwy)),
    );
    expect(zKluczem.map((strona) => strona.sciezka)).toEqual([]);
  });

  // F13-KA1 i KA5, na wyniku tego samego budowania.
  it('strony wskazują opis aplikacji, ikonę iPhone’a i ekran startowy', () => {
    const strona = readFileSync(join(KATALOG, '.next/server/app/dane.html'), 'utf8');
    expect(strona).toContain('<link rel="manifest" href="/manifest.webmanifest"');
    expect(strona).toMatch(/<link rel="apple-touch-icon" href="\/apple-icon\.png[^"]*"[^>]*sizes="180x180"/);
    expect(strona).toContain('<meta name="apple-mobile-web-app-capable" content="yes"');
    expect(strona).toContain('<meta name="apple-mobile-web-app-title" content="VibeKoktajl"');
    expect(strona).toContain('<meta name="theme-color" content="#000000"');
    expect(strona).toMatch(/<link href="\/ikony\/start-1170x2532\.png" media="[^"]+" rel="apple-touch-startup-image"/);
  });

  it('żaden ekran z danymi użytkownika nie powstaje jako gotowy plik', () => {
    const gotowe = ['barek', 'konto', 'powitanie', 'okazja', 'propozycje', 'wybor', 'drink'].filter((ekran) =>
      existsSync(join(KATALOG, `.next/server/app/${ekran}.html`)),
    );
    expect(gotowe).toEqual([]);
  });

  it('ma własne pliki fontów i nie odwołuje się do serwerów Google', () => {
    expect(pliki.some((plik) => plik.sciezka.endsWith('.woff2'))).toBe(true);
    expect(plikiZawierajace('fonts.googleapis.com')).toEqual([]);
    expect(plikiZawierajace('fonts.gstatic.com')).toEqual([]);
  });
});
