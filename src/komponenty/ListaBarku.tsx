'use client';

// E2: karty kategorii z pozycjami barku i usuwanie „✕”. Usuwanie idzie z przeglądarki prosto
// do bazy; pozycja znika i pojawia się „Usunięto” dopiero po zapisie.
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { usunPozycje } from '../dane/barek.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import {
  KOMUNIKATY_BARKU,
  ilosc,
  nazwaZMarka,
  niskiStan,
  stanWProcentach,
  wKategoriach,
  type PozycjaBarku,
} from '../domena/barek.ts';
import { useGotowy } from './useGotowy.ts';

type Komunikat = { tekst: string; blad: boolean };

export function ListaBarku({ pozycje }: { pozycje: PozycjaBarku[] }) {
  const [usuniete, ustawUsuniete] = useState<ReadonlySet<string>>(new Set<string>());
  const [usuwane, ustawUsuwane] = useState<ReadonlySet<string>>(new Set<string>());
  const [komunikat, ustawKomunikat] = useState<Komunikat | null>(null);
  // Blokada podwójnego kliknięcia: osobna dla każdej pozycji i działa przed odświeżeniem widoku.
  const wToku = useRef(new Set<string>());
  // Po usunięciu przycisk znika, więc klawiatura i czytnik ekranu przechodzą na komunikat.
  const skupNaKomunikacie = useRef(false);
  const gotowy = useGotowy();
  const router = useRouter();

  async function usun(pozycja: PozycjaBarku) {
    const { id } = pozycja;
    if (wToku.current.has(id)) return;
    wToku.current.add(id);
    ustawUsuwane(new Set(wToku.current));
    ustawKomunikat(null);

    const wynik = await usunPozycje(klientPrzegladarki(), id);

    wToku.current.delete(id);
    ustawUsuwane(new Set(wToku.current));
    if (!wynik.ok) {
      ustawKomunikat({ tekst: wynik.blad, blad: true });
      return;
    }
    ustawUsuniete((dotad) => new Set(dotad).add(id));
    // Pozycji mogło już nie być (usunięta na innym urządzeniu): znika bez komunikatu.
    if (wynik.usunieto) {
      skupNaKomunikacie.current = true;
      ustawKomunikat({ tekst: KOMUNIKATY_BARKU.usunieto(nazwaZMarka(pozycja)), blad: false });
    }
    // Pobiera aktualny barek z bazy.
    router.refresh();
  }

  const kategorie = wKategoriach(pozycje.filter((p) => !usuniete.has(p.id)));

  return (
    <div className="lista-barku">
      {kategorie.length === 0 && (
        <div className="karta">
          <h2>{KOMUNIKATY_BARKU.pusty}</h2>
          <p>{KOMUNIKATY_BARKU.wskazowka}</p>
        </div>
      )}

      {kategorie.map((kategoria) => (
        <section key={kategoria.id} className="karta karta-kategorii" aria-labelledby={`kat-${kategoria.id}`}>
          <h2 id={`kat-${kategoria.id}`}>{kategoria.nazwa}</h2>
          <ul>
            {kategoria.pozycje.map((pozycja) => {
              const nazwa = nazwaZMarka(pozycja);
              const stan = stanWProcentach(pozycja);
              return (
                <li key={pozycja.id} className="pozycja">
                  <div className="pozycja-opis">
                    <p className="pozycja-nazwa">{nazwa}</p>
                    <p className="uwaga">
                      {pozycja.rodzaj.nazwa} · {ilosc(pozycja)}
                    </p>
                    {pozycja.wycofany && <p className="znacznik znacznik-uwaga">wycofany</p>}
                    {/* Ekran produktu buduje F07; do tego czasu to nie jest link. */}
                    <p className="znacznik">Szczegóły → wkrótce</p>
                  </div>
                  {stan !== null && (
                    <div className="pozycja-stan">
                      <span className="pasek" aria-hidden="true">
                        <span
                          className={niskiStan(stan) ? 'pasek-wypelnienie pasek-niski' : 'pasek-wypelnienie'}
                          style={{ width: `${stan}%` }}
                        />
                      </span>
                      <span className="pasek-procent">
                        <span className="tylko-dla-czytnika">Stan: </span>
                        {stan}%
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    className="przycisk-drugorzedny przycisk-usun"
                    aria-label={`Usuń ${nazwa}`}
                    disabled={!gotowy || usuwane.has(pozycja.id)}
                    onClick={() => void usun(pozycja)}
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="komunikat-dolny">
        {/* Obszar istnieje od początku, żeby czytnik ekranu ogłosił nową treść. */}
        <div role="status">
          {komunikat && !komunikat.blad && (
            <p
              className="komunikat komunikat-ok"
              tabIndex={-1}
              ref={(element) => {
                if (element && skupNaKomunikacie.current) {
                  skupNaKomunikacie.current = false;
                  element.focus({ preventScroll: true });
                }
              }}
            >
              {komunikat.tekst}
            </p>
          )}
        </div>
        {komunikat?.blad && (
          <p className="komunikat komunikat-blad" role="alert">
            {komunikat.tekst}
          </p>
        )}
      </div>
    </div>
  );
}
