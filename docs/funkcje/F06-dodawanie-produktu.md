# F06 · Dodawanie produktu do barku
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** średnia → poziom Średni — zapis pozycji z regułą dostępu z F05 i walidacją wartości z listy
**Zależy od:** F05 · **Źródło:** brief §5, W3, A18

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Pozycja w barku, Rodzaj składnika — jednostka), sekcja 11 (A18) · DESIGN.md: duży przycisk dodawania, pola, listy · prototyp: `#barek` (formularz po kliknięciu „Dodaj do barku”)

## Cel
Użytkownik dodaje produkt z listy, z pojemnością albo liczbą sztuk, bez wpisywania tekstu.

## Zachowanie
1. „+ Dodaj do barku” rozwija kartę z polami: kategoria → produkt (nazwa z marką) → pojemność (ml, lista wg kategorii) albo ilość (1–20 szt., „pęczek”, „worek” wg produktu).
2. Pole pojemności/ilości aktywne dopiero po wyborze produktu; domyślnie standardowa pojemność produktu albo 1 szt.
3. Produkty już w barku — wyszarzone z dopiskiem „(już w barku)”.
4. „Dodaj produkt” zapisuje (dla produktu w ml stan 100%; dla sztuk tylko liczba sztuk, DEC-16), zamyka kartę, podświetla nową pozycję ze znacznikiem „nowy”, komunikat „Dodano: {nazwa} ({pojemność})”. „Anuluj” zamyka bez zapisu.

## Dane
Tworzy Pozycję w barku: produkt, pojemność lub liczba sztuk; właściciela i datę nadaje aplikacja z sesji, stan = 100 dla produktu w ml, przy sztukach bez stanu (DEC-16).

## Kryteria akceptacji
- F06-KA1 [test, ręcznie]: Gdy wybiorę „Mocne alkohole” → „Ciemny rum …” → „1 l” i kliknę „Dodaj produkt”, to pozycja jest w barku z „1 l” i stanem 100%.
- F06-KA2 [test]: Gdy dodam limonki z ilością 6, to pozycja ma „6 szt.”; ilość 0 i 21 są odrzucane także z pominięciem formularza.
- F06-KA3 [test]: Gdy kliknę „Dodaj produkt” bez produktu, to widzę „Wybierz kategorię i produkt z listy” i nic nie jest zapisane.
- F06-KA4 [test]: Gdy spróbuję dodać produkt, który już mam (z pominięciem formularza), to baza odrzuca drugi zapis.
- F06-KA5 [test]: Gdy wyślę pojemność spoza listy kategorii (np. 650 ml dla mocnych alkoholi), to zapis jest odrzucony.
- F06-KA6 [test]: Gdy „tester_b” spróbuje dodać pozycję do barku „tester_a”, to baza odrzuca zapis (N1).

## Przypadki brzegowe i błędy
- Błąd zapisu: „Nie udało się dodać produktu. Spróbuj ponownie”; wybór zostaje w formularzu.
- Podwójne kliknięcie: jedna pozycja.
- Zmiana kategorii czyści wybór produktu i pojemności.

## Ochrona danych
P1. Testy na kontach testowych.

## Poza zakresem tej karty
Produkt spoza katalogu, skanowanie kodów (Później).

## Jak sprawdzić ręcznie
1. Dodaj ciemny rum 1 l i 6 limonek.
2. Spróbuj dodać ten sam rum — jest wyszarzony.
