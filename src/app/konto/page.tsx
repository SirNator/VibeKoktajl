// E8: konto — nick, wylogowanie (F01), „Twoje dane”, „Źródła danych” i usunięcie konta (F14).
import type { Metadata } from 'next';
import Link from 'next/link';
import { wymagajUzytkownika } from '../../dane/serwer.ts';
import { czytajZrodla } from '../../dane/zrodla.ts';
import { EKRAN_O_DANYCH } from '../../domena/dostep.ts';
import { nickZAdresu } from '../../domena/konto.ts';
import { NaglowekZImieniem } from '../../komponenty/NaglowekZImieniem.tsx';
import { PrzyciskWyloguj } from '../../komponenty/PrzyciskWyloguj.tsx';
import { UsuwanieKonta } from '../../komponenty/UsuwanieKonta.tsx';
import { ZbieraneDane } from '../../komponenty/ZbieraneDane.tsx';
import { ZrodlaDanych } from '../../komponenty/ZrodlaDanych.tsx';

// Stały tytuł: nick nie trafia do tytułu strony ani do adresu.
export const metadata: Metadata = { title: 'Konto — VibeKoktajl' };

export default async function EkranKonta() {
  const uzytkownik = await wymagajUzytkownika();
  const nick = nickZAdresu(uzytkownik.email);
  const zrodla = await czytajZrodla();

  return (
    <>
      <NaglowekZImieniem aktywne="konto" krok={null} />
      <main className="strona">
        <div className="karta">
          <h1>Konto</h1>
          <dl className="dane-konta">
            <dt>Twój nick</dt>
            <dd>{nick}</dd>
          </dl>
          <PrzyciskWyloguj />
          <section className="sekcja-konta" aria-labelledby="twoje-dane">
            <h2 id="twoje-dane">Twoje dane</h2>
            <ZbieraneDane />
            <p className="uwaga">
              <Link className="link-dotykowy" href={EKRAN_O_DANYCH}>
                Informacja o danych
              </Link>
            </p>
          </section>
          <section className="sekcja-konta" aria-labelledby="zrodla-danych">
            <h2 id="zrodla-danych">Źródła danych</h2>
            <ZrodlaDanych zrodla={zrodla} />
          </section>
          <div className="sekcja-konta">
            <UsuwanieKonta nick={nick} />
          </div>
        </div>
      </main>
    </>
  );
}
