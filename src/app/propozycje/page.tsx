// E5: propozycje drinków. Strona czyta dane, a dobór liczy przeglądarka (opis okazji nie
// trafia na serwer). Widok kart buduje F09.
import type { Metadata } from 'next';
import { odczytajDaneDoboru } from '../../dane/dobor.ts';
import { odczytajImie } from '../../dane/profil.ts';
import { klientSerwera, wymagajUzytkownika } from '../../dane/serwer.ts';
import { BladDoboru } from '../../komponenty/BladDoboru.tsx';
import { ListaPropozycji, type Parametry } from '../../komponenty/ListaPropozycji.tsx';
import { Naglowek } from '../../komponenty/Naglowek.tsx';

export const metadata: Metadata = { title: 'Propozycje — VibeKoktajl' };

export default async function EkranPropozycji({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await wymagajUzytkownika();
  const supabase = await klientSerwera();
  const [zAdresu, profil, odczyt] = await Promise.all([
    searchParams,
    odczytajImie(supabase),
    odczytajDaneDoboru(supabase),
  ]);
  // Powtórzony parametr (tablica) jest pomijany.
  const parametry: Parametry = Object.fromEntries(
    Object.entries(zAdresu).filter(([, wartosc]) => typeof wartosc === 'string'),
  );

  return (
    <>
      <Naglowek imie={profil.ok ? profil.imie : null} krok="propozycje" />
      <main className="strona dobor">
        <h1>Propozycje dla Ciebie</h1>
        {odczyt.ok ? <ListaPropozycji parametry={parametry} dane={odczyt.dane} /> : <BladDoboru />}
      </main>
    </>
  );
}
