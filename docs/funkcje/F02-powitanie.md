# F02 · Powitanie i imię w profilu
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → poziom Wysoki — pierwszy zapis danych osobowych (imię) do bazy i reguła dostępu do profilu
**Zależy od:** F01 · **Źródło:** brief §5, W2, A2, DEC-2

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Profil), sekcja 7 (N1) · DESIGN.md: ekran powitalny, nawigacja · prototyp: `#start`

## Cel
Przy pierwszym wejściu użytkownik podaje imię; aplikacja wita go nim na E1 i pokazuje „Cześć, {imię}!” w nagłówku na każdym urządzeniu.

## Zachowanie
1. Po zalogowaniu bez profilu → E1 z nazwą VibeKoktajl, zdaniem o aplikacji i polem „Jak masz na imię?”, przycisk „Zaczynamy”.
2. Po zapisie → E1 w wersji „Cześć, {imię}!” z przyciskiem „Przejdź do barku” i „Zmień imię”.
3. Przy kolejnych logowaniach z istniejącym profilem → od razu E1 w wersji powitania (bez pytania).
4. W nagłówku pozostałych ekranów „Cześć, {imię}!”; pasek kroków ukryty na E1.

## Dane
Tworzy i zmienia Profil (imię) zalogowanego użytkownika. Profil czyta i zmienia tylko jego właściciel.

## Kryteria akceptacji
- F02-KA1 [test, ręcznie]: Gdy „tester_a” wpisze „Ania” i kliknie „Zaczynamy”, to widzi „Cześć, Ania!”, a po zalogowaniu na drugim urządzeniu imię jest takie samo.
- F02-KA2 [test]: Gdy pole jest puste lub zawiera same spacje, to profil nie jest zapisany, a przy polu jest komunikat; „  Ania  ” zapisuje się jako „Ania”.
- F02-KA3 [test]: Gdy imię ma 30 znaków, to jest zapisane; 31 znaków — odrzucone (także z pominięciem formularza).
- F02-KA4 [test]: Gdy „tester_b” spróbuje odczytać lub zmienić profil „tester_a”, także zapytaniem z pominięciem interfejsu, to baza odmawia (N1).
- F02-KA5 [ręcznie]: Gdy kliknę „Zmień imię” i zapiszę „Ola”, to nagłówek pokazuje „Cześć, Ola!”.

## Przypadki brzegowe i błędy
- Błąd zapisu: „Nie udało się zapisać imienia. Spróbuj ponownie”; wpisane imię zostaje w polu; powitanie dopiero po zapisie.
- Podwójne kliknięcie: jeden profil.
- Imię z emoji lub znakami spoza alfabetu: przyjmowane, jeśli mieści się w 30 znakach.

## Ochrona danych
P1. Imię nie trafia do logów, komunikatów błędów ani adresów URL. Testy na „tester_a” i „tester_b”.

## Poza zakresem tej karty
Logowanie (F01), usunięcie profilu (F14).

## Jak sprawdzić ręcznie
1. Zaloguj się jako nowe konto, podaj imię, przejdź do barku — imię w nagłówku.
2. Zaloguj się na telefonie — powitanie bez pytania o imię.
