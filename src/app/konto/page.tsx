// E8: konto. Usunięcie konta dołoży F14.
import type { Metadata } from 'next';
import Link from 'next/link';
import { wymagajUzytkownika } from '../../dane/serwer.ts';
import { EKRAN_O_DANYCH } from '../../domena/dostep.ts';
import { nickZAdresu } from '../../domena/konto.ts';
import { NaglowekZImieniem } from '../../komponenty/NaglowekZImieniem.tsx';
import { PrzyciskWyloguj } from '../../komponenty/PrzyciskWyloguj.tsx';

// Stały tytuł: nick nie trafia do tytułu strony ani do adresu.
export const metadata: Metadata = { title: 'Konto — VibeKoktajl' };

export default async function EkranKonta() {
  const uzytkownik = await wymagajUzytkownika();

  return (
    <>
      <NaglowekZImieniem aktywne="konto" krok={null} />
      <main className="strona">
        <div className="karta">
          <h1>Konto</h1>
          <dl className="dane-konta">
            <dt>Twój nick</dt>
            <dd>{nickZAdresu(uzytkownik.email)}</dd>
          </dl>
          <PrzyciskWyloguj />
          <p className="uwaga">
            <Link className="link-dotykowy" href={EKRAN_O_DANYCH}>
              Informacja o danych
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
