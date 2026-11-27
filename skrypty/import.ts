// Polecenia: npm run import:proba (raport bez zapisu) i npm run import:zapisz (po potwierdzeniu).
// Jedno polecenie wgrywa najpierw katalog (F03), a potem przepisy, okazje i zamienniki (F04).
// Na produkcji uruchamia je wyłącznie właściciel, z dopiskiem -- --produkcja (D-A7).
import { existsSync, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { jestCoZapisac, raportProbny } from '../src/domena/import-katalogu.ts';
import { jestCoZapisacWPrzepisach, raportProbnyPrzepisow } from '../src/domena/import-przepisow.ts';
import { KOMUNIKAT_BRAK_POLACZENIA, ZMIENNE_SKRYPTOW, brakujaceZmienne } from '../src/domena/konfiguracja.ts';
import { jestMagazynZdjec, magazynSupabase } from './import/magazyn-supabase.ts';
import { magazynPrzepisowSupabase } from './import/magazyn-przepisow-supabase.ts';
import { KUBELEK_PRZEPISOW } from './import/magazyn-przepisow.ts';
import { BladZapisu, KUBELEK_ZDJEC } from './import/magazyn.ts';
import { przygotujObrazy } from './import/obrazy.ts';
import { openFoodFacts } from './import/open-food-facts.ts';
import {
  PLIK_SRODOWISKA,
  SLOWO_POTWIERDZENIA,
  odmowaSrodowiska,
  potwierdza,
  type Tryb,
} from './import/srodowisko.ts';
import {
  przepisyZgodneZProbnym,
  raportKoncowyPrzepisow,
  wykonajImportPrzepisow,
  zaplanujImport,
} from './import/wykonaj-przepisy.ts';
import { raportKoncowy, wykonajImport, zgodneZProbnym } from './import/wykonaj.ts';
import { czytajObrazyPrzepisow, czytajTresci } from './tresci/czytaj.ts';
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

  const { tresci, bledy: bledyTresci } = czytajTresci(wProjekcie('tresci/'));
  const { obrazy, bledy: bledyObrazow } = czytajObrazyPrzepisow(wProjekcie('tresci/'));
  const bledy = [...bledyTresci, ...bledyObrazow];
  if (bledy.length > 0) {
    throw new BladSkryptu(`Nie można odczytać treści:\n${bledy.map((b) => `- ${b}`).join('\n')}`);
  }
  const odciski = new Map([...obrazy].map(([klucz, obraz]) => [klucz, obraz.odcisk]));

  const { adres, baza } = polaczenie(tryb);
  console.log(`Projekt: ${adres} (${tryb === 'dev' ? 'deweloperski' : 'PRODUKCYJNY'})\n`);
  const magazyn = magazynSupabase(baza);
  const magazynPrzepisow = magazynPrzepisowSupabase(baza);

  const zaplanuj = () => zaplanujImport({ ...tresci, obrazy: odciski }, magazyn, magazynPrzepisow);

  const plan = await zaplanuj();
  console.log(raportProbny(plan.katalog));
  console.log(`\n${raportProbnyPrzepisow(plan.przepisy)}`);

  const brakujaceMagazyny: string[] = [];
  for (const kubelek of [KUBELEK_ZDJEC, KUBELEK_PRZEPISOW]) {
    if (!(await jestMagazynZdjec(baza, kubelek))) brakujaceMagazyny.push(kubelek);
  }
  if (brakujaceMagazyny.length > 0) {
    console.log(
      `\nUWAGA: w projekcie nie ma magazynu plików (${brakujaceMagazyny.join(', ')}). ` +
        'Przed zapisem wyślij migrację (patrz README).',
    );
  }
  if (polecenie === 'proba') return;
  if (brakujaceMagazyny.length > 0) throw new BladSkryptu('Zapis przerwany: brak magazynu plików.');
  if (!jestCoZapisac(plan.katalog) && !jestCoZapisacWPrzepisach(plan.przepisy)) {
    console.log('\nNie ma nic do zapisania.');
    return;
  }
  if (!(await potwierdzenie(tryb))) {
    console.log('\nBez potwierdzenia nic nie zostało zapisane.');
    return;
  }

  // Baza mogła się zmienić między raportem a potwierdzeniem (np. ręczna poprawka produktu).
  const swiezy = await zaplanuj();
  if (JSON.stringify(swiezy) !== JSON.stringify(plan)) {
    throw new BladSkryptu('Baza zmieniła się od przebiegu próbnego. Uruchom polecenie jeszcze raz.');
  }

  console.log('');
  const narzedzia = {
    przygotujObrazy,
    czekaj: (ms: number) => new Promise<void>((dalej) => setTimeout(dalej, ms)),
    postep: (komunikat: string) => console.log(komunikat),
  };
  const katalog = await wykonajImport(swiezy.katalog, magazyn, { ...narzedzia, zrodlo: openFoodFacts() });
  console.log(`\n${raportKoncowy(katalog)}\n`);
  const przepisy = await wykonajImportPrzepisow(swiezy.przepisy, magazynPrzepisow, {
    ...narzedzia,
    obraz: (klucz) => obrazy.get(klucz)!.dane,
  });
  console.log(`\n${raportKoncowyPrzepisow(przepisy)}`);
  const katalogDobrze = zgodneZProbnym(katalog) && katalog.bledyZapisu === 0;
  const przepisyDobrze = przepisyZgodneZProbnym(przepisy) && przepisy.bledyZapisu === 0;
  if (!katalogDobrze || !przepisyDobrze) process.exitCode = 1;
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
