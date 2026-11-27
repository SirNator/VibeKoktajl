// Nagłówek ekranów dla zalogowanych: nazwa aplikacji, przejście do listy zakupów (karta F12)
// i konta oraz pasek kroków (specyfikacja, sekcja 5).
import Link from 'next/link';
import { EKRAN_KONTA, EKRAN_PO_ZALOGOWANIU, EKRAN_WYBORU } from '../domena/dostep.ts';
import { PasekKrokow, type Krok } from './PasekKrokow.tsx';

export function Naglowek({
  aktywne,
  imie,
  krok,
}: {
  aktywne?: 'konto' | 'zakupy';
  imie?: string | null;
  /** Bez tej wartości (ekran powitalny) pasek kroków jest ukryty; null: widoczny, bez zaznaczenia. */
  krok?: Krok | null;
}) {
  return (
    <header className="naglowek">
      <Link className="naglowek-nazwa" href={EKRAN_PO_ZALOGOWANIU}>
        VibeKoktajl
      </Link>
      {imie && <p className="naglowek-powitanie">Cześć, {imie}!</p>}
      <nav className="naglowek-przyciski" aria-label="Główna">
        <Link className="zakladka" href={EKRAN_WYBORU} aria-current={aktywne === 'zakupy' ? 'page' : undefined}>
          Zakupy
        </Link>
        <Link className="zakladka" href={EKRAN_KONTA} aria-current={aktywne === 'konto' ? 'page' : undefined}>
          Konto
        </Link>
      </nav>
      {krok !== undefined && <PasekKrokow aktywny={krok} />}
    </header>
  );
}
