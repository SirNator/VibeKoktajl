# Faza C: zmiany wokół bramki prawdziwych danych

30.11.2026 · osobna sesja weryfikacji · commity `d971027`, `e8f6029`, `be6c5bb`, `9553603` na `main` · kodu, testów, treści i specyfikacji nie zmieniałem, nic nie commitowałem i nie wysłałem.

W trakcie sprawdzania w folderze pojawił się commit `4acb595` (zapis o wgraniu zamiennika na produkcję: `README.md`, `docs/plan.md`). Jest poza zakresem; według lokalnego zapisu `origin/main` nie jest wysłany.

## Werdykt: WARNING

**Nic nie każe cofać zmiany na produkcji.** N1–N5 nie są złamane: reguły dostępu w migracjach są poprawne, testy przechodzą, w publicznych plikach obu adresów nie ma klucza z pełnymi uprawnieniami.

Dlaczego nie PASS: test dwóch kont, który jest dowodem bramki, w jednym rodzaju prób może pokazać „OK” mimo dziury (BR-Z1, średnie), i jest 5 drobnych znalezisk.

## Znaleziska

### BR-Z1 · średnie · „Nie dopisze nic w cudzym imieniu” przechodzi mimo dziury w 3 tabelach
- **Co:** dla `profile`, `ustawienia_drinka` i `wybory_drinka` skrypt próbuje `upsert` na wiersz, który pierwsze konto **już ma** (`skrypty/dwa-konta/sprawdz.ts`, linie 150–163). Przy zbyt szerokiej regule dodawania baza i tak odrzuca taki zapis kodem `42501`, bo przy konflikcie sprawdza regułę zmiany na istniejącym wierszu ([dokumentacja PostgreSQL](https://www.postgresql.org/docs/current/sql-createpolicy.html)). Skrypt widzi `42501` i pisze „OK”. Obce konto mogłoby wtedy dopisywać wiersze, których właściciel jeszcze nie ma. Wykrywane jest tylko `pozycje_barku` (zwykłe dodanie).
- **Skutek:** „76 z 76” na produkcji nie dowodzi reguł dodawania w tych trzech tabelach. Na bazie deweloperskiej dowodzi ich inny test (`testy/baza/tester-a-i-b.test.ts`, zwykłe `insert` dla wszystkich czterech tabel), który przechodzi. Dzisiejsze reguły w migracji są poprawne (`…_fundament.sql`: `with check (auth.uid() = właściciel)`).
- **Dowód:** udawana usługa, która odwzorowuje opisane zachowanie PostgreSQL: z dziurą we wszystkich czterech tabelach „ŹLE” dostały tylko `pozycje_barku` i „dane bez zmian” (2 z 76). To symulacja; na prawdziwej bazie nie odtwarzałem, bo wymaga zmiany reguł.
- **Jak odtworzyć** (tylko baza deweloperska lub próbna, za zgodą właściciela): w SQL Editor `create policy proba_dziury on public.wybory_drinka for insert to authenticated with check (true);`, potem `npm.cmd run test:dwoch-kont` (spodziewane: 76 „OK”), na koniec `drop policy proba_dziury on public.wybory_drinka;`.
- **Propozycja:** zamiast `upsert` zwykłe `insert`, jak w `tester-a-i-b.test.ts` (przy dziurze da błąd inny niż `42501`), albo trzecie konto bez danych jako cel. Po poprawce właściciel uruchamia test na produkcji jeszcze raz.

### BR-Z2 · drobne · Konta i plik nie zawsze są sprzątane, a komunikat o tym milczy
1. Błąd w połowie testu **i** nieudane usuwanie: widać tylko np. „Nie udało się przygotować testu: odczyt profile”. Wynik „zostało: 2” z bloku `finally` (linie 242–249) przepada razem z listą wyników. Odtworzenie: udawana usługa, w której odczyt i `deleteUser` zwracają błąd.
2. Przerwanie procesu (Ctrl+C, zamknięcie okna): nic nie sprząta. **Zaobserwowane:** moja próba przerwana limitem czasu zostawiła 2 konta `tmp_…` na bazie deweloperskiej (usunąłem je, stan 0).
3. Magazyn: gdy plik próbny się zapisze, a odpowiedź zginie, skrypt go nie usuwa (linia 219 usuwa tylko przy braku błędu); pokazuje „inny błąd usługi” bez wzmianki o pliku. Odtworzenie: udawana usługa, `upload` zwraca błąd sieci, liczba wywołań `remove` = 0.

Na produkcji po przerwanym teście sprawdzić w panelu konta `tmp_…` i folder `test-dwoch-kont`.

### BR-Z3 · drobne · Czego test nie sprawdza, a `README.md` (linia 394) obiecuje więcej
`README.md`: „drugie konto i gość nie czytają **ani nie zmieniają** danych pierwszego”. Gość wykonuje w teście **wyłącznie odczyty** (potwierdzone spisem wywołań). Poza tym skrypt pomija:
- **magazyny:** próbuje tylko wysłać nowy plik; nie próbuje nadpisać, usunąć ani przenieść istniejącego (na deweloperskim robią to testy importu, na produkcji nikt). Bezpieczna próba: klucz administracyjny wgrywa plik próbny, konto próbuje go podmienić i usunąć, na końcu plik znika;
- **nowe tabele, widoki, funkcje i magazyny:** listy są wpisane na sztywno (6 + 4 + 2 tabele, 2 magazyny); `tabele_bez_rls` pyta tylko, czy RLS jest włączone na tabelach schematu `public`, nie o treść reguł ani widoki. Nowa tabela ze zbyt szeroką regułą przejdzie;
- **przepisanie wiersza na inne konto:** tylko `pozycje_barku`;
- **zbyt szeroka reguła zmiany lub usuwania:** próby filtrują po cudzym właścicielu, więc reguła odczytu może ją zasłonić; czy usługa przyjmie zmianę bez takiego filtra, nie sprawdziłem;
- **N4:** usuwa konto kluczem administracyjnym, nie przez aplikację; patrzy na 4 tabele i nie sprawdza, czy samo konto zniknęło;
- konto, które nie widzi **własnych** wierszy na liście bez filtra, przechodzi (pusta lista);
- polecenie `skrypty/test-dwoch-kont.ts` (słowo potwierdzenia, `--produkcja`) nie ma testu automatycznego.

### BR-Z4 · drobne · Na szerszym ekranie dwa linki w „Źródłach danych” zlewają się
- **Co:** przy oknie 560, 620 i 1009 px linki stoją w jednej linii z odstępem **0 px**: „Warunki licencji Open Food Facts**Licencja** zdjęć: CC BY-SA 3.0”. Przy 320 i 375 px są osobno.
- **Przyczyna:** dwa sąsiednie `.link-dotykowy` (`inline-flex`) bez odstępu (`ZrodlaDanych.tsx`, linie 21–24). Powstało w `e8f6029`, sprawdzano tylko 375 px.
- **Jak odtworzyć:** ekran „Konto” w oknie szerszym niż telefon. Ja sprawdziłem to, wstawiając w przeglądarce wygenerowaną sekcję na publiczną stronę podglądu (te same style i fonty), bez logowania.

### BR-Z5 · drobne · Zapisy o bramce przeczą sobie
`README.md` linia 60 i `docs/plan.md` linia 32 mówią „zaliczona 30.11.2026”, a nadal stoi:

| Miejsce | Nieaktualne zdanie |
|---|---|
| `README.md` 419 | „Bramka prawdziwych danych jeszcze nie przeszła, więc adresu nikomu nie udostępniaj” |
| `README.md` 55 | „na produkcji trzeba to sprawdzić przed prawdziwymi danymi” (PA-22 spełnione) |
| `README.md` 42 | „Licencje zdjęć i użycie nazw marek do sprawdzenia przed publikacją” (przejrzane, ryzyko przyjęte) |
| `docs/plan.md` 36 | koniec akapitu: „Do zrobienia przed zaproszeniem ludzi: decyzja właściciela, czy … uznaje bramkę za zaliczoną”; w tym samym akapicie „Właściciel przechodzi teraz po kolei otwarte warunki” i „do czasu jej wyniku bramka nie przechodzi” |
| `docs/plan.md` 125 i 543 | PA-22 „potrzebuję przed bramką” (linia 541: „Warunek spełniony”) |

Drobiazg: `README.md` 384 cytuje „Hasło zostało zmienione.”, a komunikat brzmi teraz „Hasło zostało zmienione: trzeba …”.

**Jak odtworzyć:** wyszukać te zdania. Po uzgodnieniu z właścicielem, czy adres produkcji wolno udostępniać, poprawić linię 419 w pierwszej kolejności.

### BR-Z6 · drobne · Test N3 nadal pomija odpowiedzi gotowych tras (`.body`)
- **Co:** nowe sprawdzenie obejmuje `.html` i `.rsc` (`testy/build/kod-przegladarki.test.ts`, linia 73), a trasy przygotowane przy budowaniu zapisują odpowiedź w `.body` (dziś m.in. opis aplikacji i ikony). Też trafiają do przeglądarki.
- **Dowód** (kopia projektu bez plików z kluczami, zmyślone klucze): klucz na stronie `/dane` → test **wykrył** 4 pliki `.html`/`.rsc`; klucz w odpowiedzi nowej statycznej trasy → leży w `.next/server/app/mutacja.txt.body`, test go **nie zgłosił**.
- **Jak odtworzyć:** dodać trasę z `export const dynamic = 'force-static'` zwracającą zmyślony klucz i uruchomić ten test. Dziś w publicznych plikach klucza nie ma.

## Informacje (bez wymaganej poprawki)
- **BR-I1:** „Usuń na zawsze” po najechaniu traci czerwony obrys (`globalne.css` 171 wygrywa z 1044). `DESIGN.md` o najechaniu mówi tylko pośrednio („jak drugorzędny”).
- **BR-I2:** „pokazujemy je zmniejszone” jest prawdą (tylko pomniejszanie); zdjęcia są też zapisane jako WebP i wyświetlane przygaszone do 90%. W warunkach Open Food Facts (odczyt 30.11.2026) nie znalazłem obowiązku opisywania zmian. To nie jest ocena prawna.
- **BR-I3:** „najpóźniej po godzinie” zależy od czasu życia żetonu: na deweloperskim 3600 s (28.11.2026), na produkcji niesprawdzone (ustawienie w panelu Supabase).

## Wyniki według zadania

### 1. Test dwóch kont
| Pytanie | Wynik | Dowód |
|---|---|---|
| Dowodzi N1 | **częściowo niespełnione** | BR-Z1, BR-Z3; odczyt, zmiana i usuwanie przez drugie konto przechodzą na deweloperskim |
| Dowodzi N2 | spełnione dla tabel i wysłania pliku; **niepełne** dla magazynów i gościa | BR-Z3 |
| Dowodzi RLS | spełnione w wąskim sensie (włączone na tabelach `public`) | BR-Z3 |
| Dowodzi N4 | spełnione dla 4 tabel, z pominięciem aplikacji | kod i przebieg |
| Nie przechodzi przy błędzie sieci | **spełnione** | baza deweloperska, drugie konto i gość odcięci: 66 „ŹLE”; 10 „OK” to wyłącznie sprawdzenia konta A i klucza administracyjnego |
| Próby zapisu nie zmienią treści także przy złych regułach | **spełnione** | puste wiersze łamią wymagane kolumny we wszystkich 8 tabelach treści i pól wewnętrznych; zmiana i usunięcie celują w nieistniejący identyfikator; funkcja importu z pustymi danymi przerywa; plik ma losową nazwę bez nadpisywania. Test ze zbyt uprawnionym kontem przechodzi |
| Konta i pliki zawsze sprzątane | **niespełnione** | BR-Z2 |
| Produkcja wymaga „PRODUKCJA” | spełnione (funkcja i kod); pełnego przebiegu na produkcji nie uruchamiałem | `potwierdza('prod', …)`: tylko dokładne „PRODUKCJA” (spacje na brzegach obcinane); bez terminala i przy złym dopisku odmowa; w kopii bez plików ustawień `--produkcja` kończy się „Brak pliku” |
| Nick, hasło i klucze poza wynikiem | **spełnione** | przebieg na deweloperskim: 76 „OK”, 0 trafień kluczy, nicków i identyfikatorów; adres projektu jest wypisywany celowo |

### 2. „Źródła danych” i „Informacja o danych”
| Pytanie | Wynik | Dowód |
|---|---|---|
| 320 i 375 px, `DESIGN.md`, §9 | spełnione | `/dane` na podglądzie i sekcja źródeł: bez przewijania w bok, tekst 18/16 px, etykiety 14 px, elementy klikalne ≥ 44 px, fonty i kolory zgodne |
| Szersze ekrany | **niespełnione** | BR-Z4 |
| Link do informacji z logowania | spełnione | na podglądzie link „Informacja o danych” (44 px) prowadzi do `/dane`; `/dane` otwiera się bez logowania na obu adresach |
| Vercel: dzienniki przez godzinę | spełnione | [dokumentacja Vercel](https://vercel.com/docs/logs/runtime): Hobby, 1 godzina |
| Supabase we Frankfurcie; przetwarzanie poza UE, głównie w USA | zgodne z planem | produkcja: potwierdzenie właściciela; podwykonawcy: plan, sekcja 4 |
| Open Food Facts: licencje i link | spełnione | [warunki](https://world.openfoodfacts.org/terms-of-use); 31 zdjęć z licencją CC BY-SA 3.0 w plikach |
| Zdjęcia zmniejszone | spełnione | `skrypty/import/obrazy.ts` (`fit: 'inside'`, bez powiększania) |
| Obrazy drinków z Gemini | zgodne z DEC-25 | pochodzenia samych obrazów nie da się sprawdzić z plików |
| Nowe teksty na obu adresach | „Informacja o danych”: tak; „Źródła danych”: nie da się sprawdzić bez logowania | |

### 3. Porządki z `9553603`
| Zmiana | Wynik | Dowód |
|---|---|---|
| Komunikat po zmianie hasła | spełnione (zob. BR-I3, drobiazg w BR-Z5) | zgodny z wnioskiem „Faza C MVP: zmiana hasła…” i testami |
| Zamiennik syropu migdałowego | spełnione na deweloperskim | `tresci:sprawdz` bez błędów; `import:proba`: 0 dodanych i 0 zmienionych; wpis w `akceptacja.md`; rada bez źródła usunięta |
| Test wzoru ustawień (F00-Z-06) | **spełnione, nie osłabiony** | warunek równoważny; wartość wpisana na 4 sposoby (po „=”, sama linia, `export`, spacje) oblewa test i nie pojawia się w wyniku; wartość w komentarzu przechodzi, jak wcześniej |
| Test stron w `.html` i `.rsc` (F00-Z-05) | spełnione dla tych plików | BR-Z6 |
| `DESIGN.md` | spełnione (BR-I1) | 40 px do 400 px w stylach; przy 320 px nazwa w 1 linii, przy 48 px w 2; obrys `--err` i biały tekst |
| `.gitignore` | spełnione | plik zaczyna się od `# `, reguły bez zmian, testy ignorowania przechodzą |

### 4. Spójność zapisów, klucze i dane
- Zapisy o bramce i decyzjach: **niespójne** (BR-Z5). Same decyzje (odstępstwa, plany, osobny projekt) są w planie i README zgodne ze sobą; specyfikacji nie zmieniono, co dokumenty mówią wprost.
- Liczba 76 w planie zgadza się z kodem; skrypt nie zmienił się od `d971027`.
- **Repozytorium: spełnione.** Brak adresów `*.supabase.co`; ciągi podobne do kluczy w plikach i całej historii to zmyślone wartości testów; adresy e-mail w plikach są fikcyjne lub przykładowe; numerów telefonu w dokumentach i treściach nie znalazłem. Autor commitów i wniosków to dozwolone imię właściciela.
- Publiczne adresy bez logowania: `/` i `/dane` odpowiadają 200; `/konto`, `/barek` i nieznana strona przekierowują na `/`; w 15 publicznych plikach każdego adresu 0 kluczy secret.

### 5. Niezmienniki i testy
| | Wynik | Dowód |
|---|---|---|
| N1 | prawdziwy w sprawdzonym zakresie | testy bazy, test dwóch kont na deweloperskim, odczyt migracji |
| N2 | prawdziwy w sprawdzonym zakresie | jak wyżej |
| N3 | prawdziwy | test budowania, publiczne pliki (BR-Z6 to luka testu) |
| N4 | prawdziwy | testy usuwania konta, test dwóch kont |
| N5 | prawdziwy | testy importu, przebieg próbny |

- `npm test`: **1184/1184**, 71 plików, pierwszy przebieg, bez limitu logowań.
- Testy nie osłabione: w tych commitach doszły nowe pliki i przypadki; jedyna zmiana istniejącego to test wzoru ustawień (wyżej). Brak `skip`/`only`.
- `trail check` względem `origin/main`: 0 konfliktów. Względem `d971027~1`: 7 „konfliktów” i kilka uwag; przeczytałem konflikty, to zbieżności słów. Wnioski o wysyłaniu `main`, zmianie hasła i sprzątaniu kont zgadzają się z kodem.

## Czego nie sprawdziłem
- Niczego na produkcyjnej bazie: reguł, wyniku „76 z 76”, regionu, dziennika logowania, czasu życia żetonu, wgrania zamiennika.
- Ekranów po zalogowaniu na obu adresach i niczego na telefonie. „Źródła danych” oglądałem tylko jako sekcję wstawioną na publiczną stronę.
- Czy wdrożona jest dokładnie wersja `9553603` (teksty na `/dane` się zgadzają).
- BR-Z1 na prawdziwej bazie; czy usługa przyjmuje zmianę lub usunięcie bez filtra.
- Regionu projektu deweloperskiego (dla podglądu zdanie o Frankfurcie opieram na zadaniu Z-2 z planu).
- Reguł ignorowania plików z kluczami własnym poleceniem (odrzuciły je uprawnienia); opieram się na treści `.gitignore` i teście `repozytorium.test.ts`. Plików z kluczami nie czytałem.
- Spraw prawnych (decyzja właściciela, poza zakresem).

## Co zmieniłem poza raportem
Na bazie deweloperskiej tylko konta tymczasowe (testy, próby i 2 pozostałe po przerwanej próbie, usunięte; na końcu 0). `npm test` przebudował `.next`. Skrypty prób były w katalogu roboczym sesji, poza repozytorium.

## Wniosek
Zapisany 30.11.2026 za zgodą właściciela (po raporcie): `.trail/learnings/2026-11-30-faza-c-bramka-pro-ba-dopisania-maciek.md` („Faza C Bramka: próba dopisania w cudzym imieniu musi być zwykłym dodaniem”).
