# F09 · Propozycje z brakami i przeliczeniem
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** średnia → poziom Średni — wyświetlanie wyników F08 z obliczeniem braków względem stanu barku
**Zależy od:** F08 · **Źródło:** brief §5, W4, DEC-12, DEC-24, A3

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Pozycja w barku: pojemność, stan; Składnik przepisu) · DESIGN.md: karta drinka, znaczniki, komunikat · prototyp: `#propozycje`, funkcje `status()`, `need()`, `avail()`

## Cel
Użytkownik widzi co najmniej 5 kart drinków i od razu wie, czego brakuje albo czego jest za mało na podaną liczbę osób.

## Zachowanie
1. E5: nagłówek „Propozycje dla Ciebie”, linia kryteriów (okazja, opis, liczba osób, smak, moc, baza).
2. Karta: zdjęcie (brak → grafika), nazwa, opis, „Podanie: …”, znaczniki składników: „✓ {rodzaj}”, „za mało: {rodzaj}”, „brakuje: {rodzaj}”; znacznik „Podobne” przy uzupełnieniach (A13); podsumowanie „Do dokupienia na {N} osób: {k} składniki” albo „Masz wszystko na {N} osób”; przycisk „Zobacz szczegóły”.
3. Obliczenie: potrzeba = ilość ml na 1 drink × liczba osób; dostępne = suma (pojemność × stan%) pozycji tego rodzaju w barku; „za mało”, gdy potrzeba > dostępne; produkty na sztuki: gdy przepis podaje je w „szt.” — „za mało”, gdy potrzeba (ilość na 1 drink × liczba osób) > liczba sztuk w barku; gdy w innej jednostce (np. cukier w łyżeczkach, kawa w ml) — „✓”, jeśli są w barku, bez „za mało” (DEC-24; decyzja właściciela 27.11.2026, PA-16).
4. Bez wyników z F08 (wejście bezpośrednie): „Nie wybrano jeszcze okazji” z przyciskiem do E4.

## Dane
Czyta wynik F08, Pozycje w barku, Składniki przepisu. Bez zapisu.

## Kryteria akceptacji
- F09-KA1 [test]: Gdy na 6 osób potrzeba 600 ml ginger beer, a w barku jest butelka 330 ml ze stanem 100%, to składnik ma „za mało”.
- F09-KA2 [test]: Gdy potrzeba 200 ml ginu, a w barku jest 700 ml × 35% = 245 ml, to składnik ma „✓”; przy 5 osobach (250 ml) — „za mało”.
- F09-KA3 [test]: Gdy mam dwa produkty tego samego rodzaju (dwa giny), to dostępne ml to suma obu.
- F09-KA4 [ręcznie]: Gdy dobór zwrócił 5 wyników, to widzę 5 kart w kolejności z F08, karty „Podobne” na końcu.
- F09-KA5 [test]: Gdy w barku nie ma pozycji tego rodzaju (np. została zużyta w całości i zniknęła z barku, DEC-16), to składnik ma „brakuje”.
- F09-KA6 [test]: Gdy na 6 osób przepis podaje cukier w łyżeczkach, a w barku jest 1 sztuka cukru, to składnik ma „✓”; bez cukru w barku — „brakuje” (DEC-24).

## Przypadki brzegowe i błędy
- Składnik „do uzupełnienia”: liczony jak sztuki (jest / brakuje).
- Brak zdjęcia: grafika zastępcza.
- Wczytywanie trwa dłużej niż 1 s: widoczny stan ładowania.

## Ochrona danych
P1 — tylko własny barek.

## Poza zakresem tej karty
Szczegóły drinka (F10), konkretne produkty do kupienia (F10, F12).

## Jak sprawdzić ręcznie
1. Ustaw 6 osób i okazję z drinkiem z ginger beer — widzisz „za mało”.
2. Zmień na 1 osobę — znacznik zmienia się na „✓”.
