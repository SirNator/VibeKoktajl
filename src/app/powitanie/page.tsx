// E1: pytanie o imię przy pierwszym wejściu, potem powitanie.
import { odczytajImie } from '../../dane/profil.ts';
import { klientSerwera, wymagajUzytkownika } from '../../dane/serwer.ts';
import { KOMUNIKATY_PROFILU } from '../../domena/profil.ts';
import { Naglowek } from '../../komponenty/Naglowek.tsx';
import { Powitanie } from '../../komponenty/Powitanie.tsx';

export default async function EkranPowitalny() {
  await wymagajUzytkownika();
  const profil = await odczytajImie(await klientSerwera());

  return (
    <>
      {/* Imię jest tu na środku ekranu, więc nagłówek go nie powtarza. */}
      <Naglowek />
      <main className="powitanie pod-naglowkiem">
        {profil.ok ? (
          <Powitanie imie={profil.imie} />
        ) : (
          <p className="komunikat komunikat-blad" role="alert">
            {KOMUNIKATY_PROFILU.bladOdczytu}
          </p>
        )}
      </main>
    </>
  );
}
