// Nieznany adres (specyfikacja, sekcja 9; MVP-Z6): polski komunikat zamiast domyślnego, angielskiego.
// Next.js dołącza ten plik do każdej strony, więc nie czyta on sesji ani profilu.
import type { Metadata } from 'next';
import Link from 'next/link';
import { EKRAN_LOGOWANIA } from '../domena/dostep.ts';
import { Naglowek } from '../komponenty/Naglowek.tsx';

export const metadata: Metadata = { title: 'Nie znaleziono strony — VibeKoktajl' };

export default function NieZnaleziono() {
  return (
    <>
      <Naglowek krok={null} />
      <main className="strona">
        <div className="karta">
          <h1>Nie znaleziono strony</h1>
          <p>Pod tym adresem nic nie ma. Sprawdź adres albo wróć do aplikacji.</p>
          {/* Zalogowanego adres logowania przekieruje na ekran powitalny. */}
          <Link className="przycisk-glowny" href={EKRAN_LOGOWANIA}>
            Wróć do aplikacji
          </Link>
        </div>
      </main>
    </>
  );
}
