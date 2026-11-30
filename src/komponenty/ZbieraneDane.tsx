// Jakie dane zbiera aplikacja i co z nimi dzieje się po usunięciu konta (specyfikacja,
// sekcja 7; karta F14). Ten sam tekst widać na ekranie „Informacja o danych” i na koncie.

export function ZbieraneDane() {
  return (
    <>
      <p>VibeKoktajl zbiera tylko to, czego potrzebuje do działania. Nie prosi o e-mail ani datę urodzenia.</p>
      <ul>
        <li>Nick i hasło — żeby się zalogować. Hasło przechowuje usługa logowania; aplikacja go nie zapisuje.</li>
        <li>Imię — żeby Cię przywitać.</li>
        <li>Barek, ustawienia drinków i wybrany drink — żeby aplikacja mogła dobierać drinki.</li>
      </ul>
      <p>
        Dane przechowuje usługa bazy danych i logowania Supabase na serwerach w Unii Europejskiej (Frankfurt). W
        aplikacji widzisz je tylko Ty; ma do nich dostęp także właściciel aplikacji w panelu tej usługi. W
        aplikacji są przechowywane do usunięcia konta.
      </p>
      <p>
        Stronę aplikacji udostępnia firma Vercel. Gdy korzystasz z aplikacji, przetwarza ona Twój adres IP i dane
        zapytań, na przykład adres otwieranej strony i rodzaj przeglądarki. Dzienniki działania aplikacji
        przechowuje w obecnym planie przez godzinę; inne zapisy może trzymać dłużej, według własnych zasad.
        Supabase, Vercel i ich podwykonawcy działają także poza Unią Europejską, głównie w Stanach Zjednoczonych.
      </p>
      <p>
        Przycisk „Usuń konto” (ekran „Konto”) usuwa trwale konto, imię, barek, ustawienia drinków i wybrany
        drink. W dziennikach usługi Supabase może zostać zapis zdarzeń konta razem z nickiem, a w kopiach
        zapasowych, jeśli są włączone, także pozostałe dane — przez czas określony przez tę usługę i jej ustawienia.
        Zapisy w dziennikach Vercel znikają według zasad tej usługi.
      </p>
    </>
  );
}
