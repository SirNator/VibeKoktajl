// Pytania w terminalu. Przy haśle wpisywane znaki nie pojawiają się na ekranie.
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { BladSkryptu } from '../wspolne.ts';
import type { Pytanie } from './zmien.ts';

export function pytaniaWTerminalu(
  wejscie: NodeJS.ReadableStream = process.stdin,
  wyjscie: NodeJS.WritableStream = process.stdout,
): Pytanie {
  return async (tresc, ukryte = false) => {
    // Przy haśle to, co terminal pokazałby na ekranie, trafia donikąd.
    const nicosc = new Writable({ write: (_kawalek, _kodowanie, dalej) => dalej() });
    const linia = createInterface({ input: wejscie, output: ukryte ? nicosc : wyjscie, terminal: true });
    const koniec = new AbortController();
    linia.once('close', () => koniec.abort());
    // Ctrl+C przerywa całe polecenie.
    linia.once('SIGINT', () => linia.close());
    try {
      if (ukryte) wyjscie.write(tresc);
      const odpowiedz = await linia.question(ukryte ? '' : tresc, { signal: koniec.signal });
      if (ukryte) wyjscie.write('\n');
      return odpowiedz;
    } catch {
      wyjscie.write('\n');
      throw new BladSkryptu('Przerwano. Hasło nie zostało zmienione.');
    } finally {
      linia.close();
    }
  };
}
