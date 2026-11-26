// Pusty ekran startowy (F00). Logowanie i dalsze ekrany dokładają karty od F01.
import { komunikatStartowy } from '../dane/stan-startowy.ts';
import { IkonaKieliszka } from '../komponenty/IkonaKieliszka.tsx';

// Konfigurację sprawdzamy przy każdym wejściu, nie podczas budowania.
export const dynamic = 'force-dynamic';

export default async function StronaStartowa() {
  const komunikat = await komunikatStartowy(process.env);

  return (
    <main className="powitanie">
      <div className="karta">
        <IkonaKieliszka />
        <h1>VibeKoktajl</h1>
        <p>Dobierz drinki na każdą okazję z tego, co masz w barku, i sprawdź, czego Ci brakuje.</p>
        {komunikat && (
          <p className="komunikat komunikat-blad" role="alert">
            {komunikat}
          </p>
        )}
      </div>
    </main>
  );
}
