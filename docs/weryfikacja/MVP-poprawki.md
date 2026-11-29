# Weryfikacja poprawek po weryfikacji MVP (Z1, Z2, Z5, Z6) · VibeKoktajl
Faza C · 28–29.11.2026 · commit `4994e26` „MVP: poprawki po weryfikacji (Z1, Z2, Z5, Z6)” (w chwili weryfikacji lokalny, niewysłany) · osobna sesja · niczego nie poprawiałem

**Uzupełnienie z 29.11.2026, po raporcie:** `main` został wysłany, a podgląd sprawdzony (sekcja „Sprawdzenie po wdrożeniu”). „Secure” działa. Reszta raportu opisuje stan sprzed wysłania; werdykt i oba znaleziska bez zmian.

## Werdykt: WARNING
**Nic nie blokuje wysłania `main` na GitHub. Można go bezpiecznie wysłać.** Wysłanie od razu wdroży publiczny podgląd, więc po nim trzeba zrobić sprawdzenie z sekcji „Po wdrożeniu” (tych zmian w prawdziwej przeglądarce pod `https://` nikt jeszcze nie widział).

- Wszystkie cztery poprawki działają. `npm test` **1169/1169** (67 plików, pierwszy przebieg, typy i lint bez błędów). N1–N5 prawdziwe.
- Dlaczego nie PASS: 2 drobne znaleziska (MPP-Z1, MPP-Z2) i rzeczy, których przed wdrożeniem nie da się sprawdzić.
- Wysłane zostaną 2 commity: `6171d90` (tylko `README.md` i `docs/plan.md`) i `4994e26`. GitHub jest na `3d52f3e`, tak jak lokalny zapis `origin/main`. W wysyłanych zmianach nie znalazłem kluczy ani adresów projektu (szukanie po wzorcach). Ten raport i `docs/weryfikacja/MVP.md` nie są zatwierdzone, więc nie zostaną wysłane.

## Znaleziska
### MPP-Z1 · drobne · Po zmianie hasła stare logowanie ma jeszcze do godziny dostęp do danych
**Problem:** polecenie pisze „Wcześniejsze logowania tego konta przestają działać”, to samo mówi `README.md` (krok 3). Naprawdę: usługa logowania od razu odrzuca starą sesję i nie pozwala jej odświeżyć (aplikacja pyta usługę przy każdym ekranie, więc powinna odesłać na logowanie; tego przez ekran aplikacji nie sprawdzałem). Sama baza przyjmuje jednak stary żeton dostępu aż do jego wygaśnięcia (3600 s). Takim żetonem po zmianie hasła **odczytałem barek i usunąłem z niego pozycję** (konto tymczasowe).
**Skutek:** ma znaczenie, gdy hasło zmieniasz dlatego, że ktoś inny ma dostęp do konta: przez maksymalnie godzinę może jeszcze czytać i zmieniać dane tego jednego konta (np. z już otwartej strony). Cudzych danych to nie dotyczy. Przy zwykłym zapomnianym haśle bez znaczenia.
**Jak odtworzyć:** `node mvp-poprawki-proba-stara-sesja.mjs "<folder projektu>"`.
**Propozycja:** poprawić komunikat i `README.md`, np. „Wcześniejsze logowania przestaną działać najpóźniej po godzinie.”

### MPP-Z2 · drobne · „Wybierz bezalkoholowy” nie ma źródła
**Problem:** nowe źródło (strona producenta) potwierdza, że ekstrakt migdałowy zawiera alkohol (skład: „Cane Alcohol, Water, Bitter Almond Oil”, odczyt 28.11.2026). Nie mówi nic o wersji bez alkoholu, a tekst zamiennika każe ją wybrać. Zasada z `AGENTS.md`: każda informacja ma źródło.
**Skutek:** użytkownik może nie znaleźć takiego produktu. Ostrzeżenie o alkoholu i rada „sprawdź etykietę” są poprawne.
**Jak odtworzyć:** otwórz adres z `tresci/rodzaje.yaml` (klucz `syrop-migdalowy`, drugie źródło zamiennika) i porównaj z tekstem.
**Propozycja:** dodać źródło o ekstrakcie lub aromacie bez alkoholu albo zmienić zdanie (np. „jeśli ma alkohol, pomiń go”). Zmiana treści za Twoją akceptacją.

## Z1 · Ciasteczko sesji z „Secure”
| Co | Wynik | Dowód |
|---|---|---|
| `https`: przeglądarka (`src/dane/przegladarka.ts`) | spełnione w teście | `ciasteczko-https.test.tsx`: prawdziwa biblioteka logowania w udawanej przeglądarce; po usunięciu ustawienia test nie przechodzi |
| `https`: serwer (`src/dane/serwer.ts`, `src/proxy.ts`) | spełnione (nagłówek udawany) | lokalna aplikacja, prawdziwa usługa deweloperska, nagłówek `x-forwarded-proto: https`: odświeżona sesja i skasowanie przy usuwaniu konta mają `Secure`; reszta ustawień bez zmian |
| `https` w prawdziwej przeglądarce i na Vercel | **nie da się sprawdzić** przed wdrożeniem | sekcja „Po wdrożeniu” |
| `http://localhost`: logowanie, odświeżanie, wylogowanie, usunięcie konta | spełnione | przeglądarka wbudowana, zbudowana kopia aplikacji z udawaną usługą: logowanie działa, zapisy ciasteczek bez `Secure`, odświeżanie przy sesji 30 s, wylogowanie kasuje ciasteczka, usunięcie konta kończy na ekranie logowania. Z prawdziwą usługą (zapytania ze skryptu): odświeżenie i usunięcie konta bez `Secure` |
| `http://` w sieci domowej: odświeżanie i usunięcie konta | spełnione | te same zapytania pod adresem `http://192.168.…:3000`, prawdziwa usługa, bez `Secure`; po odświeżeniu nadal zalogowany |
| `http://` w sieci domowej: logowanie | spełnione w teście | `ciasteczko-http.test.tsx` (adres sieci domowej): ciasteczko bez `Secure` zostaje zapisane. W prawdziwej przeglądarce pod tym adresem nie logowałem |
| `http://` w sieci domowej: wylogowanie przyciskiem | **nie da się sprawdzić** bez przeglądarki | działa tym samym kodem i ustawieniem co na `localhost`; sprawdź na telefonie (`README.md`, krok 4 sprawdzenia konta) |
| Sesja zalogowana przed zmianą | spełnione | ciasteczko bez `Secure` dalej działa (ekran 200, bez nowego zapisu); `Secure` pojawia się przy najbliższym odświeżeniu sesji, tak jak opisuje plan |
| `x-forwarded-proto` podany przez klienta | spełnione (bez ryzyka dla innych) | `HTTPS` i `https, http` dają `Secure`; `http, https`, pusty i dowolny napis nie; bez sesji nagłówek niczego nie otwiera. Zmienia tylko ciasteczko w odpowiedzi dla tego, kto go wysłał |

Uwagi (nie są błędami):
- Dokumentacja Vercel nie mówi, kto ustawia `x-forwarded-proto` ani czy nadpisuje wartość od klienta. Logowanie w przeglądarce od tego nagłówka nie zależy (patrzy na adres strony), a `proxy.ts` ma zapas w adresie zapytania.
- Ciasteczko sesji ma dziś 1 część (ok. 2650 z 3180 znaków). Gdyby sesja kiedyś zajęła 2 części, serwer przy odświeżeniu zapisuje tylko zmienione, więc w sesji sprzed zmiany jedna część mogłaby chwilowo zostać bez `Secure` (wniosek z kodu biblioteki, nie z próby).
- Ciasteczko nadal nie ma `HttpOnly`. Plan tego nie wymaga, a przeglądarkowy kod logowania musi je czytać.

## Z2 · Polecenie zmiany hasła
| Co | Wynik | Dowód |
|---|---|---|
| Klucz z pełnymi uprawnieniami tylko w skryptach i serwerze (N3) | spełnione | w `src/` nazwę klucza ma tylko lista ustawień skryptów i część serwerowa; testy budowania przechodzą; w mojej kopii zmyślonego klucza nie ma w plikach przeglądarki |
| Hasło niewidoczne | spełnione | prawdziwy terminal: przy obu pytaniach tryb surowy, hasła nie ma na ekranie, także po Ctrl+C. Znaki podawał skrypt, nie klawiatura |
| Hasło niezapisywane | spełnione | idzie tylko do usługi logowania: jedno zapytanie, w treści samo pole hasła; kod nie zapisuje plików |
| Nick i hasło poza logami, komunikatami i argumentami | spełnione | dopiski są odrzucane bez powtarzania; błąd usługi (z nickiem i hasłem w treści) i brak sieci dają komunikat bez nich. Nick widać tylko tam, gdzie sam go wpisujesz |
| Zmiana tylko wskazanego konta | spełnione | prawdziwa usługa, 2 konta tymczasowe: nowe hasło działa, stare nie, drugie konto bez zmian; zapytanie dotyczy tylko wskazanego konta; nieznany nick, błędy i brak „TAK” niczego nie zmieniają |
| Produkcja wymaga słowa „PRODUKCJA” | spełnione (na udawanych usługach) | „TAK”, „tak”, „produkcja”, „Produkcja”, puste i „PRODUKCJ” odrzucone; „PRODUKCJA” zapisuje tylko na produkcję |
| Zabezpieczenia dev/prod i import jak przedtem | spełnione | przeniesiony kod różni się tylko zapisem ścieżki do tego samego pliku, słowem `export` i pustą linią; brak pliku, złe `SRODOWISKO`, ten sam adres, brakujące ustawienia i zmienne z terminala zachowują się poprawnie; `npm run import:proba` działa |
| Instrukcja w `README.md` zgodna z działaniem | spełnione poza MPP-Z1 | pytania, komunikaty i słowa potwierdzenia zgodne. Bez `--` (`npm.cmd run haslo:zmien --produkcja`) npm gubi dopisek i polecenie działa na projekcie deweloperskim (pyta o „TAK”, pisze „deweloperski”); zapis z `README.md` jest poprawny |
| Sesje po zmianie hasła | **częściowo niespełnione** | MPP-Z1 |

Próba zabezpieczeń na udawanych usługach (28/28) działała na kopii, w której zmieniłem tylko nazwy plików ustawień i wpisałem zmyślone wartości.

## Z5 · Zamiennik syropu migdałowego
| Co | Wynik | Dowód |
|---|---|---|
| Tekst w `tresci/rodzaje.yaml` ostrzega o alkoholu | spełnione | nowe zdanie przy `syrop-migdalowy` |
| Źródło | spełnione dla ostrzeżenia, **niespełnione** dla „wybierz bezalkoholowy” | MPP-Z2 |
| Wpisy w `tresci/akceptacja.md` i `tresci/zrodla.yaml` | spełnione | wiersz z 28.11.2026 i nowe źródło. Samej Twojej akceptacji nie mogę potwierdzić inaczej niż tym zapisem |
| `npm run tresci:sprawdz` | spełnione | 58 rodzajów, 87 produktów, 40 przepisów, 6 okazji, bez błędów |
| `npm run import:proba` bez zmian | spełnione | zmienione 0 (także zamienniki: 0 z 55); nic nie zapisano |
| Aplikacja pokazuje nowy tekst | spełnione | `/drink/mai-tai` na lokalnej aplikacji z bazą deweloperską. Podgląd korzysta z tej samej bazy, więc ten tekst powinien być tam widoczny już teraz (nie otwierałem) |

## Z6 · Strona „nie znaleziono”
| Co | Wynik | Dowód |
|---|---|---|
| Po polsku, na „Ty”, bez kodów technicznych (§9) | spełnione | zalogowany pod nieznanym adresem: kod 404, „Nie znaleziono strony”, w widocznym tekście i kodzie strony brak angielskiego napisu |
| `DESIGN.md` | spełnione, z uwagą | 375 px bez przewijania w bok; nagłówek 32 px, tekst 18 px, przyciski 14 px i co najmniej 44 px, karta bez zaokrągleń, pigułki, jeden przycisk główny; żaden krok nie jest zaznaczony |
| Droga powrotna, brak imienia | spełnione | „Wróć do aplikacji” prowadzi zalogowanego na powitanie; imienia na stronie nie ma |

Uwaga: nagłówek nie ma „Cześć, {imię}!”, które `DESIGN.md` przewiduje po podaniu imienia; to świadoma decyzja zapisana w planie (strona nie czyta sesji). Niezalogowany pod adresem typu `/nie-ma.png` widzi tę samą stronę z przyciskami „Zakupy” i „Konto” (danych tam nie ma). Samej klawiatury nie sprawdzałem.

## Niezmienniki i testy
| ID | Wynik | Dowód |
|---|---|---|
| N1 cudze dane | prawdziwy | testy bazy (`tester-a-i-b`, `niezmienniki` i testy ekranów) przechodzą; zmiana nie rusza struktury bazy ani reguł dostępu |
| N2 treści | prawdziwy | testy bazy przechodzą; nowy tekst wgrał import właściciela treści |
| N3 klucz poza przeglądarką | prawdziwy | testy budowania; sprawdzenia w tabeli Z2 |
| N4 usunięcie konta | prawdziwy | `testy/baza/usuwanie-konta.test.ts` przechodzi; usunięcie przez lokalną aplikację z prawdziwą usługą: 200, ciasteczka skasowane, potem przekierowanie na logowanie |
| N5 „poprawiony ręcznie” | prawdziwy | testy importu (F03-KA3) przechodzą |

- **Testy nie zostały osłabione:** w `testy/` doszły nowe pliki, a w jednym istniejącym tylko funkcja `headers` w udawanym `next/headers` (2 linie, razem z komentarzem). Żaden oczekiwany wynik się nie zmienił; nie widzę `.skip`, `.only` ani `.todo`. Ta funkcja zwraca puste nagłówki, czyli połączenie po `http`; `https` sprawdzają osobne testy.
- **Siła nowych testów:** 12 celowych zepsuć w kopii (ustawienie ciasteczek w każdym z 3 miejsc, „Secure” zawsze, brak zapasu z adresu, brak potwierdzenia, złe konto, widoczne hasło, brak reguł hasła, treść błędu usługi, angielski nagłówek) — wszystkie wykryte.
- **`trail check`** względem `origin/main`: 6 „konfliktów” (`README.md`, `docs/plan.md`) i kilkanaście „warto zajrzeć”. Konflikty to przypadkowe zbieżności słów (styl „Szczegóły”, pole „alkohol”, integracja Supabase w Vercel, przerywanie usuwania konta), zgodnie z opisem w commicie. Learning „F01: ciasteczko sesji…” zgadza się z kodem i nie zawiera danych osobowych.

## Po wdrożeniu (na `https://vibe-koktajl.vercel.app`, konto testowe)
1. Vercel pokazuje udane wdrożenie commita `4994e26`.
2. Jeśli masz sesję zalogowaną wcześniej, **nie wylogowuj się od razu**: otwórz aplikację po ponad godzinie, powinna działać bez logowania, a w F12 → „Application” → „Cookies” przy `sb-…-auth-token` kolumna „Secure” ma być zaznaczona.
3. Wyloguj się (ciasteczko znika) i zaloguj od nowa: „Secure” zaznaczone od razu.
4. Po ponad godzinie odśwież stronę: nadal zalogowany, „Secure” nadal zaznaczone.
5. Na koncie próbnym `proba_usun`: „Usuń konto” kończy się ekranem logowania, ciasteczko znika.
6. Wpisanie adresu z `http://` przenosi na `https://`.
7. `/nie-ma-takiej-strony` po zalogowaniu pokazuje polską stronę; w Mai Tai → „Zamienniki Produktów” widać ostrzeżenie.
8. To samo logowanie raz na telefonie.

Jeśli logowanie na podglądzie przestanie działać, zapisz ekran; w Vercel można wrócić do poprzedniego wdrożenia (to Twoja decyzja).

## Sprawdzenie po wdrożeniu (29.11.2026)
Na polecenie właściciela wysłałem `main` na GitHub (`3d52f3e..4429c20`).

| Co | Wynik | Kto i jak |
|---|---|---|
| Nowa wersja na podglądzie | spełnione | ja, bez logowania: nieistniejący adres z końcówką `.png` pokazuje polską stronę (404) |
| Ekran logowania, `http://` → `https://`, `/barek` bez logowania | spełnione | ja: 200; przekierowanie 308; odesłanie 307 na logowanie |
| Sesja sprzed zmiany (bez „Secure”) | spełnione | ja, skrypt z kontem tymczasowym: działa dalej, a po odświeżeniu dostaje „Secure” i użytkownik zostaje zalogowany |
| Nagłówek klienta `x-forwarded-proto: http` | nie zdejmuje „Secure” | ja, jedno takie zapytanie ze skryptu |
| Usunięcie konta przez aplikację | spełnione | ja, skrypt: 200, ciasteczko skasowane (z „Secure”), potem `/barek` odsyła na logowanie |
| Kod przeglądarki na podglądzie | zawiera regułę „Secure przy `https`” | ja, odczyt wdrożonych plików (pierwszy, zbyt wąski wzorzec jej nie znalazł) |
| „Nie znaleziono strony” i ostrzeżenie w Mai Tai po zalogowaniu | spełnione | ja, skrypt |
| „Secure” po zalogowaniu w prawdziwej przeglądarce | spełnione | **sprawdzenie właściciela** (odpowiedź „ma”); przeglądarki i urządzenia nie zapisano |

Po próbie konto tymczasowe usunięte (4 konta, 0 tymczasowych). Skrypt i zapis: `mvp-poprawki-proba-podglad` w folderze notatek.

**Z listy „Po wdrożeniu” nadal bez potwierdzenia:** wylogowanie i usunięcie konta klikane w przeglądarce (punkty 3 i 5), wejście po ponad godzinie w przeglądarce (punkty 2 i 4; skrypt tylko udawał wygaśnięcie) i logowanie na telefonie (punkt 8). Panelu Vercel (punkt 1) nie oglądałem; nowa wersja działa.

## Czego nie sprawdziłem
(stan z chwili weryfikacji; to, co sprawdzono po wdrożeniu, jest w sekcji wyżej)
- podglądu z tymi zmianami (nie były wysłane) i prawdziwej przeglądarki pod `https://`;
- logowania i wylogowania w prawdziwej przeglądarce ani na telefonie pod adresem sieci domowej (hasła wpisuję w przeglądarce tylko pod `localhost` i tylko do udawanej usługi);
- polecenia zmiany hasła z prawdziwej klawiatury (zostaje Twoje sprawdzenie z `README.md`) i na produkcji (projektu produkcyjnego nie ma);
- odrzucenia słabego hasła przez prawdziwą usługę;
- Safari i Firefoksa, czytnika ekranu i samej klawiatury;
- czy Vercel nadpisuje `x-forwarded-proto`;
- zawartości plików z kluczami (nie czytałem; skrypty wczytywały je funkcjami projektu, jak testy).

## Co robiłem na bazie i w folderze
- Baza deweloperska: `npm test` (jak zwykle ustawia też dane i hasła kont testowych), próby na kontach tymczasowych, import tylko próbny. Po wszystkim 4 konta, 0 tymczasowych. Haseł zmieniałem tylko kontom tymczasowym (poza tym, co robią same testy).
- `.claude/launch.json` zmieniłem na czas próby w przeglądarce i przywróciłem. W folderze projektu doszedł tylko ten raport i wniosek Trail-code (niżej).
- Skrypty i logi: folder notatek `side-session-notes\local_923ec855-…`, pliki `mvp-poprawki-*` (folder nie jest trwały). Skrypty `proba-*` i `stan-kont` przyjmują folder projektu; `proba-ciasteczka` także adres komputera w sieci domowej i wymaga działającego `npm run dev`. `serwer`, `psuj` i `proba-haslo-atrapa` wymagają obok folderu `kopia` (pliki z gita i dowiązane `node_modules`).

## Wniosek Trail-code
Zapisany za zgodą właściciela: `.trail/learnings/2026-11-28-faza-c-mvp-zmiana-has-a-maciek.md` („Faza C MVP: zmiana hasła nie odbiera od razu dostępu staremu logowaniu”). Ma tylko część „Watch out”; decyzji o brzmieniu komunikatu (MPP-Z1) nie zawiera, bo jeszcze nie zapadła.
