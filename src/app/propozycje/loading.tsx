// Stan ładowania ekranu propozycji (karta F08).
import { KOMUNIKATY_OKAZJI } from '../../domena/wybory.ts';
import { Naglowek } from '../../komponenty/Naglowek.tsx';

export default function Ladowanie() {
  return (
    <>
      <Naglowek krok="propozycje" />
      <main className="strona dobor">
        <h1>Propozycje dla Ciebie</h1>
        <p role="status">{KOMUNIKATY_OKAZJI.ladowanie}</p>
      </main>
    </>
  );
}
