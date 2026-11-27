// F04 na projekcie deweloperskim: import zmyślonych przepisów i N2. Wymaga migracji F04.
// Test dotyka tylko rekordów z kluczem „test-f04-…” i usuwa je po sobie.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { magazynPrzepisowSupabase } from '../../skrypty/import/magazyn-przepisow-supabase.ts';
import { KUBELEK_PRZEPISOW } from '../../skrypty/import/magazyn-przepisow.ts';
import { magazynSupabase } from '../../skrypty/import/magazyn-supabase.ts';
import { przygotujObrazy } from '../../skrypty/import/obrazy.ts';
import {
  przepisyZgodneZProbnym,
  wykonajImportPrzepisow,
  zaplanujImport,
} from '../../skrypty/import/wykonaj-przepisy.ts';
import { wykonajImport } from '../../skrypty/import/wykonaj.ts';
import type { ObrazZPliku } from '../../skrypty/tresci/czytaj.ts';
import { ile } from '../../src/domena/import-katalogu.ts';
import { jestCoZapisacWPrzepisach } from '../../src/domena/import-przepisow.ts';
import { adresTechniczny } from '../../src/domena/konto.ts';
import type { Rekord, Tresci } from '../../src/domena/tresci.ts';
import { sciezkaMiniatury } from '../../src/domena/zdjecia-produktow.ts';
import { LICENCJA_OBRAZU } from '../../src/domena/zdjecia-przepisow.ts';
import { obrazTestowy, trescTestowa } from '../atrapy/przepisy-importu.ts';
import { AtrapaZrodlaProduktow } from '../atrapy/zrodlo-produktow.ts';
import { administrator, bezBledu, daneStartowe, gosc, srodowisko } from './pomoc.ts';

const MOJE = 'test-f04-%';
const CZTERY = 'test-f04-cztery';
const PIEC = 'test-f04-piec';
const admin = administrator();
const magazyn = magazynSupabase(admin);
const magazynPrzepisow = magazynPrzepisowSupabase(admin);
const obrazy = new Map<string, ObrazZPliku>();

/** Jak bezBledu, ale dla magazynu plików, którego błędy mają inny kształt. */
function zMagazynu<T>(odpowiedz: { data: T; error: Error | null }): NonNullable<T> {
  if (odpowiedz.error) throw new Error('Błąd magazynu plików w teście');
  return odpowiedz.data as NonNullable<T>;
}

const mojePrzepisy = async () =>
  bezBledu(
    await admin
      .from('przepisy')
      .select('*, przepisy_wewn(*), skladniki_przepisu(*), przepisy_okazje(*)')
      .like('klucz', MOJE)
      .order('klucz')
      .order('id', { referencedTable: 'skladniki_przepisu' })
      .order('okazja_id', { referencedTable: 'przepisy_okazje' }),
  );
const mojeOkazje = async () => bezBledu(await admin.from('okazje').select('*').like('klucz', MOJE).order('klucz'));
const mojeRodzaje = async () =>
  bezBledu(await admin.from('rodzaje_skladnikow').select('*').like('klucz', MOJE).order('klucz'));
const stanMoich = async () => [await mojePrzepisy(), await mojeOkazje(), await mojeRodzaje()];

async function posprzataj() {
  const przepisy = bezBledu(await admin.from('przepisy').select('id').like('klucz', MOJE));
  for (const { id } of przepisy) {
    const pliki = zMagazynu(await admin.storage.from(KUBELEK_PRZEPISOW).list(id));
    if (pliki.length === 0) continue;
    zMagazynu(await admin.storage.from(KUBELEK_PRZEPISOW).remove(pliki.map((p) => `${id}/${p.name}`)));
  }
  // Składniki i powiązania z okazjami znikają razem z przepisem.
  bezBledu(await admin.from('przepisy').delete().like('klucz', MOJE));
  bezBledu(await admin.from('okazje').delete().like('klucz', MOJE));
  bezBledu(
    await admin
      .from('rodzaje_skladnikow')
      .update({ produkt_premium_id: null, produkt_dyskont_id: null })
      .like('klucz', MOJE),
  );
  bezBledu(await admin.from('produkty').delete().like('klucz', MOJE));
  bezBledu(await admin.from('rodzaje_skladnikow').delete().like('klucz', MOJE));
}

async function importuj(tresci: Tresci = trescTestowa()) {
  const odciski = new Map([...obrazy].map(([klucz, obraz]) => [klucz, obraz.odcisk]));
  const plan = await zaplanujImport({ ...tresci, obrazy: odciski }, magazyn, magazynPrzepisow);
  const narzedzia = { przygotujObrazy, czekaj: async () => {} };
  await wykonajImport(plan.katalog, magazyn, { ...narzedzia, zrodlo: new AtrapaZrodlaProduktow([]) });
  const wynik = await wykonajImportPrzepisow(plan.przepisy, magazynPrzepisow, {
    ...narzedzia,
    obraz: (klucz) => obrazy.get(klucz)!.dane,
  });
  return { plan: plan.przepisy, wynik };
}

let pierwszy: Awaited<ReturnType<typeof importuj>>;

beforeAll(async () => {
  await daneStartowe();
  await posprzataj();
  obrazy.set(CZTERY, await obrazTestowy('#aa0000'));
  // Drugi przepis celowo nie ma obrazu.
  pierwszy = await importuj();
});

afterAll(async () => {
  await posprzataj();
});

describe('import przepisów do bazy', () => {
  it('F04-KA1: w bazie są 2 przepisy i 9 składników z rolami smakowymi', async () => {
    const { plan, wynik } = pierwszy;
    expect(ile(plan.przepisy, 'dodany')).toBe(2);
    expect(wynik.bledyZapisu, JSON.stringify(wynik.przepisy.map((p) => p.powod))).toBe(0);
    expect(przepisyZgodneZProbnym(wynik)).toBe(true);

    const przepisy = await mojePrzepisy();
    expect(przepisy.map((p) => [p.klucz, p.skladniki_przepisu.length])).toEqual([
      [CZTERY, 4],
      [PIEC, 5],
    ]);
    const role = przepisy.flatMap((p) => p.skladniki_przepisu.map((s: Rekord) => s.rola));
    expect(role.sort()).toEqual(
      ['baza', 'baza', 'dekoracja', 'dekoracja', 'dodatek', 'dodatek', 'kwasny', 'kwasny', 'slodki'].sort(),
    );
    expect(przepisy.map((p) => p.przepisy_okazje.length)).toEqual([2, 1]);
  });

  it('ułamek bez zaokrąglenia, „do uzupełnienia” bez liczby', async () => {
    const [cztery] = await mojePrzepisy();
    const ilosci = cztery.skladniki_przepisu.map((s: Rekord) => [s.jednostka, s.ilosc]);
    expect(ilosci).toContainEqual(['szt', 0.25]);
    expect(ilosci).toContainEqual(['do_uzupelnienia', null]);
  });

  it('zapisuje okazje i zamienniki rodzajów', async () => {
    expect((await mojeOkazje()).map((o) => [o.klucz, o.slowa_kluczowe, o.kolejnosc])).toEqual([
      ['test-f04-druga', ['probnadruga', 'druga próba'], 902],
      ['test-f04-pierwsza', ['probnapierwsza'], 901],
    ]);
    const rum = (await mojeRodzaje()).find((r) => r.klucz === 'test-f04-rum');
    expect(rum.zamiennik_alkoholowy).toBe('Inny jasny alkohol (test).');
    expect(rum.zamiennik_bezalkoholowy).toBe('Woda z aromatem (test).');
  });

  it('obraz jest pod publicznym adresem w obu rozmiarach, z licencją; drugi przepis go nie ma', async () => {
    const [cztery, piec] = await mojePrzepisy();
    expect(cztery.przepisy_wewn.licencja_zdjecia).toBe(LICENCJA_OBRAZU);
    for (const sciezka of [cztery.zdjecie, sciezkaMiniatury(cztery.zdjecie)]) {
      const odpowiedz = await fetch(admin.storage.from(KUBELEK_PRZEPISOW).getPublicUrl(sciezka).data.publicUrl);
      expect(odpowiedz.status).toBe(200);
      expect(odpowiedz.headers.get('content-type')).toBe('image/webp');
    }
    expect(piec.zdjecie).toBeNull();
  });

  it('F04-KA3: drugi import nie tworzy duplikatów i nic nie zmienia', async () => {
    const przed = await stanMoich();
    const { plan, wynik } = await importuj();
    expect([ile(plan.okazje, 'bez_zmian'), ile(plan.przepisy, 'bez_zmian')]).toEqual([2, 2]);
    expect(jestCoZapisacWPrzepisach(plan)).toBe(false);
    expect(przepisyZgodneZProbnym(wynik)).toBe(true);
    expect(await stanMoich()).toEqual(przed);
  });

  it('F04-KA2: przepis z nieistniejącym rodzajem odrzucony, a zmiana w drugim zapisana', async () => {
    const tresci = trescTestowa();
    const [cztery, piec] = [CZTERY, PIEC].map((klucz) => tresci.przepisy.find((p) => p.klucz === klucz)!);
    cztery.opis = 'Zmieniony opis testowy.';
    (piec.skladniki as Rekord[])[0].rodzaj = 'test-f04-absynt';
    const przed = await mojePrzepisy();

    const { wynik } = await importuj(tresci);

    expect(wynik.przepisy.find((p) => p.klucz === PIEC)).toMatchObject({ dzialanie: 'odrzucony' });
    const po = await mojePrzepisy();
    expect(po[0].opis).toBe('Zmieniony opis testowy.');
    expect(po[0].skladniki_przepisu).toHaveLength(4);
    expect(po[1]).toEqual(przed[1]);
  });

  it('zapis przepisu jest w całości albo wcale', async () => {
    const stan = await magazynPrzepisow.odczytaj();
    const przepis = stan.przepisy.find((p) => p.klucz === PIEC)!;
    const przed = await mojePrzepisy();
    const zle = {
      pola: {
        klucz: przepis.klucz, nazwa: przepis.nazwa, opis: 'Tego opisu nie powinno być.',
        sposob_podania: przepis.sposob_podania, profile_smaku: przepis.profile_smaku, moc: przepis.moc,
        moc_procent: przepis.moc_procent, kroki: przepis.kroki,
        zamiennik_bezalkoholowy: przepis.zamiennik_bezalkoholowy, popularny: przepis.popularny,
      },
      skladniki: [{ ...przepis.skladniki[0], rodzaj_id: '00000000-0000-4000-8000-00000000f004' }],
      okazje: przepis.okazje,
    };

    await expect(magazynPrzepisow.zapiszPrzepis(przepis.id, zle)).rejects.toThrow('23503');
    await expect(magazynPrzepisow.zapiszPrzepis(przepis.id, { ...zle, skladniki: [] })).rejects.toThrow('23514');
    await expect(
      magazynPrzepisow.zapiszPrzepis(null, { ...zle, pola: { ...zle.pola, klucz: 'test-f04-nowy', nazwa: 'X F04' } }),
    ).rejects.toThrow('23503');

    expect(await mojePrzepisy()).toEqual(przed);
  });
});

describe('F04-KA5 (N2): tester_a nie zmienia przepisów, okazji ani zamienników', () => {
  const tester = gosc();

  beforeAll(async () => {
    const { error } = await tester.auth.signInWithPassword({
      email: adresTechniczny('tester_a'),
      password: srodowisko().TESTER_A_HASLO,
    });
    if (error) throw new Error(`Nie zalogowano tester_a (kod: ${error.code})`);
  });

  afterAll(async () => {
    await tester.auth.signOut({ scope: 'local' });
  });

  it('czyta przepis, ale nie zmienia go zapytaniem z pominięciem interfejsu', async () => {
    const przed = await stanMoich();
    const [przepis] = await mojePrzepisy();
    expect(bezBledu(await tester.from('przepisy').select('id').eq('id', przepis.id))).toHaveLength(1);

    const { przepisy_wewn: _wewn, skladniki_przepisu: skladniki, przepisy_okazje: okazje, id: _id, ...pola } =
      przepis;
    const proby = [
      await tester.from('przepisy').insert({ ...pola, klucz: 'test-f04-wlasny', nazwa: 'Własny (test F04)' }),
      await tester.from('przepisy').update({ opis: 'Zmienione' }).eq('id', przepis.id),
      await tester.from('przepisy').delete().eq('id', przepis.id),
      await tester.from('skladniki_przepisu').update({ ilosc: 1 }).eq('przepis_id', przepis.id),
      await tester.from('skladniki_przepisu').insert({ ...skladniki[0], id: undefined }),
      await tester.from('przepisy_okazje').delete().eq('przepis_id', przepis.id),
      await tester.from('okazje').update({ slowa_kluczowe: ['x'] }).eq('id', okazje[0].okazja_id),
      await tester.from('rodzaje_skladnikow').update({ zamiennik_bezalkoholowy: 'X' }).like('klucz', MOJE),
      await tester.from('przepisy_wewn').update({ licencja_zdjecia: 'x' }).eq('przepis_id', przepis.id),
      await tester.rpc('zapisz_przepis', {
        p_id: przepis.id,
        p_przepis: { ...pola, opis: 'Zmienione' },
        p_skladniki: skladniki,
        p_okazje: [okazje[0].okazja_id],
      }),
    ];

    expect(proby.map((o) => o.error?.code)).toEqual(Array(proby.length).fill('42501'));
    expect(await stanMoich()).toEqual(przed);
  });

  it('nie dodaje, nie podmienia i nie usuwa obrazów w magazynie', async () => {
    const [przepis] = await mojePrzepisy();
    const obrazyTestera = tester.storage.from(KUBELEK_PRZEPISOW);
    const pobierz = async () =>
      zMagazynu(await admin.storage.from(KUBELEK_PRZEPISOW).download(przepis.zdjecie)).arrayBuffer();
    const przed = await pobierz();
    const { widok } = await przygotujObrazy((await obrazTestowy('#000000')).dane);

    const nowy = await obrazyTestera.upload(`${przepis.id}/obcy.webp`, widok, { contentType: 'image/webp' });
    const podmiana = await obrazyTestera.upload(przepis.zdjecie, widok, { contentType: 'image/webp', upsert: true });
    await obrazyTestera.remove([przepis.zdjecie]);

    expect(nowy.error).not.toBeNull();
    expect(podmiana.error).not.toBeNull();
    expect(Buffer.from(await pobierz())).toEqual(Buffer.from(przed));
    const pliki = zMagazynu(await admin.storage.from(KUBELEK_PRZEPISOW).list(przepis.id));
    expect(pliki).toHaveLength(2);
  });
});
