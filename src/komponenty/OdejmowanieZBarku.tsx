'use client';

// „Przygotowałem — odejmij z barku” na liście zakupów (karta F16): kliknięcie czyta aktualny
// barek i pokazuje podsumowanie, a barek zmienia dopiero „Odejmij”.
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { odczytajDopasowanie } from '../dane/drink.ts';
import type { Wybor } from '../dane/wybor.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { odczytajDoOdjecia, odejmijZBarku } from '../dane/zuzycie.ts';
import { dopasujDrink } from '../domena/dopasowanie.ts';
import { KOMUNIKATY } from '../domena/konto.ts';
import { pojedynczo } from '../domena/pojedynczo.ts';
import { KOMUNIKATY_ZUZYCIA, opisBraku, opisZmiany, planZuzycia, type PlanZuzycia } from '../domena/zuzycie.ts';
import { useGotowy } from './useGotowy.ts';

export function OdejmowanieZBarku({
  wybor,
  odjeto,
  onOdjeto,
}: {
  wybor: Wybor;
  /** Z barku odjęto już ilości dla tego wyboru. */
  odjeto: boolean;
  onOdjeto: () => void;
}) {
  const router = useRouter();
  const gotowy = useGotowy();
  const [raz] = useState(pojedynczo);
  const [trwa, ustawTrwa] = useState(false);
  const [blad, ustawBlad] = useState<string | null>(null);
  // Podsumowanie należy do wyboru, dla którego powstało: po zmianie wyboru znika.
  const [podsumowanie, ustawPodsumowanie] = useState<(PlanZuzycia & { data: string }) | null>(null);
  const plan = !odjeto && podsumowanie?.data === wybor.data ? podsumowanie : null;
  const naglowek = useRef<HTMLHeadingElement>(null);
  const przycisk = useRef<HTMLButtonElement>(null);
  const przyciskOdejmij = useRef<HTMLButtonElement>(null);
  // Przycisk, na który ma wrócić zaznaczenie, gdy znów da się go kliknąć.
  const wrocNa = useRef<typeof przycisk | null>(null);

  // Klawiatura i czytnik ekranu przechodzą na podsumowanie, które zastąpiło przycisk.
  useEffect(() => {
    if (podsumowanie) naglowek.current?.focus();
  }, [podsumowanie]);

  // Po „Anuluj” i po błędzie zaznaczenie wraca na przycisk: wyłączony albo usunięty przycisk
  // je traci. Nie zabieramy go, jeśli w czasie czekania przeszło gdzie indziej.
  useEffect(() => {
    const cel = wrocNa.current?.current;
    if (trwa || !cel) return;
    wrocNa.current = null;
    if (document.activeElement === document.body) cel.focus();
  }, [trwa, podsumowanie, blad]);

  /** Pokazuje błąd; gdy barek albo wybór mogły się zmienić, zamyka podsumowanie i odświeża. */
  function niepowodzenie(tekst: string, odswiez: boolean, cel = przycisk) {
    ustawBlad(tekst);
    // Gdy podsumowanie się zamyka, zostaje tylko pierwszy przycisk.
    wrocNa.current = odswiez ? przycisk : cel;
    if (odswiez) {
      ustawPodsumowanie(null);
      router.refresh();
    }
  }

  function zakonczone() {
    ustawPodsumowanie(null);
    onOdjeto();
    // Pobiera aktualny wybór i barek, także dla przycisku „Wstecz”.
    router.refresh();
  }

  /** Jedna akcja naraz: kolejne kliknięcia są pomijane, a przyciski nieaktywne. */
  function wykonaj(akcja: () => Promise<void>) {
    void raz(async () => {
      ustawTrwa(true);
      ustawBlad(null);
      await akcja();
      ustawTrwa(false);
    });
  }

  const przygotuj = () =>
    wykonaj(async () => {
      const klient = klientPrzegladarki();
      const [odczyt, ustawienia] = await Promise.all([
        odczytajDoOdjecia(klient),
        odczytajDopasowanie(klient, wybor.drink.id),
      ]);
      if (!odczyt.ok) niepowodzenie(odczyt.blad, false);
      // Na innym urządzeniu wybrano inny drink.
      else if (odczyt.wybor?.data !== wybor.data) niepowodzenie(KOMUNIKATY_ZUZYCIA.blad, true);
      else if (odczyt.wybor.odjeto) zakonczone();
      else if (!ustawienia.ok) {
        niepowodzenie(ustawienia.brakSieci ? KOMUNIKATY.brakSieci : KOMUNIKATY_ZUZYCIA.blad, false);
      } else {
        const drink = dopasujDrink(wybor.drink, ustawienia.dopasowanie);
        ustawPodsumowanie({ ...planZuzycia(drink, odczyt.pozycje, wybor.osoby), data: wybor.data });
      }
    });

  const odejmij = ({ data, zmiany }: PlanZuzycia & { data: string }) =>
    wykonaj(async () => {
      const zapis = await odejmijZBarku(klientPrzegladarki(), data, zmiany);
      if (zapis.ok) zakonczone();
      else niepowodzenie(zapis.blad, zapis.odswiez, przyciskOdejmij);
    });

  return (
    <>
      {plan && (
        <section className="karta karta-szeroka karta-odejmowania" aria-labelledby="odejmowanie">
          <h2 id="odejmowanie" ref={naglowek} tabIndex={-1}>
            {KOMUNIKATY_ZUZYCIA.naglowek}
          </h2>
          {plan.zmiany.length === 0 && <p className="komunikat">{KOMUNIKATY_ZUZYCIA.nicDoOdjecia}</p>}
          {plan.zmiany.length + plan.brakujace.length > 0 && (
            <ul className="lista-zakupow">
              {plan.zmiany.map((zmiana) => (
                <li key={zmiana.pozycja}>
                  <p className="wyroznienie">{opisZmiany(zmiana)}</p>
                </li>
              ))}
              {plan.brakujace.map((nazwa) => (
                <li key={nazwa}>
                  <p className="uwaga">{opisBraku(nazwa)}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="przyciski">
            {plan.zmiany.length > 0 && (
              <button
                ref={przyciskOdejmij}
                type="button"
                className="przycisk-glowny"
                disabled={trwa}
                onClick={() => odejmij(plan)}
              >
                {KOMUNIKATY_ZUZYCIA.odejmij}
              </button>
            )}
            <button
              type="button"
              className="przycisk-drugorzedny"
              disabled={trwa}
              onClick={() => {
                wrocNa.current = przycisk;
                ustawPodsumowanie(null);
                ustawBlad(null);
              }}
            >
              {KOMUNIKATY_ZUZYCIA.anuluj}
            </button>
          </div>
        </section>
      )}
      {/* Przy otwartym podsumowaniu zostaje tu najwyżej błąd. */}
      {(!plan || blad) && (
        <div className="wybor-drinka">
          {!plan && (
            <button
              ref={przycisk}
              type="button"
              className="przycisk-drugorzedny"
              disabled={odjeto || !gotowy || trwa}
              onClick={przygotuj}
            >
              {odjeto ? KOMUNIKATY_ZUZYCIA.odjeto : KOMUNIKATY_ZUZYCIA.przycisk}
            </button>
          )}
          {blad && !odjeto && (
            <p className="komunikat komunikat-blad" role="alert">
              {blad}
            </p>
          )}
        </div>
      )}
    </>
  );
}
