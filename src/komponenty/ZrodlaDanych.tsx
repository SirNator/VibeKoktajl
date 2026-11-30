// E8: sekcja „Źródła danych” (A16). Źródła z licencją wymagającą wskazania widać od razu
// (DEC-17), pozostałe są w rozwijanej liście, żeby nie zasłaniać reszty ekranu.
import type { Zrodlo } from '../domena/zrodla.ts';

function Link({ adres, children }: { adres: string; children: string }) {
  return (
    <a className="link-dotykowy" href={adres} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function Lista({ zrodla }: { zrodla: Zrodlo[] }) {
  return (
    <ul className="lista-zrodel">
      {zrodla.map(({ klucz, nazwa, adres, uzycie, licencja }) => (
        <li key={klucz}>
          <Link adres={adres}>{nazwa}</Link>
          {uzycie && <p className="uwaga">Z tego źródła: {uzycie}.</p>}
          {licencja && <p className="uwaga">Licencja: {licencja.opis}.</p>}
          {licencja && (
            // Każdy link w osobnym wierszu; obok siebie na szerszym ekranie zlewały się (BR-Z4).
            <div className="linki-licencji">
              {licencja.adres && <Link adres={licencja.adres}>{`Warunki licencji ${nazwa}`}</Link>}
              {licencja.zdjecia && (
                <Link adres={licencja.zdjecia.adres}>{`Licencja zdjęć: ${licencja.zdjecia.nazwa}`}</Link>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ZrodlaDanych({ zrodla }: { zrodla: Zrodlo[] | null }) {
  if (!zrodla) return <p className="komunikat">Nie udało się wczytać listy źródeł.</p>;
  const zLicencja = zrodla.filter((zrodlo) => zrodlo.licencja);
  const pozostale = zrodla.filter((zrodlo) => !zrodlo.licencja);

  return (
    <>
      <p>Dane i zdjęcia produktów oraz przepisy opracowaliśmy na podstawie tych źródeł. Opisy są napisane własnymi słowami.</p>
      {/* Informacja o obrazach tylko tutaj, bez podpisów przy samych obrazach (decyzja właściciela 30.11.2026). */}
      <p>Obrazy drinków wygenerowała sztuczna inteligencja (Google Gemini). To nie są zdjęcia prawdziwych drinków.</p>
      <Lista zrodla={zLicencja} />
      {pozostale.length > 0 && (
        <details className="wiecej-zrodel">
          <summary>Pozostałe źródła ({pozostale.length})</summary>
          <Lista zrodla={pozostale} />
        </details>
      )}
    </>
  );
}
