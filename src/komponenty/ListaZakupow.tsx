'use client';

// E7: wybrany drink i lista rzeczy do kupienia (karta F12). Lista liczy się z aktualnego barku
// i suwaków drinka (karta F11), więc po dodaniu produktu skraca się sama. Po odjęciu z barku (karta F16) znika, bo zużyte
// składniki wyglądałyby na brakujące (decyzja właściciela 27.11.2026, PA-18).
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Wybor } from '../dane/wybor.ts';
import { dopasujDrink } from '../domena/dopasowanie.ts';
import { EKRAN_BARKU, EKRAN_PROPOZYCJI } from '../domena/dostep.ts';
import { KOMUNIKATY_DRINKA } from '../domena/drink.ts';
import { KOMUNIKATY_ZAKUPOW, gratulacje, listaZakupow, naglowekWyboru } from '../domena/zakupy.ts';
import { KOMUNIKATY_ZUZYCIA } from '../domena/zuzycie.ts';
import { OdejmowanieZBarku } from './OdejmowanieZBarku.tsx';

export function ListaZakupow({ wybor, imie }: { wybor: Wybor; imie: string | null }) {
  // Data wyboru, z którego właśnie odjęto: ekran zmienia się od razu, zanim wrócą świeże dane.
  const [odjetyWybor, ustawOdjetyWybor] = useState<string | null>(null);
  const odjeto = wybor.odjetoZBarku || odjetyWybor === wybor.data;
  const drink = dopasujDrink(wybor.drink, wybor.drink.dopasowanie);
  const pozycje = odjeto ? [] : listaZakupow(drink, wybor.osoby, wybor.wersja);
  const komunikat = useRef<HTMLParagraphElement>(null);

  // Kliknięty przycisk staje się nieaktywny, więc zaznaczenie przechodzi na komunikat.
  useEffect(() => {
    if (odjetyWybor) komunikat.current?.focus();
  }, [odjetyWybor]);

  return (
    <>
      <h1>{naglowekWyboru(wybor.drink.nazwa)}</h1>
      {odjeto ? (
        <p ref={komunikat} className="komunikat komunikat-ok" role="status" tabIndex={-1}>
          {KOMUNIKATY_ZUZYCIA.zaktualizowano}
        </p>
      ) : (
        <>
          <p>{gratulacje(imie, wybor.osoby)}</p>
          {pozycje.length === 0 ? (
            <p className="komunikat komunikat-ok">{KOMUNIKATY_ZAKUPOW.wszystkoJest}</p>
          ) : (
            <section className="karta karta-szeroka" aria-labelledby="zakupy">
              <h2 id="zakupy">{KOMUNIKATY_ZAKUPOW.naglowekListy}</h2>
              <ul className="lista-zakupow">
                {pozycje.map((pozycja) => (
                  <li key={pozycja.rodzaj}>
                    <p className="wyroznienie">{pozycja.tekst}</p>
                    {pozycja.brakTanszego && (
                      <p className="znacznik znacznik-uwaga">{KOMUNIKATY_DRINKA.brakTanszego}</p>
                    )}
                    {pozycja.siec && <p className="znacznik skladnik-siec">{pozycja.siec}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      <OdejmowanieZBarku wybor={wybor} odjeto={odjeto} onOdjeto={() => ustawOdjetyWybor(wybor.data)} />
      <div className="przyciski przyciski-wyboru">
        <Link className="przycisk-glowny" href={EKRAN_PROPOZYCJI}>
          Wróć do propozycji
        </Link>
        <Link className="przycisk-drugorzedny" href={EKRAN_BARKU}>
          Do barku
        </Link>
      </div>
    </>
  );
}
