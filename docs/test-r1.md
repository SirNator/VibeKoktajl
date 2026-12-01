# Test aplikacji VibeKoktajl z 3–5 osobami (R1)

**Stan (1.12.2026): właściciel zdecydował, że tego testu nie przeprowadzamy.** Plan zostaje na wypadek zmiany decyzji; przed użyciem sprawdź, czy opisy i polecenia są nadal aktualne.

Ryzyko R1 ze specyfikacji: ścieżkę sprawdzono tylko na prototypie, bez zapisanych liczb. Ten test ma pokazać, gdzie osoby w wieku 30–50 lat mają kłopot z działającą aplikacją.

- **Kto:** 3–5 osób w wieku 30–50 lat. Przy mniej niż 3 osobach R1 zostaje otwarte.
- **Gdzie:** na telefonie, w aplikacji produkcyjnej: `https://vibekoktajl-produkcja.vercel.app`. Nie na podglądzie `vibe-koktajl.vercel.app` — jest przeznaczony tylko na dane fikcyjne.
- **Czas:** zaplanuj ok. 30 minut na osobę (szacunek; sprawdzisz go na próbie z sekcji 4).

**Kolejność dla właściciela:** sekcja 4 (przygotowanie) → sekcja 5 (progi, wpisz decyzje **przed** pierwszą osobą) → wydruk sekcji 1 i 2 → w dniu testu sekcja 3.

---

## 1. Scenariusz dla osoby testującej

Wydrukuj i potnij na karteczki. Dawaj **po jednej**, żeby nie dało się czytać do przodu. Nie dopowiadaj, gdzie kliknąć.

### Karta „Co masz w domu” (dajesz razem z zadaniem 3)

| Co | Ile |
|---|---|
| Rum biały Bacardí Carta Blanca | butelka 700 ml |
| Gin Tanqueray London Dry Gin | butelka 700 ml |
| Coca-Cola Original Taste | butelka 1 l |
| Limonki | 3 sztuki |

To rzeczy na niby. Nie wpisuj tego, co naprawdę masz w domu.

### Zadania

1. Otwórz aplikację pod adresem, który dostajesz. Zrób tak, żeby zapamiętała Twoje rzeczy i żeby dostęp do nich był tylko Twój.
2. Przedstaw się aplikacji. Imię może być zmyślone.
3. Na karcie „Co masz w domu” są Twoje zapasy. Zapisz je wszystkie w aplikacji.
4. Okazuje się, że ktoś wypił całą colę. Zrób tak, żeby aplikacja o tym wiedziała.
5. W sobotę robisz letni wieczór na tarasie. Razem z Tobą będzie 6 osób. Ma być orzeźwiająco i niezbyt mocno. Znajdź pomysły na drinki.
6. Wybierz do obejrzenia drinka, do którego część rzeczy masz już w domu. Jeszcze się nie decyduj. Powiedz na głos, czego i ile potrzeba dla wszystkich i czego Ci brakuje.
7. Chcesz wydać mniej. Powiedz, jaki tańszy produkt można kupić do tego drinka i w jakim sklepie.
8. Jedna z osób nie pije alkoholu. Sprawdź, co można dla niej przygotować.
9. Wolisz, żeby ten drink był trochę inny: słodszy albo słabszy. Zmień go.
10. Decydujesz: robisz tego drinka. Za chwilę wychodzisz do sklepu. Pokaż i powiedz, co kupisz.
11. Spotkanie się odbyło, drinki zostały zrobione. Zadbaj o to, żeby aplikacja wiedziała, ile rzeczy Ci zostało. Potem powiedz, ile masz teraz rumu, ginu i limonek.
12. Nie chcesz już korzystać z aplikacji i nie chcesz, żeby cokolwiek o Tobie przechowywała. Zrób to.

---

## 2. Formularz notatek prowadzącego (jeden na osobę)

**Gdzie trzymać wypełnione formularze:** na papierze albo w folderze poza projektem, np. `C:\Users\TWOJA-NAZWA\Test-VibeKoktajl`. **Nie zapisuj ich w folderze projektu i nie wklejaj ani nie dołączaj do rozmowy z agentem.** Nie wpisuj imion, nicków, haseł, kontaktów ani niczego, po czym można rozpoznać osobę. Nie nagrywaj ekranu ani głosu.

### Zasady prowadzenia

- Nie podpowiadaj. Na pytanie „gdzie to jest?” odpowiadaj: „Jak by to działało według Ciebie?”.
- Poproś o myślenie na głos.
- Czas mierz od przeczytania zadania do spełnienia warunku „Zrobione, gdy”.
- Po 3 minutach bez postępu możesz dać jedną małą podpowiedź — wynik to wtedy **P**. Po 5 minutach pokaż rozwiązanie, wpisz **N** i przejdź dalej.
- **S** = samodzielnie, **P** = z podpowiedzią, **N** = niewykonane.
- **Zawahanie** = przerwa dłuższa niż ok. 10 sekund, „nie wiem, co teraz” albo wejście w złe miejsce. Zapisz, na którym ekranie i przy czym.

### Warunki wykonania

| Nr | Zrobione, gdy | Uwaga dla prowadzącego |
|---|---|---|
| 1 | konto założone, aplikacja pyta o imię | nie czytaj na głos reguł nicku i hasła — aplikacja ma je pokazać |
| 2 | na ekranie jest powitanie z imieniem | |
| 3 | w barku są 4 pozycje z karty | zanotuj, jeśli któraś ma inny produkt lub ilość |
| 4 | w barku nie ma coli | |
| 5 | widać propozycje drinków dla 6 osób | zanotuj, czy liczba osób, smak i moc zostały ustawione |
| 6 | otwarty ekran drinka, a odpowiedź o ilościach i brakach zgadza się z ekranem | błędna odpowiedź = **N**; wpisz, co się nie zgadzało |
| 7 | podany tańszy produkt i sieć sklepów z ekranu | jeśli aplikacja pisze, że tańszego odpowiednika nie ma, poprawną odpowiedzią jest właśnie to |
| 8 | znaleziony i przeczytany zamiennik bez alkoholu | zanotuj, jeśli po tym zadaniu drink został w wersji bez alkoholu i czy osoba to zauważyła |
| 9 | ustawienie przesunięte, ilości się zmieniły | część drinków nie pozwala na jakąś zmianę — zanotuj, czy komunikat był zrozumiały |
| 10 | wybór zapisany, widać listę zakupów, osoba czyta ją poprawnie | |
| 11 | ilości odjęte po potwierdzeniu i osoba podaje stan z aplikacji | jeśli drink nie używa niczego z barku, aplikacja nie ma czego odjąć — zanotuj, czy to było jasne |
| 12 | widać „Konto zostało usunięte” | przy **N** po zapisaniu wyniku usuńcie konto razem |

### Formularz

Osoba: **osoba ___** (1–5) · Data: ______ · Telefon: Android / iPhone · Wiek 30–50: tak / nie

| Nr | Zadanie | S / P / N | Czas (min:s) | Zawahania (ile, gdzie) | Błędne kroki | Komentarz |
|---|---|---|---|---|---|---|
| 1 | Konto | | | | | |
| 2 | Imię | | | | | |
| 3 | Zapisanie zapasów | | | | | |
| 4 | Usunięcie coli | | | | | |
| 5 | Pomysły na wieczór | | | | | |
| 6 | Ilości i braki | | | | | |
| 7 | Tańszy produkt | | | | | |
| 8 | Bez alkoholu | | | | | |
| 9 | Słodszy / słabszy | | | | | |
| 10 | Wybór i zakupy | | | | | |
| 11 | Odjęcie z barku | | | | | |
| 12 | Usunięcie konta | | | | | |

Błędy aplikacji (komunikat o błędzie, zawieszenie, zniknięte dane — przy którym zadaniu): ______

Pytania na koniec:

1. Co było jasne od razu, a nad czym trzeba było się zastanowić?
2. Co zaskoczyło?
3. Czego brakowało?
4. Czy ilości dla 6 osób były zrozumiałe? (tak / częściowo / nie)
5. Czy użyjesz takiej aplikacji przed następnym spotkaniem? (tak / może / nie) Dlaczego?

---

## 3. Co powiedzieć przed startem

Przeczytaj własnymi słowami:

- „Sprawdzamy aplikację, nie Ciebie. Gdy coś nie wychodzi, to informacja o aplikacji. Możesz przerwać w każdej chwili.”
- „Aplikacja dotyczy drinków, także z alkoholem. W czasie testu nic nie pijemy i nic nie kupujemy.”
- „Aplikacja zapyta o nick. Wymyśl taki **bez prawdziwego imienia i nazwiska**.”
- „Wymyśl nowe hasło, którego nie używasz nigdzie indziej, i nie mów go na głos. **Hasła nie da się samodzielnie odzyskać** ani zresetować.”
- „Imię może być zmyślone.”
- „Aplikacja zapisuje nick, imię, listę rzeczy w barku, ustawienia i wybranego drinka. Właściciel aplikacji ma do nich dostęp w panelu bazy danych. Więcej jest w »Informacji o danych« na pierwszym ekranie.”
- „**Konto można usunąć** w aplikacji i to będzie jedno z zadań.”
- „Notuję przebieg bez Twojego imienia i nicku, jako »osoba 1«. Zgadzasz się?”

Gdy ktoś zapomni hasła w trakcie testu: załóżcie nowe konto z innym nickiem i zapisz to w komentarzu. Stare konto usuń po teście (sekcja 4, krok 5).

Gdy kilka osób testuje na jednym telefonie: każda w nowym oknie prywatnym.

---

## 4. Lista dla właściciela przed testem

Polecenia z tej sekcji uruchamia **wyłącznie właściciel**, w osobnym oknie PowerShell i w osobnej kopii produkcyjnej projektu. Nie klikaj przy nich przycisku „Run” w aplikacji z agentem i nie wklejaj do rozmowy z agentem ich wyników, adresu projektu ani haseł.

### Krok 1. Sprawdź, czy projekt Supabase nie jest wstrzymany (kilka dni przed testem i rano w dniu testu)

Darmowy plan wstrzymuje projekt po 7 dniach małej aktywności; wcześniej przychodzi e-mail z ostrzeżeniem ([opis](https://supabase.com/docs/guides/platform/free-project-pausing)).

1. Otwórz `https://supabase.com/dashboard`, wejdź w swoją organizację i projekt **produkcyjny** (region Frankfurt).
2. Powinien otworzyć się zwykły panel projektu. Jeśli widzisz informację o wstrzymaniu i przycisk **„Resume project”**, kliknij go, potwierdź i poczekaj, aż panel zacznie działać.

### Krok 2. Przejdź całą ścieżkę na telefonie (próba)

1. Otwórz adres produkcji, załóż konto próbne i wykonaj wszystkie 12 zadań. Zapisz czas każdego — przyda się w sekcji 5.
2. Na koniec usuń to konto (zadanie 12).
3. Jeśli coś nie działa, nie zaczynaj testu — opisz problem agentowi słowami, bez nicku i adresu projektu.

### Krok 3. Zrób ręczną kopię bazy produkcyjnej

Darmowy plan nie robi codziennych kopii; Supabase zaleca eksportować dane samodzielnie poleceniem `supabase db dump` i trzymać je gdzie indziej ([kopie](https://supabase.com/docs/guides/platform/backups), [instrukcja](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore), [opis polecenia](https://supabase.com/docs/reference/cli/supabase-db-dump); odczyt 1.12.2026).

**Zrób ją po próbie z kroku 2, a przed pierwszą osobą testującą** — wtedy nie zawiera ich danych.

**Jednorazowo: Docker Desktop.** Polecenie kopii potrzebuje programu Docker Desktop (przy sprawdzaniu 1.12.2026 na tym komputerze go nie było). Instalacja: [instrukcja dla Windows](https://docs.docker.com/desktop/setup/install/windows-install/). W Windows 11 Home działa przez WSL 2; potrzebne są m.in. 8 GB pamięci i włączona wirtualizacja. Przeczytaj warunki przed ich akceptacją (od dużych firm Docker wymaga płatnej subskrypcji). Po instalacji uruchom Docker Desktop i poczekaj, aż pokaże, że silnik działa.

Jeśli nie chcesz instalować Dockera, to Twoja decyzja: test odbędzie się bez kopii. Treści (katalog, przepisy) da się wgrać ponownie z plików projektu, ale kont i ich barków utraconych z bazy nie da się odtworzyć.

Otwórz **nowe** okno PowerShell (menu Start → „PowerShell”). Wykonuj polecenia po kolei, wszystkie w tym samym oknie.

Wejdź do kopii produkcyjnej (wstaw jej ścieżkę):

```powershell
cd "ŚCIEŻKA-DO-KOPII-PRODUKCYJNEJ"
```

Pobierz aktualny kod i pakiety:

```powershell
git pull
```

```powershell
npm.cmd ci
```

Sprawdź wersję narzędzia — powinno pokazać `3.4.0`:

```powershell
npx.cmd supabase --version
```

Zaloguj narzędzie (otworzy się przeglądarka):

```powershell
npx.cmd supabase login
```

Połącz z projektem produkcyjnym. `IDENTYFIKATOR` to część adresu projektu przed `.supabase.co` — porównaj go z panelem. Jeśli polecenie zapyta o hasło bazy, wpisz je w tym oknie.

```powershell
npx.cmd supabase link --project-ref IDENTYFIKATOR
```

Utwórz folder na kopię, poza folderami projektu:

```powershell
$kopia = "$env:USERPROFILE\Kopie-VibeKoktajl\$(Get-Date -Format 'yyyy-MM-dd_HH-mm')"
```

```powershell
New-Item -ItemType Directory -Force $kopia
```

Zapisz trzy pliki (pierwsze uruchomienie może długo pobierać obraz Dockera):

```powershell
npx.cmd supabase db dump -f "$kopia\roles.sql" --role-only --remote
```

```powershell
npx.cmd supabase db dump -f "$kopia\schema.sql" --remote
```

```powershell
npx.cmd supabase db dump -f "$kopia\data.sql" --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes" --remote
```

Sprawdź kopię bez wyświetlania danych. Mają być trzy pliki, każdy o rozmiarze większym niż 0:

```powershell
Get-ChildItem $kopia | Select-Object Name, Length
```

Liczba tabel aplikacji w kopii — oczekiwane `12` (tyle, ile w panelu):

```powershell
(Select-String -Path "$kopia\data.sql" -Pattern '^COPY "?public"?\.').Count
```

Czy są konta logowania — oczekiwane `True`:

```powershell
Select-String -Path "$kopia\data.sql" -Pattern '^COPY "?auth"?\."?users' -Quiet
```

**Zawsze na koniec, także po błędzie**, wyloguj narzędzie (jeśli zapyta o potwierdzenie, wpisz `y`):

```powershell
npx.cmd supabase logout
```

**Przy błędzie:**
- komunikat o Dockerze albo „daemon” — uruchom Docker Desktop, poczekaj i powtórz polecenie;
- pytanie o hasło bazy, którego nie pamiętasz — w panelu można ustawić nowe (ustawienia bazy danych, reset hasła bazy); aplikacja łączy się kluczami, nie tym hasłem;
- inny błąd — wyloguj narzędzie i opisz agentowi komunikat **po usunięciu adresu, identyfikatora i haseł**. Nie dodawaj do poleceń `--debug` ani `--dry-run`: mogą wypisać dane dostępowe.

Tych poleceń nikt jeszcze nie uruchomił na tej bazie. Przywracania z kopii też nikt nie próbował (wymaga dodatkowego programu `psql` i nowego projektu; opis w instrukcji Supabase wyżej).

**Co jest w kopii:** m.in. nicki, odciski haseł, imiona i barki. Trzymaj ją tylko na swoim komputerze: nie w folderze projektu, nie w chmurze, nie w mailu, nie w rozmowie z agentem. **Czego w niej nie ma:** plików zdjęć (wgrywa je ponownie import treści), ustawień logowania w panelu i zmiennych w Vercel.

**Kiedy ją usunąć (Twoja decyzja):** ______ (propozycja: po podsumowaniu testu). Kopia przechowuje też dane kont usuniętych później, a „Informacja o danych” mówi o kopiach usługi Supabase, nie o Twoich ręcznych. Jeśli chcesz trzymać kopie dłużej, trzeba to najpierw rozstrzygnąć i ewentualnie zmienić ten tekst.

### Krok 4. Przygotuj materiały

- Wydruk zadań i karty „Co masz w domu” (sekcja 1), formularze (sekcja 2), telefon z internetem.
- Progi wpisane w sekcji 5.
- Do zakończenia testu nie wysyłaj nic na gałąź `main` na GitHub — każde wysłanie zmienia też aplikację produkcyjną.

### Krok 5. Po każdej osobie i po całym teście

1. Sprawdź, czy zadanie 12 się udało.
2. Po teście w panelu produkcyjnym („Authentication” → „Users”) sprawdź, czy nie zostały konta testowe. Usuń tylko te, o których wiesz, że powstały w teście (np. po godzinie założenia) — adres produkcji jest do udostępniania, więc mogą tam być konta innych osób.
3. Usuń kopię w terminie wpisanym wyżej.

---

## 5. Po czym poznać, że test coś wykazał

Progi to **propozycja do Twojej decyzji**. Wpisz decyzje przed pierwszą osobą, żeby wyniki ich nie przesunęły.

| Nr | Znalezisko, gdy | Propozycja | Twoja decyzja |
|---|---|---|---|
| T1 | zadania nie wykonało samodzielnie (P albo N) | 2 lub więcej osób | |
| T2 | zadania 10 (wybór i zakupy) lub 12 (usunięcie konta) nie wykonano wcale (N) | już 1 osoba | |
| T3 | zawahanie w tym samym miejscu | 2 lub więcej osób | |
| T4 | błędna odpowiedź o ilościach, brakach lub stanie barku (zadania 6, 10, 11) | 2 lub więcej osób | |
| T5 | czas zadania ponad 3 razy dłuższy niż na Twojej próbie | 2 lub więcej osób | |
| T6 | błąd aplikacji, zawieszenie albo zniknięte dane | już 1 raz | |
| T7 | całą ścieżkę bez ani jednej podpowiedzi przeszło za mało osób | mniej niż 2 z 3, 3 z 4, 3 z 5 | |

**Test coś wykazał**, gdy przekroczony jest choć jeden próg. Każde przekroczenie to jedno znalezisko; nadaj mu wagę: **blokuje** (nie da się dokończyć ścieżki albo giną dane), **poważne** (udaje się dopiero z pomocą), **drobne** (zawahanie).

**Brak przekroczeń** nie dowodzi, że problemów nie ma: przy 3–5 osobach pokazuje tylko, że tych progów nie przekroczono.

### Gdzie zapisać wnioski

W `docs/wnioski-z-testow.md`, w nowej sekcji. **Tylko liczby i opisy zachowania aplikacji:** bez imion, nicków, opisów osób, cytatów, po których można kogoś rozpoznać, i bez surowych notatek. Podsumowanie przygotuj samodzielnie, bez agenta; gotowe, bez takich danych, możesz mu pokazać.

```markdown
## Test działającej aplikacji (R1) — [data]

Liczba osób: _ (30–50 lat: _). Telefony: Android _, iPhone _.
Progi: sekcja 5 w docs/test-r1.md; zmiany względem propozycji: _

| Zadanie | S | P | N | Czas (środkowy) | Zawahania |
|---|---|---|---|---|---|
| 1–12 po jednym wierszu | | | | | |

### Obserwacje (co się działo)
- 

### Interpretacja (co to może znaczyć)
- 

### Znaleziska
| Nr progu | Opis | Waga | Decyzja: poprawić / później / zostawić |
|---|---|---|---|

### Czego test nie sprawdził
- 
```

Decyzje „poprawić” i „później” wpisuje się potem do `docs/plan.md`. Zmiana oceny ryzyka R1 w specyfikacji wymaga Twojej osobnej zgody.
