// F03 na projekcie deweloperskim: import zmyślonego katalogu (źródło zdjęć to atrapa) i N2.
// Test dotyka tylko rekordów z kluczem „test-f03-…” i usuwa je po sobie.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { magazynSupabase } from '../../skrypty/import/magazyn-supabase.ts';
import { KUBELEK_ZDJEC } from '../../skrypty/import/magazyn.ts';
import { przygotujObrazy } from '../../skrypty/import/obrazy.ts';
import { wykonajImport, zgodneZProbnym, type WynikImportu } from '../../skrypty/import/wykonaj.ts';
import { ile, planujImport, type PlanImportu } from '../../src/domena/import-katalogu.ts';
import { adresTechniczny } from '../../src/domena/konto.ts';
import { sciezkaMiniatury, sciezkaWidoku } from '../../src/domena/zdjecia-produktow.ts';
import { PRODUKTY_ZRODLA, katalogTestowy } from '../atrapy/katalog-importu.ts';
import { AtrapaZrodlaProduktow } from '../atrapy/zrodlo-produktow.ts';
import { administrator, bezBledu, daneStartowe, gosc, srodowisko } from './pomoc.ts';

const MOJE = 'test-f03-%';
const admin = administrator();
const magazyn = magazynSupabase(admin);
const pliki = katalogTestowy();

const mojeProdukty = async () =>
  bezBledu(await admin.from('produkty').select('*, produkty_wewn(*)').like('klucz', MOJE).order('klucz'));
const mojeRodzaje = async () =>
  bezBledu(await admin.from('rodzaje_skladnikow').select('*').like('klucz', MOJE).order('klucz'));

/** Jak bezBledu, ale dla magazynu plików, którego błędy mają inny kształt. */
function zMagazynu<T>(odpowiedz: { data: T; error: Error | null }): NonNullable<T> {
  if (odpowiedz.error) throw new Error('Błąd magazynu plików w teście');
  return odpowiedz.data as NonNullable<T>;
}

async function posprzataj() {
  bezBledu(
    await admin
      .from('rodzaje_skladnikow')
      .update({ produkt_premium_id: null, produkt_dyskont_id: null })
      .like('klucz', MOJE),
  );
  const produkty = bezBledu(await admin.from('produkty').select('id').like('klucz', MOJE));
  const pliki = produkty.flatMap(({ id }) => [sciezkaWidoku(id), sciezkaMiniatury(sciezkaWidoku(id))]);
  if (pliki.length > 0) zMagazynu(await admin.storage.from(KUBELEK_ZDJEC).remove(pliki));
  bezBledu(await admin.from('produkty').delete().like('klucz', MOJE));
  bezBledu(await admin.from('rodzaje_skladnikow').delete().like('klucz', MOJE));
}

async function importuj(): Promise<{ plan: PlanImportu; wynik: WynikImportu }> {
  const plan = planujImport(pliki, await magazyn.odczytaj());
  const wynik = await wykonajImport(plan, magazyn, {
    zrodlo: new AtrapaZrodlaProduktow(PRODUKTY_ZRODLA),
    przygotujObrazy,
    czekaj: async () => {},
  });
  return { plan, wynik };
}

let pierwszy: Awaited<ReturnType<typeof importuj>>;

beforeAll(async () => {
  await daneStartowe();
  await posprzataj();
  pierwszy = await importuj();
});

afterAll(async () => {
  await posprzataj();
});

describe('import katalogu do bazy', () => {
  it('F03-KA1: w bazie są dokładnie 3 rodzaje i 6 produktów, jak w przebiegu próbnym', async () => {
    const { plan, wynik } = pierwszy;
    expect([ile(plan.rodzaje, 'dodany'), ile(plan.produkty, 'dodany')]).toEqual([3, 6]);
    expect(wynik.bledyZapisu).toBe(0);
    expect(zgodneZProbnym(wynik)).toBe(true);
    // Przy niepowodzeniu komunikat testu pokazuje powód braku zdjęcia.
    expect(wynik.zapisaneZdjecia, JSON.stringify(wynik.bezZdjecia)).toBe(1);
    expect(await mojeRodzaje()).toHaveLength(3);
    expect(await mojeProdukty()).toHaveLength(6);

    const rum = (await mojeRodzaje()).find((r) => r.klucz === 'test-f03-rum');
    expect(rum.produkt_premium_id).not.toBeNull();
    expect(rum.produkt_dyskont_id).not.toBeNull();
  });

  it('F03-KA6 i KA5: kod z zerami jako tekst; produkt bez zdjęcia zapisany i wymieniony', async () => {
    const produkty = await mojeProdukty();
    const zeZdjeciem = produkty.find((p) => p.klucz === 'test-f03-rum-premium');
    expect(zeZdjeciem.produkty_wewn.kod_kreskowy).toBe('0080000099901');
    expect(zeZdjeciem.produkty_wewn.licencja_zdjecia).toContain('licencja testowa');
    expect(produkty.find((p) => p.klucz === 'test-f03-rum-dyskont').zdjecie).toBeNull();
    expect(pierwszy.wynik.bezZdjecia).toContainEqual({
      klucz: 'test-f03-rum-dyskont',
      powod: 'źródło nie ma zdjęcia',
    });
  });

  it('zdjęcie jest pod publicznym adresem w obu rozmiarach', async () => {
    const { zdjecie } = (await mojeProdukty()).find((p) => p.klucz === 'test-f03-rum-premium');
    for (const sciezka of [zdjecie, sciezkaMiniatury(zdjecie)]) {
      const odpowiedz = await fetch(admin.storage.from(KUBELEK_ZDJEC).getPublicUrl(sciezka).data.publicUrl);
      expect(odpowiedz.status).toBe(200);
      expect(odpowiedz.headers.get('content-type')).toBe('image/webp');
    }
  });

  it('F03-KA2: drugi import nie zmienia liczby rekordów ani ich treści', async () => {
    const przed = [await mojeRodzaje(), await mojeProdukty()];
    const { plan, wynik } = await importuj();
    expect([ile(plan.rodzaje, 'bez_zmian'), ile(plan.produkty, 'bez_zmian')]).toEqual([3, 6]);
    expect(zgodneZProbnym(wynik)).toBe(true);
    expect([await mojeRodzaje(), await mojeProdukty()]).toEqual(przed);
  });

  it('F03-KA3: produkt „poprawiony ręcznie” zostaje bez zmian', async () => {
    const produkt = (await mojeProdukty()).find((p) => p.klucz === 'test-f03-rum-bez-kodu');
    bezBledu(await admin.from('produkty').update({ opis: 'Opis właściciela.' }).eq('id', produkt.id));
    bezBledu(await admin.from('produkty_wewn').update({ poprawiony_recznie: true }).eq('produkt_id', produkt.id));

    const { wynik } = await importuj();

    const po = (await mojeProdukty()).find((p) => p.id === produkt.id);
    expect(po.opis).toBe('Opis właściciela.');
    expect(po.produkty_wewn.poprawiony_recznie).toBe(true);
    expect(wynik.produkty.find((p) => p.klucz === 'test-f03-rum-bez-kodu')?.powod).toBe('poprawiony ręcznie');
  });
});

describe('F03-KA4 (N2): tester_a nie zmienia katalogu', () => {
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

  it('czyta produkty, ale nie dodaje i nie zmienia ich zapytaniem z pominięciem interfejsu', async () => {
    const przed = await mojeProdukty();
    const [produkt] = przed;
    expect(bezBledu(await tester.from('produkty').select('id').eq('id', produkt.id))).toHaveLength(1);

    const { id: _id, produkty_wewn: _wewn, ...pola } = produkt;
    const dodanie = await tester.from('produkty').insert({ ...pola, klucz: 'test-f03-wlasny' });
    const zmiana = await tester.from('produkty').update({ opis: 'Zmienione' }).eq('id', produkt.id);
    const wewnetrzne = await tester
      .from('produkty_wewn')
      .update({ poprawiony_recznie: true })
      .eq('produkt_id', produkt.id);
    const rodzaj = await tester.from('rodzaje_skladnikow').update({ produkt_premium_id: null }).like('klucz', MOJE);

    expect([dodanie, zmiana, wewnetrzne, rodzaj].map((o) => o.error?.code)).toEqual(Array(4).fill('42501'));
    expect(await mojeProdukty()).toEqual(przed);
  });

  it('nie dodaje, nie podmienia i nie usuwa zdjęć w magazynie', async () => {
    const produkt = (await mojeProdukty()).find((p) => p.klucz === 'test-f03-rum-premium');
    const zdjecia = tester.storage.from(KUBELEK_ZDJEC);
    const pobierz = async () =>
      zMagazynu(await admin.storage.from(KUBELEK_ZDJEC).download(produkt.zdjecie)).arrayBuffer();
    const przed = await pobierz();
    const { widok } = await przygotujObrazy(await new AtrapaZrodlaProduktow().pobierzZdjecie('test'));

    const nowy = await zdjecia.upload(`${produkt.id}/obcy.webp`, widok, { contentType: 'image/webp' });
    const podmiana = await zdjecia.upload(produkt.zdjecie, widok, { contentType: 'image/webp', upsert: true });
    await zdjecia.remove([produkt.zdjecie]);

    expect(nowy.error).not.toBeNull();
    expect(podmiana.error).not.toBeNull();
    expect(Buffer.from(await pobierz())).toEqual(Buffer.from(przed));
    const pliki = zMagazynu(await admin.storage.from(KUBELEK_ZDJEC).list(produkt.id));
    expect(pliki.map((p) => p.name).sort()).toEqual(['160.webp', '480.webp']);
  });
});

// Na końcu, bo zmienia kody i zdjęcia próbnych produktów.
describe('poprawki po weryfikacji F03 na prawdziwej bazie', () => {
  const zamienione = katalogTestowy();
  const [a, b] = ['test-f03-rum-premium', 'test-f03-rum-dyskont'].map(
    (klucz) => zamienione.produkty.find((p) => p.klucz === klucz)!,
  );
  [a.kod_kreskowy, b.kod_kreskowy] = [b.kod_kreskowy, a.kod_kreskowy];
  [a.zdjecie, b.zdjecie] = [b.zdjecie, a.zdjecie];

  const importujZamienione = async () =>
    wykonajImport(planujImport(zamienione, await magazyn.odczytaj()), magazyn, {
      zrodlo: new AtrapaZrodlaProduktow(PRODUKTY_ZRODLA),
      przygotujObrazy,
      czekaj: async () => {},
    });
  const wedlugKlucza = async (klucz: unknown) => (await mojeProdukty()).find((p) => p.klucz === klucz);

  it('F03-Z1: zamiana kodów przechodzi, choć baza nie przyjmuje dwóch takich samych', async () => {
    const [przedA, przedB] = [await wedlugKlucza(a.klucz), await wedlugKlucza(b.klucz)];
    const wynik = await importujZamienione();

    expect(wynik.bledyZapisu, JSON.stringify(wynik.produkty.map((p) => p.powod))).toBe(0);
    const [poA, poB] = [await wedlugKlucza(a.klucz), await wedlugKlucza(b.klucz)];
    expect([poA.id, poA.produkty_wewn.kod_kreskowy, poA.zdjecie]).toEqual([przedA.id, a.kod_kreskowy, null]);
    expect([poB.id, poB.produkty_wewn.kod_kreskowy]).toEqual([przedB.id, b.kod_kreskowy]);
    expect(poB.zdjecie, JSON.stringify(wynik.bezZdjecia)).toBe(sciezkaWidoku(poB.id));
    const rum = (await mojeRodzaje()).find((r) => r.klucz === 'test-f03-rum');
    expect([rum.produkt_premium_id, rum.produkt_dyskont_id]).toEqual([przedA.id, przedB.id]);
  });

  it('F03-Z4: pliki po produkcie bez zdjęcia są wykrywane i kasowane', async () => {
    const { id } = await wedlugKlucza(a.klucz);
    const { widok } = await przygotujObrazy(await new AtrapaZrodlaProduktow().pobierzZdjecie('test'));
    await magazyn.zapiszPlik(sciezkaWidoku(id), widok);
    expect(planujImport(zamienione, await magazyn.odczytaj()).pozostalePliki).toContainEqual({
      klucz: a.klucz,
      idWBazie: id,
    });

    const wynik = await importujZamienione();

    expect(wynik.nieusunietePliki).toEqual([]);
    expect(zMagazynu(await admin.storage.from(KUBELEK_ZDJEC).list(id))).toEqual([]);
  });
});
