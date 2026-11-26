// Nagłówek ekranów dla zalogowanych: nazwa aplikacji i przejście do konta (specyfikacja, sekcja 5).
import Link from 'next/link';
import { EKRAN_KONTA, EKRAN_PO_ZALOGOWANIU } from '../domena/dostep.ts';

export function Naglowek({ aktywne, imie }: { aktywne?: 'konto'; imie?: string | null }) {
  return (
    <header className="naglowek">
      <Link className="naglowek-nazwa" href={EKRAN_PO_ZALOGOWANIU}>
        VibeKoktajl
      </Link>
      {imie && <p className="naglowek-powitanie">Cześć, {imie}!</p>}
      <nav aria-label="Główna">
        <Link className="zakladka" href={EKRAN_KONTA} aria-current={aktywne === 'konto' ? 'page' : undefined}>
          Konto
        </Link>
      </nav>
    </header>
  );
}
