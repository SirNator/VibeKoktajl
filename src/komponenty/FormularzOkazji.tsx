'use client';

// E4: okazja albo opis, szczegóły i opcjonalna baza z barku (karta F08). Wybory zapisują się
// od razu w pamięci karty przeglądarki; nic nie trafia do bazy.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { EKRAN_BARKU } from '../domena/dostep.ts';
import { aktualneKryteria, bazyZBarku, brakKryteriow, type DaneDoboru } from '../domena/dobor.ts';
import { KOMUNIKATY } from '../domena/konto.ts';
import {
  BEZ_WYBORU,
  KOMUNIKATY_OKAZJI,
  MAKS_OSOB,
  MAKS_ZNAKOW_OPISU,
  MIN_OSOB,
  MOCE,
  SMAKI,
  adresPropozycji,
  oczyscKryteria,
  osoby,
  przepisy,
  type Kryteria,
} from '../domena/wybory.ts';
import { odczytajPamiec, usePamiec, zapiszPamiec } from './pamiecWyborow.ts';

export function FormularzOkazji({ dane }: { dane: DaneDoboru }) {
  const pamiec = usePamiec();
  const [blad, ustawBlad] = useState<string | null>(null);
  const [pozniej, ustawPozniej] = useState(false);
  const [dobiera, uruchom] = useTransition();
  const mniej = useRef<HTMLButtonElement>(null);
  const wiecej = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  // Przed załadowaniem skryptu pola są nieaktywne, żeby nic wpisanego nie przepadło.
  const gotowy = pamiec !== null;
  const zapisane = pamiec?.wybory ?? BEZ_WYBORU;
  const wybory = gotowy ? aktualneKryteria(zapisane, dane) : zapisane;
  const bazy = bazyZBarku(dane.barek, dane.przepisy);
  const zniknelo = wybory.baza !== zapisane.baza || wybory.okazja !== zapisane.okazja;

  // Baza usunięta z barku wraca do „Bez bazy” także w pamięci (W1).
  useEffect(() => {
    if (!zniknelo) return;
    const dotad = odczytajPamiec();
    zapiszPamiec({ ...dotad, wybory: aktualneKryteria(dotad.wybory, dane) });
  }, [zniknelo, dane]);

  // Zmiana nakłada się na to, co jest w pamięci teraz, a nie na to, co było przy rysowaniu
  // ekranu: dwie szybkie zmiany nie kasują się nawzajem.
  function zmien(zmiana: Partial<Kryteria>) {
    const dotad = odczytajPamiec();
    zapiszPamiec({ ...dotad, wybory: { ...aktualneKryteria(dotad.wybory, dane), ...zmiana } });
    ustawBlad(null);
  }

  function zmienOsoby(o: number) {
    const liczba = Math.min(MAKS_OSOB, Math.max(MIN_OSOB, odczytajPamiec().wybory.osoby + o));
    zmien({ osoby: liczba });
    // Przycisk, który właśnie się wyłączy, straciłby zaznaczenie: przechodzi na drugi.
    if (liczba === MIN_OSOB) wiecej.current?.focus();
    if (liczba === MAKS_OSOB) mniej.current?.focus();
  }

  function pokaz(zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    const kryteria = oczyscKryteria(wybory);
    if (brakKryteriow(kryteria)) {
      ustawBlad(KOMUNIKATY_OKAZJI.brakKryteriow);
      return;
    }
    if (!navigator.onLine) {
      ustawBlad(KOMUNIKATY.brakSieci);
      return;
    }
    ustawBlad(null);
    const adres = adresPropozycji(kryteria);
    zapiszPamiec({ ...odczytajPamiec(), wybory: kryteria, wyslane: { adres, opis: kryteria.opis } });
    uruchom(() => router.push(adres));
  }

  return (
    <form className="formularz-okazji" method="post" noValidate onSubmit={pokaz}>
      <section className="karta" aria-labelledby="sekcja-okazja">
        <h2 id="sekcja-okazja">1. Okazja</h2>
        <div className="chipy" role="group" aria-labelledby="sekcja-okazja">
          {dane.okazje.map((okazja) => (
            <button
              key={okazja.klucz}
              type="button"
              className="chip"
              disabled={!gotowy}
              aria-pressed={wybory.okazja === okazja.klucz}
              onClick={() => zmien({ okazja: wybory.okazja === okazja.klucz ? null : okazja.klucz })}
            >
              {okazja.nazwa}
            </button>
          ))}
        </div>
        <div className="pole">
          <label htmlFor="opis">…albo opisz sytuację własnymi słowami</label>
          <textarea
            id="opis"
            rows={3}
            maxLength={MAKS_ZNAKOW_OPISU}
            placeholder="np. wieczór filmowy ze Star Wars, przystawki: chipsy, popcorn"
            disabled={!gotowy}
            value={wybory.opis}
            onChange={(zdarzenie) => zmien({ opis: zdarzenie.target.value })}
          />
        </div>
      </section>

      <section className="karta" aria-labelledby="sekcja-szczegoly">
        <h2 id="sekcja-szczegoly">2. Szczegóły</h2>

        <div className="grupa">
          <p id="etykieta-osob" className="etykieta">
            Liczba osób
          </p>
          <div className="licznik" role="group" aria-labelledby="etykieta-osob">
            <button
              ref={mniej}
              type="button"
              className="przycisk-drugorzedny przycisk-licznika"
              aria-label="Mniej osób"
              disabled={!gotowy || wybory.osoby <= MIN_OSOB}
              onClick={() => zmienOsoby(-1)}
            >
              −
            </button>
            <output aria-live="polite">{osoby(wybory.osoby)}</output>
            <button
              ref={wiecej}
              type="button"
              className="przycisk-drugorzedny przycisk-licznika"
              aria-label="Więcej osób"
              disabled={!gotowy || wybory.osoby >= MAKS_OSOB}
              onClick={() => zmienOsoby(1)}
            >
              +
            </button>
          </div>
          <p className="uwaga">
            Przeliczymy ilości składników: 1 drink na osobę (od {MIN_OSOB} do {MAKS_OSOB} osób).
          </p>
        </div>

        <div className="pole">
          <label htmlFor="smak">Profil smaku</label>
          <select
            id="smak"
            disabled={!gotowy}
            value={wybory.smak ?? ''}
            onChange={(zdarzenie) => zmien({ smak: oczyscKryteria({ smak: zdarzenie.target.value }).smak })}
          >
            <option value="">Dowolny</option>
            {SMAKI.map((smak) => (
              <option key={smak.id} value={smak.id}>
                {smak.nazwa}
              </option>
            ))}
          </select>
        </div>

        <div className="grupa">
          <h3 id="etykieta-mocy">Moc drinka</h3>
          <div className="chipy" role="group" aria-labelledby="etykieta-mocy">
            {MOCE.map((moc) => (
              <button
                key={moc.id}
                type="button"
                className="chip"
                disabled={!gotowy}
                aria-pressed={wybory.moc === moc.id}
                onClick={() => zmien({ moc: wybory.moc === moc.id ? null : moc.id })}
              >
                {moc.nazwa}
              </button>
            ))}
          </div>
          <ul className="opisy-mocy">
            {MOCE.map((moc) => (
              <li key={moc.id} className={wybory.moc === moc.id ? 'wybrany' : undefined}>
                {moc.nazwa} — {moc.opis}
              </li>
            ))}
          </ul>
        </div>

        <div className="grupa">
          <h3>Dopasuj do jedzenia</h3>
          {/* Wygląda na nieaktywny, ale da się go kliknąć, żeby przeczytać komunikat. */}
          <button type="button" className="chip chip-pozniej" aria-disabled="true" onClick={() => ustawPozniej(true)}>
            Dopasowanie do jedzenia
          </button>
          <div role="status">{pozniej && <p className="komunikat">{KOMUNIKATY_OKAZJI.pozniej}</p>}</div>
        </div>
      </section>

      <section className="karta" aria-labelledby="sekcja-baza">
        <div className="tytul-sekcji">
          <h2 id="sekcja-baza">3. Baza drinka</h2>
          <span className="znacznik">opcjonalnie</span>
        </div>
        {bazy.length === 0 ? (
          <>
            <p>{KOMUNIKATY_OKAZJI.brakAlkoholi}</p>
            <Link className="link-dotykowy" href={EKRAN_BARKU}>
              Dodaj je w barku
            </Link>
          </>
        ) : (
          <>
            <p className="uwaga">
              Możesz pominąć ten krok. Jeśli wybierzesz alkohol ze swojego barku, pokażemy tylko drinki na jego bazie.
            </p>
            <div className="pole">
              <label htmlFor="baza">Główny alkohol z Twojego barku</label>
              <select
                id="baza"
                disabled={!gotowy}
                value={wybory.baza ?? ''}
                onChange={(zdarzenie) => zmien({ baza: zdarzenie.target.value || null })}
              >
                <option value="">Bez bazy — dobierz za mnie</option>
                {bazy.map((baza) => (
                  <option key={baza.rodzaj} value={baza.rodzaj}>
                    {baza.nazwa} — {przepisy(baza.liczbaPrzepisow)}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </section>

      {blad && (
        <p className="komunikat komunikat-blad" role="alert">
          {blad}
        </p>
      )}
      <div className="przyciski przyciski-okazji">
        <Link className="przycisk-drugorzedny" href={EKRAN_BARKU}>
          ← Wróć do barku
        </Link>
        <button type="submit" className="przycisk-glowny" disabled={!gotowy || dobiera}>
          Pokaż propozycje drinków
        </button>
      </div>
    </form>
  );
}
