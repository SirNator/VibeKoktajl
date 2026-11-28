// Stan ładowania ekranu produktu (karta F07).
import { KOMUNIKATY_PRODUKTU } from '../../../domena/produkt.ts';
import { Naglowek } from '../../../komponenty/Naglowek.tsx';

export default function Ladowanie() {
  return (
    <>
      <Naglowek krok="barek" />
      <main className="strona dobor produkt">
        <p role="status">{KOMUNIKATY_PRODUKTU.ladowanie}</p>
      </main>
    </>
  );
}
