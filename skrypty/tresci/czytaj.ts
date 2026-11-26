// Odczyt plików treści z katalogu tresci/ (docs/plan.md, sekcja 7).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';
import type { PlikiKatalogu } from '../../src/domena/import-katalogu.ts';
import type { Rekord, Tresci } from '../../src/domena/tresci.ts';

/**
 * Tryb „same teksty”: liczby i tak/nie zostają tekstem,
 * więc kod kreskowy z zerami na początku nie zamieni się w liczbę (D-A4).
 */
export function czytajYaml(zawartosc: string): unknown {
  return yaml.load(zawartosc, { schema: yaml.FAILSAFE_SCHEMA });
}

export interface OdczytTresci {
  tresci: Tresci;
  /** Problemy z samymi plikami: brak pliku, błąd zapisu YAML, zła nazwa. */
  bledy: string[];
}

export function czytajTresci(katalog: string): OdczytTresci {
  const { wczytaj, wczytajListe, plikiYaml, bledy } = czytnik(katalog);

  const przepisy: Rekord[] = [];
  for (const plik of plikiYaml('przepisy')) {
    const przepis = wczytaj(`przepisy/${plik}`);
    if (przepis === undefined) continue;
    if (!jestRekordem(przepis)) {
      bledy.push(`przepisy/${plik}: plik ma zawierać jeden przepis`);
      continue;
    }
    if (`${String(przepis.klucz)}.yaml` !== plik) bledy.push(`przepisy/${plik}: nazwa pliku ma być równa kluczowi`);
    przepisy.push(przepis);
  }

  return {
    tresci: {
      rodzaje: wczytajListe('rodzaje.yaml'),
      produkty: plikiYaml('produkty').flatMap((plik) => wczytajListe(`produkty/${plik}`)),
      przepisy,
      okazje: wczytajListe('okazje.yaml'),
    },
    bledy,
  };
}

/** Same rodzaje i produkty (import katalogu, F03): błędy w przepisach i okazjach go nie dotyczą. */
export function czytajKatalog(katalog: string): { pliki: PlikiKatalogu; bledy: string[] } {
  const { wczytajListe, plikiYaml, bledy } = czytnik(katalog);
  return {
    pliki: {
      rodzaje: wczytajListe('rodzaje.yaml'),
      produkty: plikiYaml('produkty').flatMap((plik) => wczytajListe(`produkty/${plik}`)),
    },
    bledy,
  };
}

const jestRekordem: (wartosc: unknown) => wartosc is Rekord = (wartosc): wartosc is Rekord =>
  typeof wartosc === 'object' && wartosc !== null && !Array.isArray(wartosc);

function czytnik(katalog: string) {
  const bledy: string[] = [];

  function wczytaj(nazwa: string): unknown {
    const sciezka = join(katalog, nazwa);
    if (!existsSync(sciezka)) {
      bledy.push(`Brak pliku: ${nazwa}`);
      return undefined;
    }
    try {
      return czytajYaml(readFileSync(sciezka, 'utf8'));
    } catch (blad) {
      bledy.push(`${nazwa}: błąd zapisu YAML (${(blad as Error).message.split('\n')[0]})`);
      return undefined;
    }
  }

  function wczytajListe(nazwa: string): Rekord[] {
    const dane = wczytaj(nazwa);
    if (dane === undefined) return [];
    if (!Array.isArray(dane) || !dane.every(jestRekordem)) {
      bledy.push(`${nazwa}: plik ma być listą rekordów`);
      return [];
    }
    return dane;
  }

  function plikiYaml(folder: string): string[] {
    const sciezka = join(katalog, folder);
    const pliki = existsSync(sciezka) ? readdirSync(sciezka).filter((p) => p.endsWith('.yaml')).sort() : [];
    if (pliki.length === 0) bledy.push(`Brak plików w folderze: ${folder}`);
    return pliki;
  }

  return { wczytaj, wczytajListe, plikiYaml, bledy };
}
