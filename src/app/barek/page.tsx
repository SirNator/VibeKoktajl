// E2: barek zalogowanego użytkownika. Czytany z bazy przy każdym otwarciu, więc zmiany
// z innego urządzenia widać po odświeżeniu.
import type { Metadata } from 'next';
import { odczytajBarek } from '../../dane/barek.ts';
import { odczytajKatalog } from '../../dane/katalog.ts';
import { odczytajImie } from '../../dane/profil.ts';
import { klientSerwera, wymagajUzytkownika } from '../../dane/serwer.ts';
import { KOMUNIKATY_BARKU } from '../../domena/barek.ts';
import { EKRAN_BARKU } from '../../domena/dostep.ts';
import { ListaBarku } from '../../komponenty/ListaBarku.tsx';
import { Naglowek } from '../../komponenty/Naglowek.tsx';

// Stały tytuł: imię nie trafia do tytułu strony.
export const metadata: Metadata = { title: 'Twój barek — VibeKoktajl' };

export default async function EkranBarku() {
  await wymagajUzytkownika();
  const supabase = await klientSerwera();
  const [profil, barek, katalog] = await Promise.all([
    odczytajImie(supabase),
    odczytajBarek(supabase),
    odczytajKatalog(supabase),
  ]);
  // Bez profilu albo przy błędzie odczytu ekran jest po prostu bez imienia.
  const imie = profil.ok ? profil.imie : null;

  return (
    <>
      <Naglowek imie={imie} />
      <main className="strona barek">
        <h1>{imie ? `${imie}, to Twój barek` : 'Twój barek'}</h1>
        <p>Tu widzisz, co masz w domu. Na tej podstawie dobierzemy drinki i policzymy, czego brakuje.</p>
        {barek.ok ? (
          <>
            {!katalog.ok && (
              <>
                <p className="komunikat komunikat-blad" role="alert">
                  {KOMUNIKATY_BARKU.bladKatalogu}
                </p>
                <a className="przycisk-drugorzedny" href={EKRAN_BARKU}>
                  Odśwież
                </a>
              </>
            )}
            <ListaBarku pozycje={barek.pozycje} katalog={katalog.ok ? katalog.produkty : undefined} />
            {/* Ekran okazji buduje F08. */}
            <button type="button" className="przycisk-glowny przycisk-dalej" disabled>
              Dalej: wybierz okazję → <span className="wkrotce">wkrótce</span>
            </button>
          </>
        ) : (
          // Przy błędzie nie pokazujemy pustego barku, bo to wyglądałoby na utratę produktów.
          <>
            <p className="komunikat komunikat-blad" role="alert">
              {KOMUNIKATY_BARKU.bladOdczytu}
            </p>
            <a className="przycisk-drugorzedny" href={EKRAN_BARKU}>
              Odśwież
            </a>
          </>
        )}
      </main>
    </>
  );
}
