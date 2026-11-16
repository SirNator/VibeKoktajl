# F01 · Konto: rejestracja, logowanie, wylogowanie
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → poziom Wysoki — wprowadza logowanie, pierwsze dane osobowe (nick) i reguły dostępu oparte na sesji
**Zależy od:** F00 · **Źródło:** DEC-2, DEC-7, A15, A17

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Konto), sekcja 7 (N1, zasady 4–6), sekcja 8 (logowanie nickiem — decyzja Fazy A), sekcja 12 (R6) · DESIGN.md: pola formularzy, przycisk główny, komunikaty · docs/plan.md: F01

## Cel
Użytkownik zakłada konto nickiem i hasłem, loguje się na dowolnym urządzeniu i widzi swoje dane; może się wylogować.

## Zachowanie
1. Niezalogowany widzi E0 z dwiema zakładkami: „Zaloguj się” i „Załóż konto”.
2. Rejestracja: nick, hasło, powtórzenie hasła; pod formularzem informacja „Zapamiętaj hasło — nie da się go odzyskać e-mailem” i link do informacji o danych (sekcja 7).
3. Po rejestracji lub logowaniu → E1 (F02).
4. W nagłówku link „Konto” → E8 z przyciskiem „Wyloguj się”; po wylogowaniu → E0.
5. Sesja trwa między wizytami na tym samym urządzeniu, dopóki użytkownik się nie wyloguje (czas według usługi).

## Dane
Tworzy Konto (nick; hasło przechowuje usługa logowania). Aplikacja nie zapisuje hasła ani jego skrótu. Tożsamość wyłącznie z sesji.

## Kryteria akceptacji
- F01-KA1 [test, ręcznie]: Gdy zarejestruję nick „nowy_tester” z hasłem 8-znakowym, to trafiam na E1, a po wylogowaniu i ponownym logowaniu tymi danymi — znowu jestem zalogowany.
- F01-KA2 [test]: Gdy nick ma 2 znaki, 21 znaków albo zawiera „ł” lub spację, to rejestracja jest odrzucona z komunikatem przy polu; 3 i 20 znaków są przyjmowane.
- F01-KA3 [test]: Gdy nick „Tester_A” jest zajęty jako „tester_a”, to widzę „Ten nick jest już zajęty”.
- F01-KA4 [test]: Gdy hasło ma 7 znaków albo powtórzenie się różni, to rejestracja jest odrzucona z komunikatem.
- F01-KA5 [test]: Gdy podam złe hasło, to widzę „Nieprawidłowy nick lub hasło” — bez informacji, która część jest zła.
- F01-KA6 [test]: Gdy niezalogowany otworzy adres E2, to trafia na E0, a baza nie zwraca żadnej pozycji barku.

## Przypadki brzegowe i błędy
- Brak sieci: „Brak połączenia z internetem. VibeKoktajl działa online.”; nick zostaje w polu, hasło jest czyszczone.
- Podwójne kliknięcie „Załóż konto”: powstaje jedno konto.
- Wiele nieudanych prób: komunikat i blokada według możliwości usługi (A17).
- Spacje na początku i końcu nicku są usuwane przed sprawdzeniem.

## Ochrona danych
P1. Nick i hasło nie trafiają do logów ani komunikatów błędów, adresów URL. Testy na kontach „tester_a”, „tester_b”.

## Poza zakresem tej karty
Imię (F02), usunięcie konta (F14), reset hasła (Później), logowanie przez Google/Apple.

## Jak sprawdzić ręcznie
1. Załóż konto na komputerze, wyloguj się, zaloguj na telefonie tym samym nickiem.
2. Spróbuj założyć konto z nickiem „tester_a” — widzisz komunikat o zajętym nicku.
3. Zaloguj się złym hasłem — widzisz ogólny komunikat.
