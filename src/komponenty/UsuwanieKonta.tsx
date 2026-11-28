'use client';

// E8: „Usuń konto” z potwierdzeniem (karta F14). Nic nie jest usuwane, dopóki użytkownik nie
// wpisze swojego nicku i nie kliknie „Usuń na zawsze”.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { wyloguj } from '../dane/konto.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { poprosOUsuniecie } from '../dane/usuwanie-konta.ts';
import { EKRAN_LOGOWANIA } from '../domena/dostep.ts';
import { nickZgodny } from '../domena/konto.ts';
import { pojedynczo } from '../domena/pojedynczo.ts';
import { KOMUNIKATY_USUWANIA, PARAMETR_PO_USUNIECIU } from '../domena/usuwanie-konta.ts';
import { Pole } from './Pole.tsx';
import { wyczyscWybory } from './pamiecWyborow.ts';
import { useGotowy } from './useGotowy.ts';

export function UsuwanieKonta({ nick }: { nick: string }) {
  const [otwarte, ustawOtwarte] = useState(false);
  const [wpisany, ustawWpisany] = useState('');
  const [usuwanie, ustawUsuwanie] = useState(false);
  const [blad, ustawBlad] = useState('');
  const [raz] = useState(pojedynczo);
  const gotowy = useGotowy();
  const zgodny = nickZgodny(wpisany, nick);

  // Zaznaczenie (klawiatura, czytnik ekranu) nie ginie, gdy przyciski znikają albo są zablokowane.
  const przyciskOtwarcia = useRef<HTMLButtonElement>(null);
  const przyciskUsuniecia = useRef<HTMLButtonElement>(null);
  const bylOtwarty = useRef(false);

  useEffect(() => {
    if (otwarte) document.getElementById('nick-potwierdzenie')?.focus();
    else if (bylOtwarty.current) przyciskOtwarcia.current?.focus();
    bylOtwarty.current = otwarte;
  }, [otwarte]);

  useEffect(() => {
    if (blad) przyciskUsuniecia.current?.focus();
  }, [blad]);

  function anuluj() {
    ustawOtwarte(false);
    ustawWpisany('');
    ustawBlad('');
  }

  function usun(zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    // Także Enter w polu nie usuwa przy niezgodnym nicku.
    if (!zgodny) return;
    void raz(async () => {
      ustawUsuwanie(true);
      ustawBlad('');
      const wynik = await poprosOUsuniecie(wpisany);
      if (wynik.stan === 'blad') {
        ustawBlad(wynik.blad);
        ustawUsuwanie(false);
        return;
      }
      // Przyciski zostają zablokowane do czasu otwarcia ekranu logowania.
      if (wynik.stan === 'usuniete') await wyloguj(klientPrzegladarki());
      wyczyscWybory();
      // replace: „wstecz” nie wraca do ekranu usuniętego konta.
      window.location.replace(
        wynik.stan === 'usuniete'
          ? `${EKRAN_LOGOWANIA}?${PARAMETR_PO_USUNIECIU.nazwa}=${PARAMETR_PO_USUNIECIU.wartosc}`
          : EKRAN_LOGOWANIA,
      );
    });
  }

  if (!otwarte) {
    return (
      <button
        ref={przyciskOtwarcia}
        type="button"
        className="przycisk-drugorzedny"
        disabled={!gotowy}
        onClick={() => ustawOtwarte(true)}
      >
        Usuń konto
      </button>
    );
  }

  return (
    <form className="formularz" method="post" noValidate onSubmit={usun} aria-labelledby="usuwanie-ostrzezenie">
      <p id="usuwanie-ostrzezenie" className="komunikat komunikat-blad">
        {KOMUNIKATY_USUWANIA.ostrzezenie}
      </p>
      <Pole
        id="nick-potwierdzenie"
        etykieta="Wpisz swój nick, żeby potwierdzić"
        type="text"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        readOnly={usuwanie}
        value={wpisany}
        onChange={(z) => ustawWpisany(z.target.value)}
      />
      {blad && (
        <p className="komunikat komunikat-blad" role="alert">
          {blad}
        </p>
      )}
      {/* Przyciski drugorzędne: jedynym głównym na ekranie zostaje „Wyloguj się” (DESIGN.md). */}
      <div className="przyciski-usuwania">
        <button
          ref={przyciskUsuniecia}
          type="submit"
          className="przycisk-drugorzedny przycisk-usun-konto"
          disabled={!zgodny || usuwanie}
        >
          Usuń na zawsze
        </button>
        <button type="button" className="przycisk-drugorzedny" disabled={usuwanie} onClick={anuluj}>
          Anuluj
        </button>
      </div>
    </form>
  );
}
