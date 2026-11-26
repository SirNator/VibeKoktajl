// Informacja o danych (specyfikacja, sekcja 7): dostępna z ekranu logowania i z konta.
import type { Metadata } from 'next';
import Link from 'next/link';
import { EKRAN_LOGOWANIA } from '../../domena/dostep.ts';

export const metadata: Metadata = { title: 'Informacja o danych — VibeKoktajl' };

export default function EkranODanych() {
  return (
    <main className="strona">
      <div className="karta">
        <h1>Informacja o danych</h1>
        <p>VibeKoktajl zbiera tylko to, czego potrzebuje do działania. Nie prosi o e-mail ani datę urodzenia.</p>
        <ul>
          <li>Nick i hasło — żeby się zalogować. Hasło przechowuje usługa logowania; aplikacja go nie zapisuje.</li>
          <li>Imię — żeby Cię przywitać.</li>
          <li>Barek, ustawienia drinków i wybrany drink — żeby aplikacja mogła dobierać drinki.</li>
        </ul>
        <p>
          Dane przechowuje usługa bazy danych Supabase. W aplikacji widzisz je tylko Ty; ma do nich dostęp także
          właściciel aplikacji w panelu tej usługi. Są przechowywane do usunięcia konta.
        </p>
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
