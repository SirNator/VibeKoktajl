'use client';

// E6: szczegóły drinka (karta F10): braki na liczbę osób, produkty premium i dyskontowe,
// zamienniki i przygotowanie. Suwaki smaku i mocy (karta F11) zmieniają ilości i braki od razu.
// Wybrana wersja produktów i suwaki zapisują się w ustawieniach drinka, a „Wybieram ten drink”
// zapisuje wersję razem z liczbą osób jako wybór (karta F12).
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { zapiszDopasowanie, zapiszWersje } from '../dane/drink.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { nazwaZMarka } from '../domena/barek.ts';
import {
  KOMUNIKATY_DOPASOWANIA,
  dopasujDrink,
  takieSameUstawienia,
  type Dopasowanie,
} from '../domena/dopasowanie.ts';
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
import { KOMUNIKATY } from '../domena/konto.ts';
import { osoby as opisOsob } from '../domena/wybory.ts';
import { zapisywanie, zapisywanieWersji } from '../domena/zapis-wersji.ts';
import { DopasowanieSmaku } from './DopasowanieSmaku.tsx';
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
  const [dopasowanie, ustawDopasowanie] = useState(drink.dopasowanie);
  const [bladUstawien, ustawBladUstawien] = useState<string | null>(null);
  const [zapisSuwakow] = useState(() =>
    zapisywanie(
      async (nowe: Dopasowanie) => {
        const zapis = await zapiszDopasowanie(klientPrzegladarki(), drink.id, nowe);
        if (zapis === true) router.refresh();
        return zapis;
      },
      drink.dopasowanie,
      takieSameUstawienia,
    ),
  );
  // Przed załadowaniem skryptu zakładek i suwaków nie da się ruszyć.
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

  /** Zapisuje suwaki (bez argumentu ponawia nieudany zapis) i pokazuje albo chowa błąd. */
  async function zapiszSuwaki(nowe?: Dopasowanie) {
    const zapis = await zapisSuwakow(nowe);
    ustawBladUstawien(
      zapis === true ? null : zapis === 'brak_sieci' ? KOMUNIKATY.brakSieci : KOMUNIKATY_DOPASOWANIA.bladZapisu,
    );
    return zapis;
  }

  // Ustawienie działa na ekranie od razu, także gdy zapis się nie uda.
  function dopasuj(nowe: Dopasowanie) {
    ustawDopasowanie(nowe);
    void zapiszSuwaki(nowe);
  }

  const dopasowany = dopasujDrink(drink, dopasowanie);
  const braki = doDokupienia(dopasowany, osoby);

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
          <Zamienniki drink={dopasowany} bezAlkoholu={dopasowanie.bezAlkoholu} />
        ) : (
          <Produkty drink={dopasowany} osoby={osoby} wersja={zakladka} bezAlkoholu={dopasowanie.bezAlkoholu} />
        )}
      </section>

      <DopasowanieSmaku
        drink={drink}
        dopasowanie={dopasowanie}
        gotowy={gotowy}
        blad={bladUstawien}
        onZmiana={dopasuj}
      />

      <section className="karta karta-szeroka" aria-labelledby="przygotowanie">
        <h2 id="przygotowanie">Przygotowanie</h2>
        <ol className="kroki-przepisu">
          {drink.kroki.map((krok, i) => (
            <li key={i}>{krok}</li>
          ))}
        </ol>
      </section>

      <WybierzDrinka
        przepisId={drink.id}
        osoby={osoby}
        wersja={wersja}
        zapiszUstawienia={() => zapiszSuwaki()}
      />
    </>
  );
}

function Produkty({
  drink,
  osoby,
  wersja,
  bezAlkoholu,
}: {
  drink: DaneDrinka;
  osoby: number;
  wersja: Wersja;
  bezAlkoholu: boolean;
}) {
  return (
    <ul className="lista-skladnikow">
      {/* Jeden blok zamiast wszystkich składników z alkoholem: bez ilości i bez produktu. */}
      {bezAlkoholu && (
        <li className="blok-bez-alkoholu">
          <p className="wyroznienie">{KOMUNIKATY_DOPASOWANIA.zamiastAlkoholu}</p>
          <p>{drink.zamiennikBezalkoholowy}</p>
        </li>
      )}
      {drink.skladniki.map((skladnik, i) => {
        const rodzaj = drink.rodzaje[skladnik.rodzaj];
        const { nazwa, ilosc } = iloscSkladnika(skladnik, rodzaj.nazwa, osoby);
        const { produkt, brakTanszego } = polecany(rodzaj, wersja);
        return (
          <li key={`${skladnik.rodzaj}-${i}`} className="skladnik">
            <MiniaturaProduktu adres={produkt?.miniatura ?? null} kategoria={rodzaj.kategoria} />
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

function Zamienniki({ drink, bezAlkoholu }: { drink: DaneDrinka; bezAlkoholu: boolean }) {
  // W wersji bez alkoholu nie podpowiadamy alternatyw z alkoholem.
  const lista = zamienniki(drink).filter((z) => !bezAlkoholu || z.zamiennikBezalkoholowy);
  return (
    <>
      <p className="uwaga">{KOMUNIKATY_DRINKA.zamiennikiWstep}</p>
      <ul className="lista-zamiennikow">
        {lista.map((z) => (
          <li key={z.rodzaj}>
            <p>
              <span className="wyroznienie">{z.nazwa}</span>{' '}
              <span className={`znacznik ${z.masz ? 'znacznik-ok' : 'znacznik-uwaga'}`}>
                {z.masz ? '✓ masz' : 'brakuje'}
              </span>
            </p>
            {!bezAlkoholu && z.zamiennikAlkoholowy && (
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
