# F10 · Szczegóły drinka: zakładki i przygotowanie
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** średnia → poziom Średni — ekran z trzema widokami składników i zapisem ostatnio wybranej zakładki
**Zależy od:** F09 · **Źródło:** brief §5, DEC-5, DEC-10, DEC-11

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Przepis, Składnik przepisu, Rodzaj składnika, Produkt, Ustawienia drinka — pole „wersja produktów”) · DESIGN.md: chipy-zakładki, banner, lista · prototyp: `#drink/mojito`, funkcje `scale()`, `subsView()`, `shopList()`

## Cel
Użytkownik widzi, jakie konkretne produkty kupić w wersji premium i dyskontowej, jakie są zamienniki, ile czego potrzeba na podaną liczbę osób i jak przygotować drink.

## Zachowanie
1. E6: zdjęcie, nazwa, opis; banner „Do dokupienia na {N} osób: …” albo „Masz wszystkie składniki na {N} osób”.
2. „Składniki na {N} drinków” + link „zmień liczbę osób” (do E4).
3. Zakładki: „Produkty Premium” (domyślna przy pierwszym wejściu), „Produkty Dyskontowe”, „Zamienniki Produktów”.
   - Premium/Dyskontowe: przy każdym składniku ilość przeliczona na N (np. „360 ml”, „Ćwiartka limonki × 6”, poprawna odmiana: „4 łyżeczki”, „8 kropli”) i konkretny produkt z marką oraz miniaturą zdjęcia; w dyskontowej — sieć sklepów; brak odpowiednika → „Brak tańszego odpowiednika” i produkt premium.
   - Zamienniki: rodzaje z zamiennikami, z alkoholem i bez, z oznaczeniem „✓ masz” / „brakuje”; na dole zamiennik bezalkoholowy całego drinka.
4. „Przygotowanie”: kroki z przepisu.
5. Wybrana zakładka premium/dyskont zapisuje się w Ustawieniach drinka (DEC-10).
6. Przycisk „Wybieram ten drink” (F12); suwaki — F11.

## Dane
Czyta Przepis, Składniki, Rodzaje, Produkty, Pozycje w barku. Tworzy/zmienia Ustawienia drinka (pole „wersja produktów”) zalogowanego użytkownika.

## Kryteria akceptacji
- F10-KA1 [test]: Gdy N = 6, a przepis ma 60 ml rumu, to w obu zakładkach jest „360 ml”; przy 1000 ml i więcej — zapis w litrach („1,2 l”).
- F10-KA2 [ręcznie]: Gdy otworzę „Produkty Dyskontowe” w drinku z białym rumem, to widzę konkretny rum z marką i siecią sklepów.
- F10-KA3 [test]: Gdy rodzaj nie ma produktu dyskontowego, to w zakładce dyskontowej widzę „Brak tańszego odpowiednika” i produkt premium.
- F10-KA4 [test, ręcznie]: Gdy wybiorę „Produkty Dyskontowe”, wyloguję się i wrócę na innym urządzeniu, to drink otwiera się na tej zakładce.
- F10-KA5 [test]: Gdy „tester_b” spróbuje odczytać lub zmienić Ustawienia drinka „tester_a”, to baza odmawia (N1).
- F10-KA6 [test]: Gdy 1 łyżeczka × 4 osoby, to „4 łyżeczki”; 2 krople × 4 — „8 kropli”.

## Przypadki brzegowe i błędy
- Adres nieistniejącego przepisu: „Nie znaleziono drinka” i powrót do propozycji.
- Błąd zapisu zakładki: zakładka zmienia się na ekranie, zapis ponawiany przy następnej zmianie; bez komunikatu blokującego.
- Brak zdjęcia: grafika zastępcza.

## Ochrona danych
P1 — Ustawienia drinka tylko właściciela.

## Poza zakresem tej karty
Suwaki smaku i mocy (F11), wybór i lista zakupów (F12).

## Jak sprawdzić ręcznie
1. Otwórz drink na 6 osób, porównaj trzy zakładki.
2. Wybierz „Produkty Dyskontowe”, zaloguj się na telefonie — ta sama zakładka.
