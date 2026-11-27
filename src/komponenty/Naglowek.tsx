// Nagłówek ekranów dla zalogowanych: nazwa aplikacji, przejście do konta i pasek kroków
// (specyfikacja, sekcja 5).
import Link from 'next/link';
import { EKRAN_KONTA, EKRAN_PO_ZALOGOWANIU } from '../domena/dostep.ts';
import { PasekKrokow, type Krok } from './PasekKrokow.tsx';

export function Naglowek({
  aktywne,
  imie,
  krok,
}: {
  aktywne?: 'konto';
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
      <nav aria-label="Główna">
        <Link className="zakladka" href={EKRAN_KONTA} aria-current={aktywne === 'konto' ? 'page' : undefined}>
          Konto
        </Link>
      </nav>
      {krok !== undefined && <PasekKrokow aktywny={krok} />}
    </header>
  );
}
