# F14 · Usunięcie konta i danych
**Status:** do zrobienia · **Priorytet:** MVP-2 · **Złożoność:** wysoka → poziom Wysoki — trwałe usunięcie danych osobowych z kilku encji i konta w usłudze logowania
**Zależy od:** F01, F05 · **Źródło:** sekcja 7 (P1, bramka prawdziwych danych), N4

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Konto, Profil, Pozycja w barku, Ustawienia drinka, Wybór drinka; „Usuwanie”), sekcja 7 (N4, bramka) · DESIGN.md: przycisk, komunikat błędu

## Cel
Użytkownik może sam trwale usunąć konto i wszystkie swoje dane; E8 pokazuje też, jakie dane aplikacja zbiera.

## Zachowanie
1. E8 „Konto”: nick, przycisk „Wyloguj się” (F01), sekcja „Twoje dane” (co zbieramy: nick, imię, barek, ustawienia drinków — i po co), sekcja „Źródła danych” (A16), przycisk „Usuń konto”.
2. „Usuń konto” → potwierdzenie: „Usuniemy Twoje konto, imię, barek i ustawienia. Tego nie da się cofnąć.” + wpisanie swojego nicku + „Usuń na zawsze”.
3. Po usunięciu: wylogowanie, E0 z komunikatem „Konto zostało usunięte”.

## Dane
Usuwa trwale Konto (w usłudze logowania), Profil, Pozycje w barku, Ustawienia drinka, Wybór drinka zalogowanego użytkownika — w całości albo wcale. Operacja wymagająca uprawnień usługi logowania działa po stronie serwera.

## Kryteria akceptacji
- F14-KA1 [test]: Gdy „tester_a” usunie konto, to w bazie nie ma żadnego rekordu Profilu, Pozycji w barku, Ustawień ani Wyboru z jego kontem, a logowanie nickiem „tester_a” się nie udaje (N4).
- F14-KA2 [test]: Gdy „tester_a” usunie konto, to dane „tester_b” są nienaruszone (liczba rekordów bez zmian).
- F14-KA3 [test]: Gdy wpisany nick w potwierdzeniu się nie zgadza, to przycisk „Usuń na zawsze” jest nieaktywny.
- F14-KA4 [test]: Gdy wywołam usunięcie dla innego konta z pominięciem interfejsu, to operacja jest odrzucona.
- F14-KA5 [test]: Gdy usunięcie konta w usłudze logowania się nie uda, to dane w bazie zostają, a użytkownik widzi „Nie udało się usunąć konta. Spróbuj ponownie”.
- F14-KA6 [ręcznie]: Gdy po usunięciu zarejestruję ten sam nick, to dostaję nowe, puste konto.

## Przypadki brzegowe i błędy
- Podwójne kliknięcie: jedna operacja.
- Brak sieci: komunikat, nic nie jest usuwane.
- Kopie zapasowe usługi: mogą przechowywać dane przez czas określony w warunkach usługi — do sprawdzenia i opisania w informacji o danych.

## Ochrona danych
P1 — operacja z kluczem o pełnych uprawnieniach tylko po stronie serwera; nick nie trafia do logów. Testy wyłącznie na kontach testowych.

## Poza zakresem tej karty
Eksport danych, okres karencji przed usunięciem.

## Jak sprawdzić ręcznie
1. Załóż konto testowe, dodaj produkty, usuń konto.
2. Spróbuj się zalogować — nie da się; w panelu Supabase brak rekordów tego konta.
