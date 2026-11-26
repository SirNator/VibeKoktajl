// E2: na razie tylko miejsce docelowe przycisku „Przejdź do barku”. Barek buduje F05.
import type { Metadata } from 'next';
import { wymagajUzytkownika } from '../../dane/serwer.ts';
import { NaglowekZImieniem } from '../../komponenty/NaglowekZImieniem.tsx';

export const metadata: Metadata = { title: 'Twój barek — VibeKoktajl' };

export default async function EkranBarku() {
  await wymagajUzytkownika();

  return (
    <>
      <NaglowekZImieniem />
      <main className="strona">
        <div className="karta">
          <h1>Twój barek</h1>
          <p>Barek pojawi się tu wkrótce.</p>
        </div>
      </main>
    </>
  );
}
