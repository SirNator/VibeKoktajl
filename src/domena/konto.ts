// Logowanie nickiem: usługa logowania wymaga adresu e-mail, więc tworzymy techniczny (D-A1).
// Końcówka .invalid jest zarezerwowana i taki adres nigdy nie istnieje.
// Czysta logika (bez bazy i przeglądarki): reguły nicku i hasła oraz komunikaty z karty F01.
// Żaden komunikat nie zawiera wpisanych wartości — nick to dana osobowa.

export const DOMENA_TECHNICZNA = 'vibekoktajl.invalid';

export const MIN_ZNAKOW_HASLA = 8;
// Usługa logowania nie przyjmuje dłuższych haseł (liczy bajty, więc polska litera to dwa).
export const MAKS_BAJTOW_HASLA = 72;

const WZOR_NICKU = /^[A-Za-z0-9_]{3,20}$/;

export const KOMUNIKATY = {
  zlyNick: 'Nick: od 3 do 20 znaków — litery bez polskich znaków, cyfry i „_”.',
  brakNicku: 'Wpisz nick.',
  brakHasla: 'Wpisz hasło.',
  krotkieHaslo: `Hasło musi mieć co najmniej ${MIN_ZNAKOW_HASLA} znaków.`,
  dlugieHaslo: 'To hasło jest za długie. Użyj krótszego.',
  odrzuconeHaslo: 'Usługa nie przyjęła tego hasła. Wybierz inne.',
  rozneHasla: 'Hasła nie są takie same.',
  nickZajety: 'Ten nick jest już zajęty',
  zleLogowanie: 'Nieprawidłowy nick lub hasło',
  brakSieci: 'Brak połączenia z internetem. VibeKoktajl działa online.',
  zaDuzoProb: 'Zbyt wiele prób. Spróbuj za chwilę.',
  nieUdaloSie: 'Coś poszło nie tak. Spróbuj ponownie za chwilę.',
} as const;

export interface DaneLogowania {
  nick: string;
  haslo: string;
}

export interface DaneRejestracji extends DaneLogowania {
  powtorzenie: string;
}

/** Komunikaty przy polach oraz jeden dotyczący całego formularza. */
export interface BledyKonta {
  nick?: string;
  haslo?: string;
  powtorzenie?: string;
  formularz?: string;
}

/** Nick po usunięciu spacji z brzegów i zamianie na małe litery albo null, gdy łamie regułę. */
export function poprawnyNick(nick: string): string | null {
  const przyciety = nick.trim();
  // Sprawdzamy przed zamianą na małe litery, żeby żaden obcy znak nie „zamienił się” w łaciński.
  return WZOR_NICKU.test(przyciety) ? przyciety.toLowerCase() : null;
}

export function adresTechniczny(nick: string): string {
  const znormalizowany = poprawnyNick(nick);
  // Bez wpisanej wartości w komunikacie.
  if (!znormalizowany) throw new Error('Niepoprawny format nicku');
  return `${znormalizowany}@${DOMENA_TECHNICZNA}`;
}

/** Nick zalogowanego wynika z sesji: to część adresu technicznego przed „@”. */
export function nickZAdresu(adres: string | undefined): string {
  const [nick, domena] = (adres ?? '').split('@');
  return domena === DOMENA_TECHNICZNA ? nick : '';
}

/** Czy wpisany w potwierdzeniu nick to nick z sesji (wielkość liter nie ma znaczenia, A17). */
export function nickZgodny(wpisany: string, nickZSesji: string): boolean {
  return nickZSesji !== '' && poprawnyNick(wpisany) === nickZSesji;
}

function bladHasla(haslo: string): string | undefined {
  // Liczymy znaki, nie bajty ani jednostki UTF-16 (emoji to jeden znak).
  if ([...haslo].length < MIN_ZNAKOW_HASLA) return KOMUNIKATY.krotkieHaslo;
  if (new TextEncoder().encode(haslo).length > MAKS_BAJTOW_HASLA) return KOMUNIKATY.dlugieHaslo;
  return undefined;
}

export function bledyRejestracji({ nick, haslo, powtorzenie }: DaneRejestracji): BledyKonta {
  const bledy: BledyKonta = {};
  if (!poprawnyNick(nick)) bledy.nick = KOMUNIKATY.zlyNick;
  const hasla = bladHasla(haslo);
  if (hasla) bledy.haslo = hasla;
  if (powtorzenie !== haslo) bledy.powtorzenie = KOMUNIKATY.rozneHasla;
  return bledy;
}

export function bledyLogowania({ nick, haslo }: DaneLogowania): BledyKonta {
  const bledy: BledyKonta = {};
  if (!nick.trim()) bledy.nick = KOMUNIKATY.brakNicku;
  if (!haslo) bledy.haslo = KOMUNIKATY.brakHasla;
  // Nick spoza reguły nie ma konta: odpowiadamy tak samo jak na złe hasło i nic nie wysyłamy.
  if (!bledy.nick && !bledy.haslo && !poprawnyNick(nick)) bledy.formularz = KOMUNIKATY.zleLogowanie;
  return bledy;
}

export interface BladUslugi {
  code?: string;
  status?: number;
}

/** Zamienia kod błędu usługi na komunikat. Treści błędu usługi nie pokazujemy. */
export function bladZUslugi(blad: BladUslugi): BledyKonta {
  // Status 0: zapytanie w ogóle nie dotarło do usługi.
  if (blad.status === 0) return { formularz: KOMUNIKATY.brakSieci };
  if (blad.status === 429 || blad.code === 'over_request_rate_limit') {
    return { formularz: KOMUNIKATY.zaDuzoProb };
  }
  switch (blad.code) {
    case 'invalid_credentials':
      return { formularz: KOMUNIKATY.zleLogowanie };
    case 'user_already_exists':
    case 'email_exists':
      return { nick: KOMUNIKATY.nickZajety };
    case 'weak_password':
      return { haslo: KOMUNIKATY.odrzuconeHaslo };
    default:
      return { formularz: KOMUNIKATY.nieUdaloSie };
  }
}
