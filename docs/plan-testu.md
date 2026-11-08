# Plan testu — prototyp „VibeKoktajl”

## Założenia i kryteria
| Założenie | Scenariusz / ekran | Potwierdzone, gdy |
|---|---|---|
| Użytkownik bez podpowiedzi przejdzie całą ścieżkę barek → okazja → szczegóły drinka | S1–S2 | co najmniej 2 z 3 testerów dociera do szczegółów drinka bez pomocy |
| Ekran wyboru okazji/nastroju jest zrozumiały | S2, `#okazja` | mniej niż 2 z 3 testerów zatrzymuje się i prosi o wyjaśnienie |
| Tester zauważa brakujące składniki na kartach | S1, `#propozycje` | po zadaniu potrafi wskazać, czego mu brakuje |
| Tester znajduje i rozumie dopasowanie smaku/mocy i zamiennik | S4, `#drink` | samodzielnie zmienia suwak i rozumie propozycję zamiennika |
| Technologia: dane nie giną, lista reaguje na zmiany | S1, S3 | po dodaniu produktu/zmianie parametrów lista się zmienia; stan trzyma się między ekranami |

## Zadania dla testera
1. „Chcesz urządzić letni wieczór na tarasie. Sprawdź, co masz w domu, i dodaj tonik, który właśnie kupiłeś(-aś).”
2. „Wybierz drinka na ten wieczór dla kilku osób, tak żeby dokupić jak najmniej.”
3. „Planujesz wieczór filmowy ze Star Wars, będą chipsy, popcorn i deska serów. Znajdź coś, co do tego pasuje.”
4. „Ten drink jest dla Ciebie za kwaśny i za mocny. Zmień go tak, żeby bardziej Ci smakował, i zdecyduj, czy go robisz.”

## Pytania po teście
1. Co było dla Ciebie zrozumiałe od razu, a co wymagało zastanowienia?
2. Co Cię zaskoczyło?
3. Czego brakowało?
4. Czy wiedziałeś(-aś), jak wygląda koniec ścieżki i co się wtedy dzieje?
5. Czy skorzystałbyś(-abyś) z takiej aplikacji i w jakiej sytuacji?

## Jak prowadzić test
- Przed każdym testerem odśwież stronę (stan wraca do początkowego).
- Moderator nie podpowiada; obserwuje i notuje miejsca zawahania (czas, wypowiedzi, błędne kliknięcia).
- Uwagi o treściach przykładowych (receptury, nazwy) notuj osobno od uwag o obsłudze.
- Ekran `#mapa` służy tylko moderatorowi.

## Poza zakresem prototypu
- Logowanie.
- Zapisywanie barku, historii zużycia i ustawień drinka między sesjami.
- Druga ścieżka: komponowanie drinka „od razu”, bez planowania zakupów.
- „Dopasowanie do jedzenia” — przycisk widoczny, ale nieaktywny.
- Odejmowanie zużytych ilości z barku (przycisk „Wybieram ten drink” tylko kończy ścieżkę).
