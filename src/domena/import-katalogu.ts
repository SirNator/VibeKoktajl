// Przebieg próbny importu katalogu (F03; docs/plan.md, sekcja 7). Czysta logika: bez plików,
// bazy i sieci. Z treści i obecnego stanu bazy wynika plan: co dodać, zmienić, pominąć i dlaczego.
import { nazwaRekordu, sprawdzTresci, uprosc, type Rekord } from './tresci.ts';

export interface PolaRodzaju {
  klucz: string;
  nazwa: string;
  kategoria: string;
  jednostka: string;
  alkohol: boolean;
  rodzina_bazy: string | null;
}

export interface PolaProduktu {
  klucz: string;
  nazwa: string;
  marka: string;
  pojemnosc_standardowa: number;
  moc: number;
  pochodzenie: string | null;
  opis: string;
  cechy_smaku: string[];
  siec_sklepow: string | null;
  poziom: string;
}

export interface RodzajWBazie extends PolaRodzaju {
  id: string;
  produkt_premium_id: string | null;
  produkt_dyskont_id: string | null;
}

export interface ProduktWBazie extends PolaProduktu {
  id: string;
  rodzaj_id: string;
  zdjecie: string | null;
  // Pola widoczne tylko dla właściciela treści (tabela produkty_wewn).
  kod_kreskowy: string | null;
  licencja_zdjecia: string | null;
  zrodlo: string | null;
  poprawiony_recznie: boolean;
}

export interface StanKatalogu {
  rodzaje: RodzajWBazie[];
  produkty: ProduktWBazie[];
}

export interface PlikiKatalogu {
  rodzaje: Rekord[];
  produkty: Rekord[];
}

export type Dzialanie = 'dodany' | 'zmieniony' | 'bez_zmian' | 'pominiety' | 'odrzucony';

interface Pozycja {
  klucz: string;
  /** Do raportu, np. „produkt „gin”” . */
  opis: string;
  dzialanie: Dzialanie;
  /** Przy pominiętych i odrzuconych. */
  powod: string | null;
  zmienionePola: string[];
  /** Rekord w bazie rozpoznany jako ten sam; null, gdy go nie ma. */
  idWBazie: string | null;
}

export interface PozycjaRodzaju extends Pozycja {
  /** Null przy pozycjach pominiętych i odrzuconych. */
  pola: PolaRodzaju | null;
  /** Klucz produktu z pliku, `null` = brak wskazania. */
  premium: string | null;
  dyskont: string | null;
  uwagi: string[];
}

export interface PozycjaProduktu extends Pozycja {
  pola: PolaProduktu | null;
  rodzaj: string;
  kodKreskowy: string | null;
  zrodlo: string;
  /** Zdjęcie do pobrania (jest kod i licencja, a w bazie nie ma aktualnego zdjęcia). */
  pobierzZdjecie: boolean;
  /** Zdjęcie w bazie przestało być aktualne i ma zniknąć. */
  usunZdjecie: boolean;
  /** Warunki użycia i źródło zdjęcia. */
  licencja: string | null;
  /** Dlaczego produkt nie będzie miał zdjęcia; null, gdy je ma albo dopiero będzie pobierane. */
  bezZdjecia: string | null;
}

export interface PlanImportu {
  rodzaje: PozycjaRodzaju[];
  produkty: PozycjaProduktu[];
  /** Liczba rekordów w bazie przed importem i po nim. */
  przed: { rodzaje: number; produkty: number };
  po: { rodzaje: number; produkty: number };
}

const tekst = (wartosc: unknown): string => (typeof wartosc === 'string' ? wartosc.trim() : '');
const albo = (wartosc: unknown): string | null => tekst(wartosc) || null;
const lista = (wartosc: unknown): unknown[] => (Array.isArray(wartosc) ? wartosc : []);

/** Rozpoznawanie produktu bez kodu kreskowego: marka i nazwa po uproszczeniu. */
export const markaINazwa = (marka: string, nazwa: string) => `${uprosc(marka)} | ${uprosc(nazwa)}`;

const opisZrodel = (zrodla: unknown): string =>
  lista(zrodla)
    .map((zrodlo) => zrodlo as Rekord)
    .map((zrodlo) => `${tekst(zrodlo.adres)} (odczyt ${tekst(zrodlo.odczyt)})`)
    .join('; ');

const rozne = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

/** Pierwsze wystąpienie klucza zostaje, kolejne są odrzucane. */
function bezPowtorzonychKluczy(rodzajRekordu: 'rodzaj' | 'produkt', rekordy: Rekord[]) {
  const widziane = new Set<string>();
  const unikalne: { rekord: Rekord; opis: string }[] = [];
  const powtorzone: Pozycja[] = [];
  rekordy.forEach((rekord, numer) => {
    const klucz = tekst(rekord.klucz);
    const opis = nazwaRekordu(rodzajRekordu, rekord, numer);
    if (klucz && widziane.has(klucz)) {
      powtorzone.push({
        klucz, opis, dzialanie: 'odrzucony', powod: 'klucz powtarza się w plikach',
        zmienionePola: [], idWBazie: null,
      });
      return;
    }
    widziane.add(klucz);
    unikalne.push({ rekord, opis });
  });
  return { unikalne, powtorzone };
}

/** Powód z reguł treści: brak wymaganego pola = pominięty, zła wartość = odrzucony. */
function ocena(rekord: Rekord, opis: string, bledy: string[]): { dzialanie: Dzialanie; powod: string } | null {
  const swoje = bledy.filter((b) => b.startsWith(`${opis}: `)).map((b) => b.slice(opis.length + 2));
  if (swoje.length > 0) {
    const tylkoBraki = swoje.every((b) => b.startsWith('brak pola') || b === 'nieistniejący rodzaj składnika');
    return { dzialanie: tylkoBraki ? 'pominiety' : 'odrzucony', powod: swoje.join('; ') };
  }
  if (tekst(rekord.status) !== 'zaakceptowane') {
    return { dzialanie: 'pominiety', powod: `nie jest zaakceptowany (status: ${tekst(rekord.status)})` };
  }
  return null;
}

export function planujImport(pliki: PlikiKatalogu, stan: StanKatalogu): PlanImportu {
  const rodzajePlikow = bezPowtorzonychKluczy('rodzaj', pliki.rodzaje);
  const produktyPlikow = bezPowtorzonychKluczy('produkt', pliki.produkty);
  const { bledy } = sprawdzTresci({
    rodzaje: rodzajePlikow.unikalne.map((r) => r.rekord),
    produkty: produktyPlikow.unikalne.map((p) => p.rekord),
    przepisy: [],
    okazje: [],
  });

  // --- Rodzaje: rozpoznanie po kluczu -----------------------------------------------------------
  const nazwyZPlikow = new Set<string>();
  const rodzaje: PozycjaRodzaju[] = rodzajePlikow.unikalne.map(({ rekord, opis }) => {
    const klucz = tekst(rekord.klucz);
    const wBazie = stan.rodzaje.find((r) => r.klucz === klucz) ?? null;
    const pozycja: PozycjaRodzaju = {
      klucz, opis, dzialanie: wBazie ? 'bez_zmian' : 'dodany', powod: null, zmienionePola: [],
      idWBazie: wBazie?.id ?? null, pola: null,
      premium: albo(rekord.produkt_premium), dyskont: albo(rekord.produkt_dyskont), uwagi: [],
    };

    const nazwa = tekst(rekord.nazwa);
    let odmowa = ocena(rekord, opis, bledy);
    if (!odmowa) {
      const uproszczona = uprosc(nazwa);
      if (nazwyZPlikow.has(uproszczona)) {
        odmowa = { dzialanie: 'odrzucony', powod: 'nazwa rodzaju powtarza się w plikach' };
      } else if (stan.rodzaje.some((r) => r.klucz !== klucz && uprosc(r.nazwa) === uproszczona)) {
        odmowa = { dzialanie: 'odrzucony', powod: 'w bazie jest już rodzaj o tej nazwie i innym kluczu' };
      }
      nazwyZPlikow.add(uproszczona);
    }
    if (odmowa) return { ...pozycja, ...odmowa };

    pozycja.pola = {
      klucz,
      nazwa,
      kategoria: tekst(rekord.kategoria),
      jednostka: tekst(rekord.jednostka),
      alkohol: tekst(rekord.alkohol) === 'tak',
      rodzina_bazy: albo(rekord.rodzina_bazy),
    };
    if (wBazie) {
      pozycja.zmienionePola = (Object.keys(pozycja.pola) as (keyof PolaRodzaju)[]).filter((pole) =>
        rozne(pozycja.pola![pole], wBazie[pole]),
      );
    }
    return pozycja;
  });
  const rodzajWedlugKlucza = new Map(rodzaje.map((r) => [r.klucz, r]));

  // --- Produkty ---------------------------------------------------------------------------------
  const kody = new Set<string>();
  const nazwy = new Set<string>();
  const produkty: PozycjaProduktu[] = produktyPlikow.unikalne.map(({ rekord, opis }) => {
    const klucz = tekst(rekord.klucz);
    const kluczRodzaju = tekst(rekord.rodzaj);
    const kodKreskowy = albo(rekord.kod_kreskowy);
    const pozycja: PozycjaProduktu = {
      klucz, opis, dzialanie: 'dodany', powod: null, zmienionePola: [], idWBazie: null, pola: null,
      rodzaj: kluczRodzaju, kodKreskowy, zrodlo: opisZrodel(rekord.zrodla),
      pobierzZdjecie: false, usunZdjecie: false, licencja: null, bezZdjecia: null,
    };

    let odmowa = ocena(rekord, opis, bledy);
    const rodzaj = rodzajWedlugKlucza.get(kluczRodzaju);
    // Odrzucony rodzaj, który już jest w bazie, nadal przyjmuje swoje produkty.
    if (!odmowa && rodzaj && !rodzaj.pola && !rodzaj.idWBazie) {
      odmowa = { dzialanie: 'pominiety', powod: `rodzaj składnika „${kluczRodzaju}” nie został przyjęty` };
    }
    const nazwa = markaINazwa(tekst(rekord.marka), tekst(rekord.nazwa));
    if (!odmowa) {
      if (kodKreskowy && kody.has(kodKreskowy)) {
        odmowa = { dzialanie: 'odrzucony', powod: 'kod kreskowy powtarza się w plikach' };
      } else if (nazwy.has(nazwa)) {
        odmowa = { dzialanie: 'odrzucony', powod: 'marka i nazwa powtarzają się w plikach' };
      }
      if (kodKreskowy) kody.add(kodKreskowy);
      nazwy.add(nazwa);
    }
    if (odmowa) return { ...pozycja, ...odmowa };

    pozycja.pola = {
      klucz,
      nazwa: tekst(rekord.nazwa),
      marka: tekst(rekord.marka),
      pojemnosc_standardowa: Number(tekst(rekord.pojemnosc_standardowa)),
      moc: Number(tekst(rekord.moc)),
      pochodzenie: albo(rekord.pochodzenie),
      opis: tekst(rekord.opis),
      cechy_smaku: lista(rekord.cechy_smaku).map(tekst),
      siec_sklepow: albo(rekord.siec_sklepow),
      poziom: tekst(rekord.poziom),
    };
    const zdjecie = rekord.zdjecie as Rekord | undefined;
    if (zdjecie) pozycja.licencja = `${tekst(zdjecie.licencja)}, ${tekst(zdjecie.adres)}`;
    return pozycja;
  });

  // Rozpoznanie: najpierw po kodzie kreskowym, potem po marce i nazwie, na końcu po kluczu.
  // Osobne przebiegi sprawiają, że pewniejsze dopasowanie zawsze ma pierwszeństwo.
  const przyjete = produkty.filter((p) => p.pola);
  const dopasowane = new Map<PozycjaProduktu, ProduktWBazie>();
  const zajete = new Set<string>();
  const reguly: ((p: PozycjaProduktu, b: ProduktWBazie) => boolean)[] = [
    (p, b) => p.kodKreskowy !== null && b.kod_kreskowy === p.kodKreskowy,
    // Różne kody to różne produkty, nawet przy tej samej nazwie.
    (p, b) =>
      (p.kodKreskowy === null || b.kod_kreskowy === null) &&
      markaINazwa(p.pola!.marka, p.pola!.nazwa) === markaINazwa(b.marka, b.nazwa),
    (p, b) => b.klucz === p.klucz,
  ];
  for (const pasuje of reguly) {
    for (const pozycja of przyjete) {
      if (dopasowane.has(pozycja)) continue;
      const wBazie = stan.produkty.find((b) => !zajete.has(b.id) && pasuje(pozycja, b));
      if (wBazie) {
        dopasowane.set(pozycja, wBazie);
        zajete.add(wBazie.id);
      }
    }
  }

  const kluczRodzajuWBazie = new Map(stan.rodzaje.map((r) => [r.id, r.klucz]));
  for (const pozycja of przyjete) {
    const wBazie = dopasowane.get(pozycja);
    pozycja.idWBazie = wBazie?.id ?? null;

    // N5: produktu poprawionego ręcznie nie zmieniamy w żadnym polu.
    if (wBazie?.poprawiony_recznie) {
      Object.assign(pozycja, {
        dzialanie: 'pominiety', powod: 'poprawiony ręcznie', pola: null, licencja: null,
        bezZdjecia: wBazie.zdjecie ? null : 'poprawiony ręcznie, import go nie zmienia',
      });
      continue;
    }
    if (stan.produkty.some((b) => b.klucz === pozycja.klucz && b.id !== wBazie?.id)) {
      Object.assign(pozycja, {
        dzialanie: 'odrzucony', powod: 'w bazie ten klucz ma już inny produkt', pola: null, licencja: null,
      });
      continue;
    }

    const kodSieZmienil = !!wBazie && wBazie.kod_kreskowy !== pozycja.kodKreskowy;
    const chceZdjecie = pozycja.licencja !== null && pozycja.kodKreskowy !== null;
    const maAktualne = !!wBazie?.zdjecie && !kodSieZmienil && chceZdjecie;
    pozycja.pobierzZdjecie = chceZdjecie && !maAktualne;
    pozycja.usunZdjecie = !!wBazie?.zdjecie && !maAktualne;
    if (!chceZdjecie) {
      pozycja.bezZdjecia = pozycja.kodKreskowy ? 'brak zdjęcia z licencją w treściach' : 'brak kodu kreskowego';
      pozycja.licencja = null;
    }

    if (!wBazie) continue;
    const pola = pozycja.pola!;
    const zmienione: string[] = (Object.keys(pola) as (keyof PolaProduktu)[]).filter((pole) =>
      rozne(pola[pole], pole === 'moc' ? Number(wBazie.moc) : wBazie[pole]),
    );
    if (kluczRodzajuWBazie.get(wBazie.rodzaj_id) !== pozycja.rodzaj) zmienione.push('rodzaj');
    if (kodSieZmienil) zmienione.push('kod_kreskowy');
    if (wBazie.zrodlo !== pozycja.zrodlo) zmienione.push('zrodlo');
    if (pozycja.usunZdjecie) zmienione.push('zdjecie');
    else if (maAktualne && wBazie.licencja_zdjecia !== pozycja.licencja) zmienione.push('licencja_zdjecia');
    pozycja.zmienionePola = zmienione;
    pozycja.dzialanie = zmienione.length > 0 ? 'zmieniony' : 'bez_zmian';
  }

  // --- Wskazania premium i dyskont --------------------------------------------------------------
  const produktWedlugKlucza = new Map(produkty.map((p) => [p.klucz, p]));
  for (const rodzaj of rodzaje) {
    if (!rodzaj.pola) continue;
    const wBazie = stan.rodzaje.find((r) => r.id === rodzaj.idWBazie);
    for (const [pole, klucz] of [
      ['produkt_premium_id', rodzaj.premium],
      ['produkt_dyskont_id', rodzaj.dyskont],
    ] as const) {
      const produkt = klucz ? produktWedlugKlucza.get(klucz) : undefined;
      if (klucz && produkt && !produkt.idWBazie && !produkt.pola) {
        rodzaj.uwagi.push(`wskazanie „${klucz}” zostaje bez zmian, bo tego produktu nie można dodać`);
        continue;
      }
      if (!wBazie) continue;
      const bedzie = klucz ? (produkt?.idWBazie ?? klucz) : null;
      if (bedzie !== wBazie[pole]) rodzaj.zmienionePola.push(pole);
    }
    if (wBazie && rodzaj.zmienionePola.length > 0) rodzaj.dzialanie = 'zmieniony';
  }

  const wszystkieRodzaje = [...rodzaje, ...rodzajePlikow.powtorzone.map((p) => ({
    ...p, pola: null, premium: null, dyskont: null, uwagi: [],
  }))];
  const wszystkieProdukty = [...produkty, ...produktyPlikow.powtorzone.map((p) => ({
    ...p, pola: null, rodzaj: '', kodKreskowy: null, zrodlo: '', pobierzZdjecie: false,
    usunZdjecie: false, licencja: null, bezZdjecia: null,
  }))];
  const przed = { rodzaje: stan.rodzaje.length, produkty: stan.produkty.length };

  return {
    rodzaje: wszystkieRodzaje,
    produkty: wszystkieProdukty,
    przed,
    po: {
      rodzaje: przed.rodzaje + ile(wszystkieRodzaje, 'dodany'),
      produkty: przed.produkty + ile(wszystkieProdukty, 'dodany'),
    },
  };
}

export const ile = (pozycje: { dzialanie: Dzialanie }[], dzialanie: Dzialanie) =>
  pozycje.filter((p) => p.dzialanie === dzialanie).length;

/** Czy zapis cokolwiek zmieni: rekordy albo zdjęcia. */
export function jestCoZapisac(plan: PlanImportu): boolean {
  const zmiany = [...plan.rodzaje, ...plan.produkty].some(
    (p) => p.dzialanie === 'dodany' || p.dzialanie === 'zmieniony',
  );
  return zmiany || plan.produkty.some((p) => p.pobierzZdjecie);
}

// --- Raport ---------------------------------------------------------------------------------------

function zestawienie(pozycje: Pozycja[]): string {
  return (
    `dodane ${ile(pozycje, 'dodany')}, zmienione ${ile(pozycje, 'zmieniony')}, ` +
    `bez zmian ${ile(pozycje, 'bez_zmian')}, pominięte ${ile(pozycje, 'pominiety')}, ` +
    `odrzucone ${ile(pozycje, 'odrzucony')}`
  );
}

export function listaBezZdjecia(bezZdjecia: { klucz: string; powod: string }[]): string[] {
  const wedlugPowodu = new Map<string, string[]>();
  for (const { klucz, powod } of bezZdjecia) {
    wedlugPowodu.set(powod, [...(wedlugPowodu.get(powod) ?? []), klucz]);
  }
  return [
    `Bez zdjęcia (${bezZdjecia.length}):`,
    ...[...wedlugPowodu].map(([powod, klucze]) => `- ${powod} (${klucze.length}): ${klucze.join(', ')}`),
  ];
}

export function liniePozycji(rodzaje: PozycjaRodzaju[], produkty: PozycjaProduktu[]): string[] {
  const wszystkie: Pozycja[] = [...rodzaje, ...produkty];
  const linie = [
    `Rodzaje składników: ${zestawienie(rodzaje)}.`,
    `Produkty: ${zestawienie(produkty)}.`,
  ];
  const zmienione = wszystkie.filter((p) => p.dzialanie === 'zmieniony');
  if (zmienione.length > 0) {
    linie.push('', 'Zmienione:', ...zmienione.map((p) => `- ${p.opis}: ${p.zmienionePola.join(', ')}`));
  }
  const odmowy = wszystkie.filter((p) => p.dzialanie === 'pominiety' || p.dzialanie === 'odrzucony');
  if (odmowy.length > 0) {
    linie.push(
      '',
      'Pominięte i odrzucone:',
      ...odmowy.map((p) => `- ${p.opis}: ${p.dzialanie === 'pominiety' ? 'pominięty' : 'odrzucony'} – ${p.powod}`),
    );
  }
  const uwagi = rodzaje.flatMap((r) => r.uwagi.map((u) => `- ${r.opis}: ${u}`));
  if (uwagi.length > 0) linie.push('', 'Uwagi:', ...uwagi);
  return linie;
}

export function raportProbny(plan: PlanImportu): string {
  const zdjecia = plan.produkty.filter((p) => p.pobierzZdjecie).length;
  const bezZdjecia = plan.produkty.flatMap((p) =>
    p.bezZdjecia ? [{ klucz: p.klucz, powod: p.bezZdjecia }] : [],
  );
  return [
    'PRZEBIEG PRÓBNY – nic nie zostało zapisane.',
    ...liniePozycji(plan.rodzaje, plan.produkty),
    '',
    `W bazie teraz: rodzaje ${plan.przed.rodzaje}, produkty ${plan.przed.produkty}.`,
    `W bazie po zapisie: rodzaje ${plan.po.rodzaje}, produkty ${plan.po.produkty}.`,
    `Zdjęcia do pobrania ze źródła: ${zdjecia}.`,
    ...(bezZdjecia.length > 0 ? ['', ...listaBezZdjecia(bezZdjecia)] : []),
  ].join('\n');
}
