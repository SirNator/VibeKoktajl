'use client';

// E0: zakładki „Zaloguj się” i „Załóż konto”. Hasło trafia prosto z przeglądarki do usługi logowania.
import Link from 'next/link';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { zaloguj, zarejestruj } from '../dane/konto.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { EKRAN_O_DANYCH, EKRAN_PO_ZALOGOWANIU } from '../domena/dostep.ts';
import { KOMUNIKATY, type BledyKonta } from '../domena/konto.ts';
import { pojedynczo } from '../domena/pojedynczo.ts';

const ZAKLADKI = [
  { id: 'logowanie', nazwa: 'Zaloguj się' },
  { id: 'rejestracja', nazwa: 'Załóż konto' },
] as const;

type Zakladka = (typeof ZAKLADKI)[number]['id'];

const bezZmian = () => () => {};

/** Fałsz, dopóki kod nie działa w przeglądarce. */
const useGotowy = () => useSyncExternalStore(bezZmian, () => true, () => false);

function Pole({
  id,
  etykieta,
  blad,
  ...pole
}: {
  id: string;
  etykieta: string;
  blad?: string;
  type: 'text' | 'password';
  autoComplete: string;
  value: string;
  onChange: (zdarzenie: { target: { value: string } }) => void;
}) {
  return (
    <div className="pole">
      <label htmlFor={id}>{etykieta}</label>
      <input
        id={id}
        name={id}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={blad ? true : undefined}
        aria-describedby={blad ? `${id}-blad` : undefined}
        {...pole}
      />
      {blad && (
        <p id={`${id}-blad`} className="blad-pola" role="alert">
          {blad}
        </p>
      )}
    </div>
  );
}

export function FormularzKonta() {
  const [zakladka, ustawZakladke] = useState<Zakladka>('logowanie');
  const [nick, ustawNick] = useState('');
  const [haslo, ustawHaslo] = useState('');
  const [powtorzenie, ustawPowtorzenie] = useState('');
  const [bledy, ustawBledy] = useState<BledyKonta>({});
  const [wysylanie, ustawWysylanie] = useState(false);
  const [raz] = useState(pojedynczo);
  const gotowy = useGotowy();
  const rejestracja = zakladka === 'rejestracja';

  function przelacz(nowa: Zakladka) {
    ustawZakladke(nowa);
    ustawHaslo('');
    ustawPowtorzenie('');
    ustawBledy({});
  }

  function wyslij(zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    void raz(async () => {
      ustawWysylanie(true);
      ustawBledy({});
      const supabase = klientPrzegladarki();
      const wynik = rejestracja
        ? await zarejestruj(supabase, { nick, haslo, powtorzenie })
        : await zaloguj(supabase, { nick, haslo });
      if (wynik.ok) {
        // Przycisk zostaje zablokowany do czasu otwarcia następnego ekranu.
        // replace: „wstecz” nie wraca do formularza z wpisanym hasłem.
        window.location.replace(EKRAN_PO_ZALOGOWANIU);
        return;
      }
      ustawBledy(wynik.bledy);
      if (wynik.bledy.formularz === KOMUNIKATY.brakSieci) {
        ustawHaslo('');
        ustawPowtorzenie('');
      }
      ustawWysylanie(false);
    });
  }

  return (
    <>
      <div className="zakladki" role="group" aria-label="Logowanie albo rejestracja">
        {ZAKLADKI.map(({ id, nazwa }) => (
          <button
            key={id}
            type="button"
            className="zakladka"
            aria-pressed={zakladka === id}
            disabled={wysylanie}
            onClick={() => przelacz(id)}
          >
            {nazwa}
          </button>
        ))}
      </div>

      {/* method="post": nawet bez działającego skryptu nick i hasło nie trafią do adresu strony. */}
      <form className="formularz" method="post" noValidate onSubmit={wyslij}>
        <Pole
          id="nick"
          etykieta="Nick"
          type="text"
          autoComplete="username"
          value={nick}
          onChange={(z) => ustawNick(z.target.value)}
          blad={bledy.nick}
        />
        <Pole
          id="haslo"
          etykieta="Hasło"
          type="password"
          autoComplete={rejestracja ? 'new-password' : 'current-password'}
          value={haslo}
          onChange={(z) => ustawHaslo(z.target.value)}
          blad={bledy.haslo}
        />
        {rejestracja && (
          <Pole
            id="powtorzenie"
            etykieta="Powtórz hasło"
            type="password"
            autoComplete="new-password"
            value={powtorzenie}
            onChange={(z) => ustawPowtorzenie(z.target.value)}
            blad={bledy.powtorzenie}
          />
        )}
        {bledy.formularz && (
          <p className="komunikat komunikat-blad" role="alert">
            {bledy.formularz}
          </p>
        )}
        <button type="submit" className="przycisk-glowny" disabled={!gotowy || wysylanie}>
          {rejestracja ? 'Załóż konto' : 'Zaloguj się'}
        </button>
      </form>

      {rejestracja && <p className="uwaga">Zapamiętaj hasło — nie da się go odzyskać e-mailem</p>}
      <p className="uwaga">
        <Link className="link-dotykowy" href={EKRAN_O_DANYCH}>
          Informacja o danych
        </Link>
      </p>
    </>
  );
}
