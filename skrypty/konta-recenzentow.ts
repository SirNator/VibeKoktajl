// Polecenie: npm run konta:recenzentow
// Zakłada (albo odświeża) dwa konta dla recenzentów aplikacji z barkiem 20 produktów.
// Nicki i hasła bierze z pliku .env (RECENZENT_1_NICK, RECENZENT_1_HASLO, RECENZENT_2_NICK, RECENZENT_2_HASLO).
// Ponowne uruchomienie przywraca barek i kasuje imię, wybrany drink i ustawienia suwaków tych dwóch kont.
// Działa wyłącznie na projekcie deweloperskim (SRODOWISKO=dev). Nie wypisuje nicków ani haseł.
import { adresTechniczny } from '../src/domena/konto.ts';
import { ZMIENNE_SKRYPTOW } from '../src/domena/konfiguracja.ts';
import {
  BAREK_RECENZENTA,
  ZMIENNE_RECENZENTOW,
  ZNACZNIK_RECENZENTA,
  kontaRecenzentow,
} from './konta-recenzentow/dane.ts';
import { idProduktow, przygotujKonto } from './konto-demo/przygotuj.ts';
import { BladSkryptu, klient, wymagajSrodowiska } from './wspolne.ts';

try {
  const env = wymagajSrodowiska([...ZMIENNE_SKRYPTOW, ...ZMIENNE_RECENZENTOW]);
  const wynik = kontaRecenzentow(env);
  if (!wynik.ok) throw new BladSkryptu(`Popraw w pliku .env:\n- ${wynik.bledy.join('\n- ')}`);

  const admin = klient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY);
  const produkty = await idProduktow(admin, BAREK_RECENZENTA);

  for (const konto of wynik.konta) {
    const opis = `Konto recenzenta ${konto.numer}`;
    await przygotujKonto(
      admin,
      {
        email: adresTechniczny(konto.nick),
        haslo: konto.haslo,
        imie: null,
        barek: BAREK_RECENZENTA,
        znacznik: ZNACZNIK_RECENZENTA,
        opis,
      },
      produkty,
    );
    console.log(`${opis} gotowe: ${BAREK_RECENZENTA.length} produktów w barku.`);
  }
  console.log('Nicki i hasła są w pliku .env. Adres aplikacji: https://vibe-koktajl.vercel.app');
} catch (blad) {
  console.error(blad instanceof BladSkryptu ? blad.message : 'Nieoczekiwany błąd przygotowania kont recenzentów.');
  process.exitCode = 1;
}
