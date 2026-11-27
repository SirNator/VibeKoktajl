// E4: okazja, szczegóły i baza drinka. Dane czytane z bazy przy każdym otwarciu, więc lista
// baz zgadza się z aktualnym barkiem.
import type { Metadata } from 'next';
import { odczytajDaneDoboru } from '../../dane/dobor.ts';
import { odczytajImie } from '../../dane/profil.ts';
import { klientSerwera, wymagajUzytkownika } from '../../dane/serwer.ts';
import { BladDoboru } from '../../komponenty/BladDoboru.tsx';
import { FormularzOkazji } from '../../komponenty/FormularzOkazji.tsx';
import { Naglowek } from '../../komponenty/Naglowek.tsx';

// Stały tytuł: imię nie trafia do tytułu strony.
export const metadata: Metadata = { title: 'Okazja — VibeKoktajl' };

export default async function EkranOkazji() {
  await wymagajUzytkownika();
  const supabase = await klientSerwera();
  const [profil, odczyt] = await Promise.all([odczytajImie(supabase), odczytajDaneDoboru(supabase)]);
  const imie = profil.ok ? profil.imie : null;

  return (
    <>
      <Naglowek imie={imie} krok="okazja" />
      <main className="strona dobor">
        <h1>{imie ? `${imie}, na jaką okazję?` : 'Na jaką okazję?'}</h1>
        <p>Wybierz gotową okazję albo opisz ją po swojemu. Potem doprecyzuj szczegóły.</p>
        {odczyt.ok ? <FormularzOkazji dane={odczyt.dane} /> : <BladDoboru />}
      </main>
    </>
  );
}
