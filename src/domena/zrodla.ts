// Źródła danych i zdjęć dla ekranu konta (A16, DEC-17). Czysta logika; dane pochodzą
// z tresci/zrodla.yaml.

export interface Zrodlo {
  klucz: string;
  nazwa: string;
  adres: string;
  uzycie: string;
  licencja?: {
    opis: string;
    adres: string | null;
    /** Sama licencja zdjęć, gdy warunki źródła to osobna strona. */
    zdjecia?: { nazwa: string; adres: string };
  };
}

const tekst = (wartosc: unknown) => (typeof wartosc === 'string' ? wartosc.trim() : '');
// Z tej wartości powstaje link, więc przyjmujemy tylko adresy stron.
const adresStrony = (wartosc: unknown) => (/^https?:\/\//.test(tekst(wartosc)) ? tekst(wartosc) : null);

/** Null, gdy plik nie jest listą kompletnych wpisów: lepiej brak listy niż lista z dziurami. */
export function zrodlaZPliku(dane: unknown): Zrodlo[] | null {
  if (!Array.isArray(dane) || dane.length === 0) return null;
  const wynik: Zrodlo[] = [];
  for (const wpis of dane) {
    const pola = (typeof wpis === 'object' && wpis !== null ? wpis : {}) as Record<string, unknown>;
    const klucz = tekst(pola.klucz);
    const nazwa = tekst(pola.nazwa);
    const adres = adresStrony(pola.adres);
    if (!klucz || !nazwa || !adres) return null;
    const licencja = tekst(pola.licencja);
    const nazwaZdjec = tekst(pola.licencja_zdjec);
    const adresZdjec = adresStrony(pola.adres_licencji_zdjec);
    const zdjecia = nazwaZdjec && adresZdjec ? { nazwa: nazwaZdjec, adres: adresZdjec } : undefined;
    wynik.push({
      klucz,
      nazwa,
      adres,
      uzycie: tekst(pola.uzycie),
      ...(licencja && {
        licencja: { opis: licencja, adres: adresStrony(pola.adres_licencji), ...(zdjecia && { zdjecia }) },
      }),
    });
  }
  return wynik;
}
