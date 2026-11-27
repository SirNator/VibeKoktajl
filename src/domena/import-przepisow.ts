// Przebieg próbny importu przepisów, okazji i zamienników (F04; docs/plan.md, sekcja 7).
// Czysta logika: bez plików, bazy i sieci. Rodzaje i produkty wgrywa import katalogu (F03),
// który idzie pierwszy, więc plan przepisów wie z jego planu, jakie rodzaje będą w bazie.
import { ile, type Dzialanie, type PlanImportu } from './import-katalogu.ts';
import { nazwaRekordu, sprawdzTresci, uprosc, type Rekord, type Tresci } from './tresci.ts';
import { LICENCJA_OBRAZU, sciezkaObrazu, sciezkiObrazu } from './zdjecia-przepisow.ts';

export interface PolaOkazji {
  klucz: string;
  nazwa: string;
  slowa_kluczowe: string[];
  kolejnosc: number;
}

export interface PolaPrzepisu {
  klucz: string;
  nazwa: string;
  opis: string;
  sposob_podania: string;
  profile_smaku: string[];
  moc: string;
  moc_procent: number;
  kroki: string[];
  zamiennik_bezalkoholowy: string;
  popularny: boolean;
}

export interface PolaSkladnika {
  /** Null tylko przy „do uzupełnienia”. */
  ilosc: number | null;
  jednostka: string;
  rola: string;
}

/** Składnik w planie wskazuje rodzaj kluczem z plików. */
export type Skladnik = PolaSkladnika & { rodzaj: string };

export interface Zamienniki {
  zamiennik_alkoholowy: string | null;
  zamiennik_bezalkoholowy: string | null;
}

export interface OkazjaWBazie extends PolaOkazji {
  id: string;
}

export interface PrzepisWBazie extends PolaPrzepisu {
  id: string;
  zdjecie: string | null;
  /** Widoczna tylko dla właściciela treści (tabela przepisy_wewn). */
  licencja_zdjecia: string | null;
  skladniki: (PolaSkladnika & { rodzaj_id: string })[];
  /** Identyfikatory okazji. */
  okazje: string[];
  /** Ścieżki plików, które leżą w magazynie w folderze tego przepisu. */
  pliki: string[];
}

export interface StanPrzepisow {
  rodzaje: (Zamienniki & { id: string; klucz: string })[];
  okazje: OkazjaWBazie[];
  przepisy: PrzepisWBazie[];
}

export interface PlikiPrzepisow extends Tresci {
  /** Odciski obrazów według klucza przepisu (pliki tresci/zdjecia/przepisy/{klucz}.jpg). */
  obrazy: ReadonlyMap<string, string>;
}

interface Pozycja {
  klucz: string;
  /** Do raportu, np. „przepis „mojito”” . */
  opis: string;
  dzialanie: Dzialanie;
  /** Przy pominiętych i odrzuconych. */
  powod: string | null;
  zmienionePola: string[];
  /** Rekord w bazie rozpoznany jako ten sam; null, gdy go nie ma. */
  idWBazie: string | null;
}

export interface PozycjaOkazji extends Pozycja {
  /** Null przy pozycjach pominiętych i odrzuconych. */
  pola: PolaOkazji | null;
}

export interface PozycjaPrzepisu extends Pozycja {
  pola: PolaPrzepisu | null;
  skladniki: Skladnik[];
  /** Klucze okazji z pliku. */
  okazje: string[];
  /** Trzeba zapisać przepis, składniki i okazje (sam obraz tego nie wymaga). */
  zapiszTresc: boolean;
  /** Odcisk obrazu z pliku; null, gdy pliku nie ma. */
  odcisk: string | null;
  /** Wysłać pliki obrazu (nowy, wymieniony albo brakujący w magazynie). */
  wyslijObraz: boolean;
  /** Pliku w treściach już nie ma, więc obraz ma zniknąć. */
  usunObraz: boolean;
  /** Ścieżka obrazu zapisana teraz w bazie. */
  obrazWBazie: string | null;
  /** Pliki w folderze przepisu przed importem. */
  pliki: string[];
}

export interface PozycjaZamiennikow extends Zamienniki {
  klucz: string;
  opis: string;
  dzialanie: 'zmieniony' | 'bez_zmian' | 'pominiety';
  powod: string | null;
  zmienionePola: string[];
}

export interface LiczbyPrzepisow {
  okazje: number;
  przepisy: number;
  skladniki: number;
}

export interface PlanPrzepisow {
  okazje: PozycjaOkazji[];
  przepisy: PozycjaPrzepisu[];
  /** Tylko rodzaje, które mają zamiennik w plikach albo w bazie. */
  zamienniki: PozycjaZamiennikow[];
  przed: LiczbyPrzepisow;
  po: LiczbyPrzepisow;
}

const tekst = (wartosc: unknown): string => (typeof wartosc === 'string' ? wartosc.trim() : '');
const albo = (wartosc: unknown): string | null => tekst(wartosc) || null;
const lista = (wartosc: unknown): unknown[] => (Array.isArray(wartosc) ? wartosc : []);
const rozne = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);

/** Pierwsze wystąpienie klucza zostaje, kolejne są odrzucane. */
function bezPowtorzonychKluczy(rodzajRekordu: 'przepis' | 'okazja', rekordy: Rekord[]) {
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

/**
 * Rozpoznanie: po kluczu, a po zmianie klucza po nazwie. Zmiana klucza to przypadek, gdy starego
 * nie ma już w plikach, a nowego nie ma jeszcze w bazie (tak jak przy produktach, spec §6).
 */
function rozpoznaj<W extends { id: string; klucz: string; nazwa: string }>(
  rekordy: { klucz: string; nazwa: string }[],
  wBazie: W[],
): (W | null)[] {
  const wPlikach = new Set(rekordy.map((r) => r.klucz));
  const wynik = rekordy.map((r) => wBazie.find((b) => b.klucz === r.klucz) ?? null);
  const zajete = new Set(wynik.flatMap((b) => (b ? [b.id] : [])));
  rekordy.forEach((rekord, numer) => {
    if (wynik[numer]) return;
    const pasujacy = wBazie.find(
      (b) => !zajete.has(b.id) && !wPlikach.has(b.klucz) && uprosc(b.nazwa) === uprosc(rekord.nazwa),
    );
    if (pasujacy) {
      wynik[numer] = pasujacy;
      zajete.add(pasujacy.id);
    }
  });
  return wynik;
}

/** Wspólne dla okazji i przepisów: rozpoznanie i powody odmowy. */
function ocenRekordy<W extends { id: string; klucz: string; nazwa: string }>(
  nazwaZbioru: 'okazja' | 'przepis',
  unikalne: { rekord: Rekord; opis: string }[],
  wBazie: W[],
  bledy: string[],
) {
  const rozpoznane = rozpoznaj(
    unikalne.map(({ rekord }) => ({ klucz: tekst(rekord.klucz), nazwa: tekst(rekord.nazwa) })),
    wBazie,
  );
  const nazwyZPlikow = new Set<string>();
  return unikalne.map(({ rekord, opis }, numer) => {
    const baza = rozpoznane[numer];
    // Błędy rekordu zaczynają się od jego opisu, a błędy składnika mają po przecinku jego numer.
    const swoje = bledy.flatMap((blad) => {
      if (blad.startsWith(`${opis}: `)) return [blad.slice(opis.length + 2)];
      return blad.startsWith(`${opis}, `) ? [blad.slice(opis.length + 2)] : [];
    });
    const nazwa = uprosc(tekst(rekord.nazwa));
    let odmowa: { dzialanie: Dzialanie; powod: string } | null = null;
    if (swoje.length > 0) odmowa = { dzialanie: 'odrzucony', powod: swoje.join('; ') };
    else if (tekst(rekord.status) !== 'zaakceptowane') {
      odmowa = { dzialanie: 'pominiety', powod: `nie jest zaakceptowany (status: ${tekst(rekord.status)})` };
    } else if (nazwyZPlikow.has(nazwa)) {
      odmowa = { dzialanie: 'odrzucony', powod: 'nazwa powtarza się w plikach' };
    } else if (wBazie.some((b) => b.id !== baza?.id && uprosc(b.nazwa) === nazwa)) {
      const rekordu = nazwaZbioru === 'okazja' ? 'okazja' : 'przepis';
      odmowa = { dzialanie: 'odrzucony', powod: `w bazie jest już ${rekordu} o tej nazwie i innym kluczu` };
    }
    if (!swoje.length) nazwyZPlikow.add(nazwa);
    const pozycja: Pozycja = {
      klucz: tekst(rekord.klucz), opis, dzialanie: baza ? 'bez_zmian' : 'dodany', powod: null,
      zmienionePola: [], idWBazie: baza?.id ?? null, ...odmowa,
    };
    return { rekord, baza, pozycja, przyjety: !odmowa };
  });
}

const polaOkazji = (rekord: Rekord): PolaOkazji => ({
  klucz: tekst(rekord.klucz),
  nazwa: tekst(rekord.nazwa),
  slowa_kluczowe: lista(rekord.slowa_kluczowe).map(tekst),
  kolejnosc: Number(tekst(rekord.kolejnosc)),
});

const polaPrzepisu = (rekord: Rekord): PolaPrzepisu => ({
  klucz: tekst(rekord.klucz),
  nazwa: tekst(rekord.nazwa),
  opis: tekst(rekord.opis),
  sposob_podania: tekst(rekord.sposob_podania),
  profile_smaku: lista(rekord.profile_smaku).map(tekst),
  moc: tekst(rekord.moc),
  moc_procent: Number(tekst(rekord.moc_procent)),
  kroki: lista(rekord.kroki).map(tekst),
  zamiennik_bezalkoholowy: tekst(rekord.zamiennik_bezalkoholowy),
  popularny: tekst(rekord.popularny) === 'tak',
});

const skladnikZPliku = (wartosc: unknown): Skladnik => {
  const skladnik = wartosc as Rekord;
  return {
    rodzaj: tekst(skladnik.rodzaj),
    // Ułamki zostają bez zaokrąglenia; zaokrągla dopiero wyświetlanie.
    ilosc: skladnik.ilosc === undefined ? null : Number(tekst(skladnik.ilosc)),
    jednostka: tekst(skladnik.jednostka),
    rola: tekst(skladnik.rola),
  };
};

/** Składniki nie mają w bazie kolejności, więc porównujemy je jako zbiór z powtórzeniami. */
const zbiorSkladnikow = (skladniki: (PolaSkladnika & { rodzaj: string })[]) =>
  skladniki
    .map((s) => [s.rodzaj, s.ilosc === null ? null : Number(s.ilosc), s.jednostka, s.rola])
    .map((s) => JSON.stringify(s))
    .sort();

export function planujImportPrzepisow(
  pliki: PlikiPrzepisow,
  stan: StanPrzepisow,
  katalog: Pick<PlanImportu, 'rodzaje'>,
): PlanPrzepisow {
  const okazjePlikow = bezPowtorzonychKluczy('okazja', pliki.okazje);
  const przepisyPlikow = bezPowtorzonychKluczy('przepis', pliki.przepisy);
  const { bledy } = sprawdzTresci({
    rodzaje: pliki.rodzaje,
    produkty: pliki.produkty,
    przepisy: przepisyPlikow.unikalne.map((p) => p.rekord),
    okazje: okazjePlikow.unikalne.map((o) => o.rekord),
  });

  // --- Okazje -----------------------------------------------------------------------------------
  const okazje = ocenRekordy('okazja', okazjePlikow.unikalne, stan.okazje, bledy).map(
    ({ rekord, baza, pozycja, przyjety }): PozycjaOkazji => {
      if (!przyjety) return { ...pozycja, pola: null };
      const pola = polaOkazji(rekord);
      if (!baza) return { ...pozycja, pola };
      const zmienionePola = (Object.keys(pola) as (keyof PolaOkazji)[]).filter((pole) =>
        rozne(pola[pole], baza[pole]),
      );
      return { ...pozycja, pola, zmienionePola, dzialanie: zmienionePola.length > 0 ? 'zmieniony' : 'bez_zmian' };
    },
  );
  const okazjaWedlugKlucza = new Map(okazje.map((o) => [o.klucz, o]));

  // --- Rodzaje, które po imporcie katalogu będą w bazie -------------------------------------------
  const rodzajWBazie = new Map(stan.rodzaje.map((r) => [r.klucz, r]));
  const beda = new Set([
    ...rodzajWBazie.keys(),
    ...katalog.rodzaje.filter((r) => r.pola).map((r) => r.klucz),
  ]);

  // --- Przepisy -----------------------------------------------------------------------------------
  const przepisy = ocenRekordy('przepis', przepisyPlikow.unikalne, stan.przepisy, bledy).map(
    ({ rekord, baza, pozycja, przyjety }): PozycjaPrzepisu => {
      const pusta: PozycjaPrzepisu = {
        ...pozycja, pola: null, skladniki: [], okazje: [], zapiszTresc: false, odcisk: null,
        wyslijObraz: false, usunObraz: false, obrazWBazie: null, pliki: [],
      };
      if (!przyjety) return pusta;

      const skladniki = lista(rekord.skladniki).map(skladnikZPliku);
      const kluczeOkazji = [...new Set(lista(rekord.okazje).map(tekst))];
      const brakRodzaju = skladniki.find((s) => !beda.has(s.rodzaj));
      const brakOkazji = kluczeOkazji.find((klucz) => {
        const okazja = okazjaWedlugKlucza.get(klucz);
        return !okazja?.pola && !okazja?.idWBazie && !stan.okazje.some((o) => o.klucz === klucz);
      });
      if (brakRodzaju || brakOkazji) {
        const powod = brakRodzaju
          ? `rodzaj składnika „${brakRodzaju.rodzaj}” nie został przyjęty`
          : `okazja „${brakOkazji}” nie została przyjęta`;
        return { ...pusta, dzialanie: 'pominiety', powod, idWBazie: null };
      }

      const pola = polaPrzepisu(rekord);
      const odcisk = pliki.obrazy.get(pola.klucz) ?? null;
      const wynik: PozycjaPrzepisu = {
        ...pusta, pola, skladniki, okazje: kluczeOkazji, odcisk,
        obrazWBazie: baza?.zdjecie ?? null, pliki: baza?.pliki ?? [],
      };
      if (!baza) return { ...wynik, zapiszTresc: true, wyslijObraz: odcisk !== null };

      const zmienione: string[] = (Object.keys(pola) as (keyof PolaPrzepisu)[]).filter((pole) =>
        rozne(pola[pole], pole === 'moc_procent' ? Number(baza.moc_procent) : baza[pole]),
      );
      // Rodzaj i okazję porównujemy po identyfikatorze; nowych w bazie jeszcze nie ma.
      const wBazie = zbiorSkladnikow(baza.skladniki.map((s) => ({ ...s, rodzaj: s.rodzaj_id })));
      const wPliku = zbiorSkladnikow(
        skladniki.map((s) => ({ ...s, rodzaj: rodzajWBazie.get(s.rodzaj)?.id ?? `nowy ${s.rodzaj}` })),
      );
      if (rozne(wPliku, wBazie)) zmienione.push('skladniki');
      const idOkazji = kluczeOkazji.map(
        (klucz) =>
          okazjaWedlugKlucza.get(klucz)?.idWBazie ??
          stan.okazje.find((o) => o.klucz === klucz)?.id ??
          `nowa ${klucz}`,
      );
      if (rozne(idOkazji.sort(), [...baza.okazje].sort())) zmienione.push('okazje');
      wynik.zapiszTresc = zmienione.length > 0;

      if (odcisk === null) {
        wynik.usunObraz = baza.zdjecie !== null;
        if (wynik.usunObraz) zmienione.push('zdjecie');
      } else {
        const sciezka = sciezkaObrazu(baza.id, odcisk);
        const aktualny = baza.zdjecie === sciezka && sciezkiObrazu(sciezka).every((s) => baza.pliki.includes(s));
        wynik.wyslijObraz = !aktualny;
        if (!aktualny) zmienione.push('zdjecie');
        else if (baza.licencja_zdjecia !== LICENCJA_OBRAZU) zmienione.push('licencja_zdjecia');
      }
      return { ...wynik, zmienionePola: zmienione, dzialanie: zmienione.length > 0 ? 'zmieniony' : 'bez_zmian' };
    },
  );

  // --- Zamienniki rodzajów ------------------------------------------------------------------------
  const rekordRodzaju = new Map<string, Rekord>();
  for (const rekord of pliki.rodzaje) {
    if (!rekordRodzaju.has(tekst(rekord.klucz))) rekordRodzaju.set(tekst(rekord.klucz), rekord);
  }
  const zamienniki = [...rekordRodzaju].flatMap(([klucz, rekord]): PozycjaZamiennikow[] => {
    const wBazie = rodzajWBazie.get(klucz);
    const nowe: Zamienniki = {
      zamiennik_alkoholowy: albo(rekord.zamiennik_alkoholowy),
      zamiennik_bezalkoholowy: albo(rekord.zamiennik_bezalkoholowy),
    };
    const pola = Object.keys(nowe) as (keyof Zamienniki)[];
    if (!pola.some((pole) => nowe[pole] !== null || wBazie?.[pole])) return [];

    const pozycja = {
      ...nowe, klucz, opis: nazwaRekordu('rodzaj', rekord, 0), powod: null, zmienionePola: [] as string[],
    };
    // Rodzaj odrzucony albo pominięty przez import katalogu zostaje bez zmian, także z zamiennikami.
    if (!katalog.rodzaje.find((r) => r.klucz === klucz)?.pola) {
      return [{ ...pozycja, dzialanie: 'pominiety', powod: 'rodzaj składnika nie został przyjęty' }];
    }
    const zmienionePola = pola.filter((pole) => nowe[pole] !== (wBazie?.[pole] ?? null));
    return [{ ...pozycja, zmienionePola, dzialanie: zmienionePola.length > 0 ? 'zmieniony' : 'bez_zmian' }];
  });

  const przed: LiczbyPrzepisow = {
    okazje: stan.okazje.length,
    przepisy: stan.przepisy.length,
    skladniki: stan.przepisy.reduce((suma, p) => suma + p.skladniki.length, 0),
  };
  const wszystkieOkazje = [...okazje, ...okazjePlikow.powtorzone.map((p) => ({ ...p, pola: null }))];
  const wszystkiePrzepisy = [
    ...przepisy,
    ...przepisyPlikow.powtorzone.map((p) => ({
      ...p, pola: null, skladniki: [], okazje: [], zapiszTresc: false, odcisk: null,
      wyslijObraz: false, usunObraz: false, obrazWBazie: null, pliki: [],
    })),
  ];

  return {
    okazje: wszystkieOkazje,
    przepisy: wszystkiePrzepisy,
    zamienniki,
    przed,
    po: {
      okazje: przed.okazje + ile(wszystkieOkazje, 'dodany'),
      przepisy: przed.przepisy + ile(wszystkiePrzepisy, 'dodany'),
      skladniki: wszystkiePrzepisy
        .filter((p) => p.pola)
        .reduce(
          (suma, p) =>
            suma + p.skladniki.length - (stan.przepisy.find((b) => b.id === p.idWBazie)?.skladniki.length ?? 0),
          przed.skladniki,
        ),
    },
  };
}

/** Pliki obrazów, które zostały w folderze przepisu, choć baza ich nie wskazuje. */
export function zbednePliki(przepis: PozycjaPrzepisu, obraz: string | null): string[] {
  const potrzebne = obraz ? sciezkiObrazu(obraz) : [];
  return przepis.pliki.filter((plik) => !potrzebne.includes(plik));
}

/** Czy zapis cokolwiek zmieni: rekordy albo pliki. */
export function jestCoZapisacWPrzepisach(plan: PlanPrzepisow): boolean {
  return (
    [...plan.okazje, ...plan.przepisy, ...plan.zamienniki].some(
      (p) => p.dzialanie === 'dodany' || p.dzialanie === 'zmieniony',
    ) || plan.przepisy.some((p) => p.pola && zbednePliki(p, p.obrazWBazie).length > 0)
  );
}

// --- Raport ---------------------------------------------------------------------------------------

function zestawienie(pozycje: Pozycja[]): string {
  return (
    `dodane ${ile(pozycje, 'dodany')}, zmienione ${ile(pozycje, 'zmieniony')}, ` +
    `bez zmian ${ile(pozycje, 'bez_zmian')}, pominięte ${ile(pozycje, 'pominiety')}, ` +
    `odrzucone ${ile(pozycje, 'odrzucony')}`
  );
}

export const opisLiczb = (liczby: LiczbyPrzepisow) =>
  `okazje ${liczby.okazje}, przepisy ${liczby.przepisy}, składniki przepisów ${liczby.skladniki}`;

export function liniePrzepisow(
  okazje: PozycjaOkazji[],
  przepisy: PozycjaPrzepisu[],
  zamienniki: PozycjaZamiennikow[],
): string[] {
  const ileZamiennikow = (dzialanie: PozycjaZamiennikow['dzialanie']) =>
    zamienniki.filter((z) => z.dzialanie === dzialanie).length;
  const linie = [
    `Okazje: ${zestawienie(okazje)}.`,
    `Przepisy: ${zestawienie(przepisy)}.`,
    `Zamienniki przy rodzajach składników: zmienione ${ileZamiennikow('zmieniony')}, ` +
      `bez zmian ${ileZamiennikow('bez_zmian')}, pominięte ${ileZamiennikow('pominiety')}.`,
  ];
  const wszystkie = [...okazje, ...przepisy, ...zamienniki];
  const zmienione = [...okazje, ...przepisy].filter((p) => p.dzialanie === 'zmieniony');
  if (zmienione.length > 0) {
    linie.push('', 'Zmienione:', ...zmienione.map((p) => `- ${p.opis}: ${p.zmienionePola.join(', ')}`));
  }
  // Rodzajów z zamiennikami są dziesiątki, więc wystarczy jedna linia z kluczami.
  const zZamiennikami = zamienniki.filter((z) => z.dzialanie === 'zmieniony').map((z) => z.klucz);
  if (zZamiennikami.length > 0) linie.push('', `Zamienniki zmienione przy: ${zZamiennikami.join(', ')}.`);
  const odmowy = wszystkie.filter((p) => p.dzialanie === 'pominiety' || p.dzialanie === 'odrzucony');
  if (odmowy.length > 0) {
    linie.push(
      '',
      'Pominięte i odrzucone:',
      ...odmowy.map((p) => `- ${p.opis}: ${p.dzialanie === 'pominiety' ? 'pominięty' : 'odrzucony'} – ${p.powod}`),
    );
  }
  return linie;
}

export function raportProbnyPrzepisow(plan: PlanPrzepisow): string {
  const bezObrazu = plan.przepisy.filter((p) => p.pola && p.odcisk === null).map((p) => p.klucz);
  return [
    'PRZEPISY, OKAZJE I ZAMIENNIKI (przebieg próbny)',
    ...liniePrzepisow(plan.okazje, plan.przepisy, plan.zamienniki),
    '',
    `W bazie teraz: ${opisLiczb(plan.przed)}.`,
    `W bazie po zapisie: ${opisLiczb(plan.po)}.`,
    `Obrazy drinków do wysłania: ${plan.przepisy.filter((p) => p.wyslijObraz).length}.`,
    ...(bezObrazu.length > 0 ? [`Bez obrazu, bo brak pliku (${bezObrazu.length}): ${bezObrazu.join(', ')}.`] : []),
  ].join('\n');
}
