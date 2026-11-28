'use client';

// E2: dodawanie, karty kategorii z pozycjami barku i usuwanie „✕”. Zapisy idą z przeglądarki
// prosto do bazy; pozycja znika i pojawia się „Usunięto” dopiero po zapisie.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { usunPozycje } from '../dane/barek.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import {
  CZAS_KOMUNIKATU_MS,
  KOMUNIKATY_BARKU,
  ilosc,
  nazwaZMarka,
  niskiStan,
  stanWProcentach,
  wKategoriach,
  type PozycjaBarku,
  type ProduktKatalogu,
} from '../domena/barek.ts';
import { adresProduktu } from '../domena/produkt.ts';
import { DodawanieProduktu, type DodanaPozycja } from './DodawanieProduktu.tsx';
import { useGotowy } from './useGotowy.ts';

export function ListaBarku({
  pozycje,
  katalog,
}: {
  pozycje: PozycjaBarku[];
  /** Bez katalogu (błąd odczytu) ekran nie ma dodawania. */
  katalog?: ProduktKatalogu[];
}) {
  const [usuniete, ustawUsuniete] = useState<ReadonlySet<string>>(new Set<string>());
  const [usuwane, ustawUsuwane] = useState<ReadonlySet<string>>(new Set<string>());
  // Sukces znika po chwili; błąd należy do pozycji i zostaje do ponowienia albo jej usunięcia.
  const [sukces, ustawSukces] = useState<{ tekst: string } | null>(null);
  const [bledy, ustawBledy] = useState<ReadonlyMap<string, string>>(new Map<string, string>());
  const [nowa, ustawNowa] = useState<string | null>(null);
  // Blokada podwójnego kliknięcia: osobna dla każdej pozycji i działa przed odświeżeniem widoku.
  const wToku = useRef(new Set<string>());
  // Po usunięciu albo dodaniu klawiatura i czytnik ekranu przechodzą na komunikat.
  const skupNaKomunikacie = useRef(false);
  // Po nieudanym usunięciu wracają na ten sam „✕” (nieaktywny przycisk traci zaznaczenie).
  const przywrocNa = useRef(new Set<string>());
  const obszarSukcesu = useRef<HTMLDivElement>(null);
  const gotowy = useGotowy();
  const router = useRouter();

  useEffect(() => {
    if (!sukces) return;
    const odliczanie = setTimeout(() => {
      // Zaznaczenie nie może zniknąć razem z komunikatem: zostaje na jego obszarze.
      if (obszarSukcesu.current?.contains(document.activeElement)) {
        obszarSukcesu.current.focus({ preventScroll: true });
      }
      ustawSukces(null);
    }, CZAS_KOMUNIKATU_MS);
    return () => clearTimeout(odliczanie);
  }, [sukces]);

  function pokazSukces(tekst: string) {
    skupNaKomunikacie.current = true;
    ustawSukces({ tekst });
  }

  function dodano({ id, komunikat }: DodanaPozycja) {
    ustawNowa(id);
    pokazSukces(komunikat);
  }

  /** Zastępuje albo kasuje błąd jednej pozycji; błędów innych pozycji nie rusza. */
  function ustawBlad(id: string, tekst: string | null) {
    ustawBledy((dotad) => {
      const dalej = new Map(dotad);
      dalej.delete(id);
      if (tekst !== null) dalej.set(id, tekst);
      return dalej;
    });
  }

  async function usun(pozycja: PozycjaBarku) {
    const { id } = pozycja;
    if (wToku.current.has(id)) return;
    wToku.current.add(id);
    ustawUsuwane(new Set(wToku.current));
    ustawSukces(null);
    ustawBlad(id, null);

    const wynik = await usunPozycje(klientPrzegladarki(), id);

    wToku.current.delete(id);
    ustawUsuwane(new Set(wToku.current));
    if (!wynik.ok) {
      przywrocNa.current.add(id);
      ustawBlad(id, wynik.blad);
      return;
    }
    ustawUsuniete((dotad) => new Set(dotad).add(id));
    // Pozycji mogło już nie być (usunięta na innym urządzeniu): znika bez komunikatu.
    if (wynik.usunieto) pokazSukces(KOMUNIKATY_BARKU.usunieto(nazwaZMarka(pozycja)));
    // Pobiera aktualny barek z bazy.
    router.refresh();
  }

  const widoczne = pozycje.filter((p) => !usuniete.has(p.id));
  const kategorie = wKategoriach(widoczne);
  // Najnowszy błąd pozycji, która nadal jest na liście.
  const blad = [...bledy].filter(([id]) => widoczne.some((p) => p.id === id)).at(-1);

  return (
    <div className="lista-barku">
      {katalog && (
        <DodawanieProduktu katalog={katalog} wBarku={new Set(widoczne.map((p) => p.produktId))} onDodano={dodano} />
      )}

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
                <li key={pozycja.id} className={pozycja.id === nowa ? 'pozycja pozycja-nowa' : 'pozycja'}>
                  {/* Cały opis prowadzi do produktu, więc można kliknąć też nazwę. */}
                  <Link className="pozycja-opis pozycja-link" href={adresProduktu(pozycja.produktKlucz)}>
                    <p className="pozycja-nazwa">
                      {nazwa}
                      {pozycja.id === nowa && <span className="znacznik znacznik-nowy"> nowy</span>}
                    </p>
                    <p className="uwaga">
                      {pozycja.rodzaj.nazwa} · {ilosc(pozycja)}
                    </p>
                    {pozycja.wycofany && <p className="znacznik znacznik-uwaga">wycofany</p>}
                    <p className="znacznik pozycja-szczegoly">Szczegóły →</p>
                  </Link>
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
                    ref={(przycisk) => {
                      if (!przycisk || przycisk.disabled || !przywrocNa.current.delete(pozycja.id)) return;
                      // Tylko gdy zaznaczenie zginęło: nie zabieramy go, jeśli użytkownik poszedł dalej.
                      if (document.activeElement === document.body) przycisk.focus({ preventScroll: true });
                    }}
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
        <div role="status" tabIndex={-1} ref={obszarSukcesu}>
          {sukces && (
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
              {sukces.tekst}
            </p>
          )}
        </div>
        {blad && (
          // Klucz pozycji: ten sam tekst przy innej pozycji czytnik ekranu ogłasza od nowa.
          <p key={blad[0]} className="komunikat komunikat-blad" role="alert">
            {blad[1]}
          </p>
        )}
      </div>
    </div>
  );
}
