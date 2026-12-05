// Polecenie: npm run demo:konto
// Zakłada (albo odświeża) fikcyjne konto do nagrywania filmu i odtwarza jego barek od zera.
// Można uruchamiać wiele razy: po nagraniu, w którym coś usunięto albo odjęto z barku, wraca stan wyjściowy.
// Działa wyłącznie na projekcie deweloperskim (SRODOWISKO=dev). Dotyka tylko konta demo.
import { adresTechniczny } from '../src/domena/konto.ts';
import { ZMIENNE_SKRYPTOW } from '../src/domena/konfiguracja.ts';
import { KONTO_DEMO, ZMIENNA_HASLA_DEMO } from './konto-demo/dane.ts';
import { idProduktow, przygotujKonto } from './konto-demo/przygotuj.ts';
import { BladSkryptu, klient, wymagajSrodowiska } from './wspolne.ts';

try {
  const env = wymagajSrodowiska([...ZMIENNE_SKRYPTOW, ZMIENNA_HASLA_DEMO]);
  const haslo = env[ZMIENNA_HASLA_DEMO];
  if (haslo.length < 8) {
    throw new BladSkryptu(`Hasło w ${ZMIENNA_HASLA_DEMO} musi mieć co najmniej 8 znaków.`);
  }
  const admin = klient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY);

  const produkty = await idProduktow(admin, KONTO_DEMO.barek);
  await przygotujKonto(
    admin,
    {
      email: adresTechniczny(KONTO_DEMO.nick),
      haslo,
      imie: KONTO_DEMO.imie,
      barek: KONTO_DEMO.barek,
      opis: 'Konto demo',
    },
    produkty,
  );

  console.log(`Konto demo gotowe: nick ${KONTO_DEMO.nick}, ${KONTO_DEMO.barek.length} produktów w barku. Hasło jest w ${ZMIENNA_HASLA_DEMO} w pliku .env.`);
} catch (blad) {
  console.error(blad instanceof BladSkryptu ? blad.message : 'Nieoczekiwany błąd przygotowania konta demo.');
  process.exitCode = 1;
}
