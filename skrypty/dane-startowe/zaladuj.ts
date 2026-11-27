// Ładowanie danych startowych. Można je uruchamiać wiele razy: nic się nie dubluje,
// a istniejące pozycje barku i imiona kont testowych zostają bez zmian.
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { KOMUNIKAT_BRAK_POLACZENIA } from '../../src/domena/konfiguracja.ts';
import { BladSkryptu } from '../wspolne.ts';
import { KONTA_TESTOWE } from './dane.ts';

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

/** Identyfikatory produktów z katalogu dla wszystkich pozycji barków startowych. */
async function produktyBarkow(admin: SupabaseClient): Promise<(klucz: string) => string> {
  const klucze = KONTA_TESTOWE.flatMap((konto) => konto.barek.map((pozycja) => pozycja.produkt));
  const wiersze = sprawdz<{ id: string; klucz: string }[]>(
    await admin.from('produkty').select('id, klucz').in('klucz', klucze),
    'odczyt: produkty',
  );
  const mapa = new Map(wiersze.map((w) => [w.klucz, w.id]));
  const brak = klucze.find((klucz) => !mapa.has(klucz));
  if (brak) {
    throw new BladSkryptu(
      `W katalogu brakuje produktu „${brak}”. Najpierw uruchom import: npm run import:zapisz (patrz README).`,
    );
  }
  return (klucz) => mapa.get(klucz)!;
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
  // Najpierw katalog: bez niego nie zakładamy niczego.
  const idProduktu = await produktyBarkow(admin);
  await zaladujKonta(admin, hasla, idProduktu);
}
