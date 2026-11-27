# F12 · Wybór drinka i lista zakupów
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** średnia → poziom Średni — zapis jednego rekordu wyboru i wyświetlenie listy z danych F09–F11
**Zależy od:** F10 · **Źródło:** brief §5, DEC-12, DEC-24, A19

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Wybór drinka), sekcja 11 (A14, A19) · DESIGN.md: karta, banner, przycisk główny · prototyp: `#koniec`

## Cel
Użytkownik wybiera jeden drink i dostaje listę rzeczy do kupienia w sklepie, z ilościami i konkretnymi produktami.

## Zachowanie
1. „Wybieram ten drink” na E6 zapisuje Wybór drinka (przepis, liczba osób, wersja produktów, data) i otwiera E7.
2. E7: „Wybrano: {nazwa}” i „{imię}, świetny wybór na {N} osób!”.
3. Lista „Do kupienia przed spotkaniem”: każdy brakujący lub niewystarczający składnik — ilość do dokupienia (potrzeba − dostępne, w ml lub sztukach), konkretny produkt z wybranej wersji (premium albo dyskont) z marką i siecią sklepów, sugerowana liczba butelek (zaokrąglenie w górę do pojemności standardowej). Składnik liczony w barku w sztukach, a podany w przepisie w innej jednostce (DEC-24), trafia na listę tylko wtedy, gdy w barku nie ma produktu tego rodzaju; zamiast ilości do dokupienia lista pokazuje wtedy ilość z przepisu jako informację (np. „potrzebujesz 6 łyżeczek”) i produkt, bez liczby opakowań; przy składniku „do uzupełnienia” — sam składnik i produkt (decyzja właściciela 27.11.2026, PA-14).
4. Brak braków: „Masz wszystko, co potrzeba”.
5. Przyciski: „Przygotowałem — odejmij z barku” (F16), „Wróć do propozycji”, „Do barku”.
6. Ponowne wejście na E7 (np. z innego urządzenia) pokazuje ostatni wybór (A19).

## Dane
Tworzy/zastępuje Wybór drinka zalogowanego użytkownika (jeden aktualny). Czyta dane jak F10–F11.

## Kryteria akceptacji
- F12-KA1 [test]: Gdy wybiorę drink na 6 osób, gdzie potrzeba 600 ml ginger beer, a mam 330 ml, to lista pokazuje „ginger beer: dokup 270 ml — {produkt} 330 ml × 1”.
- F12-KA2 [test]: Gdy potrzeba 360 ml rumu, a nie mam rumu, to lista pokazuje 360 ml i 1 butelkę 700 ml wybranej wersji.
- F12-KA3 [test]: Gdy wybrana wersja to „dyskont”, to produkty na liście są dyskontowe z siecią sklepów (lub premium, gdy brak odpowiednika).
- F12-KA4 [test]: Gdy wybiorę drugi drink, to istnieje tylko jeden Wybór drinka dla konta (nowy zastąpił stary).
- F12-KA5 [test]: Gdy „tester_b” spróbuje odczytać Wybór „tester_a”, to baza odmawia (N1).
- F12-KA6 [ręcznie]: Gdy niczego nie brakuje, to widzę „Masz wszystko, co potrzeba”.
- F12-KA7 [test]: Gdy przepis podaje kawę w ml, a w barku jest 1 sztuka kawy, to kawy nie ma na liście zakupów — niezależnie od liczby osób (DEC-24).

## Przypadki brzegowe i błędy
- Błąd zapisu wyboru: „Nie udało się zapisać wyboru. Spróbuj ponownie”; zostaję na E6.
- Podwójne kliknięcie: jeden zapis.
- Wejście na E7 bez wyboru: „Nie wybrano jeszcze drinka” i przycisk do propozycji.

## Ochrona danych
P1 — Wybór tylko właściciela; imię nie trafia do logów.

## Poza zakresem tej karty
Odejmowanie z barku (F16), kilka drinków naraz, wysyłka listy (Później).

## Jak sprawdzić ręcznie
1. Wybierz drink na 6 osób w wersji dyskontowej — lista z sieciami sklepów.
2. Otwórz E7 na telefonie — ten sam wybór.
