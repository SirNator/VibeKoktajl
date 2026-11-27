// E7: wybrany drink i lista rzeczy do kupienia (karta F12). Lista liczy się z aktualnego barku,
// więc po dodaniu produktu skraca się sama.
import Link from 'next/link';
import type { Wybor } from '../dane/wybor.ts';
import { EKRAN_BARKU, EKRAN_PROPOZYCJI } from '../domena/dostep.ts';
import { KOMUNIKATY_DRINKA } from '../domena/drink.ts';
import { KOMUNIKATY_ZAKUPOW, gratulacje, listaZakupow, naglowekWyboru } from '../domena/zakupy.ts';

export function ListaZakupow({ wybor, imie }: { wybor: Wybor; imie: string | null }) {
  const pozycje = listaZakupow(wybor.drink, wybor.osoby, wybor.wersja);

  return (
    <>
      <h1>{naglowekWyboru(wybor.drink.nazwa)}</h1>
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
                {pozycja.brakTanszego && <p className="znacznik znacznik-uwaga">{KOMUNIKATY_DRINKA.brakTanszego}</p>}
                {pozycja.siec && <p className="znacznik skladnik-siec">{pozycja.siec}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="wybor-drinka">
        {/* Odejmowanie z barku buduje F16; do tego czasu przycisk jest nieaktywny (U-14). */}
        <button type="button" className="przycisk-drugorzedny" disabled>
          Przygotowałem — odejmij z barku
        </button>
        <span className="znacznik">wkrótce</span>
      </div>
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
