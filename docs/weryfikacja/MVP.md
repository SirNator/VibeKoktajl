# Weryfikacja całego MVP · VibeKoktajl
Faza C (DEC-20, specyfikacja §13) · 28.11.2026 · sprawdzany stan `3d52f3e` (równy `origin/main`; ostatnia zmiana aplikacji i wdrożenia: `9d732cc`) · osobna sesja · kod, testy, treści, struktura bazy i ustawienia usług nie były zmieniane

**Uzupełnienie z 28.11.2026, po raporcie:** właściciel sprawdził ręcznie F13-KA3 i KA4 na iPhonie, bez uwag. To jego sprawdzenie, nie moje; wiem o nim z przekazu innej sesji i z zapisu w commicie `6171d90` (tylko `README.md` i `docs/plan.md`, w chwili uzupełnienia niewysłany na GitHub). Raport uwzględnia to niżej (MVP-Z4 zamknięte); próby i testy dotyczą nadal stanu `3d52f3e`.

## Werdykt: WARNING
**Aplikacja działa i jest zgodna z zakresem MVP w tym, co dało się sprawdzić.** `npm test` **1121/1121** (pierwszy przebieg), N1–N5 prawdziwe, 109 prób na wdrożonym podglądzie i bazie deweloperskiej bez niezgodności (główna ścieżka od rejestracji do odjęcia z barku i usunięcia konta). Nie znalazłem sposobu, żeby jedno konto zobaczyło albo zmieniło dane innego lub treści.

**Bramka prawdziwych danych: NIE przeszła (stan na 28.11.2026).** Nie wolno jeszcze zapraszać ludzi na ich prawdziwe dane ani publikować aplikacji. Podgląd z danymi fikcyjnymi może działać dalej.

Otwarte znaleziska: 3 średnie (MVP-Z1…Z3) i 5 drobnych (MVP-Z5…Z9); MVP-Z4 (iPhone) zamknięte po raporcie. Żadne nie psuje dziś głównej ścieżki. Większość była znana z wcześniejszych raportów i jest nadal otwarta.

Dlaczego nie PASS: otwarte warunki bramki, otwarte znaleziska i brak jednego przejścia całej ścieżki klikaniem w przeglądarce po zalogowaniu. Sprawdzenie na iPhonie nie zmienia werdyktu.

## Co i jak sprawdziłem
- Przeczytałem: `AGENTS.md`, specyfikację (całą), plan (sekcje 1–11 i 13), kartę F13 i kryteria ręczne pozostałych kart, raport K3 oraz sekcje o znaleziskach i niesprawdzonych punktach w raportach F00, F01, F02, F03, F05, F14, F16, K1 i K2, wszystkie learningi i kod potrzebny do prób.
- `npm test`: 61 plików, 1121 testów, typy i lint bez błędów; w `testy/` nie ma `.skip`, `.only` ani `.todo`.
- `trail check` względem `origin/main`: nie ma zmian do sprawdzenia. Względem pierwszego commita (sprawdza pierwsze 400 KB zmian): 0 konfliktów, 20 „warto zajrzeć”; przejrzałem je na liście, to dopasowania pojedynczych słów.
- `npm run tresci:sprawdz`: 58 rodzajów, 87 produktów, 40 przepisów, 6 okazji, bez błędów. `npm run import:proba` (bez zapisu): baza deweloperska zgadza się z plikami, 0 zmian.
- **Próby na wdrożonym podglądzie `https://vibe-koktajl.vercel.app` i bazie deweloperskiej** (`mvp-sciezka.mjs` 101/101, `mvp-uzupelnienie.mjs` 8/8, `mvp-dodatki.mjs`): konta tymczasowe, te same funkcje zapisu i odczytu, których używa aplikacja, oraz strony pobrane z serwera z sesją tych kont. **To nie było klikanie w przeglądarce.**
- Przeglądarka wbudowana, bez logowania, podgląd przy 375 px: logowanie, zakładka rejestracji, „Informacja o danych”, skrypt w tle i pamięć podręczna.
- Zapytania bez logowania: przekierowania, `https`, region, trasa usuwania konta, pliki wysyłane do przeglądarki.
- Po próbach: 4 konta na projekcie (tyle co przed), 0 tymczasowych, te same liczby wierszy w tabelach użytkownika co przed główną próbą.
- Kluczy nie czytałem ani nie wypisywałem; skrypty wczytywały je funkcjami projektu, tak jak testy.

Skrypty i logi leżą w folderze notatek tej grupy sesji (`side-session-notes\local_c4d4cdd3-…`, nie jest trwały). Uruchomienie: `node <skrypt> "<folder projektu>"`.

## Główna ścieżka (specyfikacja §3)
| Krok | Wynik | Dowód (podgląd + baza deweloperska) |
|---|---|---|
| Rejestracja, logowanie, wylogowanie | działa | zajęty nick wielkimi literami, hasło 7 znaków, adres spoza domeny technicznej i złe hasło odrzucone; po wylogowaniu brak ciasteczek sesji |
| Powitanie i imię | działa | pytanie o imię, same spacje odrzucone, „Cześć, …!” |
| Barek | działa | pusty barek; dodane 6 produktów (ml i sztuki), 1 usunięty; duplikat i pojemność spoza listy odrzucone przez bazę; stan 100% |
| Produkt | działa | ekrany wszystkich 87 produktów się otwierają; 31 zdjęć się otwiera |
| Okazja i dobór | działa | 164 kombinacje okazji, smaku i mocy: każda co najmniej 5 propozycji; 406 kombinacji z każdym z 58 rodzajów składników jako bazą (więcej niż w aplikacji, gdzie bazą są tylko alkohole; z butelką podstawioną w pamięci): baza zawsze obowiązuje, co najmniej 5 albo wszystkie z informacją; opisy okazji na słowach z bazy dają oczekiwane okazje |
| Szczegóły drinka | działa | ekrany wszystkich 40 przepisów i 40 obrazów; zakładka i suwak zapisane i widoczne w drugiej sesji (moc −1: 225 ml rumu na 6 osób; otwiera się „Produkty Dyskontowe”) |
| Wersja bez alkoholu | działa | żaden składnik z alkoholem nie zostaje; rum nie jest odejmowany |
| Wybór i lista zakupów | działa | pusty barek: 7 pozycji Mojito z produktami i sieciami sklepów (przy soku z limonki „brak tańszego”); komplet składników Cuba Libre: „Masz wszystko”; 11 osób odrzucone |
| Odejmowanie z barku | działa | przed „Odejmij” barek bez zmian; dwa równoczesne wywołania odjęły raz, dokładnie jak w podsumowaniu; zużyte w całości znika; „Odjęto z barku ✓” |
| Usunięcie konta | działa | niżej, N4 |

**Ograniczenie:** karty propozycji i podsumowanie przed odjęciem rysuje przeglądarka, więc w tych próbach ich nie widziałem (policzyłem je tym samym kodem; ekrany pilnują testy komponentów, a właściciel sprawdzał je ręcznie na etapie kart).

## Zakres MVP i kryteria akceptacji
Wszystkie pozycje „W MVP” ze specyfikacji §3 mają zbudowaną kartę. Kryteria [test] przechodzą w `npm test`; ich dowody po kartach są w raportach Fazy C.

| Karta | Faza C | Kryteria ręczne (stan dowodów) |
|---|---|---|
| F00 | WARNING | KA1: właściciel 26.11. KA3: blokada działa częściowo (F00-Z-01); dziś ustawienia odmówiły polecenia z nazwą pliku z kluczami |
| F01 | WARNING | KA1: właściciel 26.11 (komputer i telefon) |
| F02 | WARNING | KA1, KA5: właściciel 26.11 |
| F03 | WARNING | brak; zdjęcia w panelu: właściciel 26.11 |
| F04 | PASS (K2) | brak; Mojito w panelu: właściciel 27.11 |
| F05 | WARNING | KA1: 27.11; KA4, KA5: 26.11 |
| F06 | WARNING (K1) | KA1: 27.11, tylko komputer |
| F07 | WARNING (K3) | KA1, KA5: 28.11, tylko komputer |
| F08 | WARNING (K2) | brak; kroki z README 27.11; opis okazji po poprawce K2-Z1 nadal bez sprawdzenia ręcznego (dziś sprawdzone kodem na słowach z bazy) |
| F09 | PASS z uwagą (K2) | KA4: 27.11 |
| F10 | PASS z uwagami (K2) | KA2: 27.11. **KA4 ręcznie (drugie urządzenie): właściciel nie sprawdził**; dziś druga sesja na podglądzie otworzyła zapisaną zakładkę |
| F11 | PASS (K3) | KA4: 28.11 (komputer → telefon) |
| F12 | WARNING (K2) | KA6: 27.11 |
| F13 | PASS w części sprawdzalnej (K3) | KA2, KA4: właściciel 28.11 na Androidzie. KA3, KA4: właściciel 28.11 na iPhonie (po raporcie, MVP-Z4) |
| F14 | WARNING | KA6: właściciel 28.11, dziś powtórzone na podglądzie |
| F15 | PASS z uwagami (K1) | KA6: akceptacje w `tresci/akceptacja.md` |
| F16 | WARNING | brak; sprawdzenie z README 28.11 |

## Niezmienniki
| ID | Wynik | Dowód |
|---|---|---|
| N1 cudze dane | **prawdziwy** | testy (także `tester_a` → `tester_b`); drugie konto tymczasowe i gość na 4 tabelach: odczyt, zmiana, usunięcie, dopisanie i nadpisanie bez skutku; własnego wiersza nie da się przepisać na inne konto; powiązanie produkt → pozycje pokazuje tylko własne; `odejmij_z_barku` z drugiego konta odrzucone, barek bez zmian; ekrany drugiego konta bez imienia, barku i ustawień pierwszego; cudzego konta nie usunie ani aplikacja (400), ani usługa logowania |
| N2 treści | **prawdziwy** | testy; konto użytkownika i gość: dodanie, zmiana i usunięcie w 8 tabelach treści → `42501`; pola wewnętrzne niewidoczne; gość nie czyta treści; funkcja importu przepisu niedostępna; wysłanie pliku do obu magazynów zdjęć odrzucone, istniejące zdjęcie produktu nadal jest |
| N3 klucz poza przeglądarką | **prawdziwy** | test budowania; na podglądzie 20 plików przeglądarki i 143 strony zalogowanych kont bez klucza pełnych uprawnień i haseł testerów; w historii gita (bez obrazów i pliku blokady pakietów) jedyne 3 trafienia wzorca klucza to zmyślone klucze w testach; nie ma wzorców klucza publicznego, starych kluczy, adresu projektu ani adresu połączenia z bazą |
| N4 usunięcie konta | **prawdziwy** w zakresie specyfikacji | usunięcie przez wdrożoną aplikację: 200, ciasteczka skasowane, 0 wierszy w 4 tabelach (przed: w każdej były), logowanie nieudane, stara sesja drugiego urządzenia odesłana na logowanie i nie utworzy profilu, ten sam nick daje puste konto, drugie konto nietknięte. Dzienników usługi nie sprawdzałem (PA-22) |
| N5 import a „poprawiony ręcznie” | **prawdziwy** | testy importu na bazie deweloperskiej; przebieg próbny: 0 zmian (dziś żaden produkt w bazie nie ma tego oznaczenia, więc dowodem są testy) |

## Znaleziska
### MVP-Z1 · średnie · warunek bramki · Ciasteczko sesji bez znacznika „Secure” (F01-Z3)
**Problem:** na wdrożonej aplikacji ciasteczko sesji ma `SameSite=Lax`, 400 dni, bez `Secure` i bez `HttpOnly` (domyślne ustawienia biblioteki w `src/dane/przegladarka.ts`, `src/dane/serwer.ts`, `src/proxy.ts`). Plan, sekcja 8, wymaga `Secure` przed prawdziwymi danymi.
**Skutek:** ryzyko jest dziś małe: adres przekierowuje na `https` i wysyła nagłówek HSTS. Warunek bramki nie jest spełniony.
**Jak odtworzyć:** zaloguj się na podglądzie na koncie próbnym, F12 → „Application” → „Cookies”: kolumna „Secure” jest pusta. Albo `mvp-sciezka.mjs`: nagłówek `Set-Cookie` przy usuwaniu konta nie ma `Secure`.
**Propozycja:** włączyć `Secure` w wersji wdrożonej, zostawiając działanie po `http://` w sieci domowej.

### MVP-Z2 · średnie · warunek bramki · Nie ma sposobu na zapomniane hasło
**Problem:** specyfikacja (A15, §7) mówi, że właściciel zmienia hasło w panelu usługi. Panel tego nie umożliwia (sprawdził właściciel 26.11), a skrypt nie powstał.
**Skutek:** zapomniane hasło oznacza trwałą utratę konta.
**Jak odtworzyć:** w folderze `skrypty/` nie ma polecenia zmiany hasła użytkownika (zmianę hasła mają tylko dane startowe kont testowych); w panelu „Authentication” → „Users” nie ma takiej opcji.
**Propozycja:** mały skrypt właściciela i poprawka brzmienia A15 za zgodą właściciela.

### MVP-Z3 · średnie · przed publikacją · Informacja o danych nie wspomina o hostingu
**Problem:** tekst na `/dane` i w „Twoich danych” wymienia tylko Supabase. Od 28.11 aplikację obsługuje Vercel, który według specyfikacji §7 przetwarza adresy IP i logi zapytań. O kopiach i dziennikach tekst mówi ogólnie (F14-I2).
**Skutek:** użytkownik nie dowie się, kto jeszcze przetwarza jego dane. Dosłowny warunek bramki (jakie dane i po co, z E0 i E8) jest spełniony.
**Jak odtworzyć:** otwórz https://vibe-koktajl.vercel.app/dane.
**Propozycja:** po decyzji o planach usług (PA-1) uzupełnić tekst o hosting, dzienniki i czas przechowywania; w razie wątpliwości skonsultować z prawnikiem.

### MVP-Z4 · zamknięte po raporcie · iPhone sprawdzony ręcznie przez właściciela (F13-KA3, KA4)
**Stan w chwili weryfikacji:** średnie, przed publikacją — nikt nie sprawdził instalacji ani działania na iPhonie.
**Sprawdzenie właściciela, 28.11.2026 (nie moje; `docs/plan.md`, commit `6171d90`):** bez uwag. KA3: z Safari „Do ekranu początkowego”, ikona i nazwa, czarny ekran z kieliszkiem, brak paska adresu, logowanie na konto testowe. KA4: w trybie samolotowym „Brak połączenia”, po włączeniu sieci i „Spróbuj ponownie” barek bez ponownego logowania.
**Nadal niesprawdzone (nie blokuje KA3 i KA4):** obracanie telefonu i inne rozmiary ekranu; modelu telefonu nie zapisano. Reszty aplikacji w Safari ten zapis nie obejmuje.

### MVP-Z5 · drobne · przed publikacją · Zamiennik „bez alkoholu” może zawierać alkohol (K1-Z4)
**Problem:** `zamiennik_bezalkoholowy` syropu migdałowego proponuje ekstrakt migdałowy bez ostrzeżenia.
**Skutek:** osoba unikająca alkoholu może się o tym nie dowiedzieć.
**Jak odtworzyć:** otwórz Mai Tai → „Zamienniki Produktów”; tekst w `tresci/rodzaje.yaml`, klucz `syrop-migdalowy`.
**Propozycja:** dopisać „sprawdź, czy ekstrakt jest bez alkoholu” i wgrać importem.

### MVP-Z6 · drobne · Strona „nie znaleziono” po angielsku (F02-Z6)
**Problem:** zalogowany pod nieznanym adresem widzi „This page could not be found.” (specyfikacja §9 wymaga polskiego).
**Jak odtworzyć:** zaloguj się i otwórz `/nie-ma-takiej-strony` (potwierdzone na podglądzie).

### MVP-Z7 · drobne · Imię z samych niewidocznych znaków (F02-Z2)
**Problem:** baza przyjmuje imię złożone z U+FEFF albo U+200B (potwierdzone zapisem z pominięciem formularza).
**Skutek:** tylko własne, puste powitanie.
**Jak odtworzyć:** `mvp-dodatki.mjs`, dwa ostatnie sprawdzenia imienia.

### MVP-Z8 · drobne · Drobne zaległości techniczne i wyglądu
| Skąd | Co | Jak odtworzyć |
|---|---|---|
| F00-Z-05 | test N3 przeszukuje tylko `.next/static` i `public` | `testy/build/kod-przegladarki.test.ts` (dziś ręczne przeszukanie podglądu czyste) |
| F00-Z-06 | nieudany test wzoru ustawień wypisałby wartości | `testy/jednostkowe/repozytorium.test.ts` porównuje całe linie |
| F00-Z-08 | nazwa aplikacji na wąskim telefonie 40 px, `DESIGN.md` mówi 48 px | `src/style/globalne.css`, reguła do 400 px |
| F00-Z-09 | `.gitignore` zaczyna się znakiem BOM | pierwsze bajty `EF BB BF` |
| F14-I8 | przycisk nieodwracalnego działania nie jest opisany w `DESIGN.md` | wyszukaj „nieodwracal” w `DESIGN.md` |
| F16-Z1 (d) | butelki i sztuki jednego rodzaju naraz bez testu | `docs/weryfikacja/F16.md` |

### MVP-Z9 · drobne · Dokumenty
**Problem:** (a) początek `docs/plan.md` nadal mówi „Status planu: czeka na akceptację właściciela”; (b) w README „Aplikacja: [uzupełnia: właściciel po publikacji]” i „Weryfikacja całego MVP: [uzupełnia: …]” (specyfikacja §13: na koniec bez takich znaczników).
**Jak odtworzyć:** `docs/plan.md` linia 4; `README.md`, sekcje „Wypróbuj” i „Bezpieczeństwo i dane”.
**Propozycja:** po akceptacji raportu wpisać w README link do tego pliku i wynik. Ta sesja zmienia tylko raport.

## Wcześniejsze znaleziska — stan na 28.11.2026
| Raport | Zamknięte (poprawione albo rozstrzygnięte) | Nadal otwarte |
|---|---|---|
| F00 | Z-02, Z-03, Z-04, Z-07 | Z-01 (ryzyko przyjęte dla danych fikcyjnych; wrócić przed bramką), Z-05, Z-06, Z-08, Z-09 |
| F01 | Z1, Z2, Z4; Z5 (informacja) | **Z3** (MVP-Z1) |
| F02 | Z1, Z3, Z4; Z5 (bez zmian) | Z2, Z6 |
| F03 | Z1–Z5 | informacje Z6–Z9; Z8: przed pierwszym importem produkcyjnym porównać adres projektu z panelem |
| F05 | Z1–Z5; Z6 (bez zmian) | — |
| F14 | Z1, Z2 | I1 (PA-22), I2 (MVP-Z3), I8; I5 sprawdzone na podglądzie, powtórzyć na produkcji |
| F16 | Z2, Z1 poza (d) | Z1 (d) razem z zachowaniem I6 |
| K1 | Z1, Z2, Z3 | **Z4** (MVP-Z5) |
| K2 | Z1–Z4 | informacje (np. „Lód — Lód”) |
| K3 | Z1, Z2, I1 | I6 (konta spoza testów, niżej MVP-I3); I2 dziś się nie powtórzyło |

Poprawki dopisywane po raportach nie miały osobnej weryfikacji. Dziś potwierdzają je przechodzące testy, a odejmowanie i usuwanie konta także próby. Wymiarów ramki zdjęcia (K3-Z1) i powrotu zaznaczenia klawiatury (F16-Z2) nie oglądałem ponownie.

## Bramka prawdziwych danych — 28.11.2026: nie przeszła
| Warunek | Stan | Dowód |
|---|---|---|
| Osobny projekt produkcyjny Supabase i osobne klucze (spec §7, Z-8) | **nie** | podgląd korzysta z bazy deweloperskiej (README, plan) |
| Region UE sprawdzony w ustawieniach projektu | **nie** | brak produkcji; funkcje serwera podglądu działają w `fra1` (nagłówek odpowiedzi); regionu bazy w panelu nie potwierdzono w żadnym raporcie |
| Test dwóch kont na produkcji | **nie** | brak produkcji; na deweloperskim przechodzi |
| Informacja o danych z E0 i E8 | **tak** (z uwagą MVP-Z3) | link na logowaniu, sekcja „Twoje dane” i link na koncie — widziane na podglądzie |
| Usunięcie konta i danych działa | **tak na deweloperskim**; powtórzyć na produkcji | próba N4 przez wdrożoną aplikację; właściciel 28.11 |
| Lista usług z warunkami z aktualnych dokumentów | **częściowo** | plan §4 (16.11) i PA-1 (Vercel, Supabase, 28.11); dziś nie sprawdzałem dokumentów; fonty są w aplikacji, bez serwerów Google |
| Licencje zdjęć i danych, nazwy marek (R3) | **nie** | otwarte w planie („Później”): warunki Google dla obrazów drinków, przegląd zdjęć Open Food Facts i słabych źródeł; ewentualnie prawnik |
| Ciasteczko sesji z „Secure” (plan §8) | **nie** | MVP-Z1 |
| Sposób na zapomniane hasło i zgodne brzmienie A15 | **nie** | MVP-Z2 |
| Pusta tabela `auth.audit_log_entries` na produkcji (PA-22) | **nie** | brak produkcji; na deweloperskim 0 wpisów (właściciel 28.11, dziś nie sprawdzałem) |
| Decyzja o planach usług (PA-1) | **nie** | otwarte |
| Usunięcie konta próbnego w wersji wdrożonej | **tak na podglądzie**; powtórzyć po przejściu na produkcję | jak wyżej |
| Klucze produkcyjne poza zasięgiem agenta (F00-Z-01) | **do decyzji** | D-A7 przewiduje plik z kluczami produkcyjnymi w folderze projektu, w którym pracuje agent, a blokadę odczytu da się ominąć; rekomendacja: trzymać go poza tym folderem |
| Weryfikacja całego MVP | **zrobiona** | ten raport: WARNING |

**Przed publikacją, poza samą bramką:** zamiennik migdałowy (MVP-Z5), pozycje „przed publikacją” z planu (sekcja 11) i test aplikacji z 3–5 osobami (ryzyko R1; pliku `docs/wnioski-z-testow-aplikacji.md` jeszcze nie ma). Test z ludźmi na ich własnych kontach wymaga wcześniej bramki.

## Informacje
- **MVP-I1:** adresy z końcówką pliku (np. `/drink/mojito.png`) omijają `proxy.ts`. Niezalogowany dostaje kod 200 z napisem „Wczytujemy…” i przekierowanie na logowanie z drugiej kontroli w stronie; danych tam nie ma.
- **MVP-I2:** brak nagłówków `Content-Security-Policy`, `X-Frame-Options` i `X-Content-Type-Options`. Przy `SameSite=Lax` strona osadzona w obcej witrynie nie dostaje sesji. CSP jest w „Później”.
- **MVP-I3:** podgląd jest publiczny, a rejestracja otwarta. Poza `tester_a` i `tester_b` na projekcie są 2 konta założone 26.11 i 28.11 (nie z moich prób; ich nicków nie wypisywałem). Sprawdź w panelu, czy są Twoje; zbędne usuń.
- **MVP-I4:** w wersji bez alkoholu lista może mówić „Masz wszystko, co potrzeba”, choć opis zamiennika wymaga dodatkowych składników (znane, K3-I5, „Później”).
- **MVP-I5:** ustawienia logowania projektu deweloperskiego: włączony tylko e-mail (nick jako adres techniczny), rejestracja otwarta, bez potwierdzania adresu — zgodnie z planem.

## Lista kontrolna weryfikacji
| Punkt | Wynik |
|---|---|
| Każde kryterium z dowodem | w zakresie tabeli wyżej (F13-KA3 i KA4 na iPhonie: sprawdzenie właściciela po raporcie); niesprawdzone: F10-KA4 ręcznie |
| N1–N5 i ich testy | prawdziwe, testy przechodzą |
| Testy nie osłabione | brak pominiętych testów, wcześniejsze oceny zmian w raportach; dziś żadnych zmian testów |
| Brak kluczy, haseł i prawdziwych danych | w historii według wzorców: tak; czy plik z kluczami był kiedyś w historii — niesprawdzone (niżej) |
| Klucz pełnych uprawnień tylko serwer i skrypty | tak |
| Test dwóch kont z pominięciem interfejsu | przechodzi (deweloperski) |
| Walidacja w bazie, nie tylko w formularzu | tak w próbowanych: nick, hasło, imię (poza MVP-Z7), pojemność, duplikat, suwaki, liczba osób |
| Brak nicku i imienia w logach, komunikatach i adresach | testy i reguła lint; w próbach adresy i odpowiedzi trasy usuwania bez nicku; logów hostingu nie oglądałem |
| Zgodność z `DESIGN.md` i §9 | ekrany publiczne przy 375 px: bez przewijania w bok, tekst ≥ 14 px, elementy ≥ 44 px; wyjątki MVP-Z6, MVP-Z8; ekranów po zalogowaniu nie oglądałem |
| Brak zmian poza zakresem | ta sesja dodaje tylko ten raport |

## Czego nie sprawdziłem
- **klikania po zalogowaniu w przeglądarce** (haseł nie wpisuję, gdy trafiają do usługi w internecie): formularzy, przycisków, suwaków, kart propozycji, podsumowania odejmowania i przejść między ekranami jednym ciągiem na podglądzie;
- sam żadnego prawdziwego telefonu (Androida i iPhone’a sprawdzał właściciel w zakresie F13); w Safari poza tym zakresem, w Firefoksie i w Chrome na komputerze (panel „Application”), czytnikiem ekranu ani samą klawiaturą; na iPhonie nikt nie sprawdził obracania ani innych rozmiarów ekranu;
- braku sieci i podmiany wersji skryptu w tle na wdrożonej aplikacji;
- wielu użytkowników naraz, limitu logowań (429), wydajności i zachowania po wstrzymaniu darmowego projektu;
- panelu Supabase i panelu Vercel (region bazy, zmienne, dzienniki, `auth.audit_log_entries`, ustawienie trenowania modeli);
- aktualnych warunków usług i licencji w dokumentach źródłowych oraz poprawności treści przepisów i produktów;
- podatności zależności (`npm audit`);
- czy plik z kluczami był kiedykolwiek w historii gita: ustawienia projektu odmówiły polecenia z jego nazwą i tego nie obchodziłem. Właściciel może to sprawdzić sam (poprawny wynik: pusto):
  `git log --all --oneline -- .env .env.local .env.production`
- celowego psucia kodu (robiły to raporty po kartach);
- zawartości pliku z kluczami.

## Co zostaje dla właściciela
1. Zdecydować o commicie tego raportu (wysłanie na GitHub to osobna decyzja i wdraża podgląd).
2. Ok. 10 minut na podglądzie, na koncie próbnym z fikcyjnymi danymi, jednym ciągiem: rejestracja → imię → dodaj biały rum i colę → „Dalej: wybierz okazję” → 6 osób → propozycje (co najmniej 5) → drink, zakładki i suwak → „Wybieram ten drink” → lista → „Przygotowałem — odejmij z barku” → „Odejmij” → barek → „Konto” → „Usuń konto”. Przy błędzie zapisz ekran i co kliknięto.
3. Otworzyć drink na drugim urządzeniu i sprawdzić zapisaną zakładkę (F10-KA4).
4. Sprawdzić historię gita poleceniem wyżej i dwa konta z MVP-I3.
5. Zdecydować, które znaleziska poprawić (rekomendacja: Z1, Z2, Z5, Z6 w jednej sesji; Z3 po decyzji PA-1).
6. Przed prawdziwymi danymi: wiersze „nie” w tabeli bramki, potem powtórzyć na produkcji test dwóch kont i usunięcie konta i dopisać datę przejścia bramki.
