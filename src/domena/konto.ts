// Logowanie nickiem: usługa logowania wymaga adresu e-mail, więc tworzymy techniczny (D-A1).
// Końcówka .invalid jest zarezerwowana i taki adres nigdy nie istnieje.

export const DOMENA_TECHNICZNA = 'vibekoktajl.invalid';

const WZOR_NICKU = /^[a-z0-9_]{3,20}$/;

export function adresTechniczny(nick: string): string {
  const znormalizowany = nick.trim().toLowerCase();
  if (!WZOR_NICKU.test(znormalizowany)) {
    // Bez wpisanej wartości w komunikacie: nick to dana osobowa.
    throw new Error('Niepoprawny format nicku');
  }
  return `${znormalizowany}@${DOMENA_TECHNICZNA}`;
}
