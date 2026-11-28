// E0: logowanie i rejestracja. Przy błędnych ustawieniach zamiast formularza widać komunikat.
// Po usunięciu konta (F14) nad formularzem jest potwierdzenie.
import { komunikatStartowy } from '../dane/stan-startowy.ts';
import { KOMUNIKATY_USUWANIA, PARAMETR_PO_USUNIECIU } from '../domena/usuwanie-konta.ts';
import { FormularzKonta } from '../komponenty/FormularzKonta.tsx';
import { IkonaKieliszka } from '../komponenty/IkonaKieliszka.tsx';

// Konfigurację sprawdzamy przy każdym wejściu, nie podczas budowania.
export const dynamic = 'force-dynamic';

export default async function EkranLogowania({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const komunikat = await komunikatStartowy(process.env);
  const poUsunieciu = (await searchParams)[PARAMETR_PO_USUNIECIU.nazwa] === PARAMETR_PO_USUNIECIU.wartosc;

  return (
    <main className="powitanie">
      <div className="karta">
        <IkonaKieliszka />
        <h1>VibeKoktajl</h1>
        <p>Dobierz drinki na każdą okazję z tego, co masz w barku, i sprawdź, czego Ci brakuje.</p>
        {poUsunieciu && (
          <p className="komunikat komunikat-ok" role="status">
            {KOMUNIKATY_USUWANIA.usuniete}
          </p>
        )}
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
