// Pasek kroków „Barek → Okazja → Propozycje → Drink” (specyfikacja, sekcja 5).
import Link from 'next/link';
import { EKRAN_BARKU, EKRAN_OKAZJI, EKRAN_PROPOZYCJI } from '../domena/dostep.ts';

const KROKI = [
  { id: 'barek', nazwa: 'Barek', adres: EKRAN_BARKU },
  { id: 'okazja', nazwa: 'Okazja', adres: EKRAN_OKAZJI },
  { id: 'propozycje', nazwa: 'Propozycje', adres: EKRAN_PROPOZYCJI },
  // Ekran drinka buduje F10; do tego czasu to nie jest link.
  { id: 'drink', nazwa: 'Drink', adres: null },
] as const;

export type Krok = (typeof KROKI)[number]['id'];

export function PasekKrokow({ aktywny }: { aktywny: Krok | null }) {
  return (
    <nav className="kroki" aria-label="Kroki">
      <ol>
        {KROKI.map((krok, i) => (
          <li key={krok.id}>
            {krok.adres ? (
              <Link className="zakladka" href={krok.adres} aria-current={aktywny === krok.id ? 'page' : undefined}>
                {i + 1} · {krok.nazwa}
              </Link>
            ) : (
              <span className="zakladka zakladka-wkrotce">
                {i + 1} · {krok.nazwa}
                <span className="tylko-dla-czytnika"> (wkrótce)</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
