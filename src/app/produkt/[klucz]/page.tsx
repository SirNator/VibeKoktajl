// E3: szczegóły produktu. Strona czyta katalog i pozycję w barku zalogowanego użytkownika;
// adres zawiera tylko klucz produktu z katalogu.
import type { Metadata } from 'next';
import Link from 'next/link';
import { odczytajProdukt } from '../../../dane/produkt.ts';
import { odczytajImie } from '../../../dane/profil.ts';
import { klientSerwera, wymagajUzytkownika } from '../../../dane/serwer.ts';
import { EKRAN_BARKU } from '../../../domena/dostep.ts';
import { KOMUNIKATY_PRODUKTU } from '../../../domena/produkt.ts';
import { BladDoboru } from '../../../komponenty/BladDoboru.tsx';
import { Naglowek } from '../../../komponenty/Naglowek.tsx';
import { SzczegolyProduktu } from '../../../komponenty/SzczegolyProduktu.tsx';

export const metadata: Metadata = { title: 'Produkt — VibeKoktajl' };

export default async function EkranProduktu({ params }: { params: Promise<{ klucz: string }> }) {
  await wymagajUzytkownika();
  const supabase = await klientSerwera();
  const [{ klucz }, profil] = await Promise.all([params, odczytajImie(supabase)]);
  const odczyt = await odczytajProdukt(supabase, klucz);
  const brak = odczyt.ok && !odczyt.produkt;
  const powrot = (
    // Przy braku produktu powrót to jedyne, co można zrobić, więc jest przyciskiem głównym.
    <Link className={brak ? 'przycisk-glowny' : 'przycisk-drugorzedny przycisk-powrot'} href={EKRAN_BARKU}>
      {KOMUNIKATY_PRODUKTU.powrot}
    </Link>
  );

  return (
    <>
      <Naglowek imie={profil.ok ? profil.imie : null} krok="barek" />
      <main className="strona dobor produkt">
        {!odczyt.ok ? (
          <>
            {powrot}
            <BladDoboru komunikat={KOMUNIKATY_PRODUKTU.bladOdczytu} />
          </>
        ) : odczyt.produkt ? (
          <>
            {powrot}
            <SzczegolyProduktu produkt={odczyt.produkt} />
          </>
        ) : (
          <div className="karta">
            <h1>{KOMUNIKATY_PRODUKTU.brakProduktu}</h1>
            {powrot}
          </div>
        )}
      </main>
    </>
  );
}
