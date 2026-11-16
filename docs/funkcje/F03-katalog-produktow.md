# F03 · Katalog produktów: import i zdjęcia
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → poziom Wysoki — łączy się z zewnętrzną bazą produktów, zapisuje pliki zdjęć i ma reguły chroniące ręczne poprawki
**Zależy od:** F00, F15 · **Źródło:** DEC-5, DEC-9, DEC-11, N2, N5

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Rodzaj składnika, Produkt), sekcja 7 (N2, N3, N5), sekcja 8 (decyzje Fazy A o źródłach), sekcja 12 (R3, R4) · docs/plan.md: F03 · treści z F15

## Cel
Skrypt importu wgrywa zaakceptowane treści F15 (rodzaje składników i produkty) do bazy i dociąga zdjęcia produktów ze źródła wskazanego w planie, tak żeby aplikacja pokazywała prawdziwe produkty z markami.

## Zachowanie
1. Właściciel uruchamia import jednym poleceniem lokalnie (na deweloperskiej bazie; na produkcji — sam, po bramce).
2. Najpierw przebieg próbny: raport — ile rodzajów i produktów zostanie dodanych, zmienionych, pominiętych i dlaczego; bez zapisu.
3. Po potwierdzeniu: zapis do bazy; dla produktów z kodem kreskowym pobranie zdjęcia ze źródła i zapis w magazynie aplikacji z licencją w polu „licencja zdjęcia”.
4. Raport końcowy: liczba rekordów w bazie zgodna z raportem próbnym.

## Dane
Tworzy i zmienia Rodzaj składnika i Produkt. Zapis tylko kluczem z pełnymi uprawnieniami w skrypcie po stronie właściciela (N2, N3). Użytkownicy tylko czytają.

## Kryteria akceptacji
- F03-KA1 [test]: Gdy zaimportuję plik z 3 rodzajami i 6 produktami (atrapa źródła), to w bazie jest dokładnie 3 i 6 rekordów, a raport próbny pokazał te same liczby.
- F03-KA2 [test]: Gdy uruchomię import drugi raz, to liczba rekordów się nie zmienia (rozpoznanie po kodzie kreskowym, bez kodu — po marce i nazwie).
- F03-KA3 [test]: Gdy produkt ma „poprawiony ręcznie = tak” i inny opis w pliku, to po imporcie opis w bazie się nie zmienia (N5).
- F03-KA4 [test]: Gdy zalogowany „tester_a” spróbuje dodać lub zmienić produkt zapytaniem z pominięciem interfejsu, to baza odmawia (N2).
- F03-KA5 [test]: Gdy źródło nie ma zdjęcia albo jest niedostępne, to produkt jest zapisany bez zdjęcia, a raport wymienia go na liście „bez zdjęcia”.
- F03-KA6 [test]: Gdy kod kreskowy zaczyna się od zera („0080…”), to w bazie jest zapisany z zerem.

## Przypadki brzegowe i błędy
- Wiersz bez wymaganego pola (marka, rodzaj): pominięty, opisany w raporcie; reszta importu działa.
- Rodzaj składnika wskazuje nieistniejący produkt premium: wiersz odrzucony z opisem.
- Błąd sieci przy zdjęciach: 2 ponowienia, potem produkt bez zdjęcia i wpis w raporcie; import nie przerywa się.
- Testy używają atrapy źródła — nie łączą się z prawdziwą bazą produktów.

## Ochrona danych
Nie dotyczy danych osobowych. Klucz z pełnymi uprawnieniami tylko w `.env` właściciela.

## Poza zakresem tej karty
Przepisy i okazje (F04); wyświetlanie produktów (F05–F07); ekran administratora.

## Jak sprawdzić ręcznie
1. Uruchom przebieg próbny i przeczytaj raport.
2. Uruchom import; w panelu Supabase sprawdź kilka produktów ze zdjęciem.
3. Uruchom import ponownie — liczby bez zmian.
