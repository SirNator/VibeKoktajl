'use client';

// Karta drinka na ekranie propozycji (karta F09): obraz, opis, sposób podania, znaczniki
// składników, podsumowanie braków na podaną liczbę osób i przejście do szczegółów (F10).
import Link from 'next/link';
import type { Status } from '../domena/braki.ts';
import { podsumowanie, znacznikSkladnika, type OpisDrinka } from '../domena/karty.ts';
import { ObrazDrinka } from './ObrazDrinka.tsx';

const KOLORY: Record<Status, string> = {
  mam: 'znacznik-ok',
  za_malo: 'znacznik-uwaga',
  brakuje: 'znacznik-uwaga',
};

export function KartaDrinka({
  nazwa,
  drink,
  skladniki,
  podobny,
  liczbaOsob,
  adres,
}: {
  nazwa: string;
  drink: OpisDrinka;
  /** Po jednym na rodzaj składnika, w kolejności wyświetlania. */
  skladniki: { rodzaj: string; nazwa: string; status: Status }[];
  podobny: boolean;
  liczbaOsob: number;
  /** Ekran szczegółów tego drinka. */
  adres: string;
}) {
  const braki = skladniki.filter((s) => s.status !== 'mam').length;

  return (
    <li className="karta karta-drinka">
      <ObrazDrinka adres={drink.obraz} />
      {podobny && <p className="znacznik znacznik-podobne">Podobne</p>}
      <h2>{nazwa}</h2>
      <p>{drink.opis}</p>
      <p className="podanie">
        <span>Podanie:</span> {drink.sposobPodania}
      </p>
      <p className="skladniki-karty">
        {skladniki.map((s) => (
          // Odstęp po znaczniku, żeby czytnik ekranu nie zlewał nazw.
          <span key={s.rodzaj}>
            <span className={`znacznik ${KOLORY[s.status]}`}>{znacznikSkladnika(s.status, s.nazwa)}</span>{' '}
          </span>
        ))}
      </p>
      <p className={`podsumowanie ${braki ? 'podsumowanie-braki' : 'podsumowanie-komplet'}`}>
        {podsumowanie(braki, liczbaOsob)}
      </p>
      <div className="szczegoly-drinka">
        <Link className="przycisk-drugorzedny" href={adres}>
          Zobacz szczegóły
        </Link>
      </div>
    </li>
  );
}
