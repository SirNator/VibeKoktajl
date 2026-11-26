import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Pominięcie pola przez rozłożenie obiektu nie jest nieużywaną zmienną.
    rules: { '@typescript-eslint/no-unused-vars': ['warn', { ignoreRestSiblings: true }] },
  },
  {
    // Zasada ochrony danych: w kodzie aplikacji nic nie trafia do logów.
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'no-console': 'error' },
  },
  // .trail/** to pliki narzędzia Trail-code, nie kod aplikacji.
  globalIgnores(['.next/**', 'next-env.d.ts', 'node_modules/**', 'prototyp/**', 'design testy/**', '.trail/**']),
]);
