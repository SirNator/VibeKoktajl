// E3: szczegóły produktu, tylko do odczytu.
import Link from 'next/link';
import { KATEGORIE, nazwaZMarka } from '../domena/barek.ts';
import { EKRAN_DRINKA } from '../domena/dostep.ts';
import { KOMUNIKATY_PRODUKTU, cechyProduktu, type DaneProduktu } from '../domena/produkt.ts';
import { ZdjecieProduktu } from './ObrazDrinka.tsx';

export function SzczegolyProduktu({ produkt }: { produkt: DaneProduktu }) {
  const { rodzaj, drinki } = produkt;
  const kategoria = KATEGORIE.find((k) => k.id === rodzaj.kategoria)?.nazwa;

  return (
    <article className="karta karta-szeroka karta-produktu">
      <ZdjecieProduktu adres={produkt.zdjecie} kategoria={rodzaj.kategoria} />
      <div>
        <p className="znacznik">{kategoria}</p>
        <h1>{nazwaZMarka(produkt)}</h1>
        <p className="uwaga">{rodzaj.nazwa}</p>
      </div>
      <div>
        {produkt.wycofany && <p className="znacznik znacznik-uwaga">wycofany</p>}
        <p>{produkt.opis}</p>
      </div>

      <section aria-labelledby="cechy-smaku">
        <h2 id="cechy-smaku">Cechy smaku</h2>
        <ul className="cechy-smaku">
          {produkt.cechySmaku.map((cecha) => (
            <li key={cecha} className="znacznik">
              {cecha}
            </li>
          ))}
        </ul>
      </section>

      <div className="cechy-produktu">
        {cechyProduktu(produkt).map(({ etykieta, wartosc }) => (
          <p key={etykieta}>
            <span className="znacznik">{etykieta}:</span> <span className="wyroznienie">{wartosc}</span>
          </p>
        ))}
      </div>

      <section aria-labelledby="pasuje-do">
        <h2 id="pasuje-do">Pasuje do drinków</h2>
        {drinki.length === 0 ? (
          <p>{KOMUNIKATY_PRODUKTU.brakDrinkow}</p>
        ) : (
          <ul className="pasujace-drinki">
            {drinki.map((drink) => (
              <li key={drink.klucz}>
                <Link className="przycisk-drugorzedny" href={`${EKRAN_DRINKA}/${drink.klucz}`}>
                  {drink.nazwa}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
