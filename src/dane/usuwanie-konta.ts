// Prośba z przeglądarki o usunięcie konta (karta F14). Samo usunięcie robi serwer.
import { KOMUNIKATY } from '../domena/konto.ts';
import { KOMUNIKATY_USUWANIA, TRASA_USUWANIA_KONTA } from '../domena/usuwanie-konta.ts';

export type OdpowiedzUsuwania = { stan: 'usuniete' } | { stan: 'brak_sesji' } | { stan: 'blad'; blad: string };

export async function poprosOUsuniecie(nick: string, pobierz: typeof fetch = fetch): Promise<OdpowiedzUsuwania> {
  let odpowiedz: Response;
  try {
    odpowiedz = await pobierz(TRASA_USUWANIA_KONTA, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nick }),
    });
  } catch {
    // Zapytanie nie dotarło (brak sieci) albo zerwało się połączenie.
    return { stan: 'blad', blad: KOMUNIKATY.brakSieci };
  }

  if (odpowiedz.status === 401) return { stan: 'brak_sesji' };
  const tresc = (await odpowiedz.json().catch(() => null)) as { wynik?: unknown } | null;
  // Sukces tylko po wyraźnym potwierdzeniu serwera.
  return odpowiedz.ok && tresc?.wynik === 'usuniete'
    ? { stan: 'usuniete' }
    : { stan: 'blad', blad: KOMUNIKATY_USUWANIA.blad };
}
