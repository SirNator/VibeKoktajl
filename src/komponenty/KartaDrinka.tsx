'use client';

// Karta drinka na ekranie propozycji (karta F09): obraz, opis, sposób podania, znaczniki
// składników i podsumowanie braków na podaną liczbę osób.
import { useState } from 'react';
import type { Status } from '../domena/braki.ts';
import { podsumowanie, znacznikSkladnika, type OpisDrinka } from '../domena/karty.ts';
import { IkonaKieliszka } from './IkonaKieliszka.tsx';

const KOLORY: Record<Status, string> = {
  mam: 'znacznik-ok',
  za_malo: 'znacznik-uwaga',
  brakuje: 'znacznik-uwaga',
};

// Bez obrazu (albo gdy się nie wczyta) pokazujemy grafikę zastępczą w tych samych proporcjach.
function ObrazDrinka({ adres }: { adres: string | null }) {
  const [nieWczytany, setNieWczytany] = useState(false);
  if (!adres || nieWczytany) {
    return (
      <div className="obraz-drinka obraz-zastepczy">
        <IkonaKieliszka />
      </div>
    );
  }
  return (
    // Plik ma już rozmiar przygotowany przy imporcie, więc nie przetwarzamy go drugi raz.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="obraz-drinka"
      src={adres}
      // Obraz powtarza nazwę drinka, która stoi pod nim.
      alt=""
      width={480}
      height={360}
      loading="lazy"
      onError={() => setNieWczytany(true)}
    />
  );
}

export function KartaDrinka({
  nazwa,
  drink,
  skladniki,
  podobny,
  liczbaOsob,
}: {
  nazwa: string;
  drink: OpisDrinka;
  /** Po jednym na rodzaj składnika, w kolejności wyświetlania. */
  skladniki: { rodzaj: string; nazwa: string; status: Status }[];
  podobny: boolean;
  liczbaOsob: number;
}) {
  const braki = skladniki.filter((s) => s.status !== 'mam').length;

  return (
    <li className="karta karta-drinka">
      <ObrazDrinka key={drink.obraz} adres={drink.obraz} />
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
      {/* Ekran drinka buduje F10; do tego czasu przycisk jest nieaktywny. */}
      <div className="szczegoly-drinka">
        <button type="button" className="przycisk-drugorzedny" disabled>
          Zobacz szczegóły
        </button>
        <span className="znacznik">wkrótce</span>
      </div>
    </li>
  );
}
