# VibeKoktajl
Aplikacja dla osób planujących spotkanie: dobiera drinki do okazji na podstawie domowego barku, przelicza składniki na liczbę gości i podaje konkretne produkty premium i dyskontowe do kupienia.

## Wypróbuj
- Aplikacja: [uzupełnia: właściciel po publikacji]
- Konto testowe: rola użytkownik, na danych demonstracyjnych. Dane logowania są przekazywane poza repozytorium.
- Klikalny prototyp (bez logowania, dane fikcyjne): `prototyp/index.html` — otwórz dwukrotnym kliknięciem.

## Główna ścieżka
Użytkownik loguje się nickiem i hasłem → przy pierwszym wejściu podaje imię → sprawdza i uzupełnia barek → wybiera okazję lub opisuje sytuację, liczbę osób, smak, moc i opcjonalnie bazę → przegląda co najmniej 5 propozycji → porównuje produkty premium, dyskontowe i zamienniki, dopasowuje smak → wybiera drinka, dostaje listę zakupów, a po przygotowaniu odejmuje zużyte ilości z barku.

## Stan funkcji
| ID | Funkcja | Priorytet | Status | Weryfikacja |
|---|---|---|---|---|
| F00 | Fundament i zabezpieczenia | MVP-1 | do zrobienia | — |
| F15 | Treści startowe z researchu | MVP-1 | do zrobienia | — |
| F01 | Konto: rejestracja, logowanie, wylogowanie | MVP-1 | do zrobienia | — |
| F02 | Powitanie i imię w profilu | MVP-1 | do zrobienia | — |
| F03 | Katalog produktów: import i zdjęcia | MVP-1 | do zrobienia | — |
| F04 | Przepisy, okazje i zamienniki: import | MVP-1 | do zrobienia | — |
| F05 | Barek: przegląd i usuwanie | MVP-1 | do zrobienia | — |
| F06 | Dodawanie produktu do barku | MVP-1 | do zrobienia | — |
| F08 | Okazja i dobór propozycji | MVP-1 | do zrobienia | — |
| F09 | Propozycje z brakami i przeliczeniem | MVP-1 | do zrobienia | — |
| F10 | Szczegóły drinka: zakładki i przygotowanie | MVP-1 | do zrobienia | — |
| F12 | Wybór drinka i lista zakupów | MVP-1 | do zrobienia | — |
| F16 | Odejmowanie zużytych ilości z barku | MVP-2 | do zrobienia | — |
| F11 | Dopasowanie smaku i mocy | MVP-2 | do zrobienia | — |
| F07 | Szczegóły produktu | MVP-2 | do zrobienia | — |
| F13 | Instalacja jako PWA | MVP-2 | do zrobienia | — |
| F14 | Usunięcie konta i danych | MVP-2 | do zrobienia | — |

## Zmiany względem specyfikacji
- Brak.

## Znane ograniczenia
- Aplikacja działa tylko online.
- Brak samodzielnego resetu hasła (logowanie nickiem bez e-maila); zapomniane hasło zmienia właściciel aplikacji.
- Liczba testerów prototypu nie została zapisana; ścieżka nie była jeszcze testowana na działającej aplikacji.
- Licencje zdjęć i użycie nazw marek do sprawdzenia przed publikacją.

## Bezpieczeństwo i dane
- Poziom ochrony danych: P1
- Bramka prawdziwych danych: jeszcze nie
- Weryfikacja całego MVP: [uzupełnia: Faza C — link do docs/weryfikacja/MVP.md]

## Jak uruchomić lokalnie
[uzupełnia: F00 — kroki od pobrania repozytorium, skopiowania .env.example do .env i wpisania kluczy deweloperskich, przez załadowanie danych startowych, po uruchomienie aplikacji i testów]

## Dokumentacja
- Brief, prototyp i testy prototypu: docs/brief.md, prototyp/, docs/plan-testu.md, docs/wnioski-z-testow.md
- Wygląd: DESIGN.md (warianty porównawcze: design testy/)
- Specyfikacja i karty funkcji: docs/specyfikacja.md, docs/funkcje/
- Plan techniczny: docs/plan.md
- Raporty weryfikacji: docs/weryfikacja/
- Wnioski z pracy z agentem: sekcja „Wnioski” w docs/plan.md
