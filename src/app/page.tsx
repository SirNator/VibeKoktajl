// E0: logowanie i rejestracja. Przy błędnych ustawieniach zamiast formularza widać komunikat.
import { komunikatStartowy } from '../dane/stan-startowy.ts';
import { FormularzKonta } from '../komponenty/FormularzKonta.tsx';
import { IkonaKieliszka } from '../komponenty/IkonaKieliszka.tsx';

// Konfigurację sprawdzamy przy każdym wejściu, nie podczas budowania.
export const dynamic = 'force-dynamic';

export default async function EkranLogowania() {
  const komunikat = await komunikatStartowy(process.env);

  return (
    <main className="powitanie">
      <div className="karta">
        <IkonaKieliszka />
        <h1>VibeKoktajl</h1>
        <p>Dobierz drinki na każdą okazję z tego, co masz w barku, i sprawdź, czego Ci brakuje.</p>
        {komunikat ? (
          <p className="komunikat komunikat-blad" role="alert">
            {komunikat}
          </p>
        ) : (
          <FormularzKonta />
        )}
      </div>
    </main>
  );
}
