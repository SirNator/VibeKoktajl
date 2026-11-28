// Polecenie: npm run pwa:pliki — tworzy ikony, ekrany startowe i ekran „Brak połączenia” (F13).
// Uruchom po zmianie rysunku kieliszka, kolorów, czcionek albo treści tego ekranu. Bez sieci i bez .env.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { KOLOR_TLA } from '../src/domena/pwa.ts';
import { obrazy, serwisZWersja, stronaBrakuPolaczenia } from './pwa-pliki.ts';

const katalog = fileURLToPath(new URL('../', import.meta.url));

function zapisz(plik: string, dane: string | Buffer) {
  const sciezka = join(katalog, plik);
  mkdirSync(dirname(sciezka), { recursive: true });
  writeFileSync(sciezka, dane);
}

for (const { plik, svg } of obrazy()) {
  // Bez przezroczystości: iPhone zamalowałby ją po swojemu.
  const png = await sharp(Buffer.from(svg))
    .flatten({ background: KOLOR_TLA })
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  zapisz(plik, png);
}

const strona = stronaBrakuPolaczenia(katalog);
zapisz('public/offline.html', strona);
zapisz('public/sw.js', serwisZWersja(readFileSync(join(katalog, 'public/sw.js'), 'utf8'), strona));

console.log(`Zapisano ${obrazy().length} obrazków, public/offline.html i numer wersji w public/sw.js.`);
