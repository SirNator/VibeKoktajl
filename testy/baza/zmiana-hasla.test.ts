// MVP-Z2 na projekcie deweloperskim: zmiana hasła kluczem o pełnych uprawnieniach. Zmieniane są
// WYŁĄCZNIE hasła kont tymczasowych; pytania z terminala udaje lista odpowiedzi.
import { randomBytes } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { KOMUNIKATY_ZMIANY, zmienHaslo, type Pytanie } from '../../skrypty/haslo/zmien.ts';
import { nickZAdresu } from '../../src/domena/konto.ts';
import { administrator, gosc, kontoTymczasowe, type KontoTymczasowe } from './pomoc.ts';

const noweHaslo = randomBytes(18).toString('base64url');

const odpowiadaj = (...odpowiedzi: string[]): Pytanie => async () => odpowiedzi.shift()!;

describe('zmiana zapomnianego hasła', () => {
  let konto: KontoTymczasowe;
  let sasiad: KontoTymczasowe;
  let email: string;
  let komunikat: string;

  beforeAll(async () => {
    [konto, sasiad] = await Promise.all([kontoTymczasowe(), kontoTymczasowe()]);
    email = (await konto.klient.auth.getUser()).data.user!.email!;
    komunikat = await zmienHaslo(
      administrator(),
      'dev',
      odpowiadaj(nickZAdresu(email), noweHaslo, noweHaslo, 'TAK'),
    );
  });

  it('kończy się potwierdzeniem', () => {
    expect(komunikat).toBe(KOMUNIKATY_ZMIANY.zmienione);
  });

  it('nowe hasło loguje na to samo konto', async () => {
    const { data, error } = await gosc().auth.signInWithPassword({ email, password: noweHaslo });

    expect(error?.code).toBeUndefined();
    expect(data.user?.id).toBe(konto.id);
  });

  it('stare hasło już nie działa', async () => {
    await expect(konto.nowaSesja()).rejects.toThrow('invalid_credentials');
  });

  it('wcześniejsze logowanie przestaje działać', async () => {
    expect((await konto.klient.auth.refreshSession()).error).not.toBeNull();
  });

  it('drugie konto zostaje ze swoim hasłem i sesją', async () => {
    await expect(sasiad.nowaSesja()).resolves.toBeDefined();
    expect((await sasiad.klient.auth.getUser()).error).toBeNull();
  });
});
