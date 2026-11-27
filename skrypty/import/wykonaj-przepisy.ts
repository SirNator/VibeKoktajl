// Zapis zaplanowanego importu przepisów (F04). Rodzaje i produkty muszą już być w bazie (F03).
// Kolejność: okazje → zamienniki → przepisy ze składnikami i okazjami → obrazy → zbędne pliki.
// Błąd jednego rekordu albo obrazu nie przerywa reszty, a ponowne uruchomienie dokończy brakujące.
import { planujImport } from '../../src/domena/import-katalogu.ts';
import {
  liniePrzepisow,
  opisLiczb,
  planujImportPrzepisow,
  zbednePliki,
  type LiczbyPrzepisow,
  type PlanPrzepisow,
  type PlikiPrzepisow,
  type PozycjaOkazji,
  type PozycjaPrzepisu,
  type PozycjaZamiennikow,
} from '../../src/domena/import-przepisow.ts';
import { sciezkaMiniatury } from '../../src/domena/zdjecia-produktow.ts';
import { LICENCJA_OBRAZU, sciezkaObrazu } from '../../src/domena/zdjecia-przepisow.ts';
import type { MagazynPrzepisow } from './magazyn-przepisow.ts';
import type { Obrazy } from './obrazy.ts';
import type { MagazynKatalogu } from './magazyn.ts';
import { powodBledu, zPonowieniami } from './wykonaj.ts';

/** Plan całego importu. Plan przepisów zależy od planu katalogu: mówi on, jakie rodzaje będą w bazie. */
export async function zaplanujImport(
  pliki: PlikiPrzepisow,
  magazyn: Pick<MagazynKatalogu, 'odczytaj'>,
  magazynPrzepisow: Pick<MagazynPrzepisow, 'odczytaj'>,
) {
  const katalog = planujImport(pliki, await magazyn.odczytaj());
  const przepisy = planujImportPrzepisow(pliki, await magazynPrzepisow.odczytaj(), katalog);
  return { katalog, przepisy };
}

export interface NarzedziaPrzepisow {
  /** Zawartość pliku obrazu przepisu. */
  obraz(klucz: string): Uint8Array;
  przygotujObrazy(dane: Uint8Array): Promise<Obrazy>;
  czekaj(ms: number): Promise<void>;
  postep?(komunikat: string): void;
}

export interface WynikPrzepisow {
  okazje: PozycjaOkazji[];
  przepisy: PozycjaPrzepisu[];
  zamienniki: PozycjaZamiennikow[];
  zapisaneObrazy: number;
  /** Ile zapisów rekordów się nie udało (obrazy mają własną listę). */
  bledyZapisu: number;
  /** Przepisy, które po imporcie nie mają obrazu albo mają poprzedni. */
  problemyZObrazem: { klucz: string; powod: string }[];
  /** Przepisy, których starych plików nie udało się skasować. */
  nieusunietePliki: string[];
  zapowiedziane: LiczbyPrzepisow;
  /** Null, gdy po zapisie nie udało się odczytać bazy. */
  wBazie: LiczbyPrzepisow | null;
}

/** Wysyła obraz i wskazuje go w przepisie. Zwraca null albo powód niepowodzenia. */
async function wyslijObraz(
  przepis: PozycjaPrzepisu,
  sciezka: string,
  magazyn: MagazynPrzepisow,
  narzedzia: NarzedziaPrzepisow,
): Promise<string | null> {
  let obrazy: Obrazy;
  try {
    obrazy = await narzedzia.przygotujObrazy(narzedzia.obraz(przepis.klucz));
  } catch {
    return 'pliku nie da się odczytać jako obrazu';
  }
  try {
    await zPonowieniami(() => magazyn.zapiszPlik(sciezka, obrazy.widok), narzedzia);
    await zPonowieniami(() => magazyn.zapiszPlik(sciezkaMiniatury(sciezka), obrazy.miniatura), narzedzia);
    await zPonowieniami(() => magazyn.ustawObraz(przepis.idWBazie!, sciezka, LICENCJA_OBRAZU), narzedzia);
  } catch (blad) {
    return powodBledu(blad);
  }
  return null;
}

export async function wykonajImportPrzepisow(
  plan: PlanPrzepisow,
  magazyn: MagazynPrzepisow,
  narzedzia: NarzedziaPrzepisow,
): Promise<WynikPrzepisow> {
  const stan = await magazyn.odczytaj();
  const okazje = plan.okazje.map((o) => ({ ...o }));
  const przepisy = plan.przepisy.map((p) => ({ ...p }));
  const zamienniki = plan.zamienniki.map((z) => ({ ...z }));
  let bledyZapisu = 0;
  const odrzuc = (pozycja: PozycjaOkazji | PozycjaPrzepisu, powod: string) => {
    bledyZapisu += 1;
    pozycja.dzialanie = 'odrzucony';
    pozycja.powod = powod;
    pozycja.pola = null;
  };

  // 1. Okazje.
  const idOkazji = new Map(stan.okazje.map((o) => [o.klucz, o.id]));
  for (const okazja of okazje) {
    if (okazja.pola && okazja.dzialanie !== 'bez_zmian') {
      try {
        if (okazja.dzialanie === 'dodany') okazja.idWBazie = await magazyn.dodajOkazje(okazja.pola);
        else await magazyn.zmienOkazje(okazja.idWBazie!, okazja.pola);
      } catch (blad) {
        odrzuc(okazja, powodBledu(blad));
      }
    }
    // Także po zmianie klucza i po nieudanej zmianie: przepisy wskazują okazję kluczem z pliku.
    if (okazja.idWBazie) idOkazji.set(okazja.klucz, okazja.idWBazie);
  }

  // 2. Zamienniki rodzajów.
  const idRodzaju = new Map(stan.rodzaje.map((r) => [r.klucz, r.id]));
  for (const rodzaj of zamienniki) {
    if (rodzaj.dzialanie !== 'zmieniony') continue;
    const id = idRodzaju.get(rodzaj.klucz);
    const { zamiennik_alkoholowy, zamiennik_bezalkoholowy } = rodzaj;
    try {
      if (!id) throw new Error('brak rodzaju');
      await magazyn.ustawZamienniki(id, { zamiennik_alkoholowy, zamiennik_bezalkoholowy });
    } catch (blad) {
      bledyZapisu += 1;
      rodzaj.dzialanie = 'pominiety';
      rodzaj.powod = id ? powodBledu(blad) : 'rodzaj składnika nie został zapisany';
    }
  }

  // 3. Przepisy: każdy w całości albo wcale.
  for (const przepis of przepisy) {
    if (!przepis.pola || !przepis.zapiszTresc) continue;
    const brakRodzaju = przepis.skladniki.find((s) => !idRodzaju.has(s.rodzaj));
    const brakOkazji = przepis.okazje.find((klucz) => !idOkazji.has(klucz));
    if (brakRodzaju) {
      odrzuc(przepis, `rodzaj składnika „${brakRodzaju.rodzaj}” nie został zapisany`);
      continue;
    }
    if (brakOkazji) {
      odrzuc(przepis, `okazja „${brakOkazji}” nie została zapisana`);
      continue;
    }
    try {
      przepis.idWBazie = await magazyn.zapiszPrzepis(przepis.idWBazie, {
        pola: przepis.pola,
        skladniki: przepis.skladniki.map(({ rodzaj, ...skladnik }) => ({
          ...skladnik,
          rodzaj_id: idRodzaju.get(rodzaj)!,
        })),
        okazje: przepis.okazje.map((klucz) => idOkazji.get(klucz)!),
      });
    } catch (blad) {
      odrzuc(przepis, powodBledu(blad));
    }
  }

  // 4. Obrazy i 5. pliki, których baza już nie wskazuje.
  const doWyslania = przepisy.filter((p) => p.pola && p.wyslijObraz && p.idWBazie).length;
  const problemy = new Map<string, string>();
  const nieusunietePliki: string[] = [];
  let zapisaneObrazy = 0;
  let numer = 0;
  for (const przepis of przepisy) {
    if (!przepis.pola || !przepis.idWBazie) continue;
    let obraz = przepis.obrazWBazie;
    if (przepis.wyslijObraz) {
      narzedzia.postep?.(`Obraz ${(numer += 1)} z ${doWyslania}: ${przepis.klucz}`);
      const sciezka = sciezkaObrazu(przepis.idWBazie, przepis.odcisk!);
      const powod = await wyslijObraz(przepis, sciezka, magazyn, narzedzia);
      if (powod) {
        problemy.set(przepis.klucz, obraz ? `zostaje poprzedni obraz – ${powod}` : powod);
        // Starych plików nie ruszamy, dopóki nowy obraz nie jest zapisany.
        continue;
      }
      obraz = sciezka;
      zapisaneObrazy += 1;
    } else if (przepis.usunObraz) {
      try {
        await zPonowieniami(() => magazyn.usunObraz(przepis.idWBazie!), narzedzia);
      } catch (blad) {
        problemy.set(przepis.klucz, `zostaje poprzedni obraz – ${powodBledu(blad)}`);
        continue;
      }
      obraz = null;
    } else if (przepis.zmienionePola.includes('licencja_zdjecia')) {
      try {
        await zPonowieniami(() => magazyn.ustawObraz(przepis.idWBazie!, obraz!, LICENCJA_OBRAZU), narzedzia);
      } catch (blad) {
        problemy.set(przepis.klucz, `nie zapisano licencji – ${powodBledu(blad)}`);
      }
    }
    const zbedne = zbednePliki(przepis, obraz);
    if (zbedne.length === 0) continue;
    try {
      await zPonowieniami(() => magazyn.usunPliki(zbedne), narzedzia);
    } catch {
      nieusunietePliki.push(przepis.klucz);
    }
  }
  for (const przepis of przepisy) {
    if (przepis.pola && przepis.odcisk === null && !problemy.has(przepis.klucz)) {
      problemy.set(przepis.klucz, 'brak pliku z obrazem');
    }
  }

  // 6. Sprawdzenie w bazie. Błąd odczytu nie może zabrać raportu z tego, co już zapisano.
  const po = await zPonowieniami(() => magazyn.odczytaj(), narzedzia).catch(() => null);

  return {
    okazje,
    przepisy,
    zamienniki,
    zapisaneObrazy,
    bledyZapisu,
    problemyZObrazem: [...problemy].map(([klucz, powod]) => ({ klucz, powod })),
    nieusunietePliki,
    zapowiedziane: plan.po,
    wBazie: po && {
      okazje: po.okazje.length,
      przepisy: po.przepisy.length,
      skladniki: po.przepisy.reduce((suma, p) => suma + p.skladniki.length, 0),
    },
  };
}

export const przepisyZgodneZProbnym = (wynik: WynikPrzepisow) =>
  JSON.stringify(wynik.wBazie) === JSON.stringify(wynik.zapowiedziane);

function liczbyWBazie(wynik: WynikPrzepisow): string[] {
  const { wBazie, zapowiedziane } = wynik;
  if (!wBazie) {
    return [
      'UWAGA: nie udało się sprawdzić bazy po zapisie (brak połączenia?). Uruchom import jeszcze raz: ' +
        'pokaże, czy coś zostało do zrobienia.',
    ];
  }
  return [
    `W bazie teraz: ${opisLiczb(wBazie)}.`,
    przepisyZgodneZProbnym(wynik)
      ? 'Liczby zgadzają się z przebiegiem próbnym.'
      : `UWAGA: liczby NIE zgadzają się z przebiegiem próbnym (zapowiedziane: ${opisLiczb(zapowiedziane)}).`,
  ];
}

export function raportKoncowyPrzepisow(wynik: WynikPrzepisow): string {
  return [
    'PRZEPISY, OKAZJE I ZAMIENNIKI (wynik)',
    ...liniePrzepisow(wynik.okazje, wynik.przepisy, wynik.zamienniki),
    '',
    ...liczbyWBazie(wynik),
    `Obrazy drinków zapisane w tym przebiegu: ${wynik.zapisaneObrazy}.`,
    ...(wynik.nieusunietePliki.length > 0
      ? [
          'Starych plików obrazów nie udało się skasować (dane są zapisane, następny import spróbuje ' +
            `ponownie): ${wynik.nieusunietePliki.join(', ')}.`,
        ]
      : []),
    ...(wynik.problemyZObrazem.length > 0
      ? [
          '',
          `Uwagi o obrazach (${wynik.problemyZObrazem.length}):`,
          ...wynik.problemyZObrazem.map(({ klucz, powod }) => `- ${klucz}: ${powod}`),
        ]
      : []),
  ].join('\n');
}
