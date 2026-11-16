# Szkic specyfikacji MVP: VibeKoktajl
Szkic 1 · 16.11.2026 · Do akceptacji właściciela — to nie jest jeszcze specyfikacja.
Źródła: `docs/brief.md`, `prototyp/index.html` (v8), `docs/plan-testu.md`, `docs/wnioski-z-testow.md`, `DESIGN.md` (v2), historia zmian prototypu w git.

Oznaczenia:
- **DO WERYFIKACJI** — luka: brak informacji w materiałach albo moje założenie, które musisz potwierdzić.
- **[PROPOZYCJA]** — funkcja spoza briefu, zaproponowana przeze mnie; nie wchodzi do MVP bez Twojej decyzji.
- Źródło przy funkcji: **brief**, **prototyp vN** (zmiana, którą zleciłeś w prototypie), **W1…** (wniosek z testów).

---

## 1. Aplikacja w jednym zdaniu
VibeKoktajl pomaga osobie, która planuje spotkanie, dobrać drinki do okazji na podstawie tego, co ma w domowym barku, przeliczyć składniki na liczbę gości i od razu zobaczyć, co i ile trzeba dokupić.

---

## 2. Użytkownik
**Główny użytkownik (brief §2):** osoba, która planuje menu drinków z wyprzedzeniem (np. na imprezę) i sprawdza, co może przygotować z tego, co ma, a czego musi dokupić.

**Co wiemy:**
- Chce szybko i pewnie dobrać drinka do konkretnej okazji, bez szukania przepisów w internecie (brief §3).
- Chce wiedzieć, jakich tańszych zamienników może użyć zamiast drogich produktów (brief §3).
- Chce dopasować drinka do swojego gustu: mniej kwaśny, słabszy, bezalkoholowy (brief §3).
- Korzysta z komputera, czasem z telefonu (brief §4).
- Woli wybierać z przycisków i list niż wpisywać tekst (brief §4).

**Czego nie wiemy — DO WERYFIKACJI:**
- wiek użytkowników i czy aplikacja ma być tylko dla pełnoletnich;
- na ilu urządzeniach korzysta (jedno czy telefon i komputer) — od tego zależy, czy potrzebne jest konto i logowanie;
- poziom znajomości drinków (początkujący czy znający klasyki);
- ile drinków przygotowuje na jedno spotkanie (jeden czy całe menu);
- co robi z listą brakujących składników (zakupy w sklepie, przez internet, przekazanie komuś).

**Drugi typ użytkownika (brief §2):** osoba komponująca drinka od razu, z tego, co ma pod ręką — **poza zakresem MVP** (brief §4, „Poza prototypem”).

**Testy:** wnioski w `docs/wnioski-z-testow.md` zawierają zmiany zlecone po testach, ale bez liczby testerów i przebiegu. Nie wiem, ilu testerów przeszło ścieżkę ani czy byli z grupy docelowej — **DO WERYFIKACJI**. Do tego czasu każde założenie z briefu traktuję jako niepotwierdzone.

---

## 3. Ograniczenia
| Ograniczenie | Źródło | Status |
|---|---|---|
| Wybór głównie przyciskami i listami rozwijanymi, nie wpisywaniem tekstu (wyjątki: imię, własny opis okazji) | brief §4, prototyp v6 | potwierdzone |
| Wygląd zgodny z `DESIGN.md` v2 (monochromatyczny, ciemny, styl „luksusowy”) | prototyp v8 | potwierdzone |
| Język interfejsu: polski | prototyp | potwierdzone |
| Działa na komputerze i w przeglądarce telefonu | brief §4 | potwierdzone |
| Czas na pierwszą działającą wersję | — | **DO WERYFIKACJI** |
| Narzędzie agenta programującego (Claude Code / Codex) | — | **DO WERYFIKACJI** |
| Stos technologiczny i hosting | — | **DO WERYFIKACJI** (propozycja w sekcji 7) |
| Treści o alkoholu: czy potrzebne jest potwierdzenie pełnoletności i informacja o odpowiedzialnym piciu | — | **DO WERYFIKACJI** — do sprawdzenia z prawnikiem; nie udzielam porad prawnych |
| Źródło przepisów, katalogu produktów i opisów smaku (w prototypie wymyślone przeze mnie, marki fikcyjne) | prototyp | **DO WERYFIKACJI** — kto przygotuje i sprawdzi treści |
| Zdjęcia drinków („estetyczne zdjęcia”, brief §4) — w prototypie zastąpione grafiką | brief §4 | **DO WERYFIKACJI** — skąd zdjęcia i na jakiej licencji |
| Fonty z Google Fonts — bez internetu włączają się fonty zastępcze | DESIGN.md v2 | potwierdzone; sposób ładowania fontów rozstrzygnie plan techniczny |
| Poziom ochrony danych | — | **DO WERYFIKACJI**: P0, jeśli dane zostają na urządzeniu bez kont; P1, jeśli są konta (imię, e-mail, zawartość barku) |

---

## 4. Zakres
Kolumny czytaj niezależnie (wiersze nie są ze sobą powiązane).
Funkcje oznaczone „prototyp vN” nie ma w briefie, ale dodałeś je sam podczas pracy nad prototypem — traktuję je jako Twoje decyzje, nie moje propozycje. Jeśli wolisz, przeniosę je do kolumny „Poza zakresem”.

| W zakresie MVP | Poza zakresem | Propozycje agenta (do Twojej decyzji) |
|---|---|---|
| Ekran powitalny z imieniem użytkownika (prototyp v6) | Druga ścieżka: drink „od razu”, bez planowania zakupów (brief) | **Zapisywanie barku między wizytami** — bez tego po zamknięciu strony barek znika, a prawdziwy użytkownik musiałby go wpisywać od nowa. Brief wyłączał to tylko z prototypu. Rekomenduję: MVP. **DO WERYFIKACJI** |
| Wirtualny barek: lista produktów w kategoriach (mocne alkohole, wino, piwo, inne), pojemność, stan (brief) | „Dopasowanie do jedzenia” jako działająca funkcja — przycisk widoczny, nieaktywny (brief) | **Zapamiętanie ustawień drinka** (smak, moc) między wizytami — brief wyłączał to z prototypu. Rekomenduję: Później. **DO WERYFIKACJI** |
| Dodawanie produktu z list: kategoria → produkt → pojemność lub liczba sztuk (brief, prototyp v6–v7) | Historia zużycia produktów (brief) | **Odejmowanie zużytych ilości z barku po „Wybieram ten drink”** — brief przypisuje to „wersji docelowej”. Rekomenduję: MVP-2. **DO WERYFIKACJI** |
| Usuwanie produktu z barku (prototyp v1) | Logowanie — wyłączone w briefie z prototypu; czy wraca w MVP, zależy od odpowiedzi o urządzeniach. **DO WERYFIKACJI** | **Logowanie i konto** — potrzebne tylko, jeśli użytkownik korzysta z kilku urządzeń. **DO WERYFIKACJI** |
| Szczegóły produktu: marka, opis, cechy smaku, pasujące drinki (prototyp v2) | [PROPOZYCJA] Menu na spotkanie: kilka drinków naraz i wspólna lista zakupów | **Treści startowe** (przepisy, katalog) jako stały zestaw przygotowany przed startem, bez panelu administratora. Rekomenduję: MVP. **DO WERYFIKACJI** |
| Wybór okazji: gotowe okazje albo własny opis sytuacji (brief, prototyp v6) | [PROPOZYCJA] Lista zakupów do skopiowania, wydruku lub wysłania na telefon | **Dopasowanie własnego opisu sytuacji** — prostą regułą słów kluczowych (jak w prototypie), a nie modelem AI: taniej i łatwiej sprawdzić. Rekomenduję: reguła w MVP, AI Później. **DO WERYFIKACJI** |
| Szczegóły: liczba osób 1–10, profil smaku, moc z opisami (prototyp v3, v6) | [PROPOZYCJA] Więcej niż jeden drink na osobę | **Potwierdzenie pełnoletności** przy pierwszym wejściu. **DO WERYFIKACJI** z prawnikiem |
| Baza drinka (opcjonalna) wybierana spośród alkoholi z barku (prototyp v3, W1) | [PROPOZYCJA] Sprawdzanie, czy wystarczy sztuk (limonek, pomarańczy) | |
| Lista propozycji z oznaczeniem brakujących składników i „za mało” na podaną liczbę osób (brief, prototyp v6) | [PROPOZYCJA] Dodawanie własnego produktu spoza katalogu | |
| Szczegóły drinka: Produkty Premium, Produkty Dyskontowe, Zamienniki Produktów; przygotowanie krok po kroku (brief, prototyp v4, v7) | [PROPOZYCJA] Ceny produktów i koszt drinka | |
| Dostosowanie smaku (kwaśność, słodycz) i mocy; propozycja zamiennika bezalkoholowego (brief) | [PROPOZYCJA] Ulubione drinki | |
| „Wybieram ten drink” kończy ścieżkę i pokazuje listę rzeczy do kupienia (brief, prototyp v6) | [PROPOZYCJA] Skanowanie kodów kreskowych przy dodawaniu do barku | |
| Zapamiętanie zmian smaku i mocy w ramach jednej wizyty (brief) | [PROPOZYCJA] Przypomnienie o kończącym się produkcie | |
| | Panel administratora do edycji przepisów i katalogu | |

---

## 5. Ekrany w kolejności głównej ścieżki
**Główna ścieżka:** osoba planująca spotkanie → przedstawia się → sprawdza i uzupełnia barek → wybiera okazję, liczbę osób i preferencje → przegląda propozycje → otwiera szczegóły drinka i dopasowuje go → wybiera drinka i dostaje listę rzeczy do kupienia.

| Kolejność | ID | Ekran | Z prototypu | Rola w ścieżce |
|---|---|---|---|---|
| 1 | E1 | Powitanie | `#start`, bez zmian | podanie imienia, wejście do aplikacji |
| — | E0 | Logowanie / pełnoletność | nowy | **DO WERYFIKACJI** — tylko jeśli MVP ma konta albo potwierdzenie wieku |
| 2 | E2 | Barek (z formularzem „Dodaj do barku”) | `#barek`, bez zmian | przegląd i uzupełnienie produktów |
| 2a | E3 | Szczegóły produktu | `#produkt/…`, bez zmian | boczna ścieżka z barku: opis i cechy smaku |
| 3 | E4 | Okazja | `#okazja`, bez zmian | okazja lub opis, liczba osób, smak, moc, baza |
| 4 | E5 | Propozycje | `#propozycje`, bez zmian | karty drinków z brakami |
| 5 | E6 | Szczegóły drinka | `#drink/…`, bez zmian | składniki (3 zakładki), przygotowanie, dopasowanie |
| 6 | E7 | Wybrano drink | `#koniec`, bez zmian | potwierdzenie i lista rzeczy do kupienia |

Ekran `#mapa` z prototypu służy tylko do testów — nie przechodzi do aplikacji.

---

## 6. Historyjki użytkownika
Każda historyjka ma kryteria akceptacji w formie „Gdy…, to…” i linię **Sprawdzam** — co właściciel sprawdza ręcznie w przeglądarce.

### HU1 · Powitanie (E1)
Jako osoba planująca spotkanie chcę się przedstawić, żeby aplikacja zwracała się do mnie po imieniu.
- Gdy wpiszę „Ania” i kliknę „Zaczynamy”, to widzę „Cześć, Ania!”, a w nagłówku kolejnych ekranów „Cześć, Ania!”.
- Gdy kliknę „Zaczynamy” z pustym polem albo samymi spacjami, to widzę komunikat błędu przy polu i zostaję na ekranie.
- Gdy wpiszę imię dłuższe niż 30 znaków, to pole nie przyjmuje 31. znaku.
- Gdy wrócę do aplikacji następnego dnia, to [**DO WERYFIKACJI**: imię jest zapamiętane / trzeba je podać ponownie].

**Sprawdzam:** wpisuję puste imię, potem „Ania”, przechodzę do barku i widzę powitanie w nagłówku.

### HU2 · Przegląd barku (E2)
Jako użytkownik chcę zobaczyć, co mam w domu, pogrupowane w kategorie, żeby wiedzieć, z czego mogę robić drinki.
- Gdy otworzę barek, to produkty są w czterech kategoriach (mocne alkohole, wino, piwo, inne), a przy każdym widzę nazwę z marką, pojemność (np. „700 ml”) lub liczbę sztuk (np. „6 szt.”) oraz stan w procentach.
- Gdy produkt ma stan poniżej 40%, to pasek stanu ma kolor ostrzeżenia.
- Gdy barek jest pusty, to widzę komunikat „Nie masz jeszcze produktów” z instrukcją, jak dodać pierwszy.

**Sprawdzam:** otwieram barek, usuwam wszystkie produkty i widzę stan pusty.

### HU3 · Dodanie produktu (E2)
Jako użytkownik chcę dodać produkt z list, bez wpisywania, żeby szybko uzupełnić barek.
- Gdy kliknę „Dodaj do barku”, to dopiero wtedy pojawiają się pola: kategoria, produkt, pojemność lub ilość.
- Gdy wybiorę alkohol, to pole „Pojemność” proponuje wartości dla kategorii (dla mocnych alkoholi: 200 ml, 500 ml, 700 ml, 1 l), a dla limonek pole „Ilość” od 1 do 20 szt.
- Gdy kliknę „Dodaj produkt” bez wybrania kategorii lub produktu, to widzę komunikat „Wybierz kategorię i produkt z listy”.
- Gdy produkt już jest w barku, to na liście jest wyszarzony z dopiskiem „(już w barku)”.
- Gdy dodam produkt, to formularz się zamyka, a produkt jest na liście oznaczony jako „nowy”.
- Gdy zapis się nie uda, to [**DO WERYFIKACJI** — zależy od sposobu zapisu: komunikat i wybór zostaje w formularzu].

**Sprawdzam:** dodaję ciemny rum 1 l i 6 limonek; oba są na liście z właściwą pojemnością i ilością.

### HU4 · Usunięcie produktu (E2)
Jako użytkownik chcę usunąć produkt, którego już nie mam.
- Gdy kliknę „✕” przy produkcie, to produkt znika z listy i widzę komunikat „Usunięto: …”.
- Gdy usunę alkohol wybrany wcześniej jako baza drinka, to wybór bazy wraca do „Bez bazy”.
- Gdy kliknę „✕” przez pomyłkę, to [**DO WERYFIKACJI**: usunięcie bez pytania jak w prototypie / potwierdzenie / „Cofnij”].

**Sprawdzam:** usuwam gin, wchodzę na ekran Okazja i gina nie ma na liście baz.

### HU5 · Szczegóły produktu (E3)
Jako użytkownik chcę poznać charakter produktu, żeby wiedzieć, do czego pasuje.
- Gdy kliknę produkt w barku, to widzę: kategorię, nazwę z marką, opis, cechy smaku, pojemność lub ilość, moc, pochodzenie, stan i listę pasujących drinków.
- Gdy kliknę pasujący drink, to otwierają się jego szczegóły (E6).
- Gdy otworzę adres nieistniejącego produktu, to widzę „Nie znaleziono produktu” i przycisk powrotu do barku.

**Sprawdzam:** otwieram „Gin Lubuski”, widzę cechy smaku i przechodzę do Gin & Tonic.

### HU6 · Wybór okazji (E4)
Jako użytkownik chcę wybrać gotową okazję albo opisać ją po swojemu, żeby dostać pasujące drinki.
- Gdy kliknę okazję „Letni wieczór”, to przycisk jest zaznaczony; drugie kliknięcie odznacza go.
- Gdy wpiszę „wieczór filmowy ze Star Wars, popcorn” bez wybrania okazji, to propozycje odpowiadają okazji „Wieczór filmowy”.
- Gdy nie wybiorę okazji, opisu, smaku ani bazy i kliknę „Pokaż propozycje drinków”, to widzę komunikat „Wybierz okazję albo opisz sytuację własnymi słowami” nad przyciskiem.
- Gdy własny opis nie pasuje do żadnej okazji, to [**DO WERYFIKACJI**: pokazujemy wszystkie drinki z informacją / prosimy o wybór okazji].
- Przycisk „Dopasowanie do jedzenia” po kliknięciu pokazuje „Ta funkcja nie jest jeszcze dostępna” [**DO WERYFIKACJI**: czy w ogóle ma być widoczny w MVP].

**Sprawdzam:** wpisuję opis o Star Wars i widzę propozycje na wieczór filmowy.

### HU7 · Liczba osób i przeliczenie składników (E4, E5, E6)
Jako osoba planująca spotkanie chcę podać liczbę gości, żeby wiedzieć, ile czego potrzebuję.
- Gdy ustawię 1 osobę, to przycisk „−” jest nieaktywny; gdy 10 osób, to nieaktywny jest „+”.
- Gdy ustawię 6 osób i otworzę Dark ’n’ Stormy, to składniki są podane na 6 drinków (np. „360 ml ciemnego rumu”, „Ćwiartka limonki × 6”).
- Gdy mam 330 ml ginger beer, a potrzeba 600 ml, to składnik jest oznaczony „za mało” z informacją „potrzebujesz 600 ml, masz ok. 330 ml”.
- Gdy mam dokładnie tyle, ile potrzeba, to składnik nie jest oznaczony jako brakujący.
- Przyjęcie: 1 drink na osobę [**DO WERYFIKACJI**].

**Sprawdzam:** ustawiam 6 osób, otwieram Dark ’n’ Stormy i widzę ilości na 6 drinków i ostrzeżenie przy ginger beer.

### HU8 · Baza drinka (E4)
Jako użytkownik chcę opcjonalnie wskazać alkohol z mojego barku, na którym ma być oparty drink.
- Gdy otworzę pole „Baza drinka”, to widzę znacznik „opcjonalnie” i tylko alkohole, które są w moim barku, z liczbą pasujących drinków.
- Gdy dodam do barku ciemny rum, to od razu mogę go wybrać jako bazę (W1).
- Gdy wybiorę bazę bez pasujących przepisów, to widzę komunikat „Nie mamy jeszcze przepisów na bazie: …”.
- Gdy baza nie pasuje do pozostałych kryteriów, to widzę wszystkie drinki na tej bazie z wyjaśnieniem.

**Sprawdzam:** dodaję ciemny rum, wybieram go jako bazę i widzę Dark ’n’ Stormy.

### HU9 · Lista propozycji (E5)
Jako użytkownik chcę zobaczyć pasujące drinki i od razu wiedzieć, czego mi brakuje.
- Gdy otworzę propozycje, to każda karta ma zdjęcie, nazwę, opis, sposób podania i składniki oznaczone: „✓”, „za mało” albo „brakuje”.
- Gdy dwa drinki pasują, to wyżej jest ten, do którego brakuje mniej składników.
- Gdy wejdę na ekran bez wybrania okazji, to widzę zachętę „Wybierz okazję” z przyciskiem.
- Podczas dobierania widzę stan ładowania krótszy niż 1 sekunda.

**Sprawdzam:** wybieram „Letni wieczór”, Mojito jest wyżej niż drink z brakami.

### HU10 · Szczegóły drinka i wersje składników (E6)
Jako użytkownik chcę porównać wersję premium, tańszą i zamienniki, żeby nie kupować drogiego produktu na jeden raz.
- Gdy otworzę drinka, to widzę trzy zakładki: „Produkty Premium”, „Produkty Dyskontowe”, „Zamienniki Produktów”; domyślnie aktywna jest pierwsza.
- Gdy wybiorę „Zamienniki Produktów” w Margaricie, to przy Triple Sec widzę alternatywę z alkoholem i bez alkoholu.
- Gdy przejdę do innego drinka i wrócę, to wybrana zakładka zostaje zapamiętana na czas wizyty.

**Sprawdzam:** otwieram Old Fashioned → Zamienniki Produktów i widzę zamiennik dla angostury.

### HU11 · Dopasowanie smaku i mocy (E6)
Jako użytkownik chcę zmienić drinka pod siebie, np. mniej kwaśny lub słabszy.
- Gdy przesunę suwak kwaśności z 3 na 1, to etykieta pokazuje „Kwaśność: 1/5”.
- Gdy zmniejszę moc poniżej domyślnej, to widzę propozycję zamiennika bezalkoholowego z opisem.
- Gdy kliknę „Użyj zamiennika”, to moc spada do 0%, a ja widzę komunikat z nazwą zamiennika.
- Gdy wrócę do tego drinka w tej samej wizycie, to moje ustawienia są zachowane (brief).
- Zmiana suwaka zmienia [**DO WERYFIKACJI**: tylko etykietę, jak w prototypie / także ilości składników].

**Sprawdzam:** w Mojito zmniejszam kwaśność i moc, wracam do listy i z powrotem — ustawienia zostały.

### HU12 · Wybór drinka i lista zakupów (E7)
Jako osoba planująca spotkanie chcę zakończyć wybór i wiedzieć, co kupić.
- Gdy kliknę „Wybieram ten drink”, to widzę „Wybrano: [nazwa]” i liczbę osób.
- Gdy czegoś brakuje, to widzę listę „Do kupienia przed imprezą” z ilościami na podaną liczbę osób.
- Gdy niczego nie brakuje, to widzę „Masz wszystko, co potrzeba”.
- Gdy wybiorę drink, to stan barku [**DO WERYFIKACJI**: nie zmienia się / zmniejsza się o zużyte ilości].

**Sprawdzam:** wybieram Dark ’n’ Stormy na 6 osób i widzę ginger beer na liście zakupów z ilością.

### HU13 · Barek zostaje między wizytami (wszystkie ekrany) — **DO WERYFIKACJI**
Jako użytkownik chcę, żeby barek był zapisany, gdy wrócę do aplikacji.
- Gdy dodam produkt, zamknę przeglądarkę i otworzę aplikację ponownie, to produkt nadal jest w barku.
- Gdy [jeśli będą konta] zaloguję się na drugim urządzeniu, to widzę ten sam barek.
- Gdy [jeśli będą konta] zaloguje się inna osoba, to nie widzi mojego barku ani imienia.

**Sprawdzam:** dodaję produkt, zamykam przeglądarkę, otwieram ponownie — produkt jest.

---

## 7. Luki DO WERYFIKACJI i kierunek budowy (wstępnie)
### Luki
| ID | Luka | Co blokuje | Kto odpowie |
|---|---|---|---|
| Q1 | Na ilu urządzeniach korzysta użytkownik (jedno czy kilka) | kierunek techniczny, HU13, logowanie, poziom ochrony danych | właściciel |
| Q2 | Czas na pierwszą działającą wersję | liczba funkcji w MVP | właściciel |
| Q3 | Narzędzie agenta programującego (Claude Code / Codex) | ustawienia poziomów rozumowania | właściciel |
| Q4 | Wiek użytkowników; potwierdzenie pełnoletności i komunikaty o alkoholu | E0, wymagania prawne | właściciel + prawnik |
| Q5 | Kto przygotuje i sprawdzi przepisy, katalog i opisy smaku (w prototypie są wymyślone) | dane startowe | właściciel |
| Q6 | Skąd zdjęcia drinków i na jakiej licencji | E5, E6 | właściciel |
| Q7 | Czy „Wybieram ten drink” odejmuje zużyte ilości z barku w MVP | HU12 | właściciel |
| Q8 | Liczba testerów i ich przebieg — brak liczb w `docs/wnioski-z-testow.md` | sekcja „Co pokazały testy” | właściciel |
| Q9 | 1 drink na osobę czy więcej | HU7 | właściciel |
| Q10 | Usuwanie produktu z potwierdzeniem / „Cofnij” | HU4 | właściciel (mogę zaproponować) |
| Q11 | Czy suwaki smaku zmieniają ilości składników | HU11 | właściciel |
| Q12 | Co z własnym opisem, który nie pasuje do żadnej okazji | HU6 | właściciel (mogę zaproponować) |

### Kierunek budowy (propozycja do potwierdzenia)
- **Jeśli użytkownik korzysta z jednego urządzenia:** aplikacja działająca w przeglądarce, z barkiem zapisanym na urządzeniu, bez kont i bez bazy na serwerze. Najprostsza i najtańsza; poziom ochrony **P0**. Skutek uboczny: barek nie przeniesie się na inne urządzenie, a wyczyszczenie danych przeglądarki go usuwa.
- **Jeśli użytkownik korzysta z kilku urządzeń:** aplikacja webowa z logowaniem jako usługą i bazą danych (np. Supabase), kod w repozytorium (np. GitHub), hosting (np. Vercel), na darmowych planach; poziom **P1** (imię, e-mail, zawartość barku). Skutek uboczny: więcej pracy (logowanie, reguły dostępu, test dwóch kont) i obowiązki przy danych osobowych.
- Przepisy i katalog jako dane startowe przygotowane przed budową, bez panelu administratora.
- Własny opis okazji dopasowywany regułą słów kluczowych, bez modelu AI.
- Plan budowy (fazy, karty funkcji, kolejność) przygotuję po Twoich odpowiedziach, razem z pełną specyfikacją.
