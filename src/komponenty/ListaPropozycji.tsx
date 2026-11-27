'use client';

// E5 w wersji z F08: nazwy dobranych drinków, znacznik „Podobne” i informacje o doborze.
// Karty drinków z brakami buduje F09. Dobór liczy się tutaj, w przeglądarce.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { EKRAN_OKAZJI } from '../domena/dostep.ts';
import { aktualneKryteria, brakKryteriow, dobierz, type DaneDoboru } from '../domena/dobor.ts';
import { KOMUNIKATY_OKAZJI, oczyscKryteria, type Kryteria } from '../domena/wybory.ts';
import { usePamiec } from './pamiecWyborow.ts';

/** Wybory z adresu strony; opisu w nim nie ma. */
export type Parametry = Partial<Record<Exclude<keyof Kryteria, 'opis'>, string>>;

export function ListaPropozycji({ parametry, dane }: { parametry: Parametry; dane: DaneDoboru }) {
  const pamiec = usePamiec();
  const router = useRouter();
  // Każdy uruchomiony dobór ma w adresie liczbę osób.
  const zAdresu = parametry.osoby !== undefined;
  // Wejście samym adresem (np. z paska kroków) przywraca ostatni dobór.
  const przywroc = !zAdresu ? (pamiec?.wyslane?.adres ?? null) : null;

  useEffect(() => {
    if (przywroc) router.replace(przywroc);
  }, [przywroc, router]);

  if (pamiec === null || przywroc) {
    return <p role="status">{KOMUNIKATY_OKAZJI.ladowanie}</p>;
  }

  const kryteria = aktualneKryteria(oczyscKryteria({ ...parametry, opis: pamiec.wyslane?.opis }), dane);
  if (!zAdresu || brakKryteriow(kryteria)) {
    return (
      <div className="karta">
        <h2>{KOMUNIKATY_OKAZJI.bezOkazji}</h2>
        <Link className="przycisk-glowny" href={EKRAN_OKAZJI}>
          Wybierz okazję
        </Link>
      </div>
    );
  }

  const { propozycje, nierozpoznanyOpis, maloPrzepisowNaBaze } = dobierz(kryteria, dane);

  return (
    <>
      {nierozpoznanyOpis && <p className="komunikat">{KOMUNIKATY_OKAZJI.nierozpoznanyOpis}</p>}
      {maloPrzepisowNaBaze !== null && (
        <p className="komunikat">
          {maloPrzepisowNaBaze === 0
            ? KOMUNIKATY_OKAZJI.brakNaBaze
            : KOMUNIKATY_OKAZJI.maloNaBaze(maloPrzepisowNaBaze)}
        </p>
      )}
      {propozycje.length > 0 && (
        <ol className="karta lista-propozycji">
          {propozycje.map(({ przepis, podobny }) => (
            <li key={przepis.klucz}>
              <span className="propozycja-nazwa">{przepis.nazwa}</span>
              {podobny && <span className="znacznik znacznik-uwaga"> Podobne</span>}
            </li>
          ))}
        </ol>
      )}
      <Link className="przycisk-drugorzedny przycisk-zmien" href={EKRAN_OKAZJI}>
        ← Zmień okazję
      </Link>
    </>
  );
}
