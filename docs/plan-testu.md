# Plan testu — prototyp „VibeKoktajl” (runda 2, prototyp v6)

## Założenia i kryteria
| Założenie | Scenariusz / ekran | Potwierdzone, gdy |
|---|---|---|
| Użytkownik bez podpowiedzi przejdzie całą ścieżkę powitanie → barek → okazja → szczegóły drinka | zadania 1–3 | co najmniej 2 z 3 testerów dociera do szczegółów drinka bez pomocy |
| Użytkownik od razu znajduje sposób na dodanie produktu do barku | zadanie 1, `#barek` | tester bez wahania klika „Dodaj do barku” i dodaje produkt |
| Ekran Okazja w nowym układzie (okazja albo własny opis → szczegóły → baza) jest zrozumiały | zadania 2–3, `#okazja` | mniej niż 2 z 3 testerów zatrzymuje się i prosi o wyjaśnienie |
| Użytkownik rozumie, że ilości są przeliczone na liczbę osób, i widzi, czego dokupić | zadanie 2, `#propozycje`, `#drink` | po zadaniu tester potrafi powiedzieć, czego i ile musi dokupić |
| Użytkownik rozumie, że baza drinka jest opcjonalna, i potrafi wybrać alkohol z barku | zadanie 4 | tester wybiera nowo dodany alkohol jako bazę albo świadomie pomija pole |
| Tester znajduje i rozumie dopasowanie smaku/mocy i zamienniki | zadanie 5, `#drink` | samodzielnie zmienia suwak lub otwiera zakładkę „Zamienniki” i rozumie propozycję |
| Technologia: dane nie giną, lista reaguje na zmiany | wszystkie | po dodaniu produktu i zmianie liczby osób listy i ilości się zmieniają; stan trzyma się między ekranami |

## Zadania dla testera
1. „Otwórz aplikację i się przedstaw. Właśnie kupiłeś(-aś) ciemny rum — dopisz go do tego, co masz w domu.”
2. „W sobotę robisz letni wieczór na tarasie dla 6 osób. Znajdź drinka i sprawdź, co musisz dokupić i ile.”
3. „Planujesz wieczór filmowy ze Star Wars, będą chipsy, popcorn i deska serów. Znajdź coś, co do tego pasuje.”
4. „Chcesz wykorzystać rum, który właśnie kupiłeś(-aś). Znajdź drinka, w którym będzie główną bazą.”
5. „Ten drink jest dla Ciebie za kwaśny i za mocny. Zmień go tak, żeby bardziej Ci smakował, i zdecyduj, czy go robisz.”

## Pytania po teście
1. Co było dla Ciebie zrozumiałe od razu, a co wymagało zastanowienia?
2. Co Cię zaskoczyło?
3. Czego brakowało?
4. Czy ilości składników na Twoją liczbę gości były dla Ciebie jasne i przydatne?
5. Czy skorzystałbyś(-abyś) z takiej aplikacji i w jakiej sytuacji?

## Jak prowadzić test
- Przed każdym testerem odśwież stronę (stan wraca do początkowego, łącznie z imieniem).
- Moderator nie podpowiada; obserwuje i notuje miejsca zawahania (czas, wypowiedzi, błędne kliknięcia).
- Uwagi o treściach przykładowych (receptury, nazwy) notuj osobno od uwag o obsłudze.
- Wnioski zapisuj w `docs/wnioski-z-testow.md`, oddzielając obserwacje od interpretacji.
- Ekran `#mapa` służy tylko moderatorowi.

## Poza zakresem prototypu
- Logowanie i zapamiętywanie imienia między sesjami.
- Zapisywanie barku, historii zużycia i ustawień drinka między sesjami.
- Druga ścieżka: komponowanie drinka „od razu”, bez planowania zakupów.
- „Dopasowanie do jedzenia” — przycisk widoczny, ale nieaktywny.
- Odejmowanie zużytych ilości z barku (przycisk „Wybieram ten drink” tylko kończy ścieżkę).
- Różna liczba drinków na osobę (prototyp liczy 1 drink na osobę).
