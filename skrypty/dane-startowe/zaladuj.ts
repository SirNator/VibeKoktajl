// Ładowanie danych startowych. Można je uruchamiać wiele razy: nic się nie dubluje,
// a istniejące pozycje barku i imiona kont testowych zostają bez zmian.
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { KOMUNIKAT_BRAK_POLACZENIA } from '../../src/domena/konfiguracja.ts';
import { BladSkryptu } from '../wspolne.ts';
import {
  KONTA_TESTOWE,
  OKAZJE,
  PRODUKTY,
  PRZEPISY,
  RODZAJE,
  SKLADNIKI,
  ZRODLO_TYMCZASOWE,
} from './dane.ts';

export type HaslaTesterow = Record<(typeof KONTA_TESTOWE)[number]['zmiennaHasla'], string>;

interface Odpowiedz<T> {
  data: T | null;
  error: { code?: string; message?: string } | null;
  status?: number;
}

// Komunikat zawiera tylko etap i kod błędu: treść błędu usługi mogłaby zdradzić dane.
function sprawdz<T>(odpowiedz: Odpowiedz<T>, etap: string): T {
  const { error, status } = odpowiedz;
  if (error) {
    if (status === 0 || status === 401) throw new BladSkryptu(KOMUNIKAT_BRAK_POLACZENIA);
    if (error.code === 'PGRST205' || error.code === '42P01') {
      throw new BladSkryptu('W bazie brakuje tabel. Najpierw wyślij migrację (patrz README).');
    }
    throw new BladSkryptu(`Błąd na etapie „${etap}” (kod: ${error.code ?? 'brak'})`);
  }
  return odpowiedz.data as T;
}

function bladLogowania(blad: { code?: string; status?: number }, etap: string): BladSkryptu {
  if (!blad.status || blad.status === 401 || blad.status === 403) {
    return new BladSkryptu(KOMUNIKAT_BRAK_POLACZENIA);
  }
  return new BladSkryptu(`Błąd na etapie „${etap}” (kod: ${blad.code ?? blad.status})`);
}

export async function wszystkieKonta(admin: SupabaseClient): Promise<User[]> {
  const konta: User[] = [];
  for (let strona = 1; ; strona += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page: strona, perPage: 200 });
    if (error) throw bladLogowania(error, 'lista kont');
    konta.push(...data.users);
    if (data.users.length < 200) return konta;
  }
}

async function identyfikatory(admin: SupabaseClient, tabela: string, klucze: string[]) {
  const wiersze = sprawdz<{ id: string; klucz: string }[]>(
    await admin.from(tabela).select('id, klucz').in('klucz', klucze),
    `odczyt: ${tabela}`,
  );
  const mapa = new Map(wiersze.map((w) => [w.klucz, w.id]));
  return (klucz: string): string => {
    const id = mapa.get(klucz);
    if (!id) throw new BladSkryptu(`Brak rekordu „${klucz}” w tabeli ${tabela}`);
    return id;
  };
}

async function zaladujTresci(admin: SupabaseClient) {
  sprawdz(await admin.from('okazje').upsert(OKAZJE, { onConflict: 'klucz' }), 'okazje');

  // Najpierw rodzaje bez wskazanych produktów, potem produkty, na końcu uzupełnienie wskazań.
  const rodzaje = RODZAJE.map(({ premium: _p, dyskont: _d, ...rodzaj }) => rodzaj);
  sprawdz(await admin.from('rodzaje_skladnikow').upsert(rodzaje, { onConflict: 'klucz' }), 'rodzaje');
  const idRodzaju = await identyfikatory(admin, 'rodzaje_skladnikow', RODZAJE.map((r) => r.klucz));

  const produkty = PRODUKTY.map(({ rodzaj, ...produkt }) => ({ ...produkt, rodzaj_id: idRodzaju(rodzaj) }));
  sprawdz(await admin.from('produkty').upsert(produkty, { onConflict: 'klucz' }), 'produkty');
  const idProduktu = await identyfikatory(admin, 'produkty', PRODUKTY.map((p) => p.klucz));

  sprawdz(
    await admin.from('produkty_wewn').upsert(
      PRODUKTY.map((p) => ({ produkt_id: idProduktu(p.klucz), zrodlo: ZRODLO_TYMCZASOWE })),
      { onConflict: 'produkt_id' },
    ),
    'pola wewnętrzne produktów',
  );

  for (const rodzaj of RODZAJE) {
    sprawdz(
      await admin
        .from('rodzaje_skladnikow')
        .update({
          produkt_premium_id: idProduktu(rodzaj.premium),
          produkt_dyskont_id: rodzaj.dyskont ? idProduktu(rodzaj.dyskont) : null,
        })
        .eq('klucz', rodzaj.klucz),
      'wskazania produktów',
    );
  }

  sprawdz(await admin.from('przepisy').upsert(PRZEPISY, { onConflict: 'klucz' }), 'przepisy');
  const idPrzepisu = await identyfikatory(admin, 'przepisy', PRZEPISY.map((p) => p.klucz));

  sprawdz(
    await admin.from('skladniki_przepisu').upsert(
      SKLADNIKI.map(({ przepis, rodzaj, ...skladnik }) => ({
        ...skladnik,
        przepis_id: idPrzepisu(przepis),
        rodzaj_id: idRodzaju(rodzaj),
      })),
      { onConflict: 'id' },
    ),
    'składniki przepisów',
  );

  const idOkazji = await identyfikatory(admin, 'okazje', OKAZJE.map((o) => o.klucz));
  sprawdz(
    await admin.from('przepisy_okazje').upsert(
      PRZEPISY.map((p) => ({ przepis_id: idPrzepisu(p.klucz), okazja_id: idOkazji(OKAZJE[0].klucz) })),
      { onConflict: 'przepis_id,okazja_id', ignoreDuplicates: true },
    ),
    'okazje przepisów',
  );

  return idProduktu;
}

async function zaladujKonta(
  admin: SupabaseClient,
  hasla: HaslaTesterow,
  idProduktu: (klucz: string) => string,
) {
  const istniejace = await wszystkieKonta(admin);

  for (const konto of KONTA_TESTOWE) {
    const email = adresTechniczny(konto.nick);
    const haslo = hasla[konto.zmiennaHasla];
    if (haslo.length < 8) {
      throw new BladSkryptu(`Hasło w ${konto.zmiennaHasla} musi mieć co najmniej 8 znaków.`);
    }

    let id = istniejace.find((u) => u.email === email)?.id;
    if (id) {
      // Hasło zawsze odpowiada temu z pliku .env.
      const { error } = await admin.auth.admin.updateUserById(id, { password: haslo });
      if (error) throw bladLogowania(error, 'ustawienie hasła konta testowego');
    } else {
      const { data, error } = await admin.auth.admin.createUser({ email, password: haslo, email_confirm: true });
      if (error) throw bladLogowania(error, 'założenie konta testowego');
      id = data.user.id;
    }

    sprawdz(
      await admin.from('profile').upsert({ id, imie: konto.imie }, { onConflict: 'id', ignoreDuplicates: true }),
      'profil',
    );
    sprawdz(
      await admin.from('pozycje_barku').upsert(
        konto.barek.map(({ produkt, ...pozycja }) => ({
          ...pozycja,
          wlasciciel: id,
          produkt_id: idProduktu(produkt),
        })),
        { onConflict: 'wlasciciel,produkt_id', ignoreDuplicates: true },
      ),
      'barek',
    );
  }
}

export async function zaladujDaneStartowe(admin: SupabaseClient, hasla: HaslaTesterow): Promise<void> {
  const idProduktu = await zaladujTresci(admin);
  await zaladujKonta(admin, hasla, idProduktu);
}
