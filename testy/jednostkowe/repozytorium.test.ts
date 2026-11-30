// F00-KA2 oraz pilnowanie, żeby ochrona pliku .env nie zniknęła przez przypadek.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ZMIENNE_DANYCH_STARTOWYCH } from '../../src/domena/konfiguracja.ts';

const KATALOG = fileURLToPath(new URL('../../', import.meta.url));
const plik = (sciezka: string) => readFileSync(new URL(`../../${sciezka}`, import.meta.url), 'utf8');

// Kod wyjścia 0: plik ignorowany; 1: widoczny dla gita. --no-index: oceniamy same reguły.
const kodIgnorowania = (sciezka: string) =>
  spawnSync('git', ['check-ignore', '--no-index', '--quiet', '--', sciezka], { cwd: KATALOG }).status;

describe('pliki z kluczami', () => {
  it.each(['.env', '.env.local', '.env.production', '.env.development.local'])('git ignoruje %s', (nazwa) => {
    expect(kodIgnorowania(nazwa)).toBe(0);
  });

  it('git widzi wzór .env.example', () => {
    expect(kodIgnorowania('.env.example')).toBe(1);
  });

  it('wzór wymienia wszystkie zmienne i nie zawiera żadnej wartości', () => {
    const linie = plik('.env.example')
      .split(/\r?\n/)
      .filter((linia) => linia.trim() !== '' && !linia.startsWith('#'));
    // Porównujemy same nazwy i liczymy wpisy z wartością, żeby nieudany test nigdy nie wypisał
    // klucza wpisanego przez pomyłkę do wzoru (F00-Z-05 i Z-06).
    const nazwy = linie.map((linia) => /^([A-Z0-9_]+)=/.exec(linia)?.[1] ?? '(linia bez nazwy)');
    expect(nazwy.sort()).toEqual([...ZMIENNE_DANYCH_STARTOWYCH].sort());
    expect(linie.filter((linia) => !/^[A-Z0-9_]+=$/.test(linia)).length).toBe(0);
  });

  it('Claude Code ma zakaz czytania i zmiany .env, z wyjątkiem wzoru', () => {
    const zakazy: string[] = JSON.parse(plik('.claude/settings.json')).permissions.deny;
    for (const narzedzie of ['Read', 'Edit']) {
      const reguly = zakazy.filter((r) => r.startsWith(`${narzedzie}(`));
      expect(reguly).toEqual([
        `${narzedzie}(.env)`,
        `${narzedzie}(.env.*)`,
        `${narzedzie}(!.env.example)`,
      ]);
    }
    expect(zakazy).toContain('Bash(*.env)');
    expect(zakazy).toContain('PowerShell(*.env)');
  });
});
