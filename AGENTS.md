# Zasady pracy w projekcie VibeKoktajl

## Gdzie co jest
- docs/specyfikacja.md — cel, zakres MVP, model danych (sekcja 6), ochrona danych (sekcja 7), decyzje (sekcja 11)
- docs/funkcje/ — karty funkcji; jedna karta to jedna sesja pracy (wyjątek: F15 w porcjach, DEC-19)
- docs/plan.md — plan techniczny, statusy funkcji, „Później”, „Następny krok”, „Wnioski” (powstaje w Fazie A)
- DESIGN.md — wygląd aplikacji (wersja 2)
- prototyp/index.html — wzór przepływu i wyglądu, nie baza kodu; „design testy/” — porzucone warianty, nie używać
- docs/brief.md, docs/wnioski-z-testow.md — materiały wejściowe
- README.md — stan projektu; aktualizujesz go po każdej karcie
- Pierwszeństwo: decyzje DEC > specyfikacja > karta > plan. Rozbieżność zgłaszasz właścicielowi projektu, nie rozstrzygasz jej po cichu.

## Sposób pracy
- Na start sesji: sprawdź git status i czy testy przechodzą. Czytasz ten plik, kartę funkcji, jej część w docs/plan.md i pliki, które zmieniasz. Całą specyfikację czytasz tylko wtedy, gdy wymaga tego karta.
- Zanim zaczniesz, podaj plan w 3–5 punktach. Buduj tylko to, co opisuje karta. Pomysły spoza karty zapisz w docs/plan.md, sekcja „Później”.
- Jeśli karta jest niejasna, sprzeczna z planem albo wymaga zmiany zakresu, zatrzymaj się i zapytaj. Specyfikacji i kart nie zmieniasz bez zgody właściciela projektu; proponujesz zmianę.
- Nie zmieniasz oczekiwanego wyniku istniejącego testu, żeby test przeszedł. Jeśli test jest błędny, zgłaszasz to.
- O wszystkim, co wychodzi poza ten folder (wysłanie kodu do GitHub, wdrożenie, zmiany w usługach i ich ustawieniach, środowisko produkcyjne, import na produkcję), decyduje właściciel projektu: proponujesz, wyjaśniasz skutek, czekasz na zgodę.
- Po skończeniu: uruchom testy, opisz, jak sprawdzić funkcję ręcznie, zaktualizuj status i „Następny krok” w docs/plan.md oraz tabelę „Stan funkcji” w README.md, zrób commit „F03: [nazwa]”.
- Wnioski z sesji zapisujesz jednym–dwoma zdaniami w sekcji „Wnioski” w docs/plan.md: gdy zapadła decyzja techniczna spoza specyfikacji, podejście zostało sprawdzone i odrzucone, wyszła pułapka albo przyczyna błędu wymagała kilku prób.
- Z właścicielem projektu rozmawiasz prostym językiem, jeden krok naraz: dokładne polecenie albo ścieżka kliknięć, co powinno się pojawić, co zrobić przy błędzie. Na koniec: co zmieniono, jak to sprawdzić, co dalej.
- Research w internecie (F15): każda informacja ma źródło; opisy własnymi słowami; zdjęcia tylko z jasną licencją; treści akceptuje właściciel.

## Ochrona danych — zasady bezwzględne (poziom P1)
- Tylko dane fikcyjne w pracy: konta „tester_a”, „tester_b” z danych startowych. Treści katalogu i przepisów są publiczne — to nie są dane osobowe.
- Tylko deweloperski projekt Supabase. Nie dostajesz kluczy produkcyjnych ani połączenia z bazą produkcyjną, także przez MCP.
- Klucze są w `.env` (w .gitignore); w repozytorium tylko `.env.example` bez wartości. Nie czytasz, nie wypisujesz i nie zmieniasz `.env`.
- Klucz Supabase z pełnymi uprawnieniami wyłącznie po stronie serwera i w skryptach importu; nigdy w kodzie przeglądarki. Row Level Security włączone dla każdej tabeli.
- Domyślnie brak dostępu: o tożsamości decyduje sesja logowania, nie dane z formularza czy adresu URL; uprawnienia sprawdza baza.
- Hasła obsługuje wyłącznie usługa logowania; aplikacja ich nie zapisuje.
- Bez nicku i imienia w logach, komunikatach błędów, adresach URL i nazwach plików.
- Prawdziwe dane użytkowników nie trafiają do rozmowy. Jeśli zobaczysz prawdziwe dane lub klucz — nie powtarzasz ich, informujesz właściciela, przy kluczu radzisz zmianę.
- Nic prawdziwego w repozytorium: żadnych eksportów bazy produkcyjnej ani kluczy.
- Odejmowanie z barku i usuwanie konta tylko po kliknięciu użytkownika. Testy nie łączą się z zewnętrznymi bazami produktów — używają atrap.
- Niezmienniki (sprawdzane przy każdej karcie):
  - N1: użytkownik nie widzi i nie zmienia profilu, barku, ustawień ani wyboru innego użytkownika;
  - N2: treści (produkty, rodzaje, przepisy, okazje) zmienia tylko właściciel treści — baza odrzuca zapis z konta użytkownika;
  - N3: klucz z pełnymi uprawnieniami nie występuje w kodzie przeglądarki;
  - N4: usunięcie konta usuwa trwale wszystkie dane użytkownika;
  - N5: ponowny import nie nadpisuje produktu „poprawiony ręcznie”.

## Język
- Interfejs: polski. Komentarze w kodzie: polski. Opisy commitów: polski.
