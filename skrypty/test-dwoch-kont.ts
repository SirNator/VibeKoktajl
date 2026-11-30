// Polecenie: npm run test:dwoch-kont — sprawdza z pominięciem ekranów, czy jedno konto nie
// dosięga danych drugiego ani treści. Zakłada i usuwa dwa konta tymczasowe.
// Na produkcji uruchamia je wyłącznie właściciel, z dopiskiem -- --produkcja (D-A7).
import { createInterface } from 'node:readline/promises';
import { publiczneZmienneZNiedozwolonymKluczem } from '../src/domena/konfiguracja.ts';
import { raport, sprawdzDwaKonta } from './dwa-konta/sprawdz.ts';
import { SLOWO_POTWIERDZENIA, potwierdza, type Tryb } from './import/srodowisko.ts';
import { polaczenie } from './polaczenie.ts';
import { BladSkryptu, klient } from './wspolne.ts';

async function potwierdzenie(tryb: Tryb): Promise<boolean> {
  const pytanie = createInterface({ input: process.stdin, output: process.stdout });
  const koniec = new AbortController();
  pytanie.once('close', () => koniec.abort());
  try {
    const odpowiedz = await pytanie.question(
      `Test założy dwa konta tymczasowe i je usunie.\nAby go uruchomić, wpisz ${SLOWO_POTWIERDZENIA[tryb]} i naciśnij Enter: `,
      { signal: koniec.signal },
    );
    return potwierdza(tryb, odpowiedz);
  } catch {
    return false;
  } finally {
    pytanie.close();
  }
}

try {
  const argumenty = process.argv.slice(2);
  if (argumenty.some((a) => a !== '--produkcja')) {
    throw new BladSkryptu('Do polecenia nic nie dopisuj (poza --produkcja).');
  }
  if (!process.stdin.isTTY) {
    throw new BladSkryptu('Uruchom to polecenie samodzielnie w terminalu PowerShell: potwierdzenie wpisujesz ręcznie.');
  }
  const tryb = argumenty.includes('--produkcja') ? 'prod' : 'dev';
  const { adres, baza, kluczPubliczny } = polaczenie(tryb);
  // Z kluczem o pełnych uprawnieniach w miejscu publicznego test niczego by nie dowodził.
  const zle = publiczneZmienneZNiedozwolonymKluczem({ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: kluczPubliczny });
  if (zle.length > 0) {
    throw new BladSkryptu(`Publiczna zmienna ma niedozwolony klucz: ${zle.join(', ')}.`);
  }
  console.log(`Projekt: ${adres} (${tryb === 'dev' ? 'deweloperski' : 'PRODUKCYJNY'})\n`);
  if (!(await potwierdzenie(tryb))) throw new BladSkryptu('Bez potwierdzenia test nie został uruchomiony.');

  const wyniki = await sprawdzDwaKonta({ admin: baza, nowyKlient: () => klient(adres, kluczPubliczny) });
  console.log(`\n${raport(wyniki)}`);
  if (wyniki.some((w) => !w.ok)) process.exitCode = 1;
} catch (blad) {
  console.error(blad instanceof BladSkryptu ? blad.message : 'Nieoczekiwany błąd testu dwóch kont.');
  process.exitCode = 1;
}
