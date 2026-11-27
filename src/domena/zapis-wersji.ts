// Zapis ostatnio wybranej zakładki (karta F10, DEC-10). Zakładka zmienia się na ekranie od
// razu; zapisy idą po kolei, a nieudany jest ponawiany przy następnej zmianie, bez komunikatu.
import type { Wersja } from './drink.ts';

/**
 * Zwraca funkcję wywoływaną przy każdej zmianie zakładki: z wersją produktów albo bez niej
 * (zakładka zamienników), żeby ponowić wcześniejszy nieudany zapis.
 */
export function zapisywanieWersji(zapisz: (wersja: Wersja) => Promise<boolean>, poczatkowa: Wersja) {
  let wybrana = poczatkowa;
  // Null po nieudanym zapisie: nie wiemy, co jest w bazie.
  let zapisana: Wersja | null = poczatkowa;
  let kolejka = Promise.resolve();

  return (wersja?: Wersja): Promise<void> => {
    if (wersja) wybrana = wersja;
    kolejka = kolejka.then(async () => {
      const doZapisu = wybrana;
      if (doZapisu === zapisana) return;
      zapisana = (await zapisz(doZapisu).catch(() => false)) ? doZapisu : null;
    });
    return kolejka;
  };
}
