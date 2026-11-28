import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// „server-only” obsługuje samo Next.js; w testach zastępuje je pusty plik z jego paczki.
const resolve = {
  alias: {
    'server-only': fileURLToPath(new URL('./node_modules/next/dist/compiled/server-only/empty.js', import.meta.url)),
  },
};

export default defineConfig({
  test: {
    // Testy bazy działają na jednym projekcie deweloperskim, więc pliki idą po kolei.
    fileParallelism: false,
    projects: [
      {
        // Bez sieci i bez pliku .env.
        resolve,
        test: { name: 'jednostkowe', include: ['testy/jednostkowe/**/*.test.ts'] },
      },
      {
        // Ekrany w udawanej przeglądarce (jsdom). Bez sieci i bez pliku .env.
        test: {
          name: 'komponenty',
          include: ['testy/komponenty/**/*.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['testy/komponenty/przygotowanie.ts'],
        },
      },
      {
        // Buduje aplikację i przeszukuje to, co trafia do przeglądarki.
        test: {
          name: 'build',
          include: ['testy/build/**/*.test.ts'],
          // Dwa budowania naraz pisałyby do tego samego folderu.
          fileParallelism: false,
          testTimeout: 300_000,
          hookTimeout: 300_000,
        },
      },
      {
        // Wymaga pliku .env z kluczami projektu deweloperskiego.
        resolve,
        test: {
          name: 'baza',
          include: ['testy/baza/**/*.test.ts'],
          setupFiles: ['testy/baza/sprzatanie.ts'],
          fileParallelism: false,
          testTimeout: 60_000,
          hookTimeout: 120_000,
        },
      },
    ],
  },
});
