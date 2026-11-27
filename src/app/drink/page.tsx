// Wejście z kroku „Drink” na pasku: ostatnio oglądany drink zna tylko przeglądarka.
import type { Metadata } from 'next';
import { wymagajUzytkownika } from '../../dane/serwer.ts';
import { NaglowekZImieniem } from '../../komponenty/NaglowekZImieniem.tsx';
import { OstatniDrink } from '../../komponenty/OstatniDrink.tsx';

export const metadata: Metadata = { title: 'Drink — VibeKoktajl' };

export default async function EkranOstatniegoDrinka() {
  await wymagajUzytkownika();

  return (
    <>
      <NaglowekZImieniem krok="drink" />
      <main className="strona dobor drink">
        <OstatniDrink />
      </main>
    </>
  );
}
