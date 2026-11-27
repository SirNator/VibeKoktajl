// Zapis zaplanowanego importu katalogu (F03). Kolejność: rodzaje bez wskazań → zwolnienie
// przenoszonych kodów → produkty → wskazania premium i dyskont → stare pliki → zdjęcia. Błąd
// jednego rekordu albo zdjęcia nie przerywa reszty, a ponowne uruchomienie dokończy brakujące.
import {
  liniePozycji,
  listaBezZdjecia,
  type PlanImportu,
  type PozycjaProduktu,
  type PozycjaRodzaju,
} from '../../src/domena/import-katalogu.ts';
import { sciezkaMiniatury, sciezkaWidoku, sciezkiZdjecia } from '../../src/domena/zdjecia-produktow.ts';
import type { ZrodloProduktow } from '../../src/domena/zrodlo-produktow.ts';
import { BladZapisu, type MagazynKatalogu, type ZmianaRodzaju } from './magazyn.ts';
import type { Obrazy } from './obrazy.ts';

export const PONOWIENIA = 2;
const PRZERWA_MS = 3000;

export interface Narzedzia {
  zrodlo: ZrodloProduktow;
  przygotujObrazy(dane: Uint8Array): Promise<Obrazy>;
  czekaj(ms: number): Promise<void>;
  postep?(komunikat: string): void;
}

export interface WynikImportu {
  rodzaje: PozycjaRodzaju[];
  produkty: PozycjaProduktu[];
  zapisaneZdjecia: number;
  /** Ile zapisów rekordów się nie udało (zdjęcia mają własną listę). */
  bledyZapisu: number;
  bezZdjecia: { klucz: string; powod: string }[];
  /** Produkty, których starych plików zdjęć nie udało się skasować. */
  nieusunietePliki: string[];
  /** Liczby zapowiedziane w przebiegu próbnym i te odczytane z bazy po zapisie. */
  zapowiedziane: PlanImportu['po'];
  /** Null, gdy po zapisie nie udało się odczytać bazy. */
  wBazie: PlanImportu['po'] | null;
}

export const powodBledu = (blad: unknown) => (blad instanceof BladZapisu ? blad.message : 'nieoczekiwany błąd zapisu');

export async function zPonowieniami<T>(
  akcja: () => Promise<T>,
  narzedzia: Pick<Narzedzia, 'czekaj'>,
): Promise<T> {
  for (let proba = 0; ; proba += 1) {
    try {
      return await akcja();
    } catch (blad) {
      if (proba >= PONOWIENIA) throw blad;
      await narzedzia.czekaj(PRZERWA_MS * (proba + 1));
    }
  }
}

/** Pobiera i zapisuje zdjęcie. Zwraca null albo powód, dla którego produkt zostaje bez zdjęcia. */
async function dodajZdjecie(
  produkt: PozycjaProduktu,
  id: string,
  magazyn: MagazynKatalogu,
  narzedzia: Narzedzia,
): Promise<string | null> {
  let dane: Uint8Array;
  try {
    const zeZrodla = await zPonowieniami(() => narzedzia.zrodlo.pobierzPoKodzie(produkt.kodKreskowy!), narzedzia);
    const adres = zeZrodla?.adresZdjecia;
    if (!adres) return 'źródło nie ma zdjęcia';
    dane = await zPonowieniami(() => narzedzia.zrodlo.pobierzZdjecie(adres), narzedzia);
  } catch {
    return 'źródło niedostępne (uruchom import jeszcze raz później)';
  }

  let obrazy: Obrazy;
  try {
    obrazy = await narzedzia.przygotujObrazy(dane);
  } catch {
    return 'pobranego pliku nie da się odczytać jako zdjęcia';
  }

  const widok = sciezkaWidoku(id);
  try {
    // N5: pobieranie trwa minutami, więc właściciel mógł w tym czasie oznaczyć produkt.
    if (await zPonowieniami(() => magazyn.czyPoprawiony(id), narzedzia)) {
      return 'poprawiony ręcznie, import go nie zmienia';
    }
    // Ponowienia także przy zapisie: każdy z tych kroków można bezpiecznie powtórzyć.
    await zPonowieniami(() => magazyn.zapiszPlik(widok, obrazy.widok), narzedzia);
    await zPonowieniami(() => magazyn.zapiszPlik(sciezkaMiniatury(widok), obrazy.miniatura), narzedzia);
    await zPonowieniami(() => magazyn.ustawZdjecie(id, widok, produkt.licencja!), narzedzia);
  } catch (blad) {
    return powodBledu(blad);
  }
  return null;
}

export async function wykonajImport(
  plan: PlanImportu,
  magazyn: MagazynKatalogu,
  narzedzia: Narzedzia,
): Promise<WynikImportu> {
  const stan = await magazyn.odczytaj();
  const rodzaje = plan.rodzaje.map((r) => ({ ...r, uwagi: [...r.uwagi] }));
  const produkty = plan.produkty.map((p) => ({ ...p }));
  let bledyZapisu = 0;
  const odrzuc = (pozycja: PozycjaRodzaju | PozycjaProduktu, powod: string) => {
    bledyZapisu += 1;
    pozycja.dzialanie = 'odrzucony';
    pozycja.powod = powod;
    pozycja.pola = null;
  };

  // 1. Rodzaje bez wskazanych produktów (produkty i rodzaje wskazują na siebie nawzajem).
  const idRodzaju = new Map(stan.rodzaje.map((r) => [r.klucz, r.id]));
  for (const rodzaj of rodzaje) {
    if (!rodzaj.pola) continue;
    try {
      if (rodzaj.dzialanie === 'dodany') {
        rodzaj.idWBazie = await magazyn.dodajRodzaj(rodzaj.pola);
        idRodzaju.set(rodzaj.klucz, rodzaj.idWBazie);
      } else if (rodzaj.dzialanie === 'zmieniony') {
        await magazyn.zmienRodzaj(rodzaj.idWBazie!, rodzaj.pola);
      }
    } catch (blad) {
      odrzuc(rodzaj, powodBledu(blad));
    }
  }

  // Pliki, które nie są przypisane do produktu, nie powinny zostać w publicznym magazynie.
  const nieusuniete = new Map<string, string>();
  const usunPlikiZdjecia = async (klucz: string, id: string) => {
    try {
      await zPonowieniami(() => magazyn.usunPliki(sciezkiZdjecia(id)), narzedzia);
    } catch {
      nieusuniete.set(klucz, id);
    }
  };

  // 2. Kody, które przechodzą na inny produkt, najpierw zwalniamy (baza nie przyjmie dwóch takich samych).
  for (const produkt of produkty) {
    if (!produkt.pola || !produkt.zwolnijKod) continue;
    try {
      await magazyn.zwolnijKod(produkt.idWBazie!);
    } catch (blad) {
      odrzuc(produkt, powodBledu(blad));
    }
  }

  // 3. Produkty.
  const idProduktu = new Map<string, string>();
  for (const produkt of produkty) {
    // Poprawione ręcznie i inne pominięte, które są w bazie, nadal można wskazać z rodzaju.
    if (produkt.idWBazie && !idProduktu.has(produkt.klucz)) idProduktu.set(produkt.klucz, produkt.idWBazie);
    if (!produkt.pola || produkt.dzialanie === 'bez_zmian') continue;

    const rodzajId = idRodzaju.get(produkt.rodzaj);
    if (!rodzajId) {
      odrzuc(produkt, `rodzaj składnika „${produkt.rodzaj}” nie został zapisany`);
      continue;
    }
    const maAktualneZdjecie = !produkt.pobierzZdjecie && !produkt.usunZdjecie && produkt.licencja !== null;
    const zapis = {
      pola: produkt.pola,
      rodzaj_id: rodzajId,
      kod_kreskowy: produkt.kodKreskowy,
      zrodlo: produkt.zrodlo,
      usunZdjecie: produkt.usunZdjecie,
      ...(maAktualneZdjecie ? { licencja_zdjecia: produkt.licencja! } : {}),
    };
    try {
      if (produkt.dzialanie === 'dodany') {
        produkt.idWBazie = await magazyn.dodajProdukt(zapis);
        idProduktu.set(produkt.klucz, produkt.idWBazie);
      } else {
        await magazyn.zmienProdukt(produkt.idWBazie!, zapis);
      }
    } catch (blad) {
      odrzuc(produkt, powodBledu(blad));
      continue;
    }
    // Dane są już zapisane, więc nieudane kasowanie nie odrzuca produktu.
    if (produkt.usunZdjecie) await usunPlikiZdjecia(produkt.klucz, produkt.idWBazie!);
  }

  // 4. Wskazania premium i dyskont.
  for (const rodzaj of rodzaje) {
    if (!rodzaj.pola) continue;
    const przed = stan.rodzaje.find((r) => r.id === rodzaj.idWBazie);
    const zmiana: ZmianaRodzaju = {};
    for (const [pole, klucz] of [
      ['produkt_premium_id', rodzaj.premium],
      ['produkt_dyskont_id', rodzaj.dyskont],
    ] as const) {
      const bedzie = klucz ? idProduktu.get(klucz) : null;
      // Brak identyfikatora: produktu nie ma w bazie, więc wskazanie zostaje, jak było.
      if (bedzie !== undefined && bedzie !== (przed?.[pole] ?? null)) zmiana[pole] = bedzie;
    }
    if (Object.keys(zmiana).length === 0) continue;
    try {
      await magazyn.zmienRodzaj(rodzaj.idWBazie!, zmiana);
    } catch (blad) {
      bledyZapisu += 1;
      rodzaj.uwagi.push(`nie zapisano wskazań produktów – ${powodBledu(blad)}`);
    }
  }

  // 5. Pliki, które zostały po wcześniejszych przebiegach.
  for (const { klucz, idWBazie } of plan.pozostalePliki) await usunPlikiZdjecia(klucz, idWBazie);

  // 6. Zdjęcia.
  const doPobrania = produkty.filter((p) => p.pola && p.pobierzZdjecie && p.idWBazie);
  const niepowodzenia = new Map<string, string>();
  for (const [numer, produkt] of doPobrania.entries()) {
    narzedzia.postep?.(`Zdjęcie ${numer + 1} z ${doPobrania.length}: ${produkt.klucz}`);
    const powod = await dodajZdjecie(produkt, produkt.idWBazie!, magazyn, narzedzia);
    if (powod) niepowodzenia.set(produkt.klucz, powod);
    // Nowe zdjęcie nadpisało stare pliki pod tymi samymi adresami.
    else nieusuniete.delete(produkt.klucz);
  }

  // 7. Sprawdzenie w bazie. Błąd odczytu nie może zabrać raportu z tego, co już zapisano.
  const po = await zPonowieniami(() => magazyn.odczytaj(), narzedzia).catch(() => null);
  const wedlugId = po && new Map(po.produkty.map((p) => [p.id, p]));
  const bezZdjecia = produkty.flatMap((produkt) => {
    const znany = niepowodzenia.get(produkt.klucz) ?? produkt.bezZdjecia;
    // Bez odczytu bazy wymieniamy tylko te, o których wiemy z przebiegu.
    if (!wedlugId) return znany ? [{ klucz: produkt.klucz, powod: znany }] : [];
    const wBazie = produkt.idWBazie ? wedlugId.get(produkt.idWBazie) : undefined;
    if (!wBazie || wBazie.zdjecie) return [];
    return [{ klucz: produkt.klucz, powod: znany ?? produkt.powod ?? 'brak zdjęcia' }];
  });

  return {
    rodzaje,
    produkty,
    zapisaneZdjecia: doPobrania.length - niepowodzenia.size,
    bledyZapisu,
    bezZdjecia,
    nieusunietePliki: [...nieusuniete.keys()],
    zapowiedziane: plan.po,
    wBazie: po && { rodzaje: po.rodzaje.length, produkty: po.produkty.length },
  };
}

export const zgodneZProbnym = (wynik: WynikImportu) =>
  wynik.wBazie?.rodzaje === wynik.zapowiedziane.rodzaje && wynik.wBazie.produkty === wynik.zapowiedziane.produkty;

function liczbyWBazie(wynik: WynikImportu): string[] {
  const { wBazie, zapowiedziane } = wynik;
  if (!wBazie) {
    return [
      'UWAGA: nie udało się sprawdzić bazy po zapisie (brak połączenia?). Uruchom import jeszcze raz: ' +
        'pokaże, czy coś zostało do zrobienia.',
    ];
  }
  return [
    `W bazie teraz: rodzaje ${wBazie.rodzaje}, produkty ${wBazie.produkty}.`,
    zgodneZProbnym(wynik)
      ? 'Liczby zgadzają się z przebiegiem próbnym.'
      : `UWAGA: liczby NIE zgadzają się z przebiegiem próbnym (zapowiedziane: rodzaje ${zapowiedziane.rodzaje}, produkty ${zapowiedziane.produkty}).`,
  ];
}

export function raportKoncowy(wynik: WynikImportu): string {
  return [
    'IMPORT ZAKOŃCZONY.',
    ...liniePozycji(wynik.rodzaje, wynik.produkty),
    '',
    ...liczbyWBazie(wynik),
    `Zdjęcia zapisane w tym przebiegu: ${wynik.zapisaneZdjecia}.`,
    ...(wynik.nieusunietePliki.length > 0
      ? [
          'Starych plików zdjęć nie udało się skasować (dane są zapisane, następny import spróbuje ' +
            `ponownie): ${wynik.nieusunietePliki.join(', ')}.`,
        ]
      : []),
    ...(wynik.bezZdjecia.length > 0 ? ['', ...listaBezZdjecia(wynik.bezZdjecia)] : []),
  ].join('\n');
}
