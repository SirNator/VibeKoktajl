// F02 na projekcie deweloperskim: zapis imienia przez funkcje aplikacji i z pominięciem formularza.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { zaloguj } from '../../src/dane/konto.ts';
import { odczytajImie, zapiszImie } from '../../src/dane/profil.ts';
import { KOMUNIKATY_PROFILU } from '../../src/domena/profil.ts';
import { administrator, bezBledu, daneStartowe, gosc, kontoTymczasowe, srodowisko, type KontoTymczasowe } from './pomoc.ts';

let konto: KontoTymczasowe;

beforeAll(async () => {
  await daneStartowe();
  konto = await kontoTymczasowe();
});

afterAll(async () => {
  await konto?.usun();
});

const profile = async (id: string) =>
  bezBledu(await administrator().from('profile').select('imie').eq('id', id)) as { imie: string }[];

async function tester(nick: 'tester_a' | 'tester_b'): Promise<{ klient: SupabaseClient; id: string }> {
  const env = srodowisko();
  const klient = gosc();
  const haslo = nick === 'tester_a' ? env.TESTER_A_HASLO : env.TESTER_B_HASLO;
  if (!(await zaloguj(klient, { nick, haslo })).ok) throw new Error('Nie zalogowano konta testowego');
  return { klient, id: (await klient.auth.getUser()).data.user!.id };
}

describe('F02: zapis imienia', () => {
  beforeEach(async () => {
    bezBledu(await administrator().from('profile').delete().eq('id', konto.id).select());
  });

  it('nowe konto nie ma profilu, po zapisie ma jeden, a kolejny zapis zmienia ten sam', async () => {
    expect(await odczytajImie(konto.klient)).toEqual({ ok: true, imie: null });

    expect(await zapiszImie(konto.klient, 'Ania')).toEqual({ ok: true, imie: 'Ania' });
    expect(await zapiszImie(konto.klient, 'Ola')).toEqual({ ok: true, imie: 'Ola' });

    expect(await odczytajImie(konto.klient)).toEqual({ ok: true, imie: 'Ola' });
    expect(await profile(konto.id)).toEqual([{ imie: 'Ola' }]);
  });

  it('dwa zapisy naraz dają jeden profil', async () => {
    const wyniki = await Promise.all([zapiszImie(konto.klient, 'Ania'), zapiszImie(konto.klient, 'Ania')]);
    expect(wyniki.map((w) => w.ok)).toEqual([true, true]);
    expect(await profile(konto.id)).toEqual([{ imie: 'Ania' }]);
  });

  it.each(['', '     '])('F02-KA2: baza nie zapisuje pustego imienia (z pominięciem formularza)', async (imie) => {
    const { error } = await konto.klient.from('profile').insert({ imie });
    expect(error?.code).toBe('23514');
    expect(await profile(konto.id)).toEqual([]);
  });

  it('F02-KA2: „  Ania  ” zapisuje się jako „Ania”, także z pominięciem formularza', async () => {
    bezBledu(await konto.klient.from('profile').insert({ imie: '  Ania  ' }).select());
    expect(await profile(konto.id)).toEqual([{ imie: 'Ania' }]);
  });

  it.each([
    ['30 znaków', 'a'.repeat(30)],
    ['30 emoji', '🍋'.repeat(30)],
  ])('F02-KA3: zapisuje %s', async (_opis, imie) => {
    expect(await zapiszImie(konto.klient, imie)).toEqual({ ok: true, imie });
    expect(await profile(konto.id)).toEqual([{ imie }]);
  });

  it.each([
    ['31 znaków', 'a'.repeat(31)],
    ['31 emoji', '🍋'.repeat(31)],
  ])('F02-KA3: baza odrzuca %s z pominięciem formularza', async (_opis, imie) => {
    const dodanie = await konto.klient.from('profile').insert({ imie });
    expect(dodanie.error?.code).toBe('23514');
    expect(await profile(konto.id)).toEqual([]);

    expect((await zapiszImie(konto.klient, 'Ania')).ok).toBe(true);
    const zmiana = await konto.klient.from('profile').update({ imie }).eq('id', konto.id);
    expect(zmiana.error?.code).toBe('23514');
    expect(await profile(konto.id)).toEqual([{ imie: 'Ania' }]);
  });

  it('gość nie zapisze imienia i widzi komunikat z karty', async () => {
    expect(await zapiszImie(gosc(), 'Ania')).toEqual({ ok: false, blad: KOMUNIKATY_PROFILU.bladZapisu });
  });
});

describe('F02-KA1: tester_a na dwóch urządzeniach', () => {
  let przed: string;
  let id: string;

  beforeAll(async () => {
    id = (await tester('tester_a')).id;
    przed = (await profile(id))[0].imie;
  });

  // Imię z danych startowych wraca po teście.
  afterAll(async () => {
    if (id && przed) bezBledu(await administrator().from('profile').update({ imie: przed }).eq('id', id).select());
  });

  it('imię zapisane na pierwszym jest takie samo na drugim', async () => {
    const komputer = await tester('tester_a');
    expect(await zapiszImie(komputer.klient, 'Ania')).toEqual({ ok: true, imie: 'Ania' });

    const telefon = await tester('tester_a');
    expect(await odczytajImie(telefon.klient)).toEqual({ ok: true, imie: 'Ania' });
  });
});

describe('F02-KA4 (N1): tester_b a profil tester_a', () => {
  // Zmiany wpisują to samo imię: nawet przy dziurze w regułach nic by się nie zmieniło.
  it('nie odczyta i nie zmieni go także z pominięciem interfejsu', async () => {
    const a = await tester('tester_a');
    const b = await tester('tester_b');
    const przed = await profile(a.id);
    const [{ imie }] = przed;

    expect(bezBledu(await b.klient.from('profile').select('*').eq('id', a.id))).toEqual([]);
    expect(await odczytajImie(b.klient)).not.toEqual({ ok: true, imie });

    const zmiana = await b.klient.from('profile').update({ imie }).eq('id', a.id).select();
    expect(zmiana.data).toEqual([]);
    const dodanie = await b.klient.from('profile').insert({ id: a.id, imie });
    const nadpisanie = await b.klient.from('profile').upsert({ id: a.id, imie });
    expect([dodanie.error?.code, nadpisanie.error?.code]).toEqual(['42501', '42501']);

    expect(await profile(a.id)).toEqual(przed);
  });
});
