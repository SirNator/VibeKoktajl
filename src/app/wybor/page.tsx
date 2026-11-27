// E7: ostatni wybrany drink i lista zakupów. Wybór jest zapisany w bazie, więc ekran wygląda
// tak samo na każdym urządzeniu (A19).
import type { Metadata } from 'next';
import Link from 'next/link';
import { odczytajImie } from '../../dane/profil.ts';
import { klientSerwera, wymagajUzytkownika } from '../../dane/serwer.ts';
import { odczytajWybor } from '../../dane/wybor.ts';
import { EKRAN_PROPOZYCJI } from '../../domena/dostep.ts';
import { KOMUNIKATY_ZAKUPOW } from '../../domena/zakupy.ts';
import { BladDoboru } from '../../komponenty/BladDoboru.tsx';
import { ListaZakupow } from '../../komponenty/ListaZakupow.tsx';
import { Naglowek } from '../../komponenty/Naglowek.tsx';

export const metadata: Metadata = { title: 'Zakupy — VibeKoktajl' };

export default async function EkranWyboru() {
  await wymagajUzytkownika();
  const supabase = await klientSerwera();
  const [odczyt, profil] = await Promise.all([odczytajWybor(supabase), odczytajImie(supabase)]);
  const imie = profil.ok ? profil.imie : null;

  return (
    <>
      <Naglowek aktywne="zakupy" imie={imie} krok="drink" />
      <main className="strona dobor drink">
        {!odczyt.ok ? (
          <BladDoboru komunikat={KOMUNIKATY_ZAKUPOW.bladOdczytu} />
        ) : odczyt.wybor ? (
          <ListaZakupow wybor={odczyt.wybor} imie={imie} />
        ) : (
          <div className="karta">
            <h1>{KOMUNIKATY_ZAKUPOW.niewybrany}</h1>
            <Link className="przycisk-glowny" href={EKRAN_PROPOZYCJI}>
              Do propozycji
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
