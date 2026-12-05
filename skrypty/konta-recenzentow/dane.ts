// Konta dla recenzentów aplikacji na podglądzie (baza deweloperska).
// Nicki i hasła są tylko w pliku .env właściciela: w repozytorium nie ma nicków recenzentów.
// Barek jest ten sam co na koncie demo; imienia nie ustawiamy — aplikacja zapyta o nie przy pierwszym wejściu.
import { MAKS_BAJTOW_HASLA, MIN_ZNAKOW_HASLA, poprawnyNick } from '../../src/domena/konto.ts';
import { KONTO_DEMO } from '../konto-demo/dane.ts';

export const KONTA_RECENZENTOW = [
  { numer: 1, zmiennaNicku: 'RECENZENT_1_NICK', zmiennaHasla: 'RECENZENT_1_HASLO' },
  { numer: 2, zmiennaNicku: 'RECENZENT_2_NICK', zmiennaHasla: 'RECENZENT_2_HASLO' },
] as const;

export const ZMIENNE_RECENZENTOW = KONTA_RECENZENTOW.flatMap((k) => [k.zmiennaNicku, k.zmiennaHasla]);

export const BAREK_RECENZENTA = KONTO_DEMO.barek;

/** Znacznik kont zakładanych tym poleceniem; inne konto o tym nicku polecenie zostawia w spokoju. */
export const ZNACZNIK_RECENZENTA = 'recenzent';

// Konta, których barki czyści albo ustawia inne polecenie: nick recenzenta nie może być żadnym z nich.
const ZAREZERWOWANE = ['tester_a', 'tester_b', KONTO_DEMO.nick];

export interface KontoRecenzenta {
  numer: number;
  nick: string;
  haslo: string;
}

/**
 * Sprawdza nicki i hasła recenzentów z .env. Zwraca konta (nick już znormalizowany) albo listę błędów.
 * Komunikaty nie zawierają wpisanych wartości (nick to dana osobowa, hasło jest tajne).
 */
export function kontaRecenzentow(
  env: Record<string, string>,
): { ok: true; konta: KontoRecenzenta[] } | { ok: false; bledy: string[] } {
  const bledy: string[] = [];
  const konta: KontoRecenzenta[] = [];

  for (const { numer, zmiennaNicku, zmiennaHasla } of KONTA_RECENZENTOW) {
    const nick = poprawnyNick(env[zmiennaNicku] ?? '');
    const haslo = env[zmiennaHasla] ?? '';
    if (!nick) {
      bledy.push(`${zmiennaNicku}: nick musi mieć od 3 do 20 znaków — litery bez polskich znaków, cyfry i „_”.`);
    } else if (ZAREZERWOWANE.includes(nick)) {
      bledy.push(`${zmiennaNicku}: ten nick ma konto testowe albo demo. Wybierz inny.`);
    }
    if ([...haslo].length < MIN_ZNAKOW_HASLA) {
      bledy.push(`${zmiennaHasla}: hasło musi mieć co najmniej ${MIN_ZNAKOW_HASLA} znaków.`);
    } else if (new TextEncoder().encode(haslo).length > MAKS_BAJTOW_HASLA) {
      bledy.push(`${zmiennaHasla}: hasło jest za długie.`);
    }
    if (nick) konta.push({ numer, nick, haslo });
  }

  if (konta.length === 2 && konta[0].nick === konta[1].nick) {
    bledy.push('Oba konta recenzentów mają ten sam nick. Każdy recenzent potrzebuje innego.');
  }
  if (konta.length === 2 && konta[0].haslo === konta[1].haslo) {
    bledy.push('Oba konta recenzentów mają to samo hasło. Ustaw każdemu inne.');
  }

  return bledy.length > 0 ? { ok: false, bledy } : { ok: true, konta };
}
