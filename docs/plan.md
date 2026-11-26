# Plan techniczny: VibeKoktajl
Wersja 2 · 16.11.2026 · Faza A (plan techniczny, bez kodu), po decyzjach właściciela z 16.11.2026 · Źródła: `AGENTS.md`, `docs/specyfikacja.md` (v4), 17 kart w `docs/funkcje/`, `DESIGN.md` (v2), `prototyp/index.html` (v8), dokumentacja usług sprawdzona 16.11.2026 (sekcja 4).

**Status planu:** czeka na akceptację właściciela. Decyzje PA-3, PA-4, PA-5, PA-6, PA-10, PA-11, PA-12 są podjęte i wpisane do specyfikacji (v4, DEC-16…DEC-22), kart F05, F06, F07, F09, F15, F16 i `DESIGN.md` — za Twoją zgodą z 16.11.2026. PA-7 odroczone do F11. Blokada PA-1 (hosting) jest przesunięta na pierwsze wdrożenie za Twoją zgodą (16.11.2026; zapisane w specyfikacji, Q9). Budowa (Faza B) zaczyna się po zadaniach właściciela Z-1…Z-4 (sekcja 9). Pozostałych zmian specyfikacji i kart nie wprowadzam bez zgody.

## 1. Stan funkcji
Kolejność = kolejność budowy (sekcja 10 specyfikacji, doprecyzowana w sekcji 8 tego planu). Tabela „Stan funkcji” w `README.md` musi być z nią zgodna.

| ID | Funkcja | Priorytet | Poziom | Kamień / dni | Zależy od | Status | Commit |
|---|---|---|---|---|---|---|---|
| F00 | Fundament i zabezpieczenia | MVP-1 | Wysoki | K1 / 1 | — | zrobione (przed Fazą C) | „F00: Fundament i zabezpieczenia” |
| F15 | Treści startowe z researchu | MVP-1 | Wysoki | K1–K2 / 1–8 (porcjami, PA-10) | F00 (tylko format z tego planu) | zrobione (przed Fazą C): porcje 1–4 zaakceptowane | „F15: porcja 4 – okazje i zamienniki” |
| F01 | Konto: rejestracja, logowanie, wylogowanie | MVP-1 | Wysoki | K1 / 2 | F00 | zrobione (Faza C: WARNING; sprawdzone ręcznie) | „F01: Konto: rejestracja, logowanie, wylogowanie” |
| F02 | Powitanie i imię w profilu | MVP-1 | Wysoki | K1 / 3 | F01 | zrobione (Faza C: WARNING; sprawdzone ręcznie) | „F02: Powitanie i imię w profilu” |
| F03 | Katalog produktów: import i zdjęcia | MVP-1 | Wysoki | K1 / 4 | F00, F15 (porcje produktów) | zrobione (Faza C: WARNING; zdjęcia sprawdzone ręcznie) | „F03: Katalog produktów: import i zdjęcia” |
| F05 | Barek: przegląd i usuwanie | MVP-1 | Wysoki | K1 / 4–5 | F01, F03 | do zrobienia | — |
| F06 | Dodawanie produktu do barku | MVP-1 | Średni | K1 / 5 | F05 | do zrobienia | — |
| F04 | Przepisy, okazje i zamienniki: import | MVP-1 | Średni | K2 / 6 | F03, F15 (porcje przepisów) | do zrobienia | — |
| F08 | Okazja i dobór propozycji | MVP-1 | Wysoki | K2 / 6–7 | F04, F05 | do zrobienia | — |
| F09 | Propozycje z brakami i przeliczeniem | MVP-1 | Średni | K2 / 7–8 | F08 | do zrobienia | — |
| F10 | Szczegóły drinka: zakładki i przygotowanie | MVP-1 | Średni | K2 / 8 | F09 | do zrobienia | — |
| F12 | Wybór drinka i lista zakupów | MVP-1 | Średni | K2 / 9 | F10 | do zrobienia | — |
| F16 | Odejmowanie zużytych ilości z barku | MVP-2 | Wysoki | K3 / 10–11 | F12 | do zrobienia | — |
| F11 | Dopasowanie smaku i mocy | MVP-2 | Średni | K3 / 11–12 | F10 | do zrobienia | — |
| F14 | Usunięcie konta i danych | MVP-2 | Wysoki | K3 / 12–13 | F01, F05 | do zrobienia | — |
| F07 | Szczegóły produktu | MVP-2 | Średni | K3 / 13 | F05 | do zrobienia | — |
| F13 | Instalacja jako PWA | MVP-2 | Średni | K3 / 14 | F00 | do zrobienia | — |

Zmiany względem tabeli ze specyfikacji: F14 stoi przed F07 i F13, bo R5 mówi, że F14 musi być gotowa przed bramką prawdziwych danych, a F07, F11, F13 są kandydatami do „Później”.

## 2. Następny krok
**Teraz:** decyzja właściciela o znaleziskach z Fazy C po F03 (F03-Z1…Z5; propozycja: Z1 i Z2 poprawić w małej osobnej porcji), potem F05 i F04. Znaleziska nie blokują F05; Z1 trzeba poprawić przed pierwszą zmianą kodu kreskowego istniejącego produktu w plikach treści.

F03 zbudowana 26.11.2026: właściciel wysłał migrację (kubełek `zdjecia-produktow`) i uruchomił import na projekcie deweloperskim — 58 rodzajów, 87 produktów, 31 z 31 zdjęć; w bazie razem z danymi tymczasowymi 63 i 92. Odczyt po imporcie: kody i wskazania premium/dyskont zgodne z plikami, ponowny przebieg próbny bez zmian, `npm test` 283/283. Faza C: WARNING (`docs/weryfikacja/F03.md`) — F03-KA1…KA6 spełnione, znaleziska: 1 średnie (Z1), 4 drobne (Z2–Z5) i 4 informacje (Z6–Z9), kod bez zmian. 26.11.2026 właściciel sprawdził zdjęcia produktów w panelu Supabase — bez uwag.

F00 zbudowana 26.11.2026 (Z-1…Z-4 wykonane, migracja na projekcie deweloperskim). Faza C zrobiona: WARNING (`docs/weryfikacja/F00.md`); znaleziska Z-02, Z-04 i Z-07 poprawione, `npm test` 92/92.
Sprawdzenia ręczne F00 oraz decyzje o Z-01 i Z-03 są zapisane w `docs/weryfikacja/F00.md`. F15, porcja 1 zaakceptowana 26.11.2026: 40 przepisów i 58 rodzajów składników w `tresci/lista-przepisow.md`.
1. F15, porcja 2 zaakceptowana 26.11.2026 (partie A–D): 58 rodzajów w `tresci/rodzaje.yaml` i 87 produktów w `tresci/produkty/`, źródła w `tresci/zrodla.yaml`; F03 ma już produkty do importu. F15, porcja 3 zaakceptowana 26.11.2026 (partie A–D): 40 przepisów w `tresci/przepisy/`; F15, porcja 4 zaakceptowana 26.11.2026: 6 okazji w `tresci/okazje.yaml` i zamienniki przy 55 z 58 rodzajów w `tresci/rodzaje.yaml`; powstało polecenie `npm run tresci:sprawdz` (F15-KA1…KA5), więc F15 jest zakończona (weryfikacja zbiorcza w Fazie C po F06), a F04 ma komplet treści i czeka tylko na F03.
2. F01 zbudowana 26.11.2026: próba z adresem `.invalid` udana, wyzwalacz nicku włączony na projekcie deweloperskim, test Z-03 dodany, `npm test` 177/177. Wygląd logowania dopisany do `DESIGN.md` za zgodą właściciela. Faza C: WARNING (`docs/weryfikacja/F01.md`); 26.11.2026 właściciel sprawdził konto ręcznie na komputerze i telefonie i wylogował narzędzie Supabase. Uwagi z Fazy C za zgodą właściciela: Z2 i Z4 poprawione, Z3 dopisane do warunków przed prawdziwymi danymi, Z5 we „Wnioskach”, Z1 przy F05. Panel Supabase nie ma opcji wpisania nowego hasła (sprawdził właściciel); skrypt do zmiany hasła odłożony, jest warunkiem przed prawdziwymi danymi.
   F02 zbudowana 26.11.2026 (bez zmian w bazie; na życzenie właściciela w tej samej sesji co F01), `npm test` 206/206. 26.11.2026 właściciel sprawdził powitanie ręcznie na komputerze i telefonie (F02-KA1 i KA5). Faza C: WARNING (`docs/weryfikacja/F02.md`); za zgodą właściciela poprawione Z3 i Z4, Z1 przy F05, Z2 i Z6 w „Później”, Z5 bez zmian. Następnie F03 (po produktach z F15).
3. Zdjęcia drinków, zmiana z 26.11.2026 (PA-2): zamiast ilustracji fotorealistyczne obrazy z Gemini w jednym stylu (prompt w `docs/wzor-grafik/prompt-gemini.md`). Komplet 40 plików leży w `tresci/zdjecia/przepisy/{klucz}.jpg`, aplikacja wczyta je importem w F04. Stare ilustracje i generator usunięte. Za zgodą właściciela decyzja jest w specyfikacji jako DEC-25 (zastępuje DEC-23) i w `DESIGN.md`. W repozytorium są kopie 1200×896 (razem 3,2 MB, wybór właściciela); oryginały 2400×1792 (77,9 MB) leżą tylko na komputerze właściciela w `tresci/zdjecia/oryginaly/` (poza gitem — warto mieć ich kopię zapasową).
4. 26.11.2026 na polecenie właściciela wysłano na GitHub commity do `0d0addb`; kolejne wysyłki: decyzja właściciela.

Pytania z sekcji 13.2 i 13.3: PA-8, PA-1, PA-7 przed odpowiednimi etapami.

## 3. Przegląd specyfikacji (PASS / WARNING / FAIL)
**Werdykt ogólny: WARNING.** Specyfikacja jest spójna i da się z niej budować; miała jedną sprzeczność wewnętrzną (FAIL: U-01), którą usuwa wersja 4 (DEC-16), i 19 uwag (WARNING: U-02…U-20), które da się zamknąć krótką decyzją właściciela — część zamknęły już decyzje z 16.11.2026 (patrz „Stan znalezisk po decyzjach” niżej). Sprawdziłem: kompletność modelu danych, zgodność kart ze specyfikacją i `AGENTS.md`, zależności między kartami, testowalność kryteriów, zgodność z `DESIGN.md`.

| Obszar | Ocena | Uwagi |
|---|---|---|
| Cel, użytkownicy, zakres (§1–3) | PASS | Zakres jasny, „Później” rozdzielone na decyzje i propozycje agenta. |
| Role i uprawnienia (§4) | PASS | Trzy role, jasne granice; „właściciel treści” poza aplikacją. |
| Ekrany i ścieżki (§5) | WARNING | U-10 (stan wyborów między ekranami), U-14 (przycisk F16 w F12). |
| Model danych (§6) | WARNING (v3: FAIL) | U-01 usunięte przez DEC-16 (sztuki bez %, zużyte znikają); luki techniczne U-08. |
| Ochrona danych (§7) | WARNING | U-04 (blokada logowania), U-12 (blokada czytania `.env` na Windows), U-02 (hosting). |
| Założenia techniczne (§8) | WARNING | Logowanie nickiem nie jest wprost wspierane (U-03, rozwiązane w sekcji 5). |
| Wymagania ogólne (§9) | WARNING | U-07 (rozmiary tekstu sprzeczne z `DESIGN.md`). |
| Funkcje i zależności (§10) | PASS | 17 funkcji, 17 kart, graf zależności bez cykli. |
| Decyzje i założenia (§11) | PASS | DEC-1…15 i A2–A20 spójne z kartami. |
| Pytania i ryzyka (§12) | WARNING | Q9 miało być rozstrzygnięte „przed Fazą A”; nowe ryzyka R7–R9 poniżej. |
| Jak budować (§13) | WARNING | U-17 (tempo: R5), U-18 (Faza C po każdej karcie). |
| Karty F00–F16 | WARNING | Kryteria testowalne; luki w U-05, U-06, U-09, U-11, U-13, U-15, U-16. |

### Znaleziska
| ID | Ocena | Gdzie | Problem | Propozycja | Decyzja potrzebna przed |
|---|---|---|---|---|---|
| U-01 | rozstrzygnięte (w v3: FAIL) | §6 Pozycja w barku; F06-KA2; F16-KA2/KA3 | „Liczba sztuk 1–20” i odrzucanie 0 także z pominięciem formularza (F06) kłócą się z F16, gdzie po odjęciu limonek mają zostać 0 i opis „Skończył się”. Przy sztukach nie ma też skąd wziąć „stan %”, którego wymaga pasek w F05 i podsumowanie w F16. | Decyzja właściciela (DEC-16): sztuki bez stanu w %, a pozycja zużyta w całości znika z barku — zero sztuk nigdy nie jest zapisane, więc ograniczenie 1–20 zostaje bez zmian i kolumna z początkową liczbą sztuk jest niepotrzebna. Wprowadzone w specyfikacji v4 i kartach F05, F06, F07, F09, F16; zamyka też punkt „stan przy sztukach” z listy decyzji Fazy A. | zamknięte |
| U-02 | WARNING | §8, Q9 | Hosting nie jest potwierdzony. Vercel Hobby jest tylko do użytku osobistego/niekomercyjnego; umowa powierzenia (DPA) obejmuje według odczytu plany Pro i Enterprise; w Hobby Vercel zastrzega sobie użycie „Your Content” do trenowania modeli AI (sprawdziłem w tekście regulaminu z 19.10.2026). Przy danych fikcyjnych to bez znaczenia, przy prawdziwych użytkownikach — tak. | Hobby na czas budowy i testów na danych fikcyjnych; przed bramką prawdziwych danych decyzja: Vercel Pro albo inny hosting. | pierwszym wdrożeniem → PA-1 |
| U-03 | WARNING | §8 „Logowanie” | Supabase nie ma logowania samym loginem. Rozwiązanie: techniczny adres e-mail z nicku (sekcja 5, D-A1). Nie jest to opisane w dokumentacji (ani wspierane, ani zakazane); z kodu usługi wynika, że adres jest sprawdzany tylko pod względem formatu. | Test na projekcie deweloperskim jako pierwszy krok F01 („spike”); plan awaryjny w sekcji 5. | F01 |
| U-04 | WARNING | A17, F01 | „Po 5 nieudanych próbach blokada” nie jest możliwa na darmowym planie: usługa limituje tylko liczbę zapytań z jednego adresu IP (150 logowań / 5 min), bez blokady konta. A17 mówi „według możliwości usługi”, więc nie jest to sprzeczność, ale zabezpieczenie jest słabsze, niż sugeruje spec. | MVP: limity usługi + obniżenie limitu w panelu + hasło min. 8 znaków; blokada konta lub CAPTCHA (Cloudflare Turnstile / hCaptcha) do „Później”. | F01 → PA-9 |
| U-05 | WARNING | F15-KA1 vs model | „Co najmniej 5 przepisów z każdą bazą: rum, wermut, prosecco, gin, whisky” — w modelu nie ma pola grupującego rodzaje składników w „rodziny” (np. biały i ciemny rum = rum). Test nie ma na czym się oprzeć. | Kolumna `rodzina_bazy` w Rodzaju składnika (pole techniczne, nie zmienia zachowania). | F00 → PA-5 |
| U-06 | WARNING | F15 / §6 Produkt | Pole `marka` jest wymagane, a F15-KA3 żąda produktu premium dla *każdego* rodzaju użytego w przepisach — także dla lodu, mięty, limonek, wody. | Konwencja treści: dla artykułów bez marki `marka = „bez marki”`, a produkt dyskontowy = ten sam produkt (zakładka dyskontowa nie pokazuje wtedy „Brak tańszego odpowiednika”). | F15 → PA-5 |
| U-07 | WARNING | §9 vs `DESIGN.md` | §9: „tekst co najmniej 16 px”. `DESIGN.md`: etykiety i znaczniki 11 px, nawigacja 12 px, przyciski 14 px. Znaczniki „✓ / za mało / brakuje” niosą kluczową informację. Specyfikacja ma pierwszeństwo, więc dosłownie 11 px byłoby błędem. | Wyjątek dla etykiet (WERSALIKI, mono) lub podniesienie do min. 12–14 px; decyzja właściciela, potem poprawka `DESIGN.md`. | F00 (tokeny stylu) → PA-6 |
| U-08 | WARNING | §6 | Brakujące pola techniczne wynikające z reguł: `wycofany` w Produkcie (A20), `klucz` do powiązań w plikach treści i imporcie, `rodzina_bazy` (U-05), licencja zdjęcia przy Przepisie (jeśli będą zdjęcia drinków), `zrodlo` pozycji treści (F15-KA4). Rodzaj → produkt premium → rodzaj tworzy zależność okrężną przy imporcie. | Pola dodane jako techniczne (lista w sekcji 6); import dwuprzebiegowy (sekcja 7). | F00 → PA-5 |
| U-09 | WARNING | F08/F09 | F08 sortuje „najmniej brakujących składników”, a obliczenie braków (z liczbą osób i stanem w ml) opisuje F09. F08 nie zadziała bez logiki z F09. | Wspólny moduł `domena/braki` powstaje w F08 (bez interfejsu); F09 dokłada widok i swoje testy KA1–KA3. | F08 (informacja, bez pytania) |
| U-10 | WARNING | F08 pkt 6, F10, F07 | Wybory z E4 (okazja, osoby, smak, moc, baza) „zostają w pamięci”, ale F10 wchodzi też z F07 i po odświeżeniu — skąd wtedy liczba osób N? | Okazja, osoby, smak, moc, baza w parametrach adresu (bez danych osobowych); opis własny tylko w pamięci karty przeglądarki; brak parametru → N = 1 z linkiem „zmień liczbę osób”. | F08 (informacja) |
| U-11 | WARNING | F10/F11/F12/F16 | Tryb „bez alkoholu”: zamiennik bezalkoholowy to tekst do 300 znaków, bez ilości i produktów. Nie wiadomo, co pokazują zakładki premium/dyskont, co trafia na listę zakupów i co odejmuje F16. | Wszystkie składniki z alkoholem (produkt o mocy > 0, nie tylko rola „baza”) zastępowane jednym blokiem z tekstem zamiennika z przepisu (bez ilości); pozostałe składniki liczone normalnie; blok pominięty na liście zakupów i w odejmowaniu. | F11 → PA-7 |
| U-12 | WARNING | F00-KA3, §7 | Blokada czytania `.env` regułami `deny` jest „najlepszym wysiłkiem”: według dokumentacji reguły `Read` obejmują proste polecenia plikowe (`cat`, `head`, `tail`, `sed`), ale nie `grep -r` ani skrypty; na Windows nie działa piaskownica; zachowania narzędzia PowerShell nie opisano. | Reguły `deny` dla `Read`, `Edit`, `Bash`, `PowerShell` + test ręczny każdą drogą; dodatkowo agent nie uruchamia poleceń drukujących środowisko. Dokładna lista w F00. | F00 (informacja) |
| U-13 | WARNING | F09/F16 | Jednostki „łyżeczki”, „krople”, „listki”, „do uzupełnienia” nie mają reguły przeliczenia na stan z barku (np. 8 listków mięty × 6 osób przy produkcie liczonym w pęczkach). | Stałe: łyżeczka = 5 ml, kropla = 0,05 ml; „listki” i „do uzupełnienia” tylko sprawdzają obecność w barku i nie są odejmowane. | F09 → PA-8 |
| U-14 | WARNING | F12 pkt 5 vs F16 | F12 (MVP-1) wymienia przycisk „Przygotowałem — odejmij z barku”, którego działanie powstaje dopiero w F16 (MVP-2). | W F12 przycisk nieaktywny z opisem „wkrótce” (albo ukryty); F16 go włącza. | F12 (informacja) |
| U-15 | WARNING | A18 | Pojemności dla kategorii „inne”: „200–1500 ml” to przedział, a F06-KA5 wymaga dokładnej listy. | Lista z prototypu: 200, 250, 330, 500, 1000, 1500 ml. | F06 → PA-8 |
| U-16 | WARNING | F13-KA1 | „Narzędzie audytu PWA”: według wyników wyszukiwania Lighthouse od wersji 12 (2024) nie ma już kategorii PWA. | Kryterium sprawdzane: (a) test automatyczny pól manifestu i rejestracji service workera, (b) ręcznie w Chrome (panel Aplikacja → Manifest, „instalowalność”). | F13 (informacja) |
| U-17 | WARNING | R5, §13 | 17 kart w 14 dni, w tym 9 kart poziomu Wysoki; F15 to kilkadziesiąt przepisów i ok. 60–90 produktów ze źródłami, a każda porcja wymaga Twojej akceptacji. Zapas czasu praktycznie nie istnieje. | Punkty kontrolne i kolejność cięć w sekcji 8; F15 w porcjach i w kilku sesjach. | F15 → PA-10 |
| U-18 | WARNING | §13 Faza C | Faza C „po każdej karcie” podwaja liczbę sesji (34 w 14 dni). | Faza C obowiązkowo po kartach dotykających danych użytkownika i ochrony (F00, F01, F02, F05, F14, F16) oraz zbiorczo po każdym kamieniu; reszta w `docs/weryfikacja/MVP.md`. | F00 → PA-11 |
| U-19 | WARNING | F00, §8 | Na komputerze nie ma Node.js ani Dockera (sprawdziłem 16.11.2026). Bez Dockera nie ma lokalnej bazy Supabase, więc testy mogą działać tylko na deweloperskim projekcie w chmurze. | Node.js LTS instaluje właściciel (Z-1); testy bazy na projekcie deweloperskim, z własnymi kontami testowymi (sekcja 6). | F00 |
| U-20 | WARNING | §12 R4 | Ryzyko R4 (braki w zewnętrznych bazach) sprawdziło się: Open Food Facts ma dla Polski bardzo mało alkoholi (sekcja 4). | Zdjęcia produktów: OFF tylko tam, gdzie istnieją i mają licencję; reszta — grafika zastępcza; własne zdjęcia właściciela jako opcja. | F15 → PA-3 |

**Stan znalezisk po decyzjach z 16.11.2026:**
- zamknięte: U-01 (DEC-16), U-18 (DEC-20), U-20 (DEC-17: grafika zastępcza zamiast braków zdjęć), U-05, U-06, U-08 (DEC-21: pola techniczne i „bez marki”), U-07 (DEC-22: rozmiary tekstu), U-17 częściowo (DEC-19: F15 w porcjach; tempo nadal wymaga punktów kontrolnych z sekcji 8);
- odroczone: U-11 (tryb „bez alkoholu” — PA-7, przed F11);
- bez zmian, czekają na odpowiedzi: U-02 (PA-1), U-04 (PA-9), U-13, U-15 (PA-8); U-03, U-09, U-10, U-12, U-14, U-16, U-19 to informacje rozwiązywane w odpowiednich kartach.

**PASS (sprawdzone):** wszystkie pola modelu mają właściciela, widoczność i kategorię danych; niezmienniki N1–N5 są testowalne i mają karty, które je sprawdzają; kryteria akceptacji mają oznaczenie [test]/[ręcznie]; reguły z `AGENTS.md` zgadzają się z §7; zależności kart nie tworzą cykli; DEC-15 („martini” = wermut) jest uwzględniony w F15.

**Nowe ryzyka (propozycja dopisania do §12 po Twojej zgodzie):**
- R7: Darmowy plan Supabase wstrzymuje projekt po 1 tygodniu nieaktywności i nie robi kopii zapasowych — skutek: aplikacja przestaje działać po przerwie, utrata danych bez kopii — przed publikacją plan płatny albo świadoma akceptacja, regularny zrzut bazy poza repozytorium.
- R8: Nick nie jest sekretem, a rejestracja ujawnia, czy nick jest zajęty (wymaga tego F01-KA3) — skutek: można sprawdzać, czy dana osoba ma konto — przyjęte ryzyko przy P1.
- R9: Licencja OFF (CC BY-SA, ODbL) wymaga wymienienia źródła i udostępniania pochodnych na tych samych zasadach — skutek: obowiązek na ekranie „Źródła danych” i do sprawdzenia przy bramce (R3).

## 4. Sprawdzenie usług i licencji (stan na 16.11.2026)
Wszystko poniżej pochodzi z odczytanych stron albo kodu źródłowego; gdzie czegoś nie znalazłem, piszę wprost „nie znaleziono”. Nie jest to porada prawna.

| Usługa | Założenie ze specyfikacji | Wynik | Wniosek |
|---|---|---|---|
| **Supabase — logowanie nickiem** ([hasła](https://supabase.com/docs/guides/auth/passwords), [kod usługi](https://github.com/supabase/auth)) | „loguje e-mailem; obejście: adres techniczny” | Logowanie samym loginem: nie znaleziono. Adres e-mail jest sprawdzany tylko formatem (`ValidateFormat`), bez sprawdzania serwera pocztowego; adres jest zamieniany na małe litery; przy wyłączonym potwierdzaniu duplikat daje błąd 422 „User already registered”. Wysyłka e-maili: wbudowany dostawca 2/godz. | Adres techniczny `{nick}@vibekoktajl.invalid` (końcówka `.invalid` jest zarezerwowana i nigdy nie istnieje) działa według kodu; **potwierdzam testem w F01**. Reset hasła e-mailem niemożliwy (zgodnie z A15). |
| **Supabase — limity logowania** ([limity](https://supabase.com/docs/guides/auth/rate-limits), [CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha)) | A17: blokada po 5 próbach | Rejestracja: 30 zapytań / 5 min / IP; logowanie hasłem: 150 / 5 min / IP. Blokady konta: nie znaleziono. CAPTCHA (hCaptcha, Turnstile) jest dostępna; wymaganego planu: nie znaleziono. | U-04. Testy bazy zakładają konta administracyjnie (nie przez publiczną rejestrację), żeby nie wpaść w limit. |
| **Supabase — klucze** ([klucze API](https://supabase.com/docs/guides/getting-started/api-keys)) | „klucz publiczny” i „klucz z pełnymi uprawnieniami” | Nowe klucze: *publishable* (`sb_publishable_…`) i *secret* (`sb_secret_…`); stare `anon` i `service_role` są oznaczone jako wycofywane do końca 2026. Klucz secret użyty w przeglądarce dostaje błąd 401. Omija reguły RLS. | `.env.example` używa nowych nazw (sekcja 6). Dodatkowa ochrona dla N3. |
| **Supabase — darmowy plan** ([cennik](https://supabase.com/pricing), [limity plików](https://supabase.com/docs/guides/storage/uploads/file-limits), [kopie](https://supabase.com/docs/guides/platform/backups)) | „limity darmowego planu do sprawdzenia” | Baza 500 MB; magazyn plików 1 GB (plik do 50 MB); transfer 5 GB; 50 000 użytkowników miesięcznie; **2 aktywne projekty**; **wstrzymanie po 1 tygodniu nieaktywności**; **brak automatycznych kopii**; logi 1 dzień. Wznowienie po wstrzymaniu i czas, po którym dane przepadają: nie znaleziono. | Rozmiar wystarcza z dużym zapasem (kilkadziesiąt zdjęć i kilkaset wierszy). Dwa projekty = deweloperski + produkcyjny, bez trzeciego na testy. R7. |
| **Supabase — region UE** ([regiony](https://supabase.com/docs/guides/platform/regions), [RODO](https://supabase.com/docs/guides/security/gdpr-compliance), [DPA](https://supabase.com/legal/dpa)) | „region UE” | UE: Frankfurt (eu-central-1), Irlandia (eu-west-1), Paryż (eu-west-3), Sztokholm (eu-north-1). Londyn i Zurych **nie są w UE**, a ogólny wybór „Europa” może trafić do któregokolwiek regionu. Polski regionu brak. Baza, Auth i Storage zostają w wybranym regionie; kopie, logi i podprocesorzy mogą się różnić. DPA (wersja z 1.08.2026) istnieje, transfery oparte o standardowe klauzule umowne. Udział w EU-US Data Privacy Framework: nie znaleziono. | Wybrać **konkretnie Central EU (Frankfurt)**, nie „Europe”. Zmiana regionu później wymaga nowego projektu (nie znaleziono wprost, zakładam to). Bramka: sprawdzić podprocesorów i warunki. |
| **Supabase — migracje** ([migracje](https://supabase.com/docs/guides/deployment/database-migrations), [lokalnie](https://supabase.com/docs/guides/local-development/overview)) | „jak zmiany bazy trafią do środowiska” | Pliki SQL w `supabase/migrations`, wysyłka poleceniem `supabase db push` po `supabase login` (token osobisty) i `supabase link`. Lokalna baza (`supabase start`) wymaga Dockera. | Bez Dockera: migracje tylko na zdalny projekt, jawną zgodą właściciela (AGENTS: zmiany w usługach). Sekcja 6. |
| **Open Food Facts** ([warunki](https://world.openfoodfacts.org/terms-of-use), [dane](https://world.openfoodfacts.org/data), [API](https://openfoodfacts.github.io/openfoodfacts-server/api/)) | „licencje i pokrycie” | Baza: ODbL; treść pojedynczych wpisów: DbCL; **zdjęcia: CC BY-SA 3.0**. Wymagane wskazanie źródła z linkiem; OFF zaleca widoczne źródło w ustawieniach lub „o aplikacji”, nie znalazłem wymogu podpisu pod każdym zdjęciem. Zasady share-alike obejmują bazy pochodne i adaptacje zdjęć; czy przycięcie to adaptacja: nie znaleziono. Warunki zastrzegają prawa osób trzecich (opakowania, znaki towarowe). API: odczyt produktu 15 zapytań/min/IP, wyszukiwanie 10/min; wymagany nagłówek User-Agent z adresem kontaktowym; przy więcej niż kilkuset produktach zalecany eksport zbiorczy. | A16 (jedna strona „Źródła danych” na E8) jest zgodna z zaleceniem OFF. Zdjęcia bez podpisu (DEC-11) tworzą ryzyko R3 — zostaje do konsultacji z prawnikiem przed publikacją. Nagłówek zapytań: nazwa aplikacji bez adresu kontaktowego (decyzja właściciela, DEC-17). |
| **Open Food Facts — pokrycie** (próba kontrolna 16.11.2026, zapytania API, kilka zwróciło błąd 503) | R4: „braki marek własnych” | Produkty sprzedawane w Polsce: wódki 14, likiery 11, prosecco 1, tequila 0, whisky 0 (według tagów, które sprawdziłem; mogą istnieć inne), ginger beer 0. Gin, rum, wermut dla Polski: brak odpowiedzi (503). Na świecie wermutów 86. Marek własnych dyskontów nie sprawdzałem. | Liczby orientacyjne, ale wystarczają: OFF **nie będzie głównym źródłem** katalogu dla polskich alkoholi. Dane i opisy z researchu (F15), OFF dla kodu kreskowego i zdjęcia tam, gdzie jest. |
| **TheCocktailDB** ([API](https://www.thecocktaildb.com/api.php), [warunki](https://www.thecocktaildb.com/terms_of_use.php)) | „warunki, jeśli używana w researchu” | Klucz testowy „1” tylko do rozwoju i celów edukacyjnych; do publikacji aplikacji potrzebny płatny klucz (Premium, jednorazowo 10 USD). Strona warunków nosi nagłówek siostrzanego serwisu (TheMealDB) — niejednoznaczne. Licencja danych: nie znaleziono; zakaz scrapowania; limity zapytań: nie znaleziono. | **Nie używamy jako źródła danych ani zdjęć.** Najwyżej inspiracja przy ustalaniu listy drinków; przepisy piszemy własnymi słowami i weryfikujemy w co najmniej 2 niezależnych źródłach (decyzja właściciela, DEC-18). |
| **Zdjęcia drinków** ([Unsplash](https://unsplash.com/license), [Pexels](https://www.pexels.com/license/)) | Q7 | Unsplash i Pexels: użycie komercyjne i niekomercyjne bez atrybucji, możliwość modyfikacji; zakaz sprzedaży niezmienionych kopii; Pexels zakazuje sugerowania poparcia przez markę lub osobę. Wikimedia Commons: strona z zasadami zwróciła 404 — nie sprawdzone. | Dwie drogi (PA-2): (A) grafiki generowane z `DESIGN.md` („gradient z sylwetką szklanki” — zero ryzyka, zero czasu), (B) wybrane zdjęcia z Unsplash/Pexels. |
| **Vercel** ([regulamin](https://vercel.com/legal/terms), [Hobby](https://vercel.com/docs/plans/hobby), [regiony](https://vercel.com/docs/functions/configuring-functions/region), [logi](https://vercel.com/docs/observability/runtime-logs), [DPA](https://vercel.com/legal/dpa)) | Q9: „Vercel (propozycja)” | Hobby: tylko użytek osobisty/niekomercyjny; Vercel może wyłączyć projekt na Hobby bez powiadomienia. W Hobby i próbnym Pro Vercel może używać „Your Content” do trenowania modeli AI; na płatnym Pro wyłączone domyślnie. Domyślny region funkcji: Waszyngton (iad1); na Hobby jeden region, Frankfurt (fra1) ustawia się w `vercel.json`. Logi uruchomieniowe na Hobby: 1 godzina; czy zawierają IP: nie znaleziono. DPA według odczytu dla Pro i Enterprise; Vercel jest w EU-US Data Privacy Framework. Pro: 20 USD/mies. | U-02, PA-1. Funkcje serwerowe w `fra1` (blisko bazy w Frankfurcie). W adresach i logach nie ma danych osobowych (reguła z `AGENTS.md`). |
| **Next.js, Node.js, pakiety** ([czcionki](https://nextjs.org/docs/app/getting-started/fonts), [PWA](https://nextjs.org/docs/app/guides/progressive-web-apps), rejestr npm) | wybór frameworka | Next.js 16 (najnowsza 16.4.6), Node.js min. 20.9; w wersji 16 plik `middleware.ts` zastąpiony przez `proxy.ts`. Rejestr npm 16.11.2026: React 19.3.1, supabase-js 2.119.0, @supabase/ssr 0.12.7, Vitest 5.1.0, sharp 0.35.5, Playwright 1.65.1; TypeScript 7.0.2 i Tailwind 4.3.5 istnieją, ale ich zgodność z Next.js ustala F00. | Wersje przypina F00 w `package-lock.json`. |
| **Fonty** ([next/font](https://nextjs.org/docs/app/getting-started/fonts), metadane [Fontsource](https://api.fontsource.org/v1/fonts/saira-condensed)) | „z Google czy z własnego hostingu” | Saira Condensed, EB Garamond, JetBrains Mono: licencja SIL Open Font License 1.1; wszystkie mają grubość 400 i podzbiór `latin-ext` (polskie znaki). `next/font/google` serwuje fonty z domeny aplikacji i przeglądarka nie łączy się z Google. Treść oficjalnej strony Google o prywatności fontów: nie udało się odczytać (strona ładowana skryptem). | Fonty z własnej domeny (D-A6). `DESIGN.md` mówi „ładowane z Google Fonts” — propozycja poprawki w PA-6. |
| **Claude Code — blokada `.env`** ([uprawnienia](https://code.claude.com/docs/en/permissions)) | F00 pkt 3 | Składnia jak w `.gitignore`, kolejność `deny` → `ask` → `allow`; wyjątek zapisuje się jako `Read(!.env.example)` po regule, którą wyłącza; `Read` w `deny` blokuje też `Edit`/`Write` na tej ścieżce. Reguły obejmują proste polecenia plikowe w Bash; na Windows brak piaskownicy; PowerShell: nie znaleziono. | U-12. Konfiguracja w F00, z testem ręcznym każdą drogą. |

## 5. Decyzje Fazy A
Odpowiedzi na listę „Decyzje dla Fazy A” z §8 specyfikacji. Wpisy D-A1…D-A8 to decyzje techniczne, które nie zmieniają zachowania opisanego w specyfikacji; wszystko, co je zmienia, jest w sekcji 13.

**D-A1 · Logowanie nickiem.** Konto w Supabase Auth ma adres `{nick małymi literami}@vibekoktajl.invalid`; hasło idzie z przeglądarki prosto do usługi (nasz serwer go nie widzi). Wyłączone: potwierdzanie e-maila, logowanie anonimowe, telefon i zewnętrzni dostawcy. Minimalna długość hasła 8 ustawiona w panelu (serwer ją egzekwuje; F01-KA4 to sprawdza). Format nicku (`^[a-z0-9_]{3,20}$` po zamianie na małe litery i obcięciu spacji) i domenę techniczną sprawdza wyzwalacz w bazie na tabeli `auth.users`, żeby nikt nie założył konta z prawdziwym e-mailem ani nickiem spoza reguły, nawet z pominięciem formularza. **Wyzwalacz na `auth.users` nie jest potwierdzony w dokumentacji** (strona o danych użytkownika pokazuje tylko wyzwalacz po wstawieniu i ostrzega, że jego błąd może zablokować rejestrację) — sprawdza to F01; wariant awaryjny to sprawdzanie nicku w trasie serwerowej tworzącej konto, ale wtedy hasło przechodziłoby przez nasz serwer i potrzebuję Twojej zgody. Nick w aplikacji wynika z sesji (część adresu przed „@”), nigdy z pola ani adresu URL i nie trafia do logów. **Skutek dla resetu hasła:** brak resetu e-mailem; zapomniane hasło zmienia właściciel (A15) — czy panel Supabase pozwala ustawić hasło ręcznie, sprawdza F01; jeśli nie, proponuję mały skrypt właściciela (zmiana zakresu F01 — zapytam wtedy). **Plan awaryjny**, jeśli test w F01 pokaże odrzucanie adresu `.invalid`: inna zarezerwowana końcówka (`.test`) albo domena, którą właściciel kontroluje.

**D-A2 · Framework i struktura.** Next.js 16 (App Router) + React + TypeScript, hosting Vercel w regionie `fra1`, dane w Supabase (Frankfurt). Powód: serwer potrzebny jest tylko do usuwania konta (klucz secret, F14) i do przekierowań niezalogowanych; Next.js daje jedno miejsce na stronę, serwer i `manifest`. Style: zwykły CSS z tokenami z `DESIGN.md` jako zmiennymi (bez Tailwinda; prototyp ma te same zmienne). Menedżer pakietów: npm. Hosting Vercel w `fra1` obowiązuje, jeśli PA-1 go potwierdzi. Testy: Vitest (+ React Testing Library dla komponentów), Playwright tylko dla przepływów z dwiema sesjami (F05-KA4, F10-KA4, F11-KA4) i jednego testu przejścia całej ścieżki. Identyfikatory w bazie i logice domenowej po polsku, bez polskich znaków (`pozycje_barku`), komentarze po polsku. Struktura katalogów w sekcji 6.

**D-A3 · PWA.** `src/app/manifest.ts` (nazwa „VibeKoktajl”, `display: standalone`, orientacja pionowa, tło i kolor motywu `#000000`, ikony 192 i 512 oraz wersja „maskable”), `apple-touch-icon` 180×180 dla iPhone’a; ikony generowane z jednego SVG (biały kieliszek na czerni, `sharp`). Service worker własny, minimalny: obsługuje wyłącznie nawigację i pokazuje statyczną stronę „Brak połączenia z internetem. VibeKoktajl działa online.” z przyciskiem „Spróbuj ponownie”; **niczego innego nie zapisuje w pamięci podręcznej** (F13-KA5). Rejestrowany tylko w buildzie produkcyjnym; plik `sw.js` bez cache. Do sprawdzenia na iPhonie w F13: osobna sesja logowania w trybie „ekran początkowy”.

**D-A4 · Format treści i import (F15, F03, F04, N5).** Pliki YAML w katalogu `tresci/`, szczegóły w sekcji 7. Import dwuprzebiegowy z przebiegiem próbnym, raportem i potwierdzeniem; powiązania po kluczu tekstowym; ochrona N5 przez znacznik `poprawiony_recznie`.

**D-A5 · Źródła danych i zdjęć produktów.** Katalog z researchu (F15), OFF jako źródło kodu kreskowego i zdjęcia, gdzie istnieje; fotografie z licencją CC BY-SA 3.0 (OFF) pokazywane bez podpisu, z jedną stroną „Źródła danych” (A16); bez zdjęcia — grafika zastępcza (sylwetka butelki wg kategorii, w stylu `DESIGN.md`). Grafika zastępcza jest decyzją właściciela (DEC-17); własne zdjęcia właściciela w `tresci/zdjecia/` z licencją „własne” zostają możliwością na później, nie wymogiem MVP. Zapytania do OFF: nagłówek z nazwą aplikacji i wersją, bez adresu kontaktowego (zgoda właściciela, DEC-17). Zdjęcia drinków: PA-2. TheCocktailDB nie jest źródłem (DEC-18, sekcja 4). Pliki zdjęć: konwersja do WebP w dwóch rozmiarach (miniatura 160 px, widok 480 px) przy imporcie, publiczny kubełek w magazynie Supabase, zapis tylko kluczem secret; wyświetlane zwykłym znacznikiem obrazu (bez optymalizacji obrazów Vercela, żeby nie wchodzić w jej limity). Licencja i źródło zdjęcia w tabeli niewidocznej dla użytkowników (DEC-11).

**D-A6 · Fonty.** `next/font/google` z podzbiorami `latin` i `latin-ext`, grubość 400; w buildzie nie może być odwołań do `fonts.googleapis.com` ani `fonts.gstatic.com` (test w F00).

**D-A7 · Migracje i import na produkcji.** Migracje to pliki SQL w `supabase/migrations/`, zatwierdzane w repozytorium. Agent je pisze; na projekt deweloperski wysyła je po Twojej zgodzie w danej sesji (`npx supabase db push`; Docker niepotrzebny). Na produkcję tylko właściciel, po bramce. Import na produkcji: te same polecenia z osobnym plikiem środowiska `.env.production` (ignorowanym przez git) uruchamiane wyłącznie przez właściciela; skrypt przed zapisem wypisuje adres projektu (bez kluczy), wymaga wpisania słowa „PRODUKCJA” i odmawia, jeśli zmienna `SRODOWISKO` nie zgadza się z adresem.

**D-A8 · Odejmowanie (F16): stan, sztuki i znikanie pozycji (DEC-16).** Sztuki nie mają stanu w procentach: `liczba_sztuk` maleje o zaokrągloną w górę potrzebę, a gdy potrzeba ≥ liczba sztuk, pozycja jest usuwana z barku. Dla ml: nowy stan = zaokrąglenie do najbliższego pełnego procenta z (pozostałe ml / pojemność), ale **nie mniej niż 1%**, dopóki cokolwiek zostaje; gdy potrzeba ≥ pozostałe ml, pozycja jest usuwana. Nie ma więc zapisanych pozycji ze stanem 0% ani z 0 sztuk, a ograniczenia w bazie to `stan` 1–100 (tylko ml) i `liczba_sztuk` 1–20 (tylko sztuki). Kolejność zużycia przy kilku pozycjach tego samego rodzaju: od niższego stanu; opróżniona znika, reszta zostaje. Usunięcie opróżnionych pozycji dzieje się w tej samej transakcji co reszta odejmowania (w całości albo wcale). Błąd zaokrąglania do pełnych procent kumuluje się najwyżej o ok. 0,5% pojemności na jedno odjęcie — akceptowalne w MVP.

## 6. Architektura i konwencje
**Struktura repozytorium (powstaje w F00):**
```
src/app/         strony i trasy Next.js (E0–E8), manifest, trasa usuwania konta
src/domena/      czysta logika bez bazy i bez przeglądarki: braki, dobór, skalowanie, format, zużycie
src/dane/        zapytania do Supabase po stronie serwera, typy
src/serwer/      klucz secret — tylko tu, tylko „server-only” (usuwanie konta)
src/komponenty/  interfejs
src/style/       tokeny z DESIGN.md
supabase/migrations/   SQL
skrypty/         dane-startowe, import, sprawdz-tresci
tresci/          pliki F15
testy/           jednostkowe, baza, przepływy
public/          ikony, strona „brak połączenia”, sw.js
```
Polecenia (nazwy ustala F00): `npm test` (sprawdzenie typów, lint, testy jednostkowe i testy bazy — jednym poleceniem), `npm run test:szybkie` (bez sieci), `npm run dane:startowe`, `npm run tresci:sprawdz`, `npm run import:proba`, `npm run import:zapisz`.

**Model bazy (nazwy tabel; zakres z §6; pola techniczne oznaczone ★ zaakceptowane — DEC-21):**
| Tabela | Treść | Dostęp |
|---|---|---|
| `profile` | `id` = konto, `imie` (1–30 znaków **w punktach kodowych Unicode**, bez spacji z brzegów) | tylko właściciel: odczyt, zapis, zmiana; brak usuwania z aplikacji (kasuje kaskada) |
| `pozycje_barku` | `wlasciciel`, `produkt_id`, `pojemnosc_ml`, `liczba_sztuk` (1–20, tylko sztuki), `stan` (1–100, tylko ml; przy sztukach pusty), `dodano`; pozycję zużytą w całości usuwa F16; unikalne (`wlasciciel`, `produkt_id`); wyzwalacz sprawdza pojemność z listy kategorii (A18) i zgodność jednostki | tylko właściciel; `wlasciciel` domyślnie z sesji, a zapis sprawdza zgodność z sesją |
| `ustawienia_drinka` | (`wlasciciel`, `przepis_id`), `kwasnosc`, `slodycz`, `moc` (−2…+2), `bez_alkoholu`, `wersja_produktow` | tylko właściciel |
| `wybory_drinka` | `wlasciciel` (klucz główny = jeden wybór), `przepis_id`, `liczba_osob` 1–10, `wersja_produktow`, `odjeto_z_barku`, `data` | tylko właściciel |
| `rodzaje_skladnikow`, `produkty`, `przepisy`, `skladniki_przepisu`, `okazje`, `przepisy_okazje` | treści; `klucz`★ (stabilny identyfikator z plików), `wycofany`★ (produkt), `rodzina_bazy`★ (rodzaj), kolumny z §6 | odczyt dla zalogowanych; **brak polityk zapisu** i odebrane uprawnienia zapisu dla ról aplikacji (N2); zapis tylko kluczem secret |
| `produkty_wewn` | `kod_kreskowy` (tekst), `licencja_zdjecia`, `zrodlo`★, `poprawiony_recznie` | RLS włączone, **bez żadnej polityki** (widzi tylko właściciel treści przez klucz secret) — tak zapewniam „kod, licencja, poprawiony ręcznie widzi tylko właściciel treści”, bo RLS nie ukrywa kolumn |

Wszystkie tabele użytkownika mają klucz obcy do `auth.users` z `on delete cascade`, więc usunięcie konta w usłudze logowania usuwa całość w jednej transakcji (N4, F14-KA5). RLS włączone w każdej migracji razem z odebraniem domyślnych uprawnień rolom `anon` i `authenticated`, potem nadaniem tylko tego, co potrzebne; polityki w postaci `(select auth.uid())` — według wzorca z dokumentacji. Walidacje (długości, zakresy, listy) jako ograniczenia i wyzwalacze w bazie, nie tylko w formularzu. Operacja odejmowania z barku (F16) jako jedna funkcja bazy: blokuje wiersz wyboru z `odjeto_z_barku = nie`, zmienia lub usuwa pozycje i ustawia `tak` w jednej transakcji — to daje F16-KA4 i KA5.

**Tożsamość i klucze:** w przeglądarce wyłącznie klucz publishable i sesja w ciasteczkach (`@supabase/ssr`); przekierowania niezalogowanych w `proxy.ts` (nazwa pliku z Next.js 16; F00 potwierdza w dokumentacji). Klucz secret: tylko `src/serwer/` (oznaczone `server-only`), skrypty w `skrypty/` i przygotowanie testów. Nazwy zmiennych w `.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SRODOWISKO` (`dev`/`prod`), `TESTER_A_HASLO`, `TESTER_B_HASLO` — bez wartości, z opisem. Zmiennej zawierającej secret nigdy nie nazywamy `NEXT_PUBLIC_…`; test N3 przeszukuje zbudowany kod i pliki publiczne pod kątem prefiksu `sb_secret_` i wartości z `.env` (porównanie w pamięci, wartość nie jest wypisywana).

**Logi i komunikaty błędów:** reguła lint zabrania `console.*` w `src/`; błędy usługi nie są pokazywane użytkownikowi ani logowane w całości (mogą zawierać dane) — tylko przez funkcję mapującą kod błędu na polski komunikat z kart. Brak nicku, imienia i opisu okazji w adresach.

**Testy:**
| Warstwa | Co | Gdzie działa |
|---|---|---|
| Jednostkowe (bez sieci) | cała logika w `src/domena/`, walidacja plików treści (KA z F15), parsowanie i przebieg próbny importu na atrapie źródła, przeszukanie zbudowanej aplikacji (N3, fonty), `.gitignore` (F00-KA2) | komputer agenta, szybko |
| Baza (na projekcie deweloperskim) | N1, N2, ograniczenia z kart (F02-KA3, F06-KA4/5/6, F10-KA5, F11-KA6, F12-KA5, F14, F16-KA4/5/6), `dane:startowe` dwa razy | projekt deweloperski w chmurze; wymaga `.env`; **odmawia uruchomienia, jeśli `SRODOWISKO` nie jest `dev`** |
| Przepływy | dwie sesje (F05-KA4, F10-KA4, F11-KA4), jedna ścieżka od E0 do E7 | Playwright, po K2 |
| Ręczne | kryteria [ręcznie] z kart i instalacja PWA na telefonach | właściciel, według „Jak sprawdzić ręcznie” |

Testy bazy zakładają własne, tymczasowe konta (przez administracyjne API, nie przez publiczną rejestrację — limity usługi) i sprzątają po sobie; konta `tester_a` i `tester_b` zakłada `dane:startowe` i testy ich nie kasują (F14 sprawdza usuwanie na kontach tymczasowych). Zewnętrzne bazy produktów w testach: tylko atrapa (interfejs `ZrodloProduktow` + pliki przykładowe).

**Reguły obliczeń (umowa dla F08–F12, F16):**
- ilość składnika na N = ilość na 1 drink × N × współczynnik; współczynnik = 1 + 0,25 × stopień (A8), osobno dla ról „kwaśny”, „słodki” (suwaki F11) i „baza” (suwak mocy); liczone na liczbach dokładnych, **zaokrąglenie wyłącznie przy wyświetlaniu** (w górę do pełnego ml, z odrobiną tolerancji na błąd zapisu liczb zmiennoprzecinkowych — F11-KA1/KA2 dają 19, 13 i 23 ml);
- zapis: do 1000 ml w ml, od 1000 ml w litrach z przecinkiem („1,2 l”); odmiana polska z `Intl.PluralRules('pl')` („1 łyżeczka”, „4 łyżeczki”, „8 kropli”, „1,5 łyżeczki”); liczby z przecinkiem w interfejsie, z kropką w plikach;
- dostępne ml = suma (pojemność × stan%) pozycji tego rodzaju; „za mało”, gdy potrzeba > dostępne; sztuki, „do uzupełnienia” i „listki” — tylko obecność (do czasu zgody PA-8: łyżeczka = 5 ml, kropla = 0,05 ml);
- rodzaj liczony w barku w sztukach, a w przepisie w innej jednostce niż `szt` (dziś: cukier i miód w łyżeczkach, kawa i krem kokosowy w ml, mięta w listkach, „do uzupełnienia”) — tylko obecność w barku: bez „za mało” i bez odejmowania; sztuki liczone i odejmowane tylko przy jednostce `szt` (DEC-24, PA-13);
- lista zakupów: dokup = potrzeba − dostępne (nie mniej niż 0); butelki = zaokrąglenie w górę do pojemności standardowej produktu (F12-KA1/KA2);
- odejmowanie (F16): patrz D-A8; pozycja bez żadnej ilości nie istnieje, więc „dostępne” liczy się tylko z pozycji obecnych w barku, a składnik bez pozycji ma status „brakuje” (F09-KA5).

**Wymagania poza kartami, ale z §9:** komunikaty błędów po polsku i na „Ty”, brak połączenia (F13), podwójne kliknięcie nie tworzy dwóch zapisów (blokada przycisku + unikalność w bazie), komunikat sukcesu dopiero po zapisie.

## 7. Format treści (F15) i import (F03, F04)
**Katalog `tresci/` (YAML, UTF-8, polski):**
```
tresci/rodzaje.yaml          rodzaje składników (+ zamienniki, rodzina_bazy)
tresci/produkty/*.yaml       produkty, po jednym pliku na kategorię
tresci/przepisy/*.yaml       jeden plik = jeden przepis (nazwa pliku = klucz)
tresci/okazje.yaml           okazje ze słowami kluczowymi
tresci/zrodla.yaml           lista źródeł i licencji (to samo źródło pokazuje E8)
tresci/zdjecia/              ewentualne własne zdjęcia właściciela
tresci/akceptacja.md         dziennik porcji: data, zakres, status (zaakceptowane / do poprawy)
```
**Dlaczego YAML:** czytelny dla właściciela przy przeglądzie porcjami, ma komentarze i wieloliniowe teksty, łatwo go porównać w gicie. Arkusz CSV odrzucam: Excel kasuje zera z kodów kreskowych i zamienia przecinki dziesiętne. **Pułapka YAML** (kod „0080…” staje się liczbą) usuwam w czytniku: pliki czytane w trybie, w którym każda wartość jest tekstem, a liczby i znaczniki tak/nie są zamieniane jawnie przez schemat — wtedy F03-KA6 spełnia się z konstrukcji. Moc i ilości: kropka dziesiętna w plikach (z §6), przecinek w interfejsie.

**Każdy rekord ma:** `klucz` (stały identyfikator tekstowy, np. `rum-bialy`, `bacardi-carta-blanca`, `mojito`), `zrodla` (lista: adres + data odczytu; F15-KA4), `porcja` i `status` (F15-KA6). Powiązania między plikami po `klucz` (przepis → rodzaj, rodzaj → produkt, przepis → okazja), nigdy po nazwie.

**Import (`import:proba`, `import:zapisz`) — dla produktów i rodzajów (F03), przepisów i okazji (F04):**
1. Walidacja schematu i powiązań (to samo sprawdza `tresci:sprawdz` bez bazy): brakujące pola, nieistniejące odwołania, pojemność standardowa spoza listy kategorii (inaczej domyślna pojemność w F06 byłaby nie do wybrania), kod kreskowy musi być tekstem, jednostki z listy.
2. Przebieg próbny: raport „dodane / zmienione / pominięte (z powodem) / odrzucone (z powodem)”; bez zapisu.
3. Zapis po wpisaniu potwierdzenia; kolejność: rodzaje bez odwołań do produktów → produkty → uzupełnienie odwołań premium/dyskont w rodzajach (zależność okrężna z U-08) → przepisy, składniki, okazje.
4. Rozpoznawanie rekordów: kod kreskowy, a bez niego `marka` + `nazwa` po normalizacji (małe litery, bez polskich znaków i spacji nadmiarowych) — zgodnie z §6; dodatkowo `klucz`.
5. N5: produkt z `poprawiony_recznie = tak` nie jest zmieniany; raport wymienia go jako „pominięty: poprawiony ręcznie”.
6. Zdjęcia (F03): pobranie z adresu ze źródła wyłącznie, gdy rekord ma licencję; 2 ponowienia; brak zdjęcia = rekord zapisany bez niego i wpis „bez zdjęcia”; limit OFF 15 zapytań/min; nagłówek User-Agent z nazwą aplikacji i wersją, bez adresu kontaktowego (DEC-17). Brak zdjęcia z jasną licencją = grafika zastępcza (DEC-17).
7. Raport końcowy porównuje liczby rekordów w bazie z przebiegiem próbnym (F03-KA1).

**Konwencje treści (dla F15):**
- Porcje: (1) lista przepisów (same nazwy, okazje, baza) do zatwierdzenia (A12) — z niej wynika, jakich rodzajów składników potrzeba; (2) rodzaje + produkty w partiach po ok. 15; (3) przepisy w partiach po ok. 10; (4) okazje i zamienniki. Każdy przepis z alkoholem ma zamiennik bezalkoholowy obejmujący *wszystkie* jego składniki z alkoholem (PA-7). Każda porcja kończy się Twoim „zaakceptowane” albo listą poprawek, wpisem w `tresci/akceptacja.md` i osobnym commitem „F15: porcja N” (DEC-19).
- Priorytet researchu: najpierw rodzaje i produkty występujące w największej liczbie przepisów.
- Artykuły bez marki (lód, woda, cytrusy, mięta, cukier): `marka: bez marki`, sieć sklepów „dowolny sklep”, ten sam produkt jako premium i dyskontowy (U-06, DEC-21).
- Każdy przepis sprawdzony w co najmniej dwóch niezależnych źródłach, opisy i kroki własnymi słowami, jedno źródło nie jest kopiowane w całości.
- Sprzeczne dane (np. moc 37,5% vs 40%): oba źródła w pliku i pytanie do Ciebie.
- Okazje na start z prototypu: Urodziny, Święta, Letni wieczór, Wieczór filmowy, Randka, Impreza ze znajomymi; każda min. 5 przepisów.
- Rodziny baz (`rodzina_bazy`): rum, wermut, prosecco, gin, whisky (+ „inne”); F15-KA1 liczy przepisy, w których występuje rodzaj z daną rodziną.

## 8. Harmonogram, punkty kontrolne i cięcia (R5)
| Kamień | Dni | Zakres | Co ma działać na koniec |
|---|---|---|---|
| K1 | 1–5 | F00, F15 (porcje 1–2), F01, F02, F03, F05, F06 | logowanie na dwóch urządzeniach i ten sam barek z prawdziwymi produktami |
| K2 | 6–9 | F15 (porcje 3–4), F04, F08, F09, F10, F12 | cała ścieżka od okazji do listy zakupów |
| K3 | 10–14 | F16, F11, F14, F07, F13 | odejmowanie z barku, dopasowanie smaku, usunięcie konta, instalacja na telefonie |

Wąskie gardła: (1) F15 — czas na Twoje przeglądy; (2) konto Supabase i ustawienia Auth (zadania Z-2…Z-4) — F00 stoi, dopóki ich nie ma; (3) wdrożenie podglądu na Vercel potrzebne do testu „dwóch urządzeń” w K1 (zgoda właściciela, AGENTS) — bez niego dwa urządzenia można połączyć tylko w sieci domowej.

**Punkty kontrolne:**
- Koniec dnia 5: K1 gotowy (F00, F01, F02, F03, F05, F06 oraz F15, porcje 1–2). Brak = od razu rozmowa o zakresie.
- Koniec dnia 7: gotowych co najmniej 9 z 17 kart. Jeśli gotowych jest 8 lub mniej (zostaje więcej niż połowa), zgodnie z R5 do „Później” w kolejności: F07, F11, F13. F14 zostaje zawsze.
- Przed bramką prawdziwych danych: F14 gotowa, Faza C dla MVP, Z-8; w wersji wdrożonej ciasteczko sesji ze znacznikiem „Secure”, tak aby próba z telefonem po `http://` w sieci domowej nadal działała (F01-Z3); działający sposób na zapomniane hasło i zgodne z nim brzmienie A15 w specyfikacji.

**Faza C (DEC-20):** osobna sesja weryfikacji po F00 (koniec dnia 1), F01 (dzień 2), F02 (dzień 3), F03 (dzień 4), F05 (dzień 5), F14 (dzień 13) i F16 (dzień 11); zbiorczo: K1 po F06 (obejmuje F06 i F15), K2 po F12 (F04, F08, F09, F10, F12), K3 po F13 (F11, F07, F13). Jeśli tempo spada (punkt kontrolny z dnia 7), zbiorcze weryfikacje można połączyć, ale weryfikacje obowiązkowe zostają.

## 9. Zadania właściciela (jedno na raz — poprowadzę krok po kroku, gdy przyjdzie ich pora)
| ID | Zadanie | Kiedy | Uwagi |
|---|---|---|---|
| Z-1 | Zainstalować Node.js (wersja LTS, min. 20.9) | przed F00 | Na komputerze go nie ma. Polecenie podam w F00. Docker nie jest potrzebny. |
| Z-2 | Założyć projekt deweloperski Supabase, region **Central EU (Frankfurt)** — wybrać konkretną nazwę, nie „Europe” | przed F00 | Plan darmowy; to pierwszy z dwóch dozwolonych projektów. |
| Z-3 | W projekcie deweloperskim: logowanie e-mailem włączone, **potwierdzanie e-maila wyłączone**, minimalna długość hasła 8, logowanie anonimowe i inne metody wyłączone | przed F01 (najlepiej razem z Z-2) | Nazwy opcji w panelu sprawdzimy razem na ekranie. |
| Z-4 | Skopiować `.env.example` do `.env` i wpisać klucze deweloperskie (adres, publishable, secret) oraz hasła dla kont `tester_a` i `tester_b` | przed F00 | Klucza nie wklejasz do rozmowy. |
| Z-5 | Prywatne repozytorium GitHub + przegląd historii pod kątem kluczy i prawdziwych danych | przed pierwszym wysłaniem kodu | Wysyłka tylko za Twoją zgodą. |
| Z-6 | Przeglądać i akceptować porcje treści z F15 | w K1–K2 | Ok. 15–20 min na porcję. |
| Z-7 | Konto w usłudze hostingu | po PA-1, przed pierwszym wdrożeniem | |
| Z-8 | Projekt produkcyjny Supabase, klucze produkcyjne, import na produkcję | przed bramką prawdziwych danych | Sam, bez udziału agenta. |
| Z-9 | Telefony do testów: Android i iPhone | K3 (F13) | |

## 10. Plan po kartach
Dla każdej karty: co powstaje, decyzje techniczne ponad kartą, jak sprawdzić kryteria, na co uważać. Nie powtarzam treści kart. Faza C jest obowiązkowa po F00, F01, F02, F03, F05, F14 i F16 (DEC-20). Propozycje zmian `DESIGN.md` z §9 specyfikacji pokazuję Ci do decyzji przy kartach: wygląd logowania (F01), grafika zastępcza i ramka zdjęć (F05), ikona PWA i ekran „Brak połączenia” (F13) — DEC-22.

**F00 · Fundament (Wysoki).** Szkielet Next.js 16 + TypeScript, lint z zakazem `console.*` w `src/`, Vitest; tokeny stylu i fonty (D-A6; etykiety, znaczniki i nawigacja 14 px — DEC-22); `.env.example` i `.gitignore` (dodać `!.env.example`; obecny plik ma niewidoczny znak BOM na początku — zapisać bez niego; `git check-ignore` ignoruje dziś także `.env.example`); `.claude/settings.json`: reguły `deny` na odczyt i zmianę `.env` oraz `.env.*` z wyjątkiem `.env.example`, plus odpowiedniki dla poleceń Bash i PowerShell, test każdą drogą (U-12); migracja początkowa całego modelu z sekcji 6 + RLS + uprawnienia + wyzwalacze walidujące + wyzwalacz nicku w `auth.users` (zapisany, ale włączany w F01 po teście); skrypt `dane:startowe` (idempotentny: `tester_a`, `tester_b`, po kilka pozycji barku, 3–5 produktów, 2 przepisy); atrapa `ZrodloProduktow`; komunikat o brakującej zmiennej środowiskowej (sama nazwa); README „Jak uruchomić lokalnie”. **Wstępne próby (spike):** klucze publishable/secret z `@supabase/ssr`, `db push` bez Dockera, czy nowe tabele mają domyślnie włączone RLS i jakie uprawnienia. Testy: KA2 (`git check-ignore`), KA4 (seed dwa razy), KA5 (zapytanie bez logowania), KA6 (przeszukanie buildu) + brak odwołań do serwerów Google w buildzie; KA1 i KA3 ręcznie.

**F15 · Treści startowe (Wysoki).** Zgodnie z sekcją 7, w porcjach i kilku sesjach (DEC-19); bez TheCocktailDB (DEC-18). Testy: polecenie `tresci:sprawdz` realizuje KA1–KA5 na plikach (liczba przepisów, rodziny baz, okazje ≥ 5, premium dla każdego użytego rodzaju, źródła, kody jako tekst, jednostki, pojemności z listy); KA6 — Twoja akceptacja porcji. Może ruszyć przed końcem F00.

**F01 · Konto (Wysoki).** Najpierw próba: założenie konta z adresem `.invalid`, błąd przy duplikacie, długość hasła, czy sesja wraca od razu po rejestracji, czy panel pozwala ustawić hasło ręcznie (A15). Potem: E0 z dwiema zakładkami, rejestracja i logowanie z przeglądarki bezpośrednio do Supabase, E8 z wylogowaniem, `proxy.ts` przekierowujący niezalogowanych, wyzwalacz nicku. Komunikaty błędów mapowane z kodów usługi (nie z jej treści). Testy: KA2/KA4 także na poziomie bazy (rejestracja zapytaniem z pominięciem formularza), KA3, KA5, KA6; KA1 ręcznie na dwóch urządzeniach. Zrozumiałe 429 „Zbyt wiele prób. Spróbuj za chwilę.” (U-04).

**F02 · Powitanie i imię (Wysoki).** Tabela `profile`, E1 w dwóch wersjach, nagłówek „Cześć, {imię}!”. Długość imienia w punktach kodowych Unicode zarówno w formularzu, jak i w bazie (emoji liczone jak w bazie), przycinanie spacji z brzegów w bazie. Testy: KA2/KA3 (także zapytaniem z pominięciem formularza), KA4 (N1); KA1 i KA5 ręcznie.

**F03 · Katalog produktów (Wysoki).** Import z sekcji 7, kubełek zdjęć, `sharp`. Źródło zdjęć za interfejsem `ZrodloProduktow` (atrapa w testach, OFF w pracy właściciela). Testy: KA1–KA6 na atrapie; N2 (KA4) na bazie deweloperskiej. Zapytania do OFF z nazwą aplikacji w nagłówku, bez adresu (DEC-17); produkt bez zdjęcia z licencją dostaje grafikę zastępczą.

**F04 · Przepisy i okazje (Średni).** Ten sam mechanizm; rozpoznawanie po `klucz`. F04-KA4 zależy od kompletności F15. Zdjęcia przepisów według PA-2: import z plików `tresci/zdjecia/przepisy/{klucz}.jpg`, zmniejszane `sharp` jak zdjęcia produktów, z licencją „obraz wygenerowany w Gemini” (DEC-25); brak pliku → grafika zastępcza. Miejsce w magazynie zdjęć wymaga migracji, którą wysyła właściciel.

**F05 · Barek (Wysoki).** E2 jako strona serwerowa czytająca pozycje z RLS; pasek stanu (tylko produkty w ml) w kolorze ostrzeżenia poniżej 40%, a przy sztukach sama liczba bez paska (KA7); przy tej karcie dochodzą testy komponentów dla logowania i wylogowania (F01-Z1) oraz ekranów z imieniem (F02-Z1: pytanie, powitanie po zapisie, „Zmień imię”, nagłówek, błąd odczytu); wymagają zainstalowania React Testing Library; „✕” z blokadą podwójnego kliknięcia i komunikatem po zapisie; oznaczenie „wycofany”. Testy: KA2/KA3 (N1) na dwóch kontach z pominięciem interfejsu; KA6 jako test komponentu; KA4 przepływ z dwiema sesjami.

**F06 · Dodawanie (Średni).** Formularz zależny od kategorii; walidacja pojemności z listy w bazie (U-15), unikalność produktu w barku, `wlasciciel` z sesji; pozycje na sztuki bez stanu w % (DEC-16). Testy: KA2–KA6 na bazie.

**F08 · Okazja i dobór (Wysoki).** Moduł `domena/dobor` + `domena/braki` (U-09). Rozpoznawanie okazji z opisu: tekst i słowa kluczowe normalizowane (małe litery, bez polskich znaków), trafienie, gdy słowo z opisu zaczyna się od słowa kluczowego albo odwrotnie (min. 4 znaki) — pozwala dopasować „filmowy”/„film”; remis okazji rozstrzyga kolejność z bazy. Stan wyborów w adresie (U-10). Wszystkie testy KA1–KA7 jednostkowe na danych w pamięci.

**F09 · Propozycje (Średni).** Widok kart, reguły z sekcji 6; KA1–KA3, KA5 jednostkowe; KA4 ręcznie.

**F10 · Szczegóły drinka (Średni).** Moduł `domena/skalowanie` i `domena/format`; trzy zakładki; zapis `wersja_produktow` bez blokowania interfejsu przy błędzie. KA1, KA3, KA6 jednostkowe; KA5 na bazie; KA4 przepływ z dwiema sesjami.

**F12 · Wybór i lista zakupów (Średni).** Zapis wyboru jako zamiana jedynego rekordu konta; lista z `domena/zakupy`; przycisk F16 nieaktywny (U-14). KA1–KA4 jednostkowe i bazowe; KA5 (N1).

**F16 · Odejmowanie z barku (Wysoki).** `domena/zuzycie` (liczy zmiany) + funkcja bazy wykonująca je atomowo (sekcja 6). Reguły: sekcja 5, D-A8 (opróżniona pozycja znika), U-13. Testy: KA1–KA3, KA7, KA8 jednostkowe; KA4–KA6 na bazie (dwa równoległe wywołania, błąd w połowie zapisu, usunięcie opróżnionych pozycji w tej samej transakcji).

**F11 · Dopasowanie smaku i mocy (Średni).** Współczynniki z sekcji 6; zapis w `ustawienia_drinka`; tryb „bez alkoholu” wg PA-7. KA1–KA3, KA5 jednostkowe; KA6 na bazie; KA4 przepływ.

**F14 · Usunięcie konta (Wysoki).** Trasa serwerowa: tożsamość wyłącznie z sesji, nick z potwierdzenia porównany po stronie serwera, `admin.deleteUser` (twarde usunięcie), reszta przez kaskadę. Strona „Twoje dane” i „Źródła danych” (E8) czyta `zrodla.yaml`. Informacja o kopiach: na darmowym planie kopii nie ma (do opisania w „Twoje dane”). Testy: KA1–KA5 na kontach tymczasowych (nie na `tester_a/b`).

**F07 · Szczegóły produktu (Średni).** Adres `/produkt/{klucz}`; zdjęcie lub grafika zastępcza; dla produktu, którego użytkownik nie ma: „nie masz tego produktu”. KA2–KA4 jednostkowe i bazowe; KA1, KA5 ręcznie.

**F13 · PWA (Średni).** D-A3. Testy: pola manifestu i rejestracja service workera (KA1 — U-16), KA5 (brak danych w pamięci podręcznej) automatycznie; KA2–KA4 ręcznie na telefonach. Kolejna wersja usuwa stare pliki (wersja nazwy pamięci podręcznej).

## 11. Później
Z §3 specyfikacji bez zmian (druga ścieżka, wiele drinków, „dopasowanie do jedzenia”, historia zużycia, reset hasła e-mailem, tryb offline, ekran administratora, propozycje agenta). Dopisane w Fazie A:
- blokada konta po nieudanych próbach albo CAPTCHA (Turnstile/hCaptcha) — poza MVP (decyzja PA-9);
- nagłówek polityki treści (CSP) z ograniczeniem `font-src` do własnej domeny;
- imię z samych niewidocznych znaków (np. U+200B) jest przyjmowane i daje puste powitanie; blokada wymaga zmiany w formularzu i w bazie; poprawić razem ze znakiem U+FEFF, który formularz uznaje za spację, a baza nie (F02-Z2), przy najbliższej migracji;
- polska strona „nie znaleziono” z nagłówkiem zamiast domyślnej angielskiej (specyfikacja §9; F02-Z6);
- pasek kroków „Barek → Okazja → Propozycje → Drink” (spec §5): żadna karta nie opisuje jego budowy — decyzja właściciela przy F05;
- wejście po adresie na barek lub konto przed podaniem imienia pokazuje nagłówek bez powitania i nie odsyła na ekran powitalny (karta F02 tego nie wymaga);
- własne zdjęcia właściciela dla produktów bez zdjęcia z OFF (format w `tresci/zdjecia/` już przewidziany);
- prawdziwe zdjęcia drinków z licencją (PA-2: w MVP obrazy wygenerowane w Gemini);
- przed publikacją sprawdzić w warunkach Google, czy obrazy z Gemini wolno pokazywać w aplikacji i czy trzeba je oznaczyć;
- (zdjęcia drinków) różnice względem „sposobu podania”: Whiskey Sour (pomarańcza zamiast cytryny), Hugo (bez cząstki limonki), Daiquiri, Dark ’n’ Stormy i Margarita (plaster zamiast cząstki) — decyzją właściciela zostają; Szarlotka (wysoka szklanka i laski cynamonu zamiast niskiej i szczypty) bez decyzji;
- cykliczny zrzut bazy poza repozytorium i sposób utrzymania projektu przy planie darmowym (R7);
- skrypt właściciela do zmiany hasła użytkownika (panel Supabase tego nie umożliwia, sprawdzone 26.11.2026); odłożony decyzją właściciela, potrzebny przed prawdziwymi danymi razem z poprawką A15 za jego zgodą;
- skrypt do wycofywania produktów z katalogu (oznaczenie „wycofany”, A20) — w MVP robi to właściciel w panelu;
- test przejścia całej ścieżki w Playwright jako część rutynowych testów po K3;
- po DEC-16: cofnięcie odjęcia z barku musiałoby przywracać także usunięte pozycje (nadal w „Później” z F16); dokupienie ilości w istniejącej pozycji — użytkownik usuwa i dodaje pozycję od nowa, ręczna edycja stanu zostaje w „Później” (F05);
- usunięcie tymczasowych treści z F00 (klucze `tymcz-…`) po wgraniu prawdziwych (F03/F04): najpierw pozycje barku kont testowych, bo baza nie pozwala usunąć produktu z czyjegoś barku (A20); razem z tym dostosować dane startowe i testy, które z nich korzystają;
- (F15, porcja 2) lista pojemności z A18 nie obejmuje butelek spotykanych w sklepach: litrowego wermutu (kategoria „wino”: 375, 750, 1500 ml) i syropów 700 ml (kategoria „inne”); poszerzenie listy to zmiana specyfikacji za zgodą właściciela, najlepiej przy F06 razem z PA-8;
- (F15, porcja 2) przed publikacją sprawdzić na etykietach lub w sklepach produkty z polem `uwagi` i słabymi źródłami (np. pojemność Freeway Tonic i Tymbark pomarańczowego, sól selerowa, dostępność Coco López);
- (F15, porcja 3) oznaczenie „składnik opcjonalny” (białko jaja w South Side i Whiskey Sour, sól w Margaricie): dziś brak takiego pola, więc aplikacja pokaże je jako brakujące; zmiana modelu za zgodą właściciela;
- (F15, porcja 4) przed publikacją przejrzeć zamienniki oparte na słabych źródłach (blogi, porady kuchenne) i własne propozycje agenta (lista w `tresci/akceptacja.md`);
- (F15, porcja 4) oznaczenia alergenów i diety: zamienniki i przepisy mają m.in. białko jaja, śmietankę, syrop migdałowy, sos rybny i sos Worcestershire, a model nie ma takiego pola; zmiana zakresu za zgodą właściciela;
- (F03) przed publikacją przejrzeć zdjęcia z Open Food Facts (dodają je użytkownicy serwisu: czy pokazują właściwy produkt, w dobrej jakości); 56 produktów nie ma zdjęcia (48 bez kodu kreskowego, 8 bez zdjęcia z licencją w treściach);
- (F03) import nie usuwa z bazy rekordów, które zniknęły z plików treści (produkt wycofuje się oznaczeniem „wycofany”, A20).

## 12. Wnioski
- 16.11.2026 · Faza A: logowanie nickiem przez techniczny adres `.invalid` wynika z kodu Supabase Auth (tylko format adresu), nie z dokumentacji; potwierdza je pierwszy krok F01.
- 16.11.2026 · Faza A: Open Food Facts ma dla Polski bardzo mało alkoholi (próba kontrolna), więc katalog opiera się na researchu F15, a OFF służy za kod kreskowy i zdjęcie.
- 16.11.2026 · Faza A: RLS nie ukrywa kolumn — pola widoczne tylko dla właściciela treści (kod kreskowy, licencja, „poprawiony ręcznie”) są w osobnej tabeli bez polityk.
- 16.11.2026 · Faza A: YAML czytany w trybie „same teksty” chroni kody kreskowe przed zamianą na liczby; CSV odrzucone (Excel kasuje zera).
- 16.11.2026 · Faza A: regulamin Vercel Hobby zastrzega trenowanie modeli AI na treściach klienta i dopuszcza tylko użytek niekomercyjny — Hobby wyłącznie dla danych fikcyjnych.
- 16.11.2026 · Faza A: limit imienia liczymy w punktach kodowych Unicode (jak baza), bo `length` w JavaScripcie liczy emoji podwójnie.
- 16.11.2026 · Faza A: decyzja właściciela, że pozycja zużyta w całości znika z barku, a sztuki nie mają procentów, usuwa „0 sztuk” z modelu i kolumnę z początkową liczbą sztuk (DEC-16); nigdy nie ma pozycji ze stanem 0.
- 16.11.2026 · Faza A: Faza C ograniczona do kart z danymi użytkownika i kluczami (DEC-20); F03 dołączona, bo skrypty importu używają klucza z pełnymi uprawnieniami i chronią N2 i N5.
- 16.11.2026 · Faza A: rozmiary 11–12 px z `DESIGN.md` łamały zasadę z §9 (min. 16 px); rozwiązanie — treść 16–18 px, a etykiety, znaczniki, przyciski i nawigacja min. 14 px (DEC-22), więc F00 buduje tokeny od razu w tych rozmiarach.
- 16.11.2026 · Faza A: w trybie „bez alkoholu” trzeba zastępować wszystkie składniki z alkoholem, nie tylko rolę „baza”, inaczej Margarita zostaje z likierem (decyzja odroczona, PA-7).
- 26.11.2026 · F00: fonty pochodzą z paczek `@fontsource` zamiast `next/font/google` (zmiana mechanizmu z D-A6, efekt ten sam) — wszystko pobiera się z npm i budowanie nie łączy się z Google.
- 26.11.2026 · F00: TypeScript 6.0.3 (typescript-eslint nie obsługuje jeszcze 7) i ESLint 9.39.5 mimo ostrzeżenia o wycofaniu (zgodności wtyczek Next z 10 nie sprawdzałem); w `next.config.ts` wyłączone `agentRules`, żeby Next nie dopisywał nic do `AGENTS.md`.
- 26.11.2026 · F00: reguły `deny` dla `Read` zablokowały też `Get-Content` i `Remove-Item` na pliku próbnym; reguły dla poleceń blokują także polecenia, które tylko wymieniają `.env` w tekście (np. `git check-ignore`), więc sprawdza to test. Skrypty, które same otwierają pliki, nie są blokowane (według dokumentacji).
- 26.11.2026 · F00: licencja zdjęcia przepisu ma być widoczna tylko dla właściciela treści (§6), a RLS nie ukrywa kolumn, więc doszła tabela `przepisy_wewn`, której nie było na liście w sekcji 6.
- 26.11.2026 · F00: w Supabase CLI 3.4 `db push` celuje domyślnie w lokalną bazę; na projekt w chmurze potrzebne `--remote` (D-A7 i sekcja 4 opisują starsze zachowanie).
- 26.11.2026 · F00: przy wyłączonym uruchamianiu skryptów w Windows działają `npm.cmd` i `npx.cmd`, bez zmiany ustawień systemu. CLI Supabase nazywa główną gałąź każdego projektu „production”, także deweloperskiego — przed `db push` warto potwierdzić nazwę i identyfikator projektu.
- 26.11.2026 · F00: klucze publishable i secret działają z `@supabase/ssr` i `supabase-js`, a `db push --remote` bez Dockera (próby z planu); migracja sama włącza RLS i nadaje uprawnienia, więc nie zależy od domyślnych ustawień projektu.
- 26.11.2026 · F00: pojemność dla kategorii „inne” baza sprawdza na razie jako przedział 200–1500 ml (A18); F06 zawęzi go po PA-8.
- 26.11.2026 · F00: migrację przed wysłaniem sprawdziłem na bazie w pamięci (PGlite, poza repozytorium) z imitacją ról Supabase; nie zastępuje to testów na projekcie deweloperskim.
- 26.11.2026 · F00, po weryfikacji (Z-02): nowe funkcje w bazie domyślnie może wywołać każdy (`PUBLIC`), bo `alter default privileges … in schema` tego nie odbiera (poprawia to komentarz w migracji fundamentu i wniosek o niezależności od domyślnych ustawień). Zasada zamiast nowej migracji: każda migracja po `create function` robi `revoke execute … from public, anon, authenticated` i nadaje prawo jawnie; pilnuje tego `testy/jednostkowe/funkcje-w-bazie.test.ts`, który nie widzi funkcji dodanych w panelu ani tworzonych poleceniem w tekście (`execute '…'`).
- 26.11.2026 · F00, po weryfikacji (Z-04, Z-07): klucz publiczny musi zaczynać się od `sb_publishable_`; sprawdzają to ekran startowy i skrypty, nie budowanie, więc F01 przed użyciem klucza w przeglądarce musi sprawdzać go także przy budowaniu. `config.jsonc` ma hasło min. 8, ale `supabase config push` nadal nie należy uruchamiać: wysłałby też lokalne adresy i limity logowania z tego pliku, a o ustawieniach decyduje panel.
- 26.11.2026 · F15, porcja 1: lista jest w `tresci/lista-przepisow.md` (tabele do przeglądu; pliki YAML z sekcji 7 powstaną w porcji 3). Z 40 przepisów wynika 58 rodzajów, więc przy produkcie premium i dyskontowym katalog może przekroczyć szacowane 60–90 produktów (U-17).
- 26.11.2026 · F15, porcja 1: liquor.com blokuje wyszukiwarkę agenta, a wiescirolnicze.pl i saveur.com odmówiły dostępu (403), więc nie są źródłami; przepisy spoza listy IBA opierają się na Difford's Guide, Wikipedii i pojedynczych innych stronach.
- 26.11.2026 · F01: próba potwierdziła adres `.invalid` (sesja od razu po rejestracji; ten sam nick, także wielkimi literami, daje `user_already_exists`; 7 znaków hasła daje `weak_password`, a 73 `validation_failed`). Z dwóch rejestracji tego samego nicku w tej samej chwili druga dostaje błąd 500 bez kodu, więc podwójne kliknięcie blokuje formularz.
- 26.11.2026 · F01: biblioteka Supabase w przeglądarce zawiera sam napis `sb_secret_`, więc test N3 szuka teraz klucza (przedrostek i co najmniej 8 dalszych znaków) — zmiana za zgodą właściciela. Zły klucz w publicznej zmiennej przerywa budowanie i uruchomienie (`next.config.ts`).
- 26.11.2026 · F01: wylogowanie w tej bibliotece domyślnie kończy sesje na wszystkich urządzeniach, dlatego używamy `scope: 'local'`. Formularz ma `method="post"` i nieaktywny przycisk do załadowania skryptu, żeby nick i hasło nigdy nie trafiły do adresu strony.
- 26.11.2026 · F01: testy bazy robią ok. 12 publicznych rejestracji na przebieg, a usługa pozwala na 30 w 5 minut z jednego adresu — częste uruchamianie `npm test` (także z dwóch sesji naraz) może dać fałszywe błędy.
- 26.11.2026 · F01, po weryfikacji (Z5): przy zmianie adresu konta usługa sama odrzuca końcówkę `.invalid` (`email_address_invalid`), więc nicku nie da się dziś zmienić z pominięciem aplikacji; to zachowanie usługi, nie nasza reguła. Gdyby tak samo zaczęła sprawdzać rejestrację, nowe konta nie powstaną (wykryją to testy bazy; wariant zapasowy w D-A1).
- 26.11.2026 · F01: w panelu Supabase właściciel nie znalazł ustawiania hasła, więc A15 („zmienia hasło w panelu usługi”) nie ma dziś działającej drogi. Specyfikacja zostaje bez zmian do czasu skryptu (sekcje 8 i 11).
- 26.11.2026 · F02: imię zapisuje przeglądarka jednym zapisem „dodaj lub zmień” bez identyfikatora konta (baza bierze go z sesji), więc podwójny zapis daje jeden profil. Błąd odczytu profilu pokazuje komunikat zamiast pytania o imię, żeby nie nadpisać istniejącego.
- 26.11.2026 · F15, porcja 2, format dla F03: pola produktu to `klucz`, `marka`, `nazwa`, `rodzaj`, `poziom`, `siec_sklepow`, `pojemnosc_standardowa` (0 przy sztukach), `moc`, `pochodzenie`, `opis`, `cechy_smaku`, `kod_kreskowy`, `zdjecie` (`adres`, `licencja`), `zrodla`, `uwagi`, `porcja`, `status`. Produkt „bez marki” ma poziom `standard` i jest wskazany w rodzaju jako premium i dyskontowy; źródłem bywa plik projektu zamiast adresu. `zdjecie.adres` to strona produktu w Open Food Facts, nie sam plik zdjęcia.
- 26.11.2026 · F15, porcja 2, research: z 58 rodzajów wyszło 87 produktów, a 21 rodzajów nie ma tańszego (nie znaleziono go, co nie dowodzi, że nie istnieje). O polskich markach dyskontowych dane są słabe (Winnica Lidla, Open Food Facts, serwisy z gazetkami); wyszukiwarka Open Food Facts szybko zwraca błąd 503 (odczyt po kodzie działa lepiej), a strony produktów lidl.pl nie otwierają się narzędziem agenta („Header overflow”).
- 26.11.2026 · F15, porcja 3, format dla F04: pola przepisu to `klucz`, `nazwa`, `opis`, `sposob_podania`, `okazje` (klucze: `urodziny`, `swieta`, `letni-wieczor`, `wieczor-filmowy`, `randka`, `impreza-ze-znajomymi`), `profile_smaku`, `moc`, `moc_procent`, `popularny` (`tak`/`nie`), `skladniki` (`rodzaj`, `ilosc`, `jednostka`, `rola`; bez `ilosc` przy `do_uzupelnienia`), `kroki`, `zamiennik_bezalkoholowy`, `zrodla`, `uwagi`, `porcja`, `status`. Wartości list i jednostek są takie jak w bazie. Składniki to rodzaje z zaakceptowanej listy oraz lód, limonka i cytryna.
- 26.11.2026 · F15, porcja 3, moc (szacunek): alkohol w ml z produktów premium (kropla = 0,05 ml) dzielony przez płyny po rozcieńczeniu: wstrząsane ×1,35, mieszane i na kruszonym lodzie ×1,25, budowane w szklance ×1,1, z blendera ×1,5, bez lodu ×1; w French 75 prosecco dolewane po wstrząśnięciu bez mnożnika; w Mojito przyjęte 60 ml wody gazowanej. Wynik zaokrąglony; progi z prototypu: do 10% lekki, 11–20% średni, od 21% mocny.
- 26.11.2026 · F15, porcja 3, pułapka dla F09, F12 i F16: część rodzajów liczonych w barku w sztukach (cukier, miód, kawa, krem kokosowy) ma w przepisach ml lub łyżeczki. Odejmowanie „sztuk” na podstawie takiej ilości zabrałoby wiele opakowań. Decyzja właściciela 26.11.2026 (PA-13): sztuki liczymy i odejmujemy tylko wtedy, gdy jednostka składnika to `szt` (pomarańcza, limonka, cytryna), a w pozostałych przypadkach sprawdzamy samą obecność. Przy F12 zostaje do ustalenia, co lista zakupów pokazuje przy braku takiego składnika. Przyprawy, sól i sosy mają `do_uzupelnienia`, a ich ilość jest w krokach.
- 26.11.2026 · F15, porcja 3, research: ilości dla Hot Toddy i Negroni Sbagliato pochodzą z Difford's (Wikipedia potwierdza składniki), a Rossini bierze ilości Bellini. deliciousmagazine.co.uk i totalwine.com odmówiły dostępu (403). Zamienniki bezalkoholowe są propozycjami agenta, nie pochodzą ze źródeł.
- 26.11.2026 · F15, porcja 4, format dla F04 i F08: okazje mają `klucz`, `nazwa`, `slowa_kluczowe`, `kolejnosc`; rodzaje dostały `zamiennik_alkoholowy`, `zamiennik_bezalkoholowy` (brak pola = brak zamiennika) i `zrodla_zamiennikow`, na które baza nie ma kolumny. Słowa kluczowe to początki wyrazów pod regułę z sekcji 10 (F08), przy czym „star wars” to dwa wyrazy i F08 musi je dopasować jako zwrot; bez polskich znaków „świat” rozpozna się jako Święta (przyjęte przez właściciela).
- 26.11.2026 · F15, porcja 4: pliki treści czyta `js-yaml` w trybie „same teksty” (`skrypty/tresci/czytaj.ts`, do użycia także w F03 i F04), a reguły są w `src/domena/tresci.ts`; sprawdzenie od razu wykryło, że „ekipa” i „ekipą” to po uproszczeniu to samo słowo. Zamienniki opierają się głównie na blogach kulinarnych: streszczenia z wyszukiwarki bywały nietrafne albo prowadziły do stron z błędem 403/404, więc do plików trafiły tylko strony odczytane.
- 26.11.2026 · F03: zdjęcia leżą w publicznym kubełku `zdjecia-produktow` jako `{id produktu}/480.webp` i `160.webp` (`src/domena/zdjecia-produktow.ts` — do użycia w F05 i F07); w ścieżce nie ma kodu kreskowego, bo użytkownicy go nie widzą. `licencja_zdjecia` to licencja i adres strony źródła.
- 26.11.2026 · F03: import nie zmienia pól zamienników (F04) ani „wycofany”. Czyj jest błąd treści, rozpoznaje po początku komunikatu z `sprawdzTresci` (`nazwaRekordu`), a „pominięty” od „odrzucony” po słowach „brak pola” — zmiana tych komunikatów zmienia raport importu.
- 26.11.2026 · F03: w pierwszym pełnym przebiegu testów po wysłaniu migracji nie zapisało się zdjęcie próbne (3 błędy w teście bazy); kolejne przebiegi i prawdziwy import przeszły, dodano ponowienia zapisu pliku i powód w komunikacie testu. Faza C: najpewniej kubełek jeszcze nie istniał (przebieg ruszył o 18:54:31, kubełek powstał o 18:55:05; kodu błędu nie zapisano, więc to nie jest pewne) — testy zależne od migracji uruchamiać dopiero po potwierdzeniu, że już działa na projekcie (`docs/weryfikacja/F03.md`).
- 26.11.2026 · Zdjęcia drinków: jeden wspólny prompt i zaakceptowany wzorzec (kryształ szlifowany w romby, czarny granit, poświata w kolorze drinka) dały w Gemini spójną serię 40 obrazów; różnice powstały tam, gdzie opisy w prompcie wyprzedziły zaakceptowane przepisy, więc kolejne zdjęcia opisywać dopiero z `sposob_podania`.

---

## 13. Decyzje i pytania do właściciela
Decyzje właściciela z 16.11.2026 są wpisane do specyfikacji (v4, DEC-16…DEC-22), kart i `DESIGN.md`; plan jest z nimi zgodny. Pozostałe pytania mają moją rekomendację; **niczego w specyfikacji ani kartach nie zmieniam bez Twojej zgody** (AGENTS.md).

### 13.1 Rozstrzygnięte
| ID | Decyzja | Zapisane w |
|---|---|---|
| PA-3 | (1) Produkty bez zdjęcia z jasną licencją: **grafika zastępcza**. (2) Zapytania do Open Food Facts z **nazwą aplikacji w nagłówku, bez adresu kontaktowego** (to Twoja zgoda na wpisanie nazwy aplikacji w nagłówku zapytań do zewnętrznej usługi); gdyby OFF blokował takiego klienta, wrócimy do pytania. (3) Strona „Źródła danych” na E8 **tak**. | DEC-17; plan D-A5 |
| PA-4 | Produkty na sztuki **bez procentów** (sama liczba sztuk). Produkt zużyty w całości **znika z barku** — bez stanu 0% i bez opisu „Skończył się”. Druga zasada dotyczy **wszystkich** produktów (ml i sztuki) — potwierdzone 16.11.2026. Ograniczenie 1–20 sztuk zostaje, bo 0 nigdy nie jest zapisane; dodatkowa kolumna techniczna jest niepotrzebna. | DEC-16; spec v4 §6, §9; karty F05, F06, F07, F09, F16; plan D-A8 |
| PA-10 | F15 jedna karta w kilku sesjach (porcje: lista przepisów → rodzaje i produkty → przepisy → okazje i zamienniki); akceptacja i commit każdej porcji; F03 po zaakceptowanych produktach, F04 po przepisach; F15 może ruszyć przed końcem F00. | DEC-19; spec §13; AGENTS.md; karta F15 |
| PA-11 | Faza C obowiązkowo po **F00, F01, F02, F03, F05, F14, F16** oraz zbiorczo po każdym kamieniu (K1, K2, K3) dla pozostałych kart; przed publikacją weryfikacja całego MVP. Wybrałem wariant z F03 w liczbie obowiązkowych, bo to jedyna karta, w której klucz z pełnymi uprawnieniami jest używany przez skrypty, i gdzie działają N2 i N5. To 7 sesji obowiązkowych + 3 zbiorcze. | DEC-20; spec §13 |
| PA-12 | **A**: TheCocktailDB nie jest źródłem danych ani zdjęć; przepisy własnymi słowami po sprawdzeniu w co najmniej dwóch niezależnych źródłach. | DEC-18; karta F15 |
| PA-5 | Pola techniczne w modelu: `klucz` (Rodzaj składnika, Produkt, Przepis, Okazja), `wycofany` i `źródło informacji` (Produkt), `rodzina bazy` (Rodzaj składnika), `licencja zdjęcia` (Przepis). Konwencja „bez marki” dla lodu, wody, cytrusów, mięty i cukru: marka „bez marki”, sieć „dowolny sklep”, ten sam produkt jako premium i dyskontowy. | DEC-21; spec §6; karta F15; plan sekcje 6–7 |
| PA-6 | Wariant **B**: tekst treści min. 16 px (18 px wg `DESIGN.md`), etykiety, znaczniki, przyciski i nawigacja min. 14 px (zamiast 11–12 px); fonty z własnej domeny. `DESIGN.md` poprawiony od razu w rozmiarach i źródle fontów (F00 buduje z nich style). Pozostałe propozycje z §9 pokazuję Ci do decyzji przy kartach: wygląd logowania (F01), grafika zastępcza i ramka zdjęć na białym tle (F05), ikona PWA i ekran „Brak połączenia” (F13). | DEC-22; spec §9; `DESIGN.md` |
| PA-9 | MVP: limity usługi logowania i hasło min. 8 znaków; po przekroczeniu limitu „Zbyt wiele prób. Spróbuj za chwilę.”. Blokada konta i CAPTCHA w „Później” (26.11.2026). | plan sekcja 11 |
| Z-03 | Test automatyczny `tester_a` → `tester_b` z pominięciem interfejsu, który niczego tym kontom nie usuwa ani trwale nie zmienia; specyfikacja bez zmian (26.11.2026). Usuwanie sprawdzają testy na kontach tymczasowych. | `testy/baza/tester-a-i-b.test.ts`; `docs/weryfikacja/F00.md` |
| PA-2 | **A**: zamiast zdjęć drinków grafiki generowane w stylu `DESIGN.md`; po obejrzeniu próbek właściciel wybrał realistyczne ilustracje w jednym stylu (nie gradient z sylwetką z prototypu); prawdziwe zdjęcia w „Później” (26.11.2026). **Zmiana z 26.11.2026:** po obejrzeniu próbek z Gemini właściciel wybrał fotorealistyczne obrazy w jednym stylu zamiast ilustracji, wczytywane importem w F04. Dotyczy pytania Q7. | `DESIGN.md`; `docs/wzor-grafik/prompt-gemini.md`; plan sekcje 2, 10 i 11; DEC-25 (zastępuje DEC-23); specyfikacja v7 |
| PA-13 | Składnik, który w barku liczy się w sztukach, a w przepisie ma inną jednostkę (np. cukier w łyżeczkach, kawa w ml), aplikacja **tylko sprawdza, czy jest w barku**: bez „za mało” i bez odejmowania (26.11.2026). Za zgodą właściciela dopisane do specyfikacji i kart (26.11.2026). | DEC-24; spec v6 §6; karty F09, F12, F16; plan sekcje 6 i 12 |

Zasada „zużyty produkt znika z barku” (PA-4) została potwierdzona przez właściciela 16.11.2026 jako dotycząca **wszystkich** produktów, w ml i na sztuki.

### 13.2 Odroczone
| ID | Potrzebne przed | Pytanie | Rekomendacja i skutek |
|---|---|---|---|
| PA-7 | F11 (K3; kandydat do „Później” wg R5) | **Tryb „bez alkoholu” (U-11).** Gdy użytkownik wybierze zamiennik bezalkoholowy: **wszystkie składniki z alkoholem** (np. w Margaricie tequila i likier, nie tylko „baza”) zostają zastąpione jednym blokiem z opisem zamiennika z przepisu (bez ilości i bez produktu), reszta składników liczona normalnie; blok nie trafia na listę zakupów i nie jest odejmowany z barku. | Odroczone do decyzji właściciela. Rekomendacja: tak, a pełna lista składników zamiennika do „Później”. Do tego czasu F10, F12 i F16 nie zależą od tej decyzji. Ostrzeżenie: F15 pisze zamienniki tak, by obejmowały wszystkie składniki z alkoholem — to nic nie kosztuje, a zostawia obie opcje otwarte. |

### 13.3 Otwarte
Żadne z poniższych pytań nie blokuje F00; blokada PA-1 (hosting) została przesunięta na pierwsze wdrożenie za zgodą właściciela (16.11.2026).

| ID | Potrzebne przed | Pytanie | Rekomendacja i skutek |
|---|---|---|---|
| PA-1 | pierwszym wdrożeniem (K1, dzień ok. 3–5); blokada przesunięta z F00 (F00 działa lokalnie) — potwierdzone 16.11.2026 | **Hosting (Q9) i charakter projektu.** Czy VibeKoktajl to projekt prywatny/portfolio bez zarobku, czy produkt dla szerszej grupy? Vercel Hobby jest tylko do użytku osobistego; w Hobby Vercel zastrzega trenowanie modeli AI na treściach klienta; DPA według odczytu tylko Pro/Enterprise; Supabase Free po 1 tygodniu nieaktywności wstrzymuje projekt i nie robi kopii. | (a) Vercel Hobby + Supabase Free na czas budowy i testów z danymi fikcyjnymi; **przed prawdziwymi użytkownikami** decyzja: Vercel Pro (20 USD/mies.) i Supabase Pro (cena do sprawdzenia w cenniku przy zakupie; nie weryfikowałem jej w tej fazie) albo inny hosting. Skutek: nic nie blokuje pracy, a koszt pojawia się dopiero przy bramce. |
| PA-8 | F09 / F06 | **Jednostki i listy (U-13, U-15).** (1) łyżeczka = 5 ml, kropla = 0,05 ml; „listki” i „do uzupełnienia” tylko sprawdzają obecność i nie są odejmowane; (2) pojemności kategorii „inne”: 200, 250, 330, 500, 1000, 1500 ml (z prototypu). Zgoda? | Tak. |

**Stan:** do startu F00 brakuje tylko zadań Z-1…Z-4. PA-1 potrzebuję przed pierwszym wdrożeniem, PA-8 przed odpowiednimi kartami, PA-7 przed F11.
