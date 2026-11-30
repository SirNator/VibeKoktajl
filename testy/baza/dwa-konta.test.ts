// Polecenie „test:dwoch-kont” na projekcie deweloperskim: przy działających regułach wszystko
// przechodzi, a przy zbyt uprawnionym „drugim koncie” wykrywa dziury. Konta są tymczasowe.
import { beforeAll, describe, expect, it } from 'vitest';
import { wszystkieKonta } from '../../skrypty/dane-startowe/zaladuj.ts';
import { raport, sprawdzDwaKonta, type Wynik } from '../../skrypty/dwa-konta/sprawdz.ts';
import { TABELE_TRESCI, administrator, bezBledu, daneStartowe, gosc } from './pomoc.ts';

const kontaTymczasowe = async () =>
  (await wszystkieKonta(administrator())).filter((k) => k.email?.startsWith('tmp_')).length;

async function liczbyTresci() {
  const liczby = await Promise.all(
    TABELE_TRESCI.map(async (tabela) => {
      const { count, error } = await administrator().from(tabela).select('*', { count: 'exact', head: true });
      if (error) throw new Error(`Nie policzono wierszy (kod: ${error.code})`);
      return [tabela, count] as const;
    }),
  );
  return Object.fromEntries(liczby);
}

const zle = (wyniki: Wynik[]) => wyniki.filter((w) => !w.ok).map((w) => `${w.nazwa} — ${w.uwaga ?? ''}`);

let kontaPrzed: number;
let tresciPrzed: Record<string, number | null>;

beforeAll(async () => {
  await daneStartowe();
  kontaPrzed = await kontaTymczasowe();
  tresciPrzed = await liczbyTresci();
});

/** Klient, który zapamiętuje, jakim poleceniem skrypt dopisuje wiersze do tabel. */
function zapamietujacy(zapisy: { tabela: string; metoda: string }[]) {
  const klient = gosc();
  const from = klient.from.bind(klient);
  klient.from = ((tabela: string) => {
    const zapytanie = from(tabela) as unknown as Record<'insert' | 'upsert', (...a: unknown[]) => unknown>;
    for (const metoda of ['insert', 'upsert'] as const) {
      const oryginal = zapytanie[metoda].bind(zapytanie);
      zapytanie[metoda] = (...argumenty) => {
        zapisy.push({ tabela, metoda });
        return oryginal(...argumenty);
      };
    }
    return zapytanie;
  }) as unknown as typeof klient.from;
  return klient;
}

describe('przy działających regułach dostępu', () => {
  let wyniki: Wynik[];
  const zapisy: { tabela: string; metoda: string }[] = [];

  beforeAll(async () => {
    wyniki = await sprawdzDwaKonta({ admin: administrator(), nowyKlient: () => zapamietujacy(zapisy) });
  });

  // BR-Z1: „upsert” na istniejący wiersz dostaje odmowę także przy zbyt szerokiej regule dodawania.
  it.each(['profile', 'pozycje_barku', 'ustawienia_drinka', 'wybory_drinka'])(
    '%s: dopisanie w cudzym imieniu to zwykłe dodanie',
    (tabela) => {
      // Dwa własne wiersze (konto A i B) i jedna próba w cudzym imieniu.
      const metody = zapisy.filter((zapis) => zapis.tabela === tabela).map((zapis) => zapis.metoda);
      expect(metody).toEqual(['insert', 'insert', 'insert']);
    },
  );

  it('żadne sprawdzenie nie jest „ŹLE”', () => {
    expect(zle(wyniki)).toEqual([]);
    expect(raport(wyniki)).toContain(`wszystkie ${wyniki.length} sprawdzeń w porządku`);
  });

  it('obejmuje dane użytkowników, treści, magazyny, RLS i usunięcie konta', () => {
    const nazwy = wyniki.map((w) => w.nazwa).join('\n');
    for (const fragment of [
      'N1 profile',
      'N1 pozycje_barku',
      'N1 ustawienia_drinka',
      'N1 wybory_drinka',
      'N1 odejmowanie',
      'N2 produkty: odrzuca zmianę',
      'N2 przepisy_wewn: odrzuca odczyt',
      'N2 magazyn zdjecia-produktow',
      'N2 magazyn zdjecia-przepisow',
      'RLS włączone',
      'N4 po usunięciu konta',
      'konta tymczasowe usunięte',
    ]) {
      expect(nazwy).toContain(fragment);
    }
  });

  it('nie zostawia kont ani zmian w treściach', async () => {
    expect(await kontaTymczasowe()).toBe(kontaPrzed);
    expect(await liczbyTresci()).toEqual(tresciPrzed);
  });
});

describe('gdy „drugie konto” ma za szerokie uprawnienia', () => {
  let wyniki: Wynik[];
  let produkty: unknown;

  beforeAll(async () => {
    produkty = bezBledu(await administrator().from('produkty').select('*').order('klucz'));
    wyniki = await sprawdzDwaKonta({ admin: administrator(), nowyKlient: gosc, klientDrugiego: administrator() });
  });

  it('wykrywa czytanie cudzych danych, zapis treści i wysłanie pliku', () => {
    const nazwy = zle(wyniki).join('\n');
    for (const fragment of [
      'N1 profile: drugie konto nie czyta cudzych',
      'N1 pozycje_barku: drugie konto nie usuwa cudzych',
      'N1 po wszystkich próbach',
      'N2 produkty: odrzuca dodanie',
      'N2 produkty: odrzuca zmianę',
      'N2 produkty_wewn: odrzuca odczyt',
      'N2 magazyn zdjecia-produktow',
    ]) {
      expect(nazwy).toContain(fragment);
    }
    expect(raport(wyniki)).toContain('Nie wpuszczaj prawdziwych użytkowników');
  });

  it('nawet wtedy nie zmienia treści i nie zostawia kont ani plików', async () => {
    expect(bezBledu(await administrator().from('produkty').select('*').order('klucz'))).toEqual(produkty);
    expect(await liczbyTresci()).toEqual(tresciPrzed);
    expect(await kontaTymczasowe()).toBe(kontaPrzed);
    for (const kubelek of ['zdjecia-produktow', 'zdjecia-przepisow']) {
      const { data } = await administrator().storage.from(kubelek).list('test-dwoch-kont');
      expect(data).toEqual([]);
    }
  });
});
