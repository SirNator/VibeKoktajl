// Polecenie: npm run haslo:zmien — właściciel zmienia zapomniane hasło użytkownika (MVP-Z2).
// Nick i hasło wpisuje się dopiero na pytanie, więc nie zostają w historii poleceń.
// Na produkcji uruchamia je wyłącznie właściciel, z dopiskiem -- --produkcja (D-A7).
import { pytaniaWTerminalu } from './haslo/terminal.ts';
import { zmienHaslo } from './haslo/zmien.ts';
import { polaczenie } from './polaczenie.ts';
import { BladSkryptu } from './wspolne.ts';

try {
  const argumenty = process.argv.slice(2);
  // Bez powtarzania dopisku: mógłby to być nick albo hasło.
  if (argumenty.some((a) => a !== '--produkcja')) {
    throw new BladSkryptu('Do polecenia nic nie dopisuj (poza --produkcja): o nick i hasło zapyta samo.');
  }
  if (!process.stdin.isTTY) {
    throw new BladSkryptu('Uruchom to polecenie samodzielnie w terminalu PowerShell: hasło wpisujesz ręcznie.');
  }
  const tryb = argumenty.includes('--produkcja') ? 'prod' : 'dev';
  const { adres, baza } = polaczenie(tryb);
  console.log(`Projekt: ${adres} (${tryb === 'dev' ? 'deweloperski' : 'PRODUKCYJNY'})\n`);
  console.log(await zmienHaslo(baza, tryb, pytaniaWTerminalu()));
} catch (blad) {
  console.error(blad instanceof BladSkryptu ? blad.message : 'Nieoczekiwany błąd zmiany hasła.');
  process.exitCode = 1;
}
