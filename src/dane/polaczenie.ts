// Sprawdza, czy usługa bazy odpowiada i przyjmuje klucz publiczny.
// Nie zwraca ani nie zapisuje szczegółów błędu, bo mogłyby zawierać klucz lub adres.

export async function sprawdzPolaczenie(
  adres: string,
  kluczPubliczny: string,
  pobierz: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const odpowiedz = await pobierz(new URL('/auth/v1/settings', adres), {
      headers: { apikey: kluczPubliczny },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    return odpowiedz.ok;
  } catch {
    return false;
  }
}
