import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Testy bazy działają na jednym projekcie deweloperskim, więc pliki idą po kolei.
    fileParallelism: false,
    projects: [
      {
        // Bez sieci i bez pliku .env.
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
        test: {
          name: 'baza',
          include: ['testy/baza/**/*.test.ts'],
          fileParallelism: false,
          testTimeout: 60_000,
          hookTimeout: 120_000,
        },
      },
    ],
  },
});
