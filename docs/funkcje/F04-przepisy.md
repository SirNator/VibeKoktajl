# F04 · Przepisy, okazje i zamienniki: import
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** średnia → poziom Średni — import treści bez danych osobowych, oparty na mechanizmie z F03
**Zależy od:** F03 · **Źródło:** brief §6, DEC-9, A6, A8, A12

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Przepis, Składnik przepisu, Okazja, Rodzaj składnika — zamienniki), sekcja 7 (N2) · docs/plan.md: F04 · treści z F15 · kod importu z F03

## Cel
Zaakceptowane przepisy, okazje i zamienniki z F15 trafiają do bazy tym samym mechanizmem co katalog (przebieg próbny, raport, bez duplikatów).

## Zachowanie
1. Import przepisów, składników przepisów, okazji ze słowami kluczowymi i zamienników rodzajów składników.
2. Przebieg próbny z raportem, potem zapis; zdjęcia przepisów według decyzji z Q7.

## Dane
Tworzy i zmienia Przepis, Składnik przepisu, Okazja oraz pola zamienników w Rodzaju składnika. Zapis tylko kluczem z pełnymi uprawnieniami (N2).

## Kryteria akceptacji
- F04-KA1 [test]: Gdy zaimportuję 2 przepisy z 4 i 5 składnikami, to w bazie są 2 przepisy i 9 składników z rolami smakowymi.
- F04-KA2 [test]: Gdy składnik przepisu wskazuje nieistniejący rodzaj składnika, to przepis jest odrzucony w raporcie, a pozostałe są zapisane.
- F04-KA3 [test]: Gdy uruchomię import drugi raz, to nie ma duplikatów (rozpoznanie po nazwie przepisu i okazji).
- F04-KA4 [test]: Gdy po imporcie pełnych treści policzę przepisy, to wynik spełnia F15-KA1 i F15-KA2.
- F04-KA5 [test]: Gdy „tester_a” spróbuje zmienić przepis z pominięciem interfejsu, to baza odmawia (N2).

## Przypadki brzegowe i błędy
- Ilość „do uzupełnienia” bez liczby: przyjęta.
- Przepis bez okazji: odrzucony w raporcie.
- Ułamki (0,25 szt.) zapisane bez zaokrąglenia.

## Ochrona danych
Nie dotyczy danych osobowych.

## Poza zakresem tej karty
Dobór propozycji (F08), wyświetlanie (F09, F10).

## Jak sprawdzić ręcznie
1. Uruchom import próbny i pełny.
2. W panelu Supabase sprawdź, że Mojito ma składniki z rolami (rum: baza, limonka: kwaśny, cukier: słodki).
