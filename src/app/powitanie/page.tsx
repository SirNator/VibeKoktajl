// E1: na razie tylko miejsce docelowe po zalogowaniu. Powitanie i imię buduje F02.
import { wymagajUzytkownika } from '../../dane/serwer.ts';
import { Naglowek } from '../../komponenty/Naglowek.tsx';

export default async function EkranPowitalny() {
  await wymagajUzytkownika();

  return (
    <>
      <Naglowek />
      <main className="strona">
        <div className="karta">
          <h1>Cześć!</h1>
          <p>Jesteś zalogowany. Barek i propozycje drinków pojawią się tu wkrótce.</p>
        </div>
      </main>
    </>
  );
}
