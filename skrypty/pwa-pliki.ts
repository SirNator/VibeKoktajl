// Z czego powstają pliki instalacji (F13): obrazki z jednego rysunku kieliszka, ekran „Brak połączenia”
// i numer jego wersji. Tu nic nie jest zapisywane — robi to skrypty/pwa.ts.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  EKRANY_STARTOWE,
  IKONY_MANIFESTU,
  KOLOR_TLA,
  KOMUNIKATY_BRAKU_POLACZENIA,
  NAZWA_APLIKACJI,
  rysunekKieliszka,
} from '../src/domena/pwa.ts';

// Kolory `--text` i `--ok` z DESIGN.md; obrazki nie mają dostępu do zmiennych ze stylów.
export const KOLORY_IKONY = { linia: '#ffffff', kropla: '#5fa657' };

/** Wysokość rysunku kieliszka razem z grubością linii, w jego własnych jednostkach. */
const WYSOKOSC_RYSUNKU = 95;

export type Obraz = { plik: string; szerokosc: number; wysokosc: number; svg: string };

/** Czarne tło i kieliszek pośrodku. `kieliszek` to jego wysokość w pikselach. */
function obraz(plik: string, szerokosc: number, wysokosc: number, kieliszek: number, grubosc: number): Obraz {
  const skala = kieliszek / WYSOKOSC_RYSUNKU;
  const x = szerokosc / 2 - 50 * skala;
  const y = wysokosc / 2 - 58 * skala;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${szerokosc}" height="${wysokosc}">` +
    `<rect width="100%" height="100%" fill="${KOLOR_TLA}"/>` +
    `<g transform="translate(${x} ${y}) scale(${skala})">${rysunekKieliszka(KOLORY_IKONY, grubosc)}</g></svg>`;
  return { plik, szerokosc, wysokosc, svg };
}

// Część boku ikony zajęta przez kieliszek. Ikona „maskable” musi mieścić rysunek w kole o promieniu
// 40% boku, bo resztę telefon może obciąć.
const UDZIAL = { any: 0.62, maskable: 0.54 };
const GRUBOSC_IKONY = 4;
const GRUBOSC_EKRANU = 3;
/** Wysokość kieliszka na ekranie startowym, w punktach ekranu. */
const KIELISZEK_NA_STARCIE = 112;

const kwadrat = (plik: string, bok: number, udzial: number) =>
  obraz(plik, bok, bok, bok * udzial, GRUBOSC_IKONY);

/** Wszystkie obrazki: ścieżki względem folderu projektu. */
export function obrazy(): Obraz[] {
  return [
    ...IKONY_MANIFESTU.map((ikona) =>
      kwadrat(`public${ikona.src}`, Number(ikona.sizes.split('x')[0]), UDZIAL[ikona.purpose]),
    ),
    // Ikona na ekranie początkowym iPhone’a i ikona karty w przeglądarce (nazwy ustala Next.js).
    kwadrat('src/app/apple-icon.png', 180, UDZIAL.any),
    kwadrat('src/app/icon.png', 48, 0.8),
    ...EKRANY_STARTOWE.map((ekran) =>
      obraz(
        `public${ekran.plik}`,
        ekran.piksele.szerokosc,
        ekran.piksele.wysokosc,
        KIELISZEK_NA_STARCIE * ekran.gestosc,
        GRUBOSC_EKRANU,
      ),
    ),
  ];
}

/** Pliki tekstowe porównujemy bez względu na końce linii, które git na Windows zamienia. */
export const jednakoweKonce = (tekst: string) => tekst.replaceAll('\r\n', '\n');

/** Czcionka wpisana w plik: bez sieci przeglądarka nie pobierze jej osobno. */
function czcionka(katalog: string, paczka: string, zakres: string): string {
  const folder = join(katalog, 'node_modules/@fontsource', paczka);
  const styl = jednakoweKonce(readFileSync(join(folder, `${zakres}-400.css`), 'utf8'));
  const plik = `${paczka}-${zakres}-400-normal.woff2`;
  const dane = readFileSync(join(folder, 'files', plik)).toString('base64');
  const wynik = styl
    .replace(/\/\*.*?\*\/\n?/g, '')
    .replace(/src:[^;]+;/, `src: url(data:font/woff2;base64,${dane}) format('woff2');`);
  if (!wynik.includes('base64,')) throw new Error(`Nie rozpoznano pliku stylu czcionki: ${paczka} ${zakres}`);
  return wynik.trim();
}

/** Ekran „Brak połączenia”: jeden samodzielny plik, w wyglądzie karty z ekranu powitalnego (DESIGN.md). */
export function stronaBrakuPolaczenia(katalog: string): string {
  const czcionki = ['eb-garamond', 'jetbrains-mono']
    .flatMap((paczka) => ['latin', 'latin-ext'].map((zakres) => czcionka(katalog, paczka, zakres)))
    .join('\n');
  const tokeny = jednakoweKonce(readFileSync(join(katalog, 'src/style/tokeny.css'), 'utf8')).trim();

  return `<!doctype html>
<!-- Plik tworzy „npm run pwa:pliki” (skrypty/pwa-pliki.ts). Nie poprawiaj go ręcznie. -->
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="${KOLOR_TLA}">
<title>${NAZWA_APLIKACJI}</title>
<style>
${czcionki}
${tokeny}
*, *::before, *::after { box-sizing: border-box; }
html { background: var(--bg); }
body { margin: 0; color: var(--body); font-family: var(--font-tekst); font-size: var(--rozmiar-tekst); line-height: 1.5; }
main { min-height: 100vh; min-height: 100dvh; display: flex; align-items: center; justify-content: center; padding: var(--odstep-4); }
.karta { width: 100%; max-width: 520px; display: flex; flex-direction: column; align-items: center; gap: var(--odstep-5); padding: var(--odstep-5); background: var(--surface); border: 1px solid var(--border); border-radius: var(--promien); text-align: center; }
p { margin: 0; }
button { min-height: 44px; padding: var(--odstep-3) var(--odstep-5); background: var(--gold); color: var(--on-gold); border: 1px solid var(--gold); border-radius: var(--promien-pigulka); font-family: var(--font-etykiety); font-size: var(--rozmiar-etykiety); font-weight: 400; letter-spacing: 2.5px; text-transform: uppercase; cursor: pointer; }
button:focus-visible { outline: 1px solid var(--text); outline-offset: 3px; }
</style>
</head>
<body>
<main>
<div class="karta">
<svg viewBox="0 0 100 120" width="72" height="86" aria-hidden="true">${rysunekKieliszka({ linia: 'var(--text)', kropla: 'var(--ok)' }, GRUBOSC_EKRANU)}</svg>
<p>${KOMUNIKATY_BRAKU_POLACZENIA.tresc}</p>
<button type="button" id="ponow">${KOMUNIKATY_BRAKU_POLACZENIA.przycisk}</button>
</div>
</main>
<script>
document.getElementById('ponow').addEventListener('click', () => location.reload());
</script>
</body>
</html>
`;
}

const WZOR_WERSJI = /const WERSJA = '[^']*';/;

export const wersjaStrony = (strona: string) =>
  createHash('sha256').update(jednakoweKonce(strona)).digest('hex').slice(0, 8);

/** Treść sw.js z numerem wersji odpowiadającym ekranowi „Brak połączenia”. */
export function serwisZWersja(serwis: string, strona: string): string {
  if (!WZOR_WERSJI.test(serwis)) throw new Error('W public/sw.js nie ma linii z numerem wersji.');
  return serwis.replace(WZOR_WERSJI, `const WERSJA = '${wersjaStrony(strona)}';`);
}
