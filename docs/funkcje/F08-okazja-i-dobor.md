# F08 · Okazja i dobór propozycji
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → poziom Wysoki — logika doboru z wieloma kryteriami, regułą słów kluczowych, minimum 5 wyników i przypadkami brzegowymi
**Zależy od:** F04, F05 · **Źródło:** brief §5, W1, W5, DEC-12, A3, A6, A7, A13

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Przepis, Składnik przepisu, Okazja, Pozycja w barku), sekcja 11 (A3, A6, A7, A13) · DESIGN.md: chipy, licznik osób, sekcje formularza, znacznik „opcjonalnie” · prototyp: `#okazja`, funkcja `match()`

## Cel
Użytkownik wybiera okazję lub opisuje sytuację, liczbę osób, smak, moc i opcjonalnie bazę z barku, a aplikacja dobiera co najmniej 5 propozycji.

## Zachowanie
1. E4, sekcja „1. Okazja”: chipy okazji z bazy (w kolejności) i pole „…albo opisz sytuację własnymi słowami” (do 300 znaków).
2. „2. Szczegóły”: licznik osób 1–10 (domyślnie 1), profil smaku (lista, „Dowolny”), moc (chipy z opisami poziomów), nieaktywny przycisk „Dopasowanie do jedzenia” → komunikat „Ta funkcja będzie dostępna później”.
3. „3. Baza drinka” ze znacznikiem „opcjonalnie”: lista alkoholi z barku użytkownika (rodzaj z „alkohol = tak”) z liczbą pasujących przepisów; „Bez bazy — dobierz za mnie”.
4. „Pokaż propozycje drinków” → stan ładowania → E5 (F09).
5. Dobór: okazja (wybrana albo rozpoznana ze słów kluczowych opisu), smak, moc i baza zawężają listę; sortowanie: najpierw najmniej brakujących składników, potem popularne. Gdy wyników < 5: uzupełnienie najbliższymi, oznaczonymi „Podobne” (A13); baza zawsze obowiązuje.
6. Wybory zostają w pamięci podczas przechodzenia między ekranami.

## Dane
Czyta Okazje, Przepisy, Składniki przepisu, Pozycje w barku zalogowanego użytkownika. Bez zapisu.

## Kryteria akceptacji
- F08-KA1 [test]: Gdy wybiorę „Letni wieczór” i nic więcej, to dobór zwraca co najmniej 5 przepisów, wszystkie z tą okazją.
- F08-KA2 [test]: Gdy wpiszę „wieczór filmowy, popcorn” bez okazji, to dobór działa jak dla „Wieczór filmowy”; gdy opis nie zawiera żadnego słowa kluczowego, to wyniki pasują do pozostałych kryteriów, a E5 pokazuje „Nie rozpoznaliśmy okazji z opisu” (A7).
- F08-KA3 [test]: Gdy kryteria dają 2 dokładne trafienia, to wynik ma co najmniej 5 pozycji, z czego 3 oznaczone „Podobne”, a dokładne są na górze.
- F08-KA4 [test]: Gdy wybiorę bazę „Ciemny rum” z barku, to każdy wynik zawiera ciemny rum; gdy dla bazy są 2 przepisy, to wynik ma 2 pozycje i informację „Dla tej bazy mamy tylko 2 przepisy”.
- F08-KA5 [test]: Gdy usunę z barku alkohol wybrany jako baza, to baza wraca do „Bez bazy” (W1).
- F08-KA6 [test]: Gdy nie wybiorę okazji, opisu, smaku ani bazy, to widzę „Wybierz okazję albo opisz sytuację własnymi słowami (sekcja 1)” nad przyciskiem, a dobór się nie uruchamia.
- F08-KA7 [test]: Gdy licznik osób = 1, to „−” jest nieaktywny; = 10 — „+” nieaktywny.

## Przypadki brzegowe i błędy
- Opis z wieloma słowami kluczowymi różnych okazji: wybór okazji z największą liczbą trafień, przy remisie — pierwsza wg kolejności.
- Pusty barek: baza niedostępna z komunikatem „Nie masz alkoholi w barku”; dobór działa, wszystkie składniki „brakuje”.
- Błąd wczytania danych: „Nie udało się dobrać drinków. Spróbuj ponownie”, wybory zostają.

## Ochrona danych
P1 — czyta tylko barek zalogowanego. Treść opisu nie trafia do logów.

## Poza zakresem tej karty
Wyświetlanie kart (F09), dopasowanie do jedzenia, AI.

## Jak sprawdzić ręcznie
1. Wybierz „Letni wieczór” — co najmniej 5 propozycji.
2. Opisz „wieczór filmowy ze Star Wars” — propozycje filmowe.
3. Dodaj ciemny rum, wybierz go jako bazę.
