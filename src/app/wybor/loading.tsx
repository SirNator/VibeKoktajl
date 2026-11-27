// Stan ładowania listy zakupów (karta F12).
import { KOMUNIKATY_ZAKUPOW } from '../../domena/zakupy.ts';
import { Naglowek } from '../../komponenty/Naglowek.tsx';

export default function Ladowanie() {
  return (
    <>
      <Naglowek aktywne="zakupy" krok="drink" />
      <main className="strona dobor drink">
        <p role="status">{KOMUNIKATY_ZAKUPOW.ladowanie}</p>
      </main>
    </>
  );
}
