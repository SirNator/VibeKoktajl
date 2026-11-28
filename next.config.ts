import type { NextConfig } from 'next';
import { publiczneZmienneZNiedozwolonymKluczem } from './src/domena/konfiguracja.ts';

// Next.js nie wysyła danych o użyciu na zewnątrz.
process.env.NEXT_TELEMETRY_DISABLED = '1';

// Next wstawia zmienne NEXT_PUBLIC_ do kodu przeglądarki, więc budowanie i uruchomienie przerywamy,
// zanim cokolwiek tam trafi. Komunikat zawiera tylko nazwy zmiennych.
const zleZmienne = publiczneZmienneZNiedozwolonymKluczem(process.env);
if (zleZmienne.length > 0) {
  throw new Error(
    `Publiczna zmienna ma niedozwolony klucz: ${zleZmienne.join(', ')}. ` +
      'Wpisz tam klucz publiczny (zaczyna się od sb_publishable_).',
  );
}

const config: NextConfig = {
  // Next nie dopisuje własnych instrukcji do AGENTS.md ani CLAUDE.md.
  agentRules: false,
  poweredByHeader: false,
  // Ekran konta czyta listę źródeł z pliku treści, więc plik musi trafić do wdrożenia.
  outputFileTracingIncludes: { '/konto': ['./tresci/zrodla.yaml'] },
  // Skrypt działający w tle (F13) nie może zostać w niczyjej pamięci, inaczej telefon trzymałby starą wersję.
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
        ],
      },
    ];
  },
};

export default config;
