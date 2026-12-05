// Konto demo do nagrywania filmu: dane muszą pasować do katalogu i do reguł barku (bez bazy).
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { poprawnyNick } from '../../src/domena/konto.ts';
import { KONTO_DEMO } from '../../skrypty/konto-demo/dane.ts';

const TRESCI = fileURLToPath(new URL('../../tresci/', import.meta.url));
const wczytaj = (sciezka: string) => yaml.load(readFileSync(TRESCI + sciezka, 'utf8'), { schema: yaml.FAILSAFE_SCHEMA }) as Record<string, string>[];

const produkty = new Map(
  readdirSync(TRESCI + 'produkty')
    .flatMap((plik) => wczytaj(`produkty/${plik}`))
    .map((p) => [p.klucz, p] as const),
);
const rodzaje = new Map(wczytaj('rodzaje.yaml').map((r) => [r.klucz, r] as const));

describe('konto demo', () => {
  it('ma poprawny nick', () => {
    expect(poprawnyNick(KONTO_DEMO.nick)).toBe(KONTO_DEMO.nick);
  });

  it('nie dubluje produktów w barku', () => {
    const klucze = KONTO_DEMO.barek.map((p) => p.produkt);
    expect(new Set(klucze).size).toBe(klucze.length);
  });

  it.each(KONTO_DEMO.barek.map((p) => [p.produkt, p] as const))('pozycja %s pasuje do katalogu', (klucz, pozycja) => {
    const produkt = produkty.get(klucz);
    expect(produkt, 'produkt jest w katalogu').toBeDefined();
    const jednostka = rodzaje.get(produkt!.rodzaj)?.jednostka;

    if (jednostka === 'szt') {
      expect(pozycja.pojemnosc_ml).toBeNull();
      expect(pozycja.stan).toBeNull();
      expect(pozycja.liczba_sztuk).toBeGreaterThanOrEqual(1);
      expect(pozycja.liczba_sztuk).toBeLessThanOrEqual(20);
    } else {
      expect(jednostka).toBe('ml');
      expect(pozycja.liczba_sztuk).toBeNull();
      expect(pozycja.pojemnosc_ml).toBeGreaterThan(0);
      expect(pozycja.stan).toBeGreaterThanOrEqual(1);
      expect(pozycja.stan).toBeLessThanOrEqual(100);
    }
  });
});
