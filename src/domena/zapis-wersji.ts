// Zapis ustawień drinka: ostatnio wybranej zakładki (karta F10, DEC-10) i suwaków (karta F11).
// Ekran zmienia się od razu; zapisy idą po kolei, a nieudany jest ponawiany przy następnej
// zmianie.
import type { Wersja } from './drink.ts';

/**
 * Zwraca funkcję wywoływaną przy każdej zmianie: z nową wartością albo bez niej, żeby ponowić
 * wcześniejszy nieudany zapis. Wynik to odpowiedź ostatniego zapisu; `true`, gdy w bazie jest
 * to, co na ekranie.
 */
export function zapisywanie<T, W>(
  zapisz: (wartosc: T) => Promise<true | W>,
  poczatkowa: T,
  takaSama: (a: T, b: T) => boolean = Object.is,
) {
  let wybrana = poczatkowa;
  // Null po nieudanym zapisie: nie wiemy, co jest w bazie.
  let zapisana: { wartosc: T } | null = { wartosc: poczatkowa };
  let kolejka: Promise<true | W | false> = Promise.resolve(true);

  return (wartosc?: T): Promise<true | W | false> => {
    if (wartosc !== undefined) wybrana = wartosc;
    kolejka = kolejka.then(async () => {
      const doZapisu = wybrana;
      if (zapisana && takaSama(doZapisu, zapisana.wartosc)) return true;
      const wynik = await zapisz(doZapisu).catch(() => false as const);
      zapisana = wynik === true ? { wartosc: doZapisu } : null;
      return wynik;
    });
    return kolejka;
  };
}

/**
 * Zapis zakładki, bez komunikatu o błędzie. Zakładka zamienników nie ma wersji produktów, więc
 * wywołanie bez niej tylko ponawia nieudany zapis.
 */
export function zapisywanieWersji(zapisz: (wersja: Wersja) => Promise<boolean>, poczatkowa: Wersja) {
  const zmien = zapisywanie<Wersja, false>(async (wersja) => (await zapisz(wersja)) === true, poczatkowa);
  return async (wersja?: Wersja): Promise<void> => {
    await zmien(wersja);
  };
}
