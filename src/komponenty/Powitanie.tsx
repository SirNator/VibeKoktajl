'use client';

// E1: pytanie o imię (brak profilu albo „Zmień imię”) lub powitanie. Imię zapisuje się z przeglądarki
// prosto do bazy; powitanie pojawia się dopiero po udanym zapisie.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { zapiszImie } from '../dane/profil.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { EKRAN_BARKU } from '../domena/dostep.ts';
import { pojedynczo } from '../domena/pojedynczo.ts';
import { IkonaKieliszka } from './IkonaKieliszka.tsx';
import { Pole } from './Pole.tsx';
import { useGotowy } from './useGotowy.ts';

export function Powitanie({ imie }: { imie: string | null }) {
  const [zapisane, ustawZapisane] = useState(imie);
  const [zmiana, ustawZmiane] = useState(imie === null);
  const [wpisane, ustawWpisane] = useState(imie ?? '');
  const [blad, ustawBlad] = useState<string>();
  const [zapisywanie, ustawZapisywanie] = useState(false);
  const [raz] = useState(pojedynczo);
  // Po udanym zapisie klawiatura i czytnik ekranu przechodzą na nowe powitanie.
  const skupNaPowitaniu = useRef(false);
  const gotowy = useGotowy();
  const router = useRouter();

  function wyslij(zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    void raz(async () => {
      ustawZapisywanie(true);
      ustawBlad(undefined);
      const wynik = await zapiszImie(klientPrzegladarki(), wpisane);
      if (wynik.ok) {
        ustawZapisane(wynik.imie);
        ustawWpisane(wynik.imie);
        skupNaPowitaniu.current = true;
        ustawZmiane(false);
        // Kolejne ekrany mają pokazać w nagłówku nowe imię.
        router.refresh();
      } else {
        // Wpisane imię zostaje w polu.
        ustawBlad(wynik.blad);
      }
      ustawZapisywanie(false);
    });
  }

  return (
    <div className="karta">
      <IkonaKieliszka />
      <h1>VibeKoktajl</h1>
      {zmiana ? (
        <>
          <p>Dobierz drinki na każdą okazję z tego, co masz w barku, i sprawdź, czego Ci brakuje.</p>
          {/* method="post": nawet bez działającego skryptu imię nie trafi do adresu strony. */}
          <form className="formularz" method="post" noValidate onSubmit={wyslij}>
            <Pole
              id="imie"
              etykieta="Jak masz na imię?"
              type="text"
              autoComplete="given-name"
              autoCapitalize="words"
              placeholder="np. Ania"
              // Tylko po „Zmień imię”; przy pierwszym wejściu klawiatura telefonu nie wyskakuje sama.
              autoFocus={zapisane !== null}
              value={wpisane}
              onChange={(z) => ustawWpisane(z.target.value)}
              blad={blad}
            />
            <button type="submit" className="przycisk-glowny" disabled={!gotowy || zapisywanie}>
              Zaczynamy
            </button>
          </form>
        </>
      ) : (
        <>
          <h2
            className="imie"
            tabIndex={-1}
            ref={(element) => {
              if (element && skupNaPowitaniu.current) {
                skupNaPowitaniu.current = false;
                element.focus();
              }
            }}
          >
            Cześć, {zapisane}!
          </h2>
          <p>Miło Cię widzieć. Zacznijmy od sprawdzenia, co masz w barku.</p>
          <Link className="przycisk-glowny" href={EKRAN_BARKU}>
            Przejdź do barku
          </Link>
          <button type="button" className="przycisk-drugorzedny" onClick={() => ustawZmiane(true)}>
            Zmień imię
          </button>
        </>
      )}
    </div>
  );
}
