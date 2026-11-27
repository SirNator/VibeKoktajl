'use client';

// Krok „Drink” na pasku (karta F10): wraca do ostatnio oglądanego drinka, z liczbą osób
// z ostatniego doboru. Ostatni drink jest tylko w pamięci karty przeglądarki.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { EKRAN_PROPOZYCJI } from '../domena/dostep.ts';
import { KOMUNIKATY_DRINKA } from '../domena/drink.ts';
import { adresDrinka } from '../domena/wybory.ts';
import { osobyZDoboru, usePamiec } from './pamiecWyborow.ts';

export function OstatniDrink() {
  const pamiec = usePamiec();
  const router = useRouter();
  const drink = pamiec?.drink;
  const adres = drink ? adresDrinka(drink.klucz, osobyZDoboru(pamiec) ?? drink.osoby) : null;

  useEffect(() => {
    if (adres) router.replace(adres);
  }, [adres, router]);

  if (pamiec === null || adres) return <p role="status">{KOMUNIKATY_DRINKA.ladowanie}</p>;

  return (
    <div className="karta">
      <h1>{KOMUNIKATY_DRINKA.niewybrany}</h1>
      <p>Wybierz drinka z listy propozycji.</p>
      <Link className="przycisk-glowny" href={EKRAN_PROPOZYCJI}>
        Do propozycji
      </Link>
    </div>
  );
}
