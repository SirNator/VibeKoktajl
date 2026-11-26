// Polecenie: npm run tresci:sprawdz — sprawdza pliki w tresci/ (F15-KA1…KA5), bez sieci i bez pliku .env.
import { fileURLToPath } from 'node:url';
import { sprawdzTresci } from '../src/domena/tresci.ts';
import { czytajTresci } from './tresci/czytaj.ts';

const { tresci, bledy: bledyPlikow } = czytajTresci(fileURLToPath(new URL('../tresci/', import.meta.url)));
const raport = sprawdzTresci(tresci);
const bledy = [...bledyPlikow, ...raport.bledy];

const zestawienie = (liczby: Record<string, number>) =>
  Object.entries(liczby)
    .map(([nazwa, ile]) => `${nazwa} ${ile}`)
    .join(', ') || 'brak';

console.log(
  `Rodzaje: ${tresci.rodzaje.length}, produkty: ${tresci.produkty.length}, ` +
    `przepisy: ${tresci.przepisy.length}, okazje: ${tresci.okazje.length}.`,
);
console.log(`Przepisy na bazę: ${zestawienie(raport.przepisyNaBaze)}.`);
console.log(`Przepisy na okazję: ${zestawienie(raport.przepisyNaOkazje)}.`);

if (bledy.length === 0) {
  console.log('Treści są poprawne.');
} else {
  console.error(`\nZnalezione błędy: ${bledy.length}`);
  for (const blad of bledy) console.error(`- ${blad}`);
  process.exitCode = 1;
}
