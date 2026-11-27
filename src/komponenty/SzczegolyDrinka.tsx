'use client';

// E6: szczegóły drinka (karta F10): braki na liczbę osób, produkty premium i dyskontowe,
// zamienniki i przygotowanie. Wybrana wersja produktów zapisuje się w ustawieniach drinka,
// a „Wybieram ten drink” zapisuje ją razem z liczbą osób jako wybór (karta F12).
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { zapiszWersje } from '../dane/drink.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { nazwaZMarka } from '../domena/barek.ts';
import { EKRAN_OKAZJI, EKRAN_PROPOZYCJI } from '../domena/dostep.ts';
import {
  KOMUNIKATY_DRINKA,
  ZAKLADKI,
  doDokupienia,
  naglowekBannera,
  naglowekSkladnikow,
  polecany,
  zamienniki,
  type DaneDrinka,
  type Wersja,
  type Zakladka,
} from '../domena/drink.ts';
import { iloscSkladnika } from '../domena/format.ts';
import { osoby as opisOsob } from '../domena/wybory.ts';
import { zapisywanieWersji } from '../domena/zapis-wersji.ts';
import { MiniaturaProduktu, ObrazDrinka } from './ObrazDrinka.tsx';
import { zapamietajDrinka } from './pamiecWyborow.ts';
import { useGotowy } from './useGotowy.ts';
import { WybierzDrinka } from './WybierzDrinka.tsx';

export function SzczegolyDrinka({ drink, osoby }: { drink: DaneDrinka; osoby: number }) {
  const [zakladka, ustawZakladke] = useState<Zakladka>(drink.wersja);
  // Ostatnia wersja produktów: przy otwartych zamiennikach ta sprzed nich.
  const [wersja, ustawWersje] = useState<Wersja>(drink.wersja);
  const router = useRouter();
  const [zapiszZmiane] = useState(() =>
    zapisywanieWersji(async (wersja) => {
      const zapisano = await zapiszWersje(klientPrzegladarki(), drink.id, wersja);
      // Next pamięta ekrany dla przycisku „Wstecz”: bez odświeżenia wróciłaby stara zakładka.
      // Po nieudanym zapisie nie odświeżamy, bo bez sieci mogłoby to przeładować stronę.
      if (zapisano) router.refresh();
      return zapisano;
    }, drink.wersja),
  );
  // Przed załadowaniem skryptu zakładek nie da się przełączyć.
  const gotowy = useGotowy();

  // Krok „Drink” na pasku wraca do ostatnio oglądanego drinka.
  useEffect(() => zapamietajDrinka({ klucz: drink.klucz, osoby }), [drink.klucz, osoby]);

  // Ekran zmienia się od razu; zapis idzie obok i nie pokazuje błędów.
  function wybierz(nowa: Zakladka) {
    ustawZakladke(nowa);
    const nowaWersja = nowa === 'zamienniki' ? undefined : nowa;
    if (nowaWersja) ustawWersje(nowaWersja);
    void zapiszZmiane(nowaWersja);
  }

  const braki = doDokupienia(drink, osoby);

  return (
    <>
      <Link className="przycisk-drugorzedny przycisk-zmien" href={EKRAN_PROPOZYCJI}>
        ← Wróć do propozycji
      </Link>
      <ObrazDrinka adres={drink.obraz} />
      <h1>{drink.nazwa}</h1>
      <p>{drink.opis}</p>
      <div className={`komunikat banner-brakow ${braki.length ? '' : 'komunikat-ok'}`}>
        <p>{naglowekBannera(braki.length, osoby)}</p>
        {braki.length > 0 && (
          <ul>
            {braki.map((b) => (
              <li key={b.rodzaj}>
                <span className="wyroznienie">{b.nazwa}</span>
                {b.opis && ` — ${b.opis}`}
              </li>
            ))}
          </ul>
        )}
      </div>

      <section className="karta karta-szeroka" aria-labelledby="skladniki">
        <h2 id="skladniki">{naglowekSkladnikow(osoby)}</h2>
        <p className="uwaga">
          {opisOsob(osoby)}, 1 drink na osobę ·{' '}
          <Link className="link-dotykowy" href={EKRAN_OKAZJI}>
            zmień liczbę osób
          </Link>
        </p>
        <div className="chipy" role="group" aria-label="Wersja składników">
          {ZAKLADKI.map((z) => (
            <button
              key={z.id}
              type="button"
              className="chip"
              aria-pressed={zakladka === z.id}
              disabled={!gotowy}
              onClick={() => wybierz(z.id)}
            >
              {z.nazwa}
            </button>
          ))}
        </div>
        {zakladka === 'zamienniki' ? (
          <Zamienniki drink={drink} />
        ) : (
          <Produkty drink={drink} osoby={osoby} wersja={zakladka} />
        )}
      </section>

      <section className="karta karta-szeroka" aria-labelledby="przygotowanie">
        <h2 id="przygotowanie">Przygotowanie</h2>
        <ol className="kroki-przepisu">
          {drink.kroki.map((krok, i) => (
            <li key={i}>{krok}</li>
          ))}
        </ol>
      </section>

      <WybierzDrinka przepisId={drink.id} osoby={osoby} wersja={wersja} />
    </>
  );
}

function Produkty({ drink, osoby, wersja }: { drink: DaneDrinka; osoby: number; wersja: Wersja }) {
  return (
    <ul className="lista-skladnikow">
      {drink.skladniki.map((skladnik, i) => {
        const rodzaj = drink.rodzaje[skladnik.rodzaj];
        const { nazwa, ilosc } = iloscSkladnika(skladnik, rodzaj.nazwa, osoby);
        const { produkt, brakTanszego } = polecany(rodzaj, wersja);
        return (
          <li key={`${skladnik.rodzaj}-${i}`} className="skladnik">
            <MiniaturaProduktu adres={produkt?.miniatura ?? null} />
            <div>
              <p className="wyroznienie">
                {nazwa && `${nazwa} · `}
                <span className="skladnik-ilosc">{ilosc}</span>
              </p>
              {brakTanszego && <p className="znacznik znacznik-uwaga">{KOMUNIKATY_DRINKA.brakTanszego}</p>}
              <p className="skladnik-produkt">
                {produkt ? nazwaZMarka(produkt) : KOMUNIKATY_DRINKA.brakProduktu}
              </p>
              {wersja === 'dyskont' && !brakTanszego && produkt?.siec && (
                <p className="znacznik skladnik-siec">{produkt.siec}</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Zamienniki({ drink }: { drink: DaneDrinka }) {
  return (
    <>
      <p className="uwaga">{KOMUNIKATY_DRINKA.zamiennikiWstep}</p>
      <ul className="lista-zamiennikow">
        {zamienniki(drink).map((z) => (
          <li key={z.rodzaj}>
            <p>
              <span className="wyroznienie">{z.nazwa}</span>{' '}
              <span className={`znacznik ${z.masz ? 'znacznik-ok' : 'znacznik-uwaga'}`}>
                {z.masz ? '✓ masz' : 'brakuje'}
              </span>
            </p>
            {z.zamiennikAlkoholowy && (
              <p className="zamiennik">
                <span>Alternatywa z alkoholem:</span> {z.zamiennikAlkoholowy}
              </p>
            )}
            {z.zamiennikBezalkoholowy && (
              <p className="zamiennik">
                <span>Bez alkoholu:</span> {z.zamiennikBezalkoholowy}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="komunikat komunikat-ok">
        <h3>Cały drink bez alkoholu</h3>
        <p>{drink.zamiennikBezalkoholowy}</p>
      </div>
    </>
  );
}
