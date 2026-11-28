# F07 · Szczegóły produktu
**Status:** do zrobienia · **Priorytet:** MVP-2 · **Złożoność:** niska → poziom Średni — ekran tylko do odczytu, oparty na danych z F03 i F05
**Zależy od:** F05 · **Źródło:** brief §5, DEC-11, A20

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Produkt, Pozycja w barku) · DESIGN.md: karta, znaczniki, „zdjęcia” · prototyp: `#produkt/gin1`

## Cel
Użytkownik poznaje charakter produktu z barku i widzi, do jakich drinków pasuje.

## Zachowanie
1. Z E2 kliknięcie produktu → E3: zdjęcie (bez podpisu, DEC-11; brak zdjęcia → grafika zastępcza), kategoria, nazwa z marką, rodzaj, opis, cechy smaku jako znaczniki, pojemność i stan z barku (produkty w ml) albo liczba sztuk (bez procentu, DEC-16), moc, pochodzenie.
2. „Pasuje do drinków”: przepisy, w których jest rodzaj tego produktu, jako linki do E6.
3. „← Wróć do barku”.

## Dane
Czyta Produkt, Pozycję w barku zalogowanego użytkownika i Przepisy (przez Składnik przepisu). Bez zapisu.

## Kryteria akceptacji
- F07-KA1 [ręcznie]: Gdy kliknę „Tanqueray London Dry Gin” w barku, to widzę jego zdjęcie, opis, cechy smaku, pojemność z mojego barku i listę drinków z ginem.
- F07-KA2 [test]: Gdy produkt nie ma zdjęcia, to widzę grafikę zastępczą, a nie pusty obszar ani błąd.
- F07-KA3 [test]: Gdy otworzę adres produktu, którego nie ma w katalogu, to widzę „Nie znaleziono produktu” i przycisk powrotu.
- F07-KA4 [test]: Gdy „tester_b” otworzy adres produktu z barku „tester_a”, to widzi dane katalogowe, ale „Stan w Twoim barku: nie masz tego produktu” (bez danych „tester_a”).
- F07-KA5 [ręcznie]: Gdy kliknę drink z listy „Pasuje do drinków”, to otwiera się E6.

## Przypadki brzegowe i błędy
- Produkt wycofany (A20): opis z oznaczeniem „wycofany”.
- Brak przepisów z tym rodzajem: „Brak w aktualnych przepisach”.
- Błąd wczytania: „Nie udało się wczytać produktu. Spróbuj ponownie” z przyciskiem ponowienia.

## Ochrona danych
P1 tylko dla stanu w barku (własne dane). Bez nicku w adresie URL.

## Poza zakresem tej karty
Edycja produktu, dodawanie z E3 (prototyp miał przycisk — w MVP dodawanie tylko z E2).

## Jak sprawdzić ręcznie
1. Otwórz 3 produkty z barku, w tym jeden bez zdjęcia.
2. Przejdź z produktu do pasującego drinka.
