# F15 · Treści startowe z researchu
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → poziom Wysoki — research w internecie z oceną wiarygodności, licencji i poprawności danych o produktach i przepisach; od jakości zależy cała aplikacja
**Zależy od:** F00 (format plików z `docs/plan.md`) · **Źródło:** DEC-5, DEC-9, A12, brief §6

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Rodzaj składnika, Produkt, Przepis, Składnik przepisu, Okazja), sekcja 11 (A8, A12, A13), sekcja 11 (DEC-15: „martini” = wermut), sekcja 12 (Q7, R2, R3) · docs/brief.md §6 · prototyp: obiekt `DATA` w `prototyp/index.html` jako wzór kształtu (treści prototypu są fikcyjne — nie przenosić marek)

## Cel
Agent z właścicielem przygotowuje prawdziwe treści na start: rodzaje składników, produkty z markami (premium i dyskontowe z siecią sklepów), przepisy, okazje i zamienniki, każde ze źródłem. To nie jest kod aplikacji, tylko pliki danych wgrywane przez F03 i F04.

## Zachowanie
1. Agent proponuje listę przepisów (A12): popularne klasyki oraz min. 5 na bazie rumu, wermutu, prosecco, ginu i whisky; właściciel akceptuje listę przed researchem szczegółów.
2. Dla każdego przepisu: składniki z ilościami na 1 drink i rolą smakową (A8), kroki, sposób podania, okazje, profile smaku, moc, zamiennik bezalkoholowy — po polsku.
3. Dla każdego rodzaju składnika: produkt premium i, jeśli istnieje, dyskontowy z siecią sklepów; zamienniki z alkoholem i bez.
4. Dla każdego produktu: marka, nazwa, pojemność, moc, pochodzenie, opis, cechy smaku, kod kreskowy (jeśli dostępny), źródło informacji; propozycja źródła zdjęcia z licencją.
5. Okazje z prototypu ze słowami kluczowymi (A6); każda okazja ma min. 5 przepisów.
6. Plik `zrodla` z listą źródeł i licencji. Właściciel przegląda treści w porcjach i zatwierdza; agent zapisuje status akceptacji.

## Dane
Tworzy pliki treści w formacie i miejscu z `docs/plan.md`. Nie zawiera danych osobowych.

## Kryteria akceptacji
- F15-KA1 [test]: Gdy policzę przepisy, to jest ich co najmniej 40, w tym co najmniej 5 z każdą bazą: rum, wermut, prosecco, gin, whisky.
- F15-KA2 [test]: Gdy policzę przepisy dla każdej okazji, to każda ma co najmniej 5.
- F15-KA3 [test]: Gdy sprawdzę rodzaje składników użyte w przepisach, to każdy ma produkt premium; dyskontowy, jeśli jest, ma sieć sklepów.
- F15-KA4 [test]: Gdy sprawdzę produkty i przepisy, to każdy wiersz ma wypełnione źródło; kody kreskowe są tekstem.
- F15-KA5 [test]: Gdy sprawdzę ilości, to każdy składnik ma jednostkę z listy, a ilość jest liczbą (poza „do uzupełnienia”).
- F15-KA6 [ręcznie]: Gdy właściciel przejrzy treści, to każda porcja ma status „zaakceptowane” albo listę poprawek.

## Przypadki brzegowe i błędy
- Brak tańszego odpowiednika: pole puste, aplikacja pokaże „Brak tańszego odpowiednika”.
- Sprzeczne dane w źródłach (np. moc 37,5% vs 40%): agent podaje oba źródła i prosi właściciela o decyzję.
- Zdjęcie bez jasnej licencji: nie trafia do treści; produkt bez zdjęcia (grafika zastępcza).
- Pojemność niedostępna w sklepach: agent podaje najczęstszą.

## Ochrona danych
Nie dotyczy danych osobowych. Agent nie kopiuje treści chronionych prawem autorskim w całości (opisy własnymi słowami).

## Poza zakresem tej karty
Import do bazy (F03, F04); ceny; dostępność w konkretnych sklepach na dziś.

## Jak sprawdzić ręcznie
1. Otwórz pliki treści i sprawdź 5 losowych przepisów i 5 produktów ze źródłami.
2. Sprawdź, czy rum, wermut, prosecco, gin i whisky mają po co najmniej 5 przepisów.
