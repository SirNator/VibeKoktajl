// Stan ładowania ekranu drinka (karta F10).
import { KOMUNIKATY_DRINKA } from '../../../domena/drink.ts';
import { Naglowek } from '../../../komponenty/Naglowek.tsx';

export default function Ladowanie() {
  return (
    <>
      <Naglowek krok="drink" />
      <main className="strona dobor drink">
        <p role="status">{KOMUNIKATY_DRINKA.ladowanie}</p>
      </main>
    </>
  );
}
