// Pomocnicze dla testów bazy. Działają tylko na projekcie deweloperskim (SRODOWISKO=dev).
import { randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { zaladujDaneStartowe } from '../../skrypty/dane-startowe/zaladuj.ts';
import { klient, wymagajSrodowiska } from '../../skrypty/wspolne.ts';
import { ZMIENNE_DANYCH_STARTOWYCH } from '../../src/domena/konfiguracja.ts';
import { adresTechniczny } from '../../src/domena/konto.ts';

export const TABELE_UZYTKOWNIKA = ['profile', 'pozycje_barku', 'ustawienia_drinka', 'wybory_drinka'] as const;
export const TABELE_TRESCI = [
  'rodzaje_skladnikow',
  'produkty',
  'przepisy',
  'skladniki_przepisu',
  'okazje',
  'przepisy_okazje',
] as const;
export const TABELE_WEWNETRZNE = ['produkty_wewn', 'przepisy_wewn'] as const;

export function srodowisko() {
  return wymagajSrodowiska(ZMIENNE_DANYCH_STARTOWYCH);
}

export function administrator(): SupabaseClient {
  const env = srodowisko();
  return klient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY);
}

export function gosc(): SupabaseClient {
  const env = srodowisko();
  return klient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export async function daneStartowe(): Promise<void> {
  await zaladujDaneStartowe(administrator(), srodowisko());
}

/** Przerywa test czytelnym komunikatem, gdy przygotowanie danych się nie uda. */
export function bezBledu<T>(odpowiedz: { data: T; error: { code?: string } | null }): NonNullable<T> {
  if (odpowiedz.error) throw new Error(`Błąd przygotowania testu (kod: ${odpowiedz.error.code ?? 'brak'})`);
  return odpowiedz.data as NonNullable<T>;
}

export async function idPoKluczu(tabela: 'produkty' | 'przepisy', klucz: string): Promise<string> {
  const wiersz = bezBledu(await administrator().from(tabela).select('id').eq('klucz', klucz).single());
  return (wiersz as { id: string }).id;
}

export interface KontoTymczasowe {
  id: string;
  klient: SupabaseClient;
  /** Osobne logowanie na to samo konto, jak z drugiego urządzenia. */
  nowaSesja(): Promise<SupabaseClient>;
  usun(): Promise<void>;
}

/** Konta założone w tym pliku testów i jeszcze nieskasowane oraz te, które dopiero powstają. */
const nieskasowane = new Set<string>();
const powstajace = new Set<Promise<KontoTymczasowe>>();

/** Konto zakładane administracyjnie (bez limitów publicznej rejestracji) i kasowane po teście. */
export function kontoTymczasowe(): Promise<KontoTymczasowe> {
  const konto = zalozKonto();
  powstajace.add(konto);
  const koniec = () => void powstajace.delete(konto);
  konto.then(koniec, koniec);
  return konto;
}

/**
 * Kasuje konta, których test sam nie usunął: bo nie udało się ich zalogować albo przygotowanie
 * przerwało się przy innym koncie. Po każdym pliku testów wywołuje to sprzatanie.ts.
 */
export async function usunPozostaleKonta(): Promise<void> {
  // Gdy przygotowanie padło na jednym koncie z pary, drugie może jeszcze powstawać.
  await Promise.allSettled(powstajace);
  let nieudane = 0;
  for (const id of nieskasowane) {
    const { error } = await administrator().auth.admin.deleteUser(id);
    // „user_not_found”: konto usunął już sam test inną drogą.
    if (error && error.code !== 'user_not_found') nieudane += 1;
    else nieskasowane.delete(id);
  }
  if (nieudane > 0) throw new Error(`Nie usunięto kont tymczasowych: ${nieudane}`);
}

async function zalozKonto(): Promise<KontoTymczasowe> {
  const admin = administrator();
  const email = adresTechniczny(`tmp_${randomBytes(6).toString('hex')}`);
  const haslo = randomBytes(18).toString('base64url');

  const utworzone = await admin.auth.admin.createUser({ email, password: haslo, email_confirm: true });
  if (utworzone.error) throw new Error(`Nie założono konta tymczasowego (kod: ${utworzone.error.code})`);
  const id = utworzone.data.user.id;
  // Zapisujemy od razu: logowanie poniżej może się nie udać (limit usługi).
  nieskasowane.add(id);

  async function nowaSesja() {
    const zalogowany = gosc();
    const sesja = await zalogowany.auth.signInWithPassword({ email, password: haslo });
    if (sesja.error) throw new Error(`Nie zalogowano konta tymczasowego (kod: ${sesja.error.code})`);
    return zalogowany;
  }

  return {
    id,
    klient: await nowaSesja(),
    nowaSesja,
    async usun() {
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) throw new Error(`Nie usunięto konta tymczasowego (kod: ${error.code})`);
      nieskasowane.delete(id);
    },
  };
}

/** Wypełnia wszystkie cztery tabele użytkownika dla podanego konta. */
export async function wypelnijDane(id: string): Promise<void> {
  const admin = administrator();
  const produkt = await idPoKluczu('produkty', 'bacardi-carta-blanca');
  const przepis = await idPoKluczu('przepisy', 'mojito');

  bezBledu(await admin.from('profile').insert({ id, imie: 'Celina' }));
  bezBledu(await admin.from('pozycje_barku').insert({ wlasciciel: id, produkt_id: produkt, pojemnosc_ml: 700 }));
  bezBledu(await admin.from('ustawienia_drinka').insert({ wlasciciel: id, przepis_id: przepis }));
  bezBledu(
    await admin
      .from('wybory_drinka')
      .insert({ wlasciciel: id, przepis_id: przepis, liczba_osob: 2, wersja_produktow: 'premium' }),
  );
}

export const kolumnaWlasciciela = (tabela: (typeof TABELE_UZYTKOWNIKA)[number]) =>
  tabela === 'profile' ? 'id' : 'wlasciciel';
