// Sprawdzenie plików treści (F15-KA1…KA5; docs/plan.md, sekcja 7). Czysta logika: bez plików i bez bazy.
// Wszystkie wartości przychodzą jako teksty (tak czyta je skrypty/tresci/czytaj.ts),
// więc liczby i znaczniki tak/nie są tu sprawdzane jawnie.
// Reguły pól są takie jak ograniczenia w bazie, żeby import (F03, F04) nie odrzucał rekordów.
import { POJEMNOSCI, type Kategoria } from './barek.ts';

export const RODZINY_BAZ = ['rum', 'wermut', 'prosecco', 'gin', 'whisky'] as const;
export const MIN_PRZEPISOW = 40;
export const MIN_PRZEPISOW_NA_BAZE = 5;
export const MIN_PRZEPISOW_NA_OKAZJE = 5;
export const MAKS_ZNAKOW_ZAMIENNIKA = 300;

const KATEGORIE = ['mocne_alkohole', 'wino', 'piwo', 'inne'];
const JEDNOSTKI_RODZAJU = ['ml', 'szt'];
const JEDNOSTKI_SKLADNIKA = ['ml', 'szt', 'listki', 'krople', 'lyzeczki', 'do_uzupelnienia'];
const ROLE = ['baza', 'kwasny', 'slodki', 'dodatek', 'dekoracja'];
const POZIOMY = ['premium', 'dyskont', 'standard'];
const PROFILE_SMAKU = ['orzezwiajacy', 'slodki', 'kwasny', 'wytrawny', 'gorzkawy'];
const MOCE = ['lekki', 'sredni', 'mocny'];
const TAK_NIE = ['tak', 'nie'];
const POLA_WSPOLNE = ['klucz', 'zrodla', 'uwagi', 'porcja', 'status'];
const POLA = {
  rodzaj: [
    ...POLA_WSPOLNE, 'nazwa', 'kategoria', 'jednostka', 'alkohol', 'rodzina_bazy', 'produkt_premium',
    'produkt_dyskont', 'zamiennik_alkoholowy', 'zamiennik_bezalkoholowy', 'zrodla_zamiennikow',
  ],
  produkt: [
    ...POLA_WSPOLNE, 'marka', 'nazwa', 'rodzaj', 'poziom', 'siec_sklepow', 'pojemnosc_standardowa', 'moc',
    'pochodzenie', 'opis', 'cechy_smaku', 'kod_kreskowy', 'zdjecie',
  ],
  przepis: [
    ...POLA_WSPOLNE, 'nazwa', 'opis', 'sposob_podania', 'okazje', 'profile_smaku', 'moc', 'moc_procent',
    'popularny', 'skladniki', 'kroki', 'zamiennik_bezalkoholowy',
  ],
  okazja: [...POLA_WSPOLNE, 'nazwa', 'slowa_kluczowe', 'kolejnosc'],
};

export type Rekord = Record<string, unknown>;

export interface Tresci {
  rodzaje: Rekord[];
  produkty: Rekord[];
  przepisy: Rekord[];
  okazje: Rekord[];
}

export interface Raport {
  bledy: string[];
  przepisyNaBaze: Record<string, number>;
  przepisyNaOkazje: Record<string, number>;
}

const jestRekordem = (wartosc: unknown): wartosc is Rekord =>
  typeof wartosc === 'object' && wartosc !== null && !Array.isArray(wartosc);
const tekst = (wartosc: unknown): string => (typeof wartosc === 'string' ? wartosc.trim() : '');
const lista = (wartosc: unknown): unknown[] => (Array.isArray(wartosc) ? wartosc : []);
const liczba = (wartosc: unknown): number =>
  /^\d+(\.\d+)?$/.test(tekst(wartosc)) ? Number(tekst(wartosc)) : Number.NaN;
// Punkty kodowe, tak jak char_length w bazie.
const dlugosc = (wartosc: string) => [...wartosc].length;

/** Tekst do porównań: małe litery, bez polskich znaków i nadmiarowych spacji. */
export function uprosc(wartosc: string): string {
  return wartosc
    .toLowerCase()
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Początek każdego komunikatu o rekordzie; po nim import (F03) rozpoznaje, czego dotyczy błąd. */
export function nazwaRekordu(rodzajRekordu: string, rekord: Rekord, numer: number): string {
  return `${rodzajRekordu} „${tekst(rekord.klucz) || `nr ${numer + 1}`}”`;
}

export function sprawdzTresci(tresci: Tresci): Raport {
  const bledy: string[] = [];

  /** Reguły wspólne: nazwane pola, klucz, źródła, porcja i status. Zwraca rekordy według klucza. */
  function przejrzyj(rodzajRekordu: keyof typeof POLA, rekordy: Rekord[]) {
    const wedlugKlucza = new Map<string, Rekord>();
    rekordy.forEach((rekord, numer) => {
      const klucz = tekst(rekord.klucz);
      const gdzie = nazwaRekordu(rodzajRekordu, rekord, numer);
      if (!/^[a-z0-9-]+$/.test(klucz)) bledy.push(`${gdzie}: zły lub pusty klucz`);
      else if (wedlugKlucza.has(klucz)) bledy.push(`${gdzie}: klucz się powtarza`);
      else wedlugKlucza.set(klucz, rekord);
      for (const pole of Object.keys(rekord)) {
        if (!POLA[rodzajRekordu].includes(pole)) bledy.push(`${gdzie}: nieznane pole „${pole}”`);
      }
      sprawdzZrodla(gdzie, 'zrodla', rekord.zrodla);
      for (const pole of ['porcja', 'status']) {
        if (!tekst(rekord[pole])) bledy.push(`${gdzie}: brak pola „${pole}”`);
      }
    });
    return wedlugKlucza;
  }

  function sprawdzZrodla(gdzie: string, pole: string, wartosc: unknown) {
    const zrodla = lista(wartosc);
    if (zrodla.length === 0) bledy.push(`${gdzie}: brak źródła (pole „${pole}”)`);
    for (const zrodlo of zrodla) {
      if (!jestRekordem(zrodlo) || !tekst(zrodlo.adres) || !/^\d{4}-\d{2}-\d{2}$/.test(tekst(zrodlo.odczyt))) {
        bledy.push(`${gdzie}: w polu „${pole}” źródło musi mieć adres i datę odczytu (RRRR-MM-DD)`);
      }
    }
  }

  function wymagajTekstu(gdzie: string, rekord: Rekord, pole: string, maks = Number.POSITIVE_INFINITY) {
    const wartosc = tekst(rekord[pole]);
    if (!wartosc) bledy.push(`${gdzie}: brak pola „${pole}”`);
    else if (dlugosc(wartosc) > maks) {
      bledy.push(`${gdzie}: pole „${pole}” ma ${dlugosc(wartosc)} znaków, najwyżej ${maks}`);
    }
  }

  function wymagajWartosci(gdzie: string, pole: string, wartosc: unknown, dozwolone: readonly string[]) {
    if (!dozwolone.includes(tekst(wartosc))) {
      bledy.push(`${gdzie}: pole „${pole}” ma wartość spoza listy (${dozwolone.join(', ')})`);
    }
  }

  function wymagajListyTekstow(gdzie: string, pole: string, wartosc: unknown, min: number, maks: number) {
    const pozycje = lista(wartosc);
    if (pozycje.length < min || pozycje.length > maks || pozycje.some((p) => !tekst(p))) {
      const ile = maks === Number.POSITIVE_INFINITY ? `co najmniej ${min}` : `od ${min} do ${maks}`;
      bledy.push(`${gdzie}: pole „${pole}” musi mieć ${ile} niepustych pozycji`);
    }
  }

  function bezPowtorzen(opis: string, wartosci: string[]) {
    const widziane = new Set<string>();
    for (const wartosc of wartosci.filter(Boolean)) {
      if (widziane.has(wartosc)) bledy.push(`${opis} powtarza się: „${wartosc}”`);
      widziane.add(wartosc);
    }
  }

  const rodzaje = przejrzyj('rodzaj', tresci.rodzaje);
  const produkty = przejrzyj('produkt', tresci.produkty);
  const przepisy = przejrzyj('przepis', tresci.przepisy);
  const okazje = przejrzyj('okazja', tresci.okazje);

  bezPowtorzen('Nazwa rodzaju', tresci.rodzaje.map((r) => uprosc(tekst(r.nazwa))));
  bezPowtorzen('Nazwa przepisu', tresci.przepisy.map((p) => uprosc(tekst(p.nazwa))));
  bezPowtorzen('Nazwa okazji', tresci.okazje.map((o) => uprosc(tekst(o.nazwa))));
  bezPowtorzen('Kolejność okazji', tresci.okazje.map((o) => tekst(o.kolejnosc)));
  // To samo słowo przy dwóch okazjach nie pozwalałoby rozpoznać okazji z opisu (A6).
  bezPowtorzen(
    'Słowo kluczowe okazji',
    tresci.okazje.flatMap((o) => lista(o.slowa_kluczowe).map((s) => uprosc(tekst(s)))),
  );
  bezPowtorzen('Kod kreskowy', tresci.produkty.map((p) => tekst(p.kod_kreskowy)));
  // Import rozpoznaje produkt bez kodu po marce i nazwie.
  bezPowtorzen(
    'Marka i nazwa produktu',
    tresci.produkty.map((p) => uprosc(`${tekst(p.marka)} | ${tekst(p.nazwa)}`)),
  );

  for (const [klucz, rodzaj] of rodzaje) {
    const gdzie = `rodzaj „${klucz}”`;
    wymagajTekstu(gdzie, rodzaj, 'nazwa');
    wymagajWartosci(gdzie, 'kategoria', rodzaj.kategoria, KATEGORIE);
    wymagajWartosci(gdzie, 'jednostka', rodzaj.jednostka, JEDNOSTKI_RODZAJU);
    wymagajWartosci(gdzie, 'alkohol', rodzaj.alkohol, TAK_NIE);
    if (rodzaj.rodzina_bazy !== undefined) {
      wymagajWartosci(gdzie, 'rodzina_bazy', rodzaj.rodzina_bazy, RODZINY_BAZ);
    }
    // Produkt „standard” (artykuł bez marki) może być wskazany w obu miejscach (DEC-21).
    for (const [pole, niedozwolony, nazwaPoziomu] of [
      ['produkt_premium', 'dyskont', 'dyskontowy'],
      ['produkt_dyskont', 'premium', 'premium'],
    ] as const) {
      if (rodzaj[pole] === undefined) continue;
      const produkt = produkty.get(tekst(rodzaj[pole]));
      if (!produkt) bledy.push(`${gdzie}: „${pole}” wskazuje nieistniejący produkt`);
      else if (tekst(produkt.rodzaj) !== klucz) bledy.push(`${gdzie}: „${pole}” wskazuje produkt innego rodzaju`);
      else if (tekst(produkt.poziom) === niedozwolony) {
        bledy.push(`${gdzie}: „${pole}” wskazuje produkt ${nazwaPoziomu}`);
      }
    }
    const zamienniki = ['zamiennik_alkoholowy', 'zamiennik_bezalkoholowy'].filter((p) => rodzaj[p] !== undefined);
    for (const pole of zamienniki) wymagajTekstu(gdzie, rodzaj, pole, MAKS_ZNAKOW_ZAMIENNIKA);
    if (zamienniki.length > 0) sprawdzZrodla(gdzie, 'zrodla_zamiennikow', rodzaj.zrodla_zamiennikow);
  }

  for (const [klucz, produkt] of produkty) {
    const gdzie = `produkt „${klucz}”`;
    wymagajTekstu(gdzie, produkt, 'nazwa', 120);
    wymagajTekstu(gdzie, produkt, 'marka', 60);
    wymagajTekstu(gdzie, produkt, 'opis', 400);
    wymagajWartosci(gdzie, 'poziom', produkt.poziom, POZIOMY);
    wymagajListyTekstow(gdzie, 'cechy_smaku', produkt.cechy_smaku, 1, 6);
    if (produkt.siec_sklepow !== undefined) wymagajTekstu(gdzie, produkt, 'siec_sklepow', 60);
    else if (tekst(produkt.poziom) === 'dyskont') bledy.push(`${gdzie}: produkt dyskontowy bez sieci sklepów`);
    if (!(liczba(produkt.moc) <= 100)) bledy.push(`${gdzie}: moc musi być liczbą od 0 do 100`);

    const rodzaj = rodzaje.get(tekst(produkt.rodzaj));
    if (!rodzaj) bledy.push(`${gdzie}: nieistniejący rodzaj składnika`);
    const pojemnosc = liczba(produkt.pojemnosc_standardowa);
    if (!Number.isInteger(pojemnosc)) bledy.push(`${gdzie}: pojemność musi być liczbą całkowitą`);
    else if (rodzaj) {
      if (tekst(rodzaj.jednostka) === 'szt') {
        if (pojemnosc !== 0) bledy.push(`${gdzie}: produkt na sztuki ma pojemność 0`);
        // Pojemność standardowa musi być do wybrania przy dodawaniu do barku (A18).
      } else if (!POJEMNOSCI[tekst(rodzaj.kategoria) as Kategoria]?.includes(pojemnosc)) {
        bledy.push(`${gdzie}: pojemność ${pojemnosc} ml spoza listy dla kategorii`);
      }
    }

    // Tekst z samych cyfr: czytnik nie zamienia go na liczbę, więc zera na początku zostają.
    if (produkt.kod_kreskowy !== undefined && !/^\d{8,14}$/.test(tekst(produkt.kod_kreskowy))) {
      bledy.push(`${gdzie}: kod kreskowy musi być tekstem z 8–14 cyfr`);
    }
    if (produkt.zdjecie !== undefined) {
      const zdjecie = produkt.zdjecie;
      if (!jestRekordem(zdjecie) || !tekst(zdjecie.adres) || !tekst(zdjecie.licencja)) {
        bledy.push(`${gdzie}: zdjęcie musi mieć adres i licencję`);
      }
    }
  }

  const przepisyNaBaze: Record<string, number> = Object.fromEntries(RODZINY_BAZ.map((r) => [r, 0]));
  const przepisyNaOkazje: Record<string, number> = Object.fromEntries([...okazje.keys()].map((k) => [k, 0]));
  const uzyteRodzaje = new Set<string>();

  for (const [klucz, przepis] of przepisy) {
    const gdzie = `przepis „${klucz}”`;
    wymagajTekstu(gdzie, przepis, 'nazwa');
    wymagajTekstu(gdzie, przepis, 'opis', 200);
    wymagajTekstu(gdzie, przepis, 'sposob_podania', 200);
    wymagajTekstu(gdzie, przepis, 'zamiennik_bezalkoholowy', MAKS_ZNAKOW_ZAMIENNIKA);
    wymagajWartosci(gdzie, 'moc', przepis.moc, MOCE);
    wymagajWartosci(gdzie, 'popularny', przepis.popularny, TAK_NIE);
    wymagajListyTekstow(gdzie, 'kroki', przepis.kroki, 2, 8);
    wymagajListyTekstow(gdzie, 'profile_smaku', przepis.profile_smaku, 1, PROFILE_SMAKU.length);
    for (const profil of lista(przepis.profile_smaku)) {
      wymagajWartosci(gdzie, 'profile_smaku', profil, PROFILE_SMAKU);
    }
    if (!(liczba(przepis.moc_procent) <= 40)) bledy.push(`${gdzie}: moc w % musi być liczbą od 0 do 40`);

    wymagajListyTekstow(gdzie, 'okazje', przepis.okazje, 1, Number.POSITIVE_INFINITY);
    for (const okazja of new Set(lista(przepis.okazje).map(tekst).filter(Boolean))) {
      if (okazje.has(okazja)) przepisyNaOkazje[okazja] += 1;
      else bledy.push(`${gdzie}: nieistniejąca okazja „${okazja}”`);
    }

    const skladniki = lista(przepis.skladniki);
    if (skladniki.length === 0) bledy.push(`${gdzie}: brak składników`);
    const bazy = new Set<string>();
    skladniki.forEach((skladnik, numer) => {
      const miejsce = `${gdzie}, składnik ${numer + 1}`;
      if (!jestRekordem(skladnik)) {
        bledy.push(`${miejsce}: zły zapis składnika`);
        return;
      }
      const kluczRodzaju = tekst(skladnik.rodzaj);
      const rodzaj = rodzaje.get(kluczRodzaju);
      if (!rodzaj) bledy.push(`${miejsce}: nieistniejący rodzaj składnika „${kluczRodzaju}”`);
      else {
        uzyteRodzaje.add(kluczRodzaju);
        if (tekst(rodzaj.rodzina_bazy)) bazy.add(tekst(rodzaj.rodzina_bazy));
      }
      wymagajWartosci(miejsce, 'jednostka', skladnik.jednostka, JEDNOSTKI_SKLADNIKA);
      wymagajWartosci(miejsce, 'rola', skladnik.rola, ROLE);
      const bezIlosci = skladnik.ilosc === undefined && tekst(skladnik.jednostka) === 'do_uzupelnienia';
      if (!bezIlosci && !(liczba(skladnik.ilosc) > 0)) {
        bledy.push(`${miejsce}: ilość musi być liczbą większą od 0 (z kropką dziesiętną)`);
      }
    });
    for (const baza of bazy) if (baza in przepisyNaBaze) przepisyNaBaze[baza] += 1;
  }

  // F15-KA3: każdy rodzaj z przepisu ma produkt premium (sieć tańszego sprawdzają reguły produktu i ta niżej).
  for (const klucz of uzyteRodzaje) {
    const rodzaj = rodzaje.get(klucz)!;
    if (!tekst(rodzaj.produkt_premium)) bledy.push(`rodzaj „${klucz}”: jest w przepisie, a nie ma produktu premium`);
    const dyskont = produkty.get(tekst(rodzaj.produkt_dyskont));
    if (dyskont && !tekst(dyskont.siec_sklepow)) {
      bledy.push(`rodzaj „${klucz}”: produkt dyskontowy nie ma sieci sklepów`);
    }
  }

  // F15-KA1 i KA2
  if (przepisy.size < MIN_PRZEPISOW) {
    bledy.push(`Przepisów jest ${przepisy.size}, potrzeba co najmniej ${MIN_PRZEPISOW}`);
  }
  for (const [baza, ile] of Object.entries(przepisyNaBaze)) {
    if (ile < MIN_PRZEPISOW_NA_BAZE) {
      bledy.push(`Baza „${baza}”: przepisów ${ile}, potrzeba co najmniej ${MIN_PRZEPISOW_NA_BAZE}`);
    }
  }
  if (okazje.size === 0) bledy.push('Brak okazji');
  for (const [okazja, ile] of Object.entries(przepisyNaOkazje)) {
    if (ile < MIN_PRZEPISOW_NA_OKAZJE) {
      bledy.push(`Okazja „${okazja}”: przepisów ${ile}, potrzeba co najmniej ${MIN_PRZEPISOW_NA_OKAZJE}`);
    }
  }
  for (const [klucz, okazja] of okazje) {
    const gdzie = `okazja „${klucz}”`;
    wymagajTekstu(gdzie, okazja, 'nazwa');
    wymagajListyTekstow(gdzie, 'slowa_kluczowe', okazja.slowa_kluczowe, 1, Number.POSITIVE_INFINITY);
    const kolejnosc = liczba(okazja.kolejnosc);
    if (!Number.isInteger(kolejnosc) || kolejnosc < 1) {
      bledy.push(`${gdzie}: kolejność musi być liczbą całkowitą od 1`);
    }
  }

  return { bledy, przepisyNaBaze, przepisyNaOkazje };
}
