'use client';

// Karta „Dostosuj do swojego gustu” na ekranie drinka (karta F11): suwaki kwaśności, słodyczy
// i mocy, propozycja zamiennika bezalkoholowego i powrót do przepisu. Ustawienia trzyma
// i zapisuje ekran drinka.
import { useEffect, useRef } from 'react';
import {
  BEZ_DOPASOWANIA,
  KOMUNIKATY_DOPASOWANIA,
  NAJMNIEJSZY_STOPIEN,
  NAJWIEKSZY_STOPIEN,
  SUWAKI,
  opisStopnia,
  poRuchuSuwaka,
  powodNieaktywnosci,
  type Dopasowanie,
} from '../domena/dopasowanie.ts';
import type { DaneDrinka } from '../domena/drink.ts';

export function DopasowanieSmaku({
  drink,
  dopasowanie,
  gotowy,
  blad,
  onZmiana,
}: {
  /** Drink ze składnikami jak w przepisie. */
  drink: DaneDrinka;
  dopasowanie: Dopasowanie;
  gotowy: boolean;
  /** Komunikat po nieudanym zapisie. */
  blad: string | null;
  onZmiana: (nowe: Dopasowanie) => void;
}) {
  const { moc, bezAlkoholu } = dopasowanie;
  const maAlkohol = drink.skladniki.some((s) => s.alkohol);
  const zamiennik = useRef<HTMLDivElement>(null);
  // Czy w tej wizycie kliknięto „Użyj zamiennika”.
  const wlaczono = useRef(false);

  // Kliknięty przycisk znika, więc zaznaczenie przechodzi na komunikat, który go zastąpił.
  useEffect(() => {
    if (bezAlkoholu && wlaczono.current) zamiennik.current?.focus();
    wlaczono.current = false;
  }, [bezAlkoholu]);

  return (
    <section className="karta karta-szeroka" aria-labelledby="dopasowanie">
      <h2 id="dopasowanie">{KOMUNIKATY_DOPASOWANIA.naglowek}</h2>
      {SUWAKI.map((suwak) => {
        const powod = powodNieaktywnosci(drink.skladniki, dopasowanie, suwak);
        const wartosc = dopasowanie[suwak.pole];
        const opis =
          suwak.pole === 'moc' && bezAlkoholu ? KOMUNIKATY_DOPASOWANIA.bezAlkoholu : opisStopnia(wartosc);
        const id = `suwak-${suwak.pole}`;
        return (
          <div key={suwak.pole} className="suwak">
            <label htmlFor={id}>
              {suwak.nazwa}: <span aria-hidden="true">{opis}</span>
            </label>
            <input
              id={id}
              type="range"
              min={NAJMNIEJSZY_STOPIEN}
              max={NAJWIEKSZY_STOPIEN}
              step={1}
              value={wartosc}
              aria-valuetext={opis}
              aria-describedby={powod ? `${id}-powod` : undefined}
              disabled={!gotowy || powod !== null}
              onChange={(e) => onZmiana(poRuchuSuwaka(dopasowanie, suwak.pole, Number(e.target.value)))}
            />
            <div className="suwak-skala" aria-hidden="true">
              {KOMUNIKATY_DOPASOWANIA.skala.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            {powod && (
              <p id={`${id}-powod`} className="uwaga">
                {powod}
              </p>
            )}
          </div>
        );
      })}

      {bezAlkoholu ? (
        <div ref={zamiennik} className="komunikat komunikat-ok" role="status" tabIndex={-1}>
          <p>{KOMUNIKATY_DOPASOWANIA.wlaczony}</p>
        </div>
      ) : (
        moc < 0 &&
        maAlkohol && (
          <div className="komunikat komunikat-ok">
            <h3>{KOMUNIKATY_DOPASOWANIA.zamiennik}</h3>
            <p>{drink.zamiennikBezalkoholowy}</p>
            <button
              type="button"
              className="przycisk-drugorzedny"
              disabled={!gotowy}
              onClick={() => {
                wlaczono.current = true;
                onZmiana({ ...dopasowanie, bezAlkoholu: true });
              }}
            >
              {KOMUNIKATY_DOPASOWANIA.uzyjZamiennika}
            </button>
          </div>
        )
      )}

      <button
        type="button"
        className="przycisk-drugorzedny"
        disabled={!gotowy}
        onClick={() => onZmiana(BEZ_DOPASOWANIA)}
      >
        {KOMUNIKATY_DOPASOWANIA.przywroc}
      </button>
      {blad && (
        <p className="komunikat komunikat-blad" role="alert">
          {blad}
        </p>
      )}
    </section>
  );
}
