// E6: szczegóły drinka. Strona czyta przepis, barek i ustawienia zalogowanego użytkownika;
// liczba osób przychodzi w adresie.
import type { Metadata } from 'next';
import Link from 'next/link';
import { odczytajDrinka } from '../../../dane/drink.ts';
import { odczytajImie } from '../../../dane/profil.ts';
import { klientSerwera, wymagajUzytkownika } from '../../../dane/serwer.ts';
import { EKRAN_PROPOZYCJI } from '../../../domena/dostep.ts';
import { KOMUNIKATY_DRINKA } from '../../../domena/drink.ts';
import { oczyscKryteria } from '../../../domena/wybory.ts';
import { BladDoboru } from '../../../komponenty/BladDoboru.tsx';
import { Naglowek } from '../../../komponenty/Naglowek.tsx';
import { SzczegolyDrinka } from '../../../komponenty/SzczegolyDrinka.tsx';

export const metadata: Metadata = { title: 'Drink — VibeKoktajl' };

export default async function EkranDrinka({
  params,
  searchParams,
}: {
  params: Promise<{ klucz: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await wymagajUzytkownika();
  const supabase = await klientSerwera();
  const [{ klucz }, zAdresu, profil] = await Promise.all([params, searchParams, odczytajImie(supabase)]);
  const odczyt = await odczytajDrinka(supabase, klucz);
  // Bez liczby w adresie (albo z niepoprawną) liczymy na 1 osobę.
  const { osoby } = oczyscKryteria({ osoby: zAdresu.osoby });

  return (
    <>
      <Naglowek imie={profil.ok ? profil.imie : null} krok="drink" />
      <main className="strona dobor drink">
        {!odczyt.ok ? (
          <BladDoboru komunikat={KOMUNIKATY_DRINKA.bladOdczytu} />
        ) : odczyt.drink ? (
          // Inny drink to nowy ekran: zakładka i zapis nie przechodzą między drinkami.
          <SzczegolyDrinka key={odczyt.drink.klucz} drink={odczyt.drink} osoby={osoby} />
        ) : (
          <div className="karta">
            <h1>{KOMUNIKATY_DRINKA.brakDrinka}</h1>
            <Link className="przycisk-glowny" href={EKRAN_PROPOZYCJI}>
              Wróć do propozycji
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
