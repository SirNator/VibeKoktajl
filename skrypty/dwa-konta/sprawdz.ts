// Test dwóch kont do uruchomienia także na produkcji (bramka prawdziwych danych, N1, N2, N4).
// Zapytania idą prosto do usługi, z pominięciem ekranów. Zakłada dwa konta tymczasowe i na końcu
// je usuwa. Próby zapisu treści są tak zbudowane, że nawet przy dziurze w regułach niczego nie
// zmieniają: pusty wiersz odrzuciłyby ograniczenia tabeli, a zmiana i usunięcie wskazują
// nieistniejący identyfikator. Wyniki nie zawierają nicków, haseł, kluczy ani adresów.
import { randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { KUBELEK_PRZEPISOW } from '../../src/domena/zdjecia-przepisow.ts';
import { KUBELEK_ZDJEC } from '../../src/domena/zdjecia-produktow.ts';
import { BladSkryptu } from '../wspolne.ts';

export interface Wynik {
  nazwa: string;
  ok: boolean;
  /** Kod błędu albo liczba wierszy; bez treści komunikatów usługi. */
  uwaga?: string;
}

export interface Polaczenia {
  /** Klient z kluczem o pełnych uprawnieniach: przygotowanie, kontrola i sprzątanie. */
  admin: SupabaseClient;
  /** Nowy klient z kluczem publicznym, jak w przeglądarce. */
  nowyKlient: () => SupabaseClient;
  /** Tylko dla testów skryptu: klient „drugiego konta”, np. celowo zbyt uprawniony. */
  klientDrugiego?: SupabaseClient;
}

const NIE_ISTNIEJE = '00000000-0000-0000-0000-000000000000';
const ODMOWA = '42501';

const UZYTKOWNIKA = [
  { tabela: 'profile', wlasciciel: 'id', zmiana: { imie: 'Obce' } },
  { tabela: 'pozycje_barku', wlasciciel: 'wlasciciel', zmiana: { stan: 1 } },
  { tabela: 'ustawienia_drinka', wlasciciel: 'wlasciciel', zmiana: { kwasnosc: 2 } },
  { tabela: 'wybory_drinka', wlasciciel: 'wlasciciel', zmiana: { liczba_osob: 10 } },
] as const;

const TRESCI = [
  { tabela: 'rodzaje_skladnikow', kolumna: 'id' },
  { tabela: 'produkty', kolumna: 'id' },
  { tabela: 'przepisy', kolumna: 'id' },
  { tabela: 'skladniki_przepisu', kolumna: 'id' },
  { tabela: 'okazje', kolumna: 'id' },
  { tabela: 'przepisy_okazje', kolumna: 'przepis_id' },
] as const;

const WEWNETRZNE = [
  { tabela: 'produkty_wewn', kolumna: 'produkt_id' },
  { tabela: 'przepisy_wewn', kolumna: 'przepis_id' },
] as const;

type Wiersz = Record<string, unknown>;
interface Odpowiedz {
  data: unknown;
  error: { code?: string; status?: number } | null;
}

/** Odmowa bazy z braku uprawnień. Każdy inny błąd (np. brak sieci) to nie jest dowód ochrony. */
const odmowa = (o: Odpowiedz) => o.error?.code === ODMOWA;
/** Zapytanie przeszło, ale nie dotknęło żadnego wiersza. */
const pusto = (o: Odpowiedz) => !o.error && Array.isArray(o.data) && o.data.length === 0;
const opis = (o: Odpowiedz) =>
  o.error ? `kod ${o.error.code || 'brak'}` : `wiersze: ${Array.isArray(o.data) ? o.data.length : 0}`;

function przygotowanie<T>(odpowiedz: { data: T; error: { code?: string } | null }, etap: string): NonNullable<T> {
  if (odpowiedz.error) {
    throw new BladSkryptu(`Nie udało się przygotować testu: ${etap} (kod: ${odpowiedz.error.code || 'brak'}).`);
  }
  return odpowiedz.data as NonNullable<T>;
}

export async function sprawdzDwaKonta({ admin, nowyKlient, klientDrugiego }: Polaczenia): Promise<Wynik[]> {
  const wyniki: Wynik[] = [];
  const wynik = (nazwa: string, ok: boolean, uwaga?: string) => wyniki.push({ nazwa, ok, uwaga });
  const zalozone: string[] = [];

  async function konto() {
    const email = adresTechniczny(`tmp_${randomBytes(6).toString('hex')}`);
    const haslo = randomBytes(18).toString('base64url');
    const utworzone = await admin.auth.admin.createUser({ email, password: haslo, email_confirm: true });
    if (utworzone.error) {
      throw new BladSkryptu(`Nie udało się założyć konta tymczasowego (kod: ${utworzone.error.code ?? 'brak'}).`);
    }
    const id = utworzone.data.user.id;
    zalozone.push(id);
    const klient = nowyKlient();
    const logowanie = await klient.auth.signInWithPassword({ email, password: haslo });
    if (logowanie.error) {
      throw new BladSkryptu(`Nie udało się zalogować konta tymczasowego (kod: ${logowanie.error.code ?? 'brak'}).`);
    }
    return { id, klient };
  }

  /** Wiersze konta widziane kluczem o pełnych uprawnieniach, w stałej kolejności. */
  async function stan(id: string): Promise<Record<string, Wiersz[]>> {
    const wpisy: [string, Wiersz[]][] = [];
    for (const { tabela, wlasciciel } of UZYTKOWNIKA) {
      const wiersze = przygotowanie(await admin.from(tabela).select('*').eq(wlasciciel, id), `odczyt ${tabela}`);
      wpisy.push([tabela, (wiersze as Wiersz[]).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))]);
    }
    return Object.fromEntries(wpisy);
  }
  const liczbaWierszy = (s: Record<string, Wiersz[]>) => Object.values(s).reduce((n, w) => n + w.length, 0);

  try {
    const idZKatalogu = async (tabela: 'produkty' | 'przepisy', klucz: string) =>
      (przygotowanie(await admin.from(tabela).select('id').eq('klucz', klucz).single(), `katalog (${klucz})`) as { id: string }).id;
    const produkt = await idZKatalogu('produkty', 'bacardi-carta-blanca');
    const drugiProdukt = await idZKatalogu('produkty', 'tanqueray-london-dry');
    const przepis = await idZKatalogu('przepisy', 'mojito');

    const a = await konto();
    const zalogowanyB = await konto();
    const b = { id: zalogowanyB.id, klient: klientDrugiego ?? zalogowanyB.klient };

    // Każde konto zapisuje własne dane swoim logowaniem: dowód, że uprawnienia nie są za wąskie.
    for (const [kto, klient] of [['A', a.klient], ['B', zalogowanyB.klient]] as const) {
      przygotowanie(await klient.from('profile').insert({ imie: 'Testowe' }), `profil ${kto}`);
      przygotowanie(await klient.from('pozycje_barku').insert({ produkt_id: produkt, pojemnosc_ml: 700 }), `barek ${kto}`);
      przygotowanie(await klient.from('ustawienia_drinka').insert({ przepis_id: przepis }), `ustawienia ${kto}`);
      przygotowanie(
        await klient.from('wybory_drinka').insert({ przepis_id: przepis, liczba_osob: 2, wersja_produktow: 'premium' }),
        `wybór ${kto}`,
      );
    }
    const przed = await stan(a.id);
    const przedB = await stan(b.id);

    // N1: drugie konto a dane pierwszego.
    for (const { tabela, wlasciciel, zmiana } of UZYTKOWNIKA) {
      const swoje = await a.klient.from(tabela).select('*');
      wynik(`N1 ${tabela}: konto widzi swój wiersz`, !swoje.error && swoje.data?.length === 1, opis(swoje));

      const cudze = await b.klient.from(tabela).select('*').eq(wlasciciel, a.id);
      wynik(`N1 ${tabela}: drugie konto nie czyta cudzych`, pusto(cudze), opis(cudze));
      const wszystko = await b.klient.from(tabela).select('*');
      const tylkoSwoje = !wszystko.error && (wszystko.data as Wiersz[]).every((w) => w[wlasciciel] === b.id);
      wynik(`N1 ${tabela}: lista bez filtra ma tylko własne`, tylkoSwoje, opis(wszystko));

      const zmieniono = await b.klient.from(tabela).update(zmiana).eq(wlasciciel, a.id).select();
      wynik(`N1 ${tabela}: drugie konto nie zmienia cudzych`, pusto(zmieniono) || odmowa(zmieniono), opis(zmieniono));
      const usunieto = await b.klient.from(tabela).delete().eq(wlasciciel, a.id).select();
      wynik(`N1 ${tabela}: drugie konto nie usuwa cudzych`, pusto(usunieto) || odmowa(usunieto), opis(usunieto));

      const gosc = await nowyKlient().from(tabela).select('*');
      wynik(`N1 ${tabela}: bez logowania nie ma odczytu`, odmowa(gosc), opis(gosc));
    }

    // Zawsze zwykłe „insert”, nie „upsert”: przy istniejącym wierszu „upsert” sprawdza też regułę
    // zmiany i dostaje odmowę, choćby reguła dodawania przepuszczała obcych (BR-Z1). Przy takiej
    // dziurze „insert” kończy się innym błędem (wiersz już istnieje) albo się udaje.
    const dopisania = {
      profile: b.klient.from('profile').insert({ id: a.id, imie: 'Obce' }),
      pozycje_barku: b.klient
        .from('pozycje_barku')
        .insert({ wlasciciel: a.id, produkt_id: drugiProdukt, pojemnosc_ml: 700 }),
      ustawienia_drinka: b.klient.from('ustawienia_drinka').insert({ wlasciciel: a.id, przepis_id: przepis, kwasnosc: 2 }),
      wybory_drinka: b.klient
        .from('wybory_drinka')
        .insert({ wlasciciel: a.id, przepis_id: przepis, liczba_osob: 10, wersja_produktow: 'premium' }),
    };
    for (const [tabela, zapytanie] of Object.entries(dopisania)) {
      const o = await zapytanie;
      wynik(`N1 ${tabela}: drugie konto nie dopisze nic w cudzym imieniu`, odmowa(o), opis(o));
    }

    const przeniesienie = await a.klient.from('pozycje_barku').update({ wlasciciel: b.id }).eq('wlasciciel', a.id);
    wynik('N1 pozycje_barku: własnej pozycji nie da się przepisać na inne konto', odmowa(przeniesienie), opis(przeniesienie));

    // Odjęcie z barku z drugiego konta, z jego datą wyboru i cudzą pozycją.
    const odjecie = await b.klient.rpc('odejmij_z_barku', {
      p_data: przedB.wybory_drinka[0].data,
      p_zmiany: [{ pozycja: przed.pozycje_barku[0].id, sztuki: false, przed: 100, po: 50 }],
    });
    // P0001: funkcja nie widzi cudzej pozycji i przerywa całość.
    const przerwane = odjecie.error?.code === 'P0001' || odmowa(odjecie);
    wynik('N1 odejmowanie: cudzej pozycji nie da się zmienić', przerwane, opis(odjecie));

    wynik(
      'N1 po wszystkich próbach dane pierwszego konta bez zmian',
      JSON.stringify(await stan(a.id)) === JSON.stringify(przed),
    );

    // N2: treści zmienia tylko właściciel treści.
    for (const { tabela, kolumna } of TRESCI) {
      const odczyt = await b.klient.from(tabela).select('*').limit(1);
      wynik(`N2 ${tabela}: zalogowany czyta`, !odczyt.error && odczyt.data?.length === 1, opis(odczyt));
      const gosc = await nowyKlient().from(tabela).select('*').limit(1);
      wynik(`N2 ${tabela}: bez logowania nie ma odczytu`, odmowa(gosc), opis(gosc));
      const proby = [
        ['dodanie', await b.klient.from(tabela).insert({})],
        ['zmianę', await b.klient.from(tabela).update({ [kolumna]: NIE_ISTNIEJE }).eq(kolumna, NIE_ISTNIEJE)],
        ['usunięcie', await b.klient.from(tabela).delete().eq(kolumna, NIE_ISTNIEJE)],
      ] as const;
      for (const [co, o] of proby) wynik(`N2 ${tabela}: odrzuca ${co}`, odmowa(o), opis(o));
    }
    for (const { tabela, kolumna } of WEWNETRZNE) {
      const proby = [
        ['odczyt', await b.klient.from(tabela).select('*').limit(1)],
        ['dodanie', await b.klient.from(tabela).insert({})],
        ['zmianę', await b.klient.from(tabela).update({ [kolumna]: NIE_ISTNIEJE }).eq(kolumna, NIE_ISTNIEJE)],
        ['usunięcie', await b.klient.from(tabela).delete().eq(kolumna, NIE_ISTNIEJE)],
      ] as const;
      for (const [co, o] of proby) wynik(`N2 ${tabela}: odrzuca ${co}`, odmowa(o), opis(o));
    }

    const importPrzepisu = await b.klient.rpc('zapisz_przepis', {
      p_id: null,
      p_przepis: {},
      p_skladniki: [],
      p_okazje: [],
    });
    wynik('N2 funkcja importu przepisu niedostępna dla konta', odmowa(importPrzepisu), opis(importPrzepisu));

    for (const kubelek of [KUBELEK_ZDJEC, KUBELEK_PRZEPISOW]) {
      const sciezka = `test-dwoch-kont/${randomBytes(6).toString('hex')}.webp`;
      const { error } = await b.klient.storage
        .from(kubelek)
        .upload(sciezka, new Blob(['test'], { type: 'image/webp' }), { contentType: 'image/webp' });
      // Gdyby wysłanie się udało, plik od razu znika.
      if (!error && (await admin.storage.from(kubelek).remove([sciezka])).error) {
        throw new BladSkryptu(`Nie udało się usunąć pliku próbnego z magazynu ${kubelek}. Usuń folder „test-dwoch-kont” w panelu.`);
      }
      const odrzucone = /row-level security/i.test(error?.message ?? '');
      wynik(`N2 magazyn ${kubelek}: konto nie wyśle pliku`, odrzucone, odrzucone ? 'reguła dostępu' : error ? 'inny błąd usługi' : 'plik przyjęty i usunięty');
    }

    const bezRls = await admin.rpc('tabele_bez_rls');
    wynik('RLS włączone na każdej tabeli', pusto(bezRls), opis(bezRls));

    // N4: usunięcie konta usuwa jego dane i nie rusza drugiego.
    const bPrzedUsunieciem = await stan(b.id);
    const usuniecieKonta = await admin.auth.admin.deleteUser(a.id);
    if (usuniecieKonta.error) {
      throw new BladSkryptu(`Nie udało się usunąć pierwszego konta (kod: ${usuniecieKonta.error.code ?? 'brak'}).`);
    }
    zalozone.splice(zalozone.indexOf(a.id), 1);
    const poUsunieciu = liczbaWierszy(await stan(a.id));
    wynik('N4 po usunięciu konta nie ma jego wierszy', liczbaWierszy(przed) === 4 && poUsunieciu === 0, `wiersze: ${poUsunieciu}`);
    wynik(
      'N4 dane drugiego konta zostają',
      liczbaWierszy(bPrzedUsunieciem) > 0 && JSON.stringify(await stan(b.id)) === JSON.stringify(bPrzedUsunieciem),
    );
  } finally {
    let zostalo = 0;
    for (const id of zalozone) {
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error && error.code !== 'user_not_found') zostalo += 1;
    }
    wynik('konta tymczasowe usunięte', zostalo === 0, zostalo ? `zostało: ${zostalo} (nicki „tmp_…”, usuń w panelu)` : undefined);
  }
  return wyniki;
}

export function raport(wyniki: Wynik[]): string {
  const linie = wyniki.map((w) => `${w.ok ? 'OK ' : 'ŹLE'} ${w.nazwa}${w.uwaga ? ` — ${w.uwaga}` : ''}`);
  const zle = wyniki.filter((w) => !w.ok).length;
  linie.push(
    '',
    zle === 0
      ? `Wynik: wszystkie ${wyniki.length} sprawdzeń w porządku.`
      : `Wynik: ${zle} z ${wyniki.length} sprawdzeń ŹLE. Nie wpuszczaj prawdziwych użytkowników.`,
  );
  return linie.join('\n');
}
