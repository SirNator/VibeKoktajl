# F05 · Barek: przegląd i usuwanie
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → poziom Wysoki — pierwsze dane użytkownika w bazie z regułą „tylko właściciel”, test dwóch kont
**Zależy od:** F01, F03 · **Źródło:** brief §5, DEC-2, A11, A20

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Pozycja w barku, Produkt), sekcja 7 (N1, lista kontrolna) · DESIGN.md: karta, lista, pasek stanu, znaczniki · prototyp: `#barek`

## Cel
Zalogowany użytkownik widzi swój barek z prawdziwymi produktami, pogrupowany w kategorie, na każdym urządzeniu, i może usuwać produkty.

## Zachowanie
1. E2: nagłówek „{imię}, to Twój barek”, przycisk „+ Dodaj do barku” (działanie w F06), karty kategorii: mocne alkohole, wino, piwo, inne.
2. Pozycja: nazwa z marką (np. „Gin Lubuski”), rodzaj, pojemność („700 ml”, „1 l”) z paskiem stanu i procentem albo sztuki („6 szt.”, „1 pęczek”) bez paska i bez procentu (DEC-16), link „Szczegóły →” (F07), przycisk „✕”.
3. Stan produktu w ml poniżej 40% — pasek w kolorze ostrzeżenia. Produkt zużyty w całości znika z barku (F16, DEC-16), więc nie ma stanu 0% ani opisu „Skończył się”.
4. „✕” usuwa pozycję bez potwierdzenia, komunikat „Usunięto: …”.
5. Przycisk „Dalej: wybierz okazję →”.

## Dane
Czyta Pozycje w barku zalogowanego użytkownika z danymi Produktu; usuwa jego pozycję. Odczyt i usunięcie tylko własnych pozycji (N1).

## Kryteria akceptacji
- F05-KA1 [test, ręcznie]: Gdy „tester_a” ma 5 pozycji w 3 kategoriach, to E2 pokazuje 3 karty kategorii i 5 pozycji: produkty w ml z pojemnością i stanem, produkty na sztuki z liczbą sztuk.
- F05-KA2 [test]: Gdy „tester_b” otworzy E2, to nie widzi żadnej pozycji „tester_a”; zapytanie „tester_b” o pozycje „tester_a” z pominięciem interfejsu zwraca pusty wynik (N1).
- F05-KA3 [test]: Gdy „tester_b” spróbuje usunąć pozycję „tester_a” z pominięciem interfejsu, to baza odmawia, a pozycja istnieje.
- F05-KA4 [test, ręcznie]: Gdy usunę pozycję na komputerze, to po odświeżeniu telefonu jej nie ma.
- F05-KA5 [ręcznie]: Gdy barek jest pusty, to widzę „Nie masz jeszcze produktów” i wskazówkę, by kliknąć „Dodaj do barku”.
- F05-KA6 [test]: Gdy produkt w ml ma stan 39%, to pasek ma kolor ostrzeżenia; przy 40% — zwykły.
- F05-KA7 [test]: Gdy produkt jest liczony w sztukach (6 limonek), to widzę „6 szt.” bez paska stanu i bez procentu.

## Przypadki brzegowe i błędy
- Błąd usuwania: „Nie udało się usunąć produktu. Spróbuj ponownie”; pozycja zostaje na liście; komunikat „Usunięto” dopiero po zapisie.
- Produkt wycofany z katalogu (A20): pozycja z oznaczeniem „wycofany”.
- Podwójne kliknięcie „✕”: jedno usunięcie, bez błędu.

## Ochrona danych
P1. Testy na „tester_a” i „tester_b”; bez nicku i imienia w logach.

## Poza zakresem tej karty
Dodawanie (F06), szczegóły produktu (F07), zmiana stanu ręcznie (Później), odejmowanie (F16).

## Jak sprawdzić ręcznie
1. Zaloguj się jako „tester_a” — widzisz barek w kategoriach.
2. Usuń produkt, odśwież na drugim urządzeniu.
3. Zaloguj się jako „tester_b” — inny barek.
