# F16 · Odejmowanie zużytych ilości z barku
**Status:** do zrobienia · **Priorytet:** MVP-2 · **Złożoność:** wysoka → poziom Wysoki — zmienia dane użytkownika w wielu pozycjach naraz, z przypadkami brzegowymi i ochroną przed podwójnym odjęciem
**Zależy od:** F12 · **Źródło:** brief §5, DEC-13, DEC-24, A14

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Pozycja w barku: stan, liczba sztuk; Wybór drinka: odjęto z barku), sekcja 7 (zasada 10), sekcja 11 (A14) · DESIGN.md: przycisk, banner · prototyp: `#koniec`

## Cel
Po przygotowaniu drinków użytkownik jednym kliknięciem zmniejsza stan produktów w barku o zużyte ilości.

## Zachowanie
1. Na E7 przycisk „Przygotowałem — odejmij z barku” (aktywny, gdy Wybór ma „odjęto z barku = nie”).
2. Kliknięcie pokazuje podsumowanie: lista „{produkt}: −{ilość} (stan {przed}% → {po}%)” dla produktów w ml, „{produkt}: −{ilość} ({przed} szt. → {po} szt.)” dla sztuk albo „{produkt}: −{ilość} (zużyty w całości — zniknie z barku)”, i przyciski „Odejmij” / „Anuluj”.
3. „Odejmij”: dla produktów w ml stan zmniejsza się o potrzebną ilość (z uwzględnieniem F11) proporcjonalnie do pojemności; przy kilku produktach tego rodzaju najpierw ten z niższym stanem; dla produktów na sztuki liczba sztuk zmniejsza się o potrzebną liczbę zaokrągloną w górę — tylko gdy składnik przepisu ma jednostkę „szt.”. Składnik liczony w barku w sztukach, a podany w przepisie w innej jednostce (np. cukier w łyżeczkach, kawa w ml), nie jest odejmowany (DEC-24).
4. Pozycja, której cała ilość zostaje zużyta (potrzeba ≥ ilość w pozycji), jest usuwana z barku (DEC-16); nie ma stanu 0% ani opisu „Skończył się”. Gdy po odjęciu zostaje choć odrobina, stan w ml nie jest niższy niż 1%, a liczba sztuk niższa niż 1.
5. Wybór dostaje „odjęto z barku = tak”; przycisk zmienia się na „Odjęto z barku ✓”; komunikat „Zaktualizowano barek”.

## Dane
Zmienia i usuwa Pozycje w barku (stan, liczba sztuk) oraz zmienia Wybór drinka (odjęto z barku) zalogowanego użytkownika — w całości albo wcale.

## Kryteria akceptacji
- F16-KA1 [test]: Gdy mam rum 700 ml ze stanem 100%, a zużyto 360 ml, to po odjęciu stan wynosi 49% (340/700 = 48,6%, zaokrąglone do najbliższego pełnego procenta).
- F16-KA2 [test]: Gdy mam 6 limonek, a przepis wymaga 0,25 szt. × 6 = 1,5, to po odjęciu zostają 4 sztuki.
- F16-KA3 [test]: Gdy potrzeba więcej niż mam (600 ml, mam 330 ml), to pozycja jest usunięta z barku, bez wartości ujemnych i bez stanu 0%.
- F16-KA4 [test]: Gdy kliknę „Odejmij” dwa razy albo ponownie po odświeżeniu, to ilości odejmują się tylko raz.
- F16-KA5 [test]: Gdy zapis jednej pozycji się nie uda, to żadna pozycja nie jest zmieniona, a Wybór ma „odjęto = nie”.
- F16-KA6 [test]: Gdy „tester_b” spróbuje odjąć ilości z barku „tester_a”, to baza odmawia (N1).
- F16-KA7 [test]: Gdy mam 2 limonki, a potrzeba 1,5 szt. (zaokrąglone w górę do 2), to pozycja znika z barku; gdy mam 6 limonek i potrzeba 2, to zostają 4 szt., bez paska i procentu.
- F16-KA8 [test]: Gdy mam rum 700 ml (stan 100%), a zużyto 698 ml, to pozycja zostaje ze stanem 1% (nie 0%); gdy zużyto 700 ml, to pozycja znika z barku.
- F16-KA9 [test]: Gdy mam 1 sztukę cukru, a przepis na 6 osób podaje cukier w łyżeczkach, to po odjęciu nadal mam 1 sztukę cukru (DEC-24).

## Przypadki brzegowe i błędy
- Składnik brakujący w barku: pomijany w odejmowaniu, wymieniony w podsumowaniu jako „nie było w barku”.
- Kilka pozycji tego samego rodzaju: najpierw zużywana jest ta z niższym stanem; pozycja opróżniona znika, pozostałe zostają.
- Błąd zapisu: „Nie udało się zaktualizować barku. Spróbuj ponownie”; nic się nie zmienia.
- „Anuluj”: brak zmian.

## Ochrona danych
P1 — zmienia tylko własny barek; operacja wyłącznie po kliknięciu użytkownika.

## Poza zakresem tej karty
Historia zużycia, cofnięcie odjęcia (Później), ręczna edycja stanu.

## Jak sprawdzić ręcznie
1. Wybierz drink na 6 osób, kliknij „Przygotowałem — odejmij z barku”, sprawdź podsumowanie i odejmij.
2. W barku sprawdź nowe stany; spróbuj odjąć ponownie — przycisk nieaktywny.
