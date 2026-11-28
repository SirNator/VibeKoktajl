// Ciasteczka sesji: kiedy dostają znacznik „Secure” (plan, sekcja 8; F01-Z3). Czysta logika.
// Przeglądarka wysyła takie ciasteczko tylko przez połączenie szyfrowane, więc znacznik zależy od
// tego, jak otwarto aplikację: pod adresem „https://” go dostaje, a przy próbie po „http://”
// (telefon w sieci domowej, localhost) nie — inaczej logowanie by tam nie działało.

/**
 * Ustawienia ciasteczek sesji dla protokołu zapytania albo strony. Przyjmuje „https:” (adres
 * strony) i „https” (nagłówek „x-forwarded-proto”, także z listą po przecinku).
 */
export function ustawieniaCiasteczek(protokol: string | null | undefined): { secure: boolean } {
  const pierwszy = (protokol ?? '').split(',')[0].trim().toLowerCase();
  return { secure: pierwszy === 'https' || pierwszy === 'https:' };
}
