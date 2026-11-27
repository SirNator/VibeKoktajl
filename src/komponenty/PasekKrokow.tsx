// Pasek kroków „Barek → Okazja → Propozycje → Drink” (specyfikacja, sekcja 5).
import Link from 'next/link';
import { EKRAN_BARKU, EKRAN_DRINKA, EKRAN_OKAZJI, EKRAN_PROPOZYCJI } from '../domena/dostep.ts';

const KROKI = [
  { id: 'barek', nazwa: 'Barek', adres: EKRAN_BARKU },
  { id: 'okazja', nazwa: 'Okazja', adres: EKRAN_OKAZJI },
  { id: 'propozycje', nazwa: 'Propozycje', adres: EKRAN_PROPOZYCJI },
  { id: 'drink', nazwa: 'Drink', adres: EKRAN_DRINKA },
] as const;

export type Krok = (typeof KROKI)[number]['id'];

export function PasekKrokow({ aktywny }: { aktywny: Krok | null }) {
  return (
    <nav className="kroki" aria-label="Kroki">
      <ol>
        {KROKI.map((krok, i) => (
          <li key={krok.id}>
            <Link className="zakladka" href={krok.adres} aria-current={aktywny === krok.id ? 'page' : undefined}>
              {i + 1} · {krok.nazwa}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
