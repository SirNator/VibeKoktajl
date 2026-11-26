// Polecenia: npm run import:proba (raport bez zapisu) i npm run import:zapisz (po potwierdzeniu).
// Na produkcji uruchamia je wyłącznie właściciel, z dopiskiem -- --produkcja (D-A7).
import { existsSync, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { jestCoZapisac, planujImport, raportProbny } from '../src/domena/import-katalogu.ts';
import { KOMUNIKAT_BRAK_POLACZENIA, ZMIENNE_SKRYPTOW, brakujaceZmienne } from '../src/domena/konfiguracja.ts';
import { jestMagazynZdjec, magazynSupabase } from './import/magazyn-supabase.ts';
import { BladZapisu } from './import/magazyn.ts';
import { przygotujObrazy } from './import/obrazy.ts';
import { openFoodFacts } from './import/open-food-facts.ts';
import {
  PLIK_SRODOWISKA,
  SLOWO_POTWIERDZENIA,
  odmowaSrodowiska,
  potwierdza,
  type Tryb,
} from './import/srodowisko.ts';
import { raportKoncowy, wykonajImport, zgodneZProbnym } from './import/wykonaj.ts';
import { czytajKatalog } from './tresci/czytaj.ts';
import { BladSkryptu, klient } from './wspolne.ts';

const wProjekcie = (sciezka: string) => fileURLToPath(new URL(`../${sciezka}`, import.meta.url));

function plikEnv(tryb: Tryb): Record<string, string | undefined> | null {
  const sciezka = wProjekcie(PLIK_SRODOWISKA[tryb]);
  return existsSync(sciezka) ? parseEnv(readFileSync(sciezka, 'utf8')) : null;
}

/** Ustawienia tylko z pliku wybranego środowiska, więc zmienne z terminala ich nie podmienią. */
function polaczenie(tryb: Tryb) {
  const zmienne = plikEnv(tryb);
  if (!zmienne) throw new BladSkryptu(`Brak pliku ${PLIK_SRODOWISKA[tryb]} (wzór: .env.example).`);
  const braki = brakujaceZmienne(zmienne, ZMIENNE_SKRYPTOW);
  if (braki.length > 0) {
    throw new BladSkryptu(`Brakuje ustawień w pliku ${PLIK_SRODOWISKA[tryb]}: ${braki.join(', ')}`);
  }
  const adres = zmienne.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const drugi = plikEnv(tryb === 'dev' ? 'prod' : 'dev')?.NEXT_PUBLIC_SUPABASE_URL;
  const odmowa = odmowaSrodowiska(tryb, zmienne.SRODOWISKO, adres, drugi);
  if (odmowa) throw new BladSkryptu(odmowa);
  return { adres, baza: klient(adres, zmienne.SUPABASE_SECRET_KEY!.trim()) };
}

async function potwierdzenie(tryb: Tryb): Promise<boolean> {
  const pytanie = createInterface({ input: process.stdin, output: process.stdout });
  const koniec = new AbortController();
  pytanie.once('close', () => koniec.abort());
  try {
    const odpowiedz = await pytanie.question(`\nAby zapisać, wpisz ${SLOWO_POTWIERDZENIA[tryb]} i naciśnij Enter: `, {
      signal: koniec.signal,
    });
    return potwierdza(tryb, odpowiedz);
  } catch {
    return false;
  } finally {
    pytanie.close();
  }
}

async function uruchom(polecenie: string | undefined, tryb: Tryb) {
  if (polecenie !== 'proba' && polecenie !== 'zapisz') {
    throw new BladSkryptu('Użyj: npm run import:proba albo npm run import:zapisz');
  }
  if (tryb === 'prod' && polecenie === 'zapisz' && !process.stdin.isTTY) {
    throw new BladSkryptu('Zapis na produkcji wymaga ręcznego potwierdzenia w terminalu.');
  }

  const { pliki, bledy } = czytajKatalog(wProjekcie('tresci/'));
  if (bledy.length > 0) {
    throw new BladSkryptu(`Nie można odczytać treści:\n${bledy.map((b) => `- ${b}`).join('\n')}`);
  }

  const { adres, baza } = polaczenie(tryb);
  console.log(`Projekt: ${adres} (${tryb === 'dev' ? 'deweloperski' : 'PRODUKCYJNY'})\n`);
  const magazyn = magazynSupabase(baza);

  const plan = planujImport(pliki, await magazyn.odczytaj());
  console.log(raportProbny(plan));

  const maMagazyn = await jestMagazynZdjec(baza);
  if (!maMagazyn) {
    console.log('\nUWAGA: w projekcie nie ma magazynu zdjęć. Przed zapisem wyślij migrację (patrz README).');
  }
  if (polecenie === 'proba') return;
  if (!maMagazyn) throw new BladSkryptu('Zapis przerwany: brak magazynu zdjęć.');
  if (!jestCoZapisac(plan)) {
    console.log('\nNie ma nic do zapisania.');
    return;
  }
  if (!(await potwierdzenie(tryb))) {
    console.log('\nBez potwierdzenia nic nie zostało zapisane.');
    return;
  }

  // Baza mogła się zmienić między raportem a potwierdzeniem (np. ręczna poprawka produktu).
  const swiezy = planujImport(pliki, await magazyn.odczytaj());
  if (JSON.stringify(swiezy) !== JSON.stringify(plan)) {
    throw new BladSkryptu('Baza zmieniła się od przebiegu próbnego. Uruchom polecenie jeszcze raz.');
  }

  console.log('');
  const wynik = await wykonajImport(swiezy, magazyn, {
    zrodlo: openFoodFacts(),
    przygotujObrazy,
    czekaj: (ms) => new Promise((dalej) => setTimeout(dalej, ms)),
    postep: (komunikat) => console.log(komunikat),
  });
  console.log(`\n${raportKoncowy(wynik)}`);
  if (!zgodneZProbnym(wynik) || wynik.bledyZapisu > 0) process.exitCode = 1;
}

try {
  const argumenty = process.argv.slice(2);
  const nieznane = argumenty.slice(1).filter((a) => a !== '--produkcja');
  if (nieznane.length > 0) throw new BladSkryptu(`Nieznany dopisek: ${nieznane.join(' ')}`);
  await uruchom(argumenty[0], argumenty.includes('--produkcja') ? 'prod' : 'dev');
} catch (blad) {
  if (blad instanceof BladZapisu) {
    // Odczyt bazy lub magazynu zdjęć się nie udał; zawsze można uruchomić polecenie ponownie.
    console.error(`${KOMUNIKAT_BRAK_POLACZENIA} (kod: ${blad.kod}). Uruchom polecenie jeszcze raz.`);
  } else {
    console.error(blad instanceof BladSkryptu ? blad.message : 'Nieoczekiwany błąd importu.');
  }
  process.exitCode = 1;
}
