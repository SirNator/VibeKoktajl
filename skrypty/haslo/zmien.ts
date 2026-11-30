// Zmiana zapomnianego hasła przez właściciela aplikacji (MVP-Z2). Panel usługi tego nie umożliwia.
// Hasło idzie prosto do usługi logowania i nigdzie nie jest zapisywane. Żaden komunikat nie
// zawiera nicku, hasła ani treści błędu usługi.
import type { SupabaseClient } from '@supabase/supabase-js';
import { KOMUNIKAT_BRAK_POLACZENIA } from '../../src/domena/konfiguracja.ts';
import { KOMUNIKATY, adresTechniczny, bledyRejestracji, poprawnyNick } from '../../src/domena/konto.ts';
import { wszystkieKonta } from '../dane-startowe/zaladuj.ts';
import { SLOWO_POTWIERDZENIA, potwierdza, type Tryb } from '../import/srodowisko.ts';
import { BladSkryptu } from '../wspolne.ts';

/** Pytanie w terminalu; `ukryte`: wpisywanych znaków nie widać. */
export type Pytanie = (tresc: string, ukryte?: boolean) => Promise<string>;

export const KOMUNIKATY_ZMIANY = {
  brakKonta: 'Nie ma konta o takim nicku. Nic nie zostało zmienione.',
  bezPotwierdzenia: 'Bez potwierdzenia hasło nie zostało zmienione.',
  zmienione:
    'Hasło zostało zmienione: trzeba zalogować się nowym hasłem. Wcześniejsze logowania tego konta przestaną działać najpóźniej po godzinie.',
  niepewne: `${KOMUNIKAT_BRAK_POLACZENIA}. Nie wiadomo, czy hasło się zmieniło — uruchom polecenie jeszcze raz.`,
  odrzucone: `${KOMUNIKATY.odrzuconeHaslo} Hasło nie zostało zmienione.`,
} as const;

/** Prowadzi przez zmianę hasła. Każde niepowodzenie to BladSkryptu; sukces zwraca komunikat. */
export async function zmienHaslo(admin: SupabaseClient, tryb: Tryb, zapytaj: Pytanie): Promise<string> {
  const nick = poprawnyNick(await zapytaj('Nick konta: '));
  if (!nick) throw new BladSkryptu(`${KOMUNIKATY.zlyNick} Nic nie zostało zmienione.`);

  // Konta szukamy przed pytaniem o hasło, żeby nie wpisywać go na próżno.
  const email = adresTechniczny(nick);
  const konto = (await wszystkieKonta(admin)).find((u) => u.email === email);
  if (!konto) throw new BladSkryptu(KOMUNIKATY_ZMIANY.brakKonta);

  const haslo = await zapytaj('Nowe hasło (nie będzie widoczne): ', true);
  const powtorzenie = await zapytaj('Powtórz nowe hasło: ', true);
  // Te same reguły co przy rejestracji.
  const bledy = bledyRejestracji({ nick, haslo, powtorzenie });
  const blad = bledy.haslo ?? bledy.powtorzenie;
  if (blad) throw new BladSkryptu(`${blad} Hasło nie zostało zmienione.`);

  const odpowiedz = await zapytaj(`Aby zmienić hasło, wpisz ${SLOWO_POTWIERDZENIA[tryb]} i naciśnij Enter: `);
  if (!potwierdza(tryb, odpowiedz)) throw new BladSkryptu(KOMUNIKATY_ZMIANY.bezPotwierdzenia);

  const { error } = await admin.auth.admin.updateUserById(konto.id, { password: haslo });
  if (!error) return KOMUNIKATY_ZMIANY.zmienione;
  if (!error.status) throw new BladSkryptu(KOMUNIKATY_ZMIANY.niepewne);
  if (error.code === 'weak_password') throw new BladSkryptu(KOMUNIKATY_ZMIANY.odrzucone);
  throw new BladSkryptu(`Nie udało się zmienić hasła (kod: ${error.code ?? error.status}).`);
}
