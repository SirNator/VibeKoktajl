# F16 · Odejmowanie zużytych ilości z barku
**Status:** do zrobienia · **Priorytet:** MVP-2 · **Złożoność:** wysoka → poziom Wysoki — zmienia dane użytkownika w wielu pozycjach naraz, z przypadkami brzegowymi i ochroną przed podwójnym odjęciem
**Zależy od:** F12 · **Źródło:** brief §5, DEC-13, A14

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Pozycja w barku: stan, liczba sztuk; Wybór drinka: odjęto z barku), sekcja 7 (zasada 10), sekcja 11 (A14) · DESIGN.md: przycisk, banner, stan „Skończył się” (propozycja w sekcji 9) · prototyp: `#koniec`

## Cel
Po przygotowaniu drinków użytkownik jednym kliknięciem zmniejsza stan produktów w barku o zużyte ilości.

## Zachowanie
1. Na E7 przycisk „Przygotowałem — odejmij z barku” (aktywny, gdy Wybór ma „odjęto z barku = nie”).
2. Kliknięcie pokazuje podsumowanie: lista „{produkt}: −{ilość} (stan {przed}% → {po}%)” i przyciski „Odejmij” / „Anuluj”.
3. „Odejmij”: dla produktów w ml stan zmniejsza się o potrzebną ilość (z uwzględnieniem F11) proporcjonalnie do pojemności; przy kilku produktach tego rodzaju najpierw ten z niższym stanem; dla produktów na sztuki liczba sztuk zmniejsza się o potrzebną liczbę zaokrągloną w górę.
4. Stan nie spada poniżej 0%; produkt z 0% zostaje w barku z opisem „Skończył się”.
5. Wybór dostaje „odjęto z barku = tak”; przycisk zmienia się na „Odjęto z barku ✓”; komunikat „Zaktualizowano barek”.

## Dane
Zmienia Pozycje w barku (stan, liczba sztuk) i Wybór drinka (odjęto z barku) zalogowanego użytkownika — w całości albo wcale.

## Kryteria akceptacji
- F16-KA1 [test]: Gdy mam rum 700 ml ze stanem 100%, a zużyto 360 ml, to po odjęciu stan wynosi 49% (340/700 = 48,6%, zaokrąglone do najbliższego pełnego procenta).
- F16-KA2 [test]: Gdy mam 6 limonek, a przepis wymaga 0,25 szt. × 6 = 1,5, to po odjęciu zostają 4 sztuki.
- F16-KA3 [test]: Gdy potrzeba więcej niż mam (600 ml, mam 330 ml), to stan = 0% i opis „Skończył się”, bez wartości ujemnych.
- F16-KA4 [test]: Gdy kliknę „Odejmij” dwa razy albo ponownie po odświeżeniu, to ilości odejmują się tylko raz.
- F16-KA5 [test]: Gdy zapis jednej pozycji się nie uda, to żadna pozycja nie jest zmieniona, a Wybór ma „odjęto = nie”.
- F16-KA6 [test]: Gdy „tester_b” spróbuje odjąć ilości z barku „tester_a”, to baza odmawia (N1).

## Przypadki brzegowe i błędy
- Składnik brakujący w barku: pomijany w odejmowaniu, wymieniony w podsumowaniu jako „nie było w barku”.
- Błąd zapisu: „Nie udało się zaktualizować barku. Spróbuj ponownie”; nic się nie zmienia.
- „Anuluj”: brak zmian.

## Ochrona danych
P1 — zmienia tylko własny barek; operacja wyłącznie po kliknięciu użytkownika.

## Poza zakresem tej karty
Historia zużycia, cofnięcie odjęcia (Później), ręczna edycja stanu.

## Jak sprawdzić ręcznie
1. Wybierz drink na 6 osób, kliknij „Przygotowałem — odejmij z barku”, sprawdź podsumowanie i odejmij.
2. W barku sprawdź nowe stany; spróbuj odjąć ponownie — przycisk nieaktywny.
