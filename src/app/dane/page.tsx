// Informacja o danych (specyfikacja, sekcja 7): dostępna z ekranu logowania i z konta.
import type { Metadata } from 'next';
import Link from 'next/link';
import { EKRAN_LOGOWANIA } from '../../domena/dostep.ts';
import { ZbieraneDane } from '../../komponenty/ZbieraneDane.tsx';

export const metadata: Metadata = { title: 'Informacja o danych — VibeKoktajl' };

export default function EkranODanych() {
  return (
    <main className="strona">
      <div className="karta">
        <h1>Informacja o danych</h1>
        <ZbieraneDane />
        <p>Po zalogowaniu przeglądarka zapisuje ciasteczko sesji, żeby nie trzeba było logować się za każdym razem.</p>
        <p>
          <Link className="link-dotykowy" href={EKRAN_LOGOWANIA}>
            Wróć do aplikacji
          </Link>
        </p>
      </div>
    </main>
  );
}
