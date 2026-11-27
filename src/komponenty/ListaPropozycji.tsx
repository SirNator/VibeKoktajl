'use client';

// E5: karty dobranych drinków z brakami (karta F09), linia kryteriów i informacje o doborze
// (F08). Dobór i braki liczą się tutaj, w przeglądarce.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { statusyRodzajow } from '../domena/braki.ts';
import { EKRAN_OKAZJI } from '../domena/dostep.ts';
import { aktualneKryteria, brakKryteriow, dobierz } from '../domena/dobor.ts';
import { liniaKryteriow, type DanePropozycji } from '../domena/karty.ts';
import { KOMUNIKATY_OKAZJI, adresDrinka, oczyscKryteria, type Kryteria } from '../domena/wybory.ts';
import { KartaDrinka } from './KartaDrinka.tsx';
import { usePamiec } from './pamiecWyborow.ts';

/** Wybory z adresu strony; opisu w nim nie ma. */
export type Parametry = Partial<Record<Exclude<keyof Kryteria, 'opis'>, string>>;

export function ListaPropozycji({ parametry, dane }: { parametry: Parametry; dane: DanePropozycji }) {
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

  const { propozycje, okazja, nierozpoznanyOpis, maloPrzepisowNaBaze } = dobierz(kryteria, dane);

  return (
    <>
      <p className="uwaga kryteria">{liniaKryteriow(kryteria, okazja, dane)}</p>
      {nierozpoznanyOpis &&<p className="komunikat">{KOMUNIKATY_OKAZJI.nierozpoznanyOpis}</p>}
      {maloPrzepisowNaBaze !== null && (
        <p className="komunikat">
          {maloPrzepisowNaBaze === 0
            ? KOMUNIKATY_OKAZJI.brakNaBaze
            : KOMUNIKATY_OKAZJI.maloNaBaze(maloPrzepisowNaBaze)}
        </p>
      )}
      {propozycje.length > 0 && (
        <ol className="siatka-propozycji">
          {propozycje.map(({ przepis, podobny }) => (
            <KartaDrinka
              key={przepis.klucz}
              nazwa={przepis.nazwa}
              drink={dane.drinki[przepis.klucz]}
              skladniki={[...statusyRodzajow(przepis.skladniki, dane.barek, kryteria.osoby)].map(
                ([rodzaj, status]) => ({ rodzaj, status, nazwa: dane.nazwyRodzajow[rodzaj] }),
              )}
              podobny={podobny}
              liczbaOsob={kryteria.osoby}
              adres={adresDrinka(przepis.klucz, kryteria.osoby)}
            />
          ))}
        </ol>
      )}
      <Link className="przycisk-drugorzedny przycisk-zmien" href={EKRAN_OKAZJI}>
        ← Zmień okazję
      </Link>
    </>
  );
}
