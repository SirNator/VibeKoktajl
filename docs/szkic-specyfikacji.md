# Szkic specyfikacji MVP: VibeKoktajl
> **Zastąpiony przez `docs/specyfikacja.md` (wersja 1, 16.11.2026).** Zostaje jako zapis drogi do decyzji.

Szkic 2 · 16.11.2026 · Szkielet do akceptacji właściciela — pełna specyfikacja i karty funkcji powstaną po akceptacji.
Źródła: `docs/brief.md` (wersja 2), `prototyp/index.html` (v8), `docs/wnioski-z-testow.md`, `DESIGN.md` (v2), odpowiedzi właściciela z 16.11.2026.

Oznaczenia: **DO WERYFIKACJI** — luka do potwierdzenia · **[PROPOZYCJA]** — mój pomysł spoza briefu, poza MVP · **DEC** — Twoja decyzja · **A** — moje założenie do akceptacji · **N** — reguła, która zawsze musi być prawdziwa · **Q** — pytanie otwarte.

---

## 1. Aplikacja w jednym zdaniu
VibeKoktajl pomaga osobie, która planuje spotkanie, dobrać drinki do okazji na podstawie tego, co ma w domowym barku, przeliczyć składniki na liczbę gości i od razu zobaczyć, jakie konkretne produkty — premium albo tańsze dyskontowe — i w jakiej ilości trzeba dokupić.

---

## 2. Użytkownik
**Rola w MVP:** jedna — **użytkownik** (właściciel swojego barku).
- Wiek ok. 30–50 lat (DEC-4).
- Zna podstawowe drinki, szuka inspiracji i niestandardowych smaków.
- Na spotkanie przygotowuje zwykle 1–2 rodzaje drinków; więcej, jeśli mają tę samą bazę i różnią się dodatkami.
- Brakujące produkty kupuje osobiście w sklepie.
- Korzysta z komputera i telefonu, z dostępem do internetu.

**Rola techniczna poza aplikacją:** **właściciel treści** (Ty) — przygotowuje katalog produktów, rekomendacje premium/dyskont i przepisy w panelu bazy danych. Aplikacja nie ma ekranu administratora (A4).

**Poza MVP:** drugi typ użytkownika — osoba komponująca drink od razu (brief §2).

**Testy:** liczba testerów prototypu i przebieg testów nie są zapisane — **DO WERYFIKACJI** (Q6). Wpływ: założenia z briefu traktuję jako niepotwierdzone (R1).

---

## 3. Ograniczenia
| Ograniczenie | Źródło | Status |
|---|---|---|
| Komputer i telefon; PWA (ikona na ekranie głównym telefonu), nie natywna aplikacja | DEC-3 | potwierdzone |
| Działa online; bez trybu offline | DEC-6 | potwierdzone |
| Barek i imię zapisywane w bazie danych, dostępne na wszystkich urządzeniach użytkownika → potrzebne konta | DEC-2 | potwierdzone |
| Bez weryfikacji wieku | DEC-4 | potwierdzone |
| Prawdziwe produkty z markami i zdjęciami; rekomendacje premium i dyskontowe | DEC-5 | potwierdzone; źródła danych do sprawdzenia w Fazie A |
| Wybór przyciskami i listami (wyjątki: imię, własny opis, dane logowania) | brief §5 | potwierdzone |
| Wygląd według `DESIGN.md` v2; język polski | brief §5 | potwierdzone |
| Poziom ochrony danych **P1**: konta, e-mail, imię, zawartość barku | sekcja 7 | do akceptacji |
| Czas na pierwszą wersję | — | **DO WERYFIKACJI** (Q1) — zakres jest duży, patrz sekcja 7 |
| Narzędzie agenta programującego | — | **DO WERYFIKACJI** (Q2) |
| Warunki licencji zdjęć i danych z zewnętrznych baz; użycie nazw i zdjęć marek | DEC-5 | **DO WERYFIKACJI** — do sprawdzenia w aktualnych warunkach usług; przy wątpliwościach konsultacja z prawnikiem (R3) |
| Darmowe plany usług (baza, hosting, API przepisów) i ich limity | — | **DO WERYFIKACJI** w Fazie A |

---

## 4. Zakres
| W zakresie MVP | Poza zakresem | Propozycje agenta (do Twojej decyzji) |
|---|---|---|
| Konto: rejestracja, logowanie, wylogowanie (DEC-2) | Druga ścieżka: drink „od razu” (brief) | **Wybór 1–2 drinków na jedno spotkanie i wspólna lista zakupów** — wynika z Twojej odpowiedzi o 1–2 rodzajach. **DO WERYFIKACJI** (Q4) |
| Powitanie z imieniem zapisanym w profilu (brief §5) | Historia zużycia produktów (brief) | **Odejmowanie zużytych ilości z barku po „Wybieram ten drink”** — brief wymienia to jako cel wersji docelowej. **DO WERYFIKACJI** (Q5) |
| Barek zapisany w bazie: lista w kategoriach, marka, pojemność/sztuki, stan (brief, DEC-2) | Zapamiętywanie ustawień drinka między wizytami (brief) | Usunięcie konta i danych — wymagane przy kontach (P1); rekomenduję MVP-2 |
| „Dodaj do barku” rozwijający formularz: kategoria → produkt → pojemność/sztuki (brief) | „Dopasowanie do jedzenia” jako działająca funkcja; przycisk widoczny, nieaktywny (brief) | Własny opis okazji dopasowany regułą słów kluczowych, bez modelu AI — taniej i łatwiej sprawdzić (A6) |
| Usuwanie produktu z barku (brief) | Tryb offline (DEC-6) | |
| Szczegóły produktu: zdjęcie, marka, opis, cechy smaku, pasujące drinki (brief) | Ekran administratora w aplikacji (A4) | |
| Katalog prawdziwych produktów ze zdjęciami z zewnętrznej bazy (DEC-5) | [PROPOZYCJA] Lista zakupów do wysłania na telefon lub wydruku | |
| Rekomendacje premium i dyskontowe dla każdego rodzaju składnika, z siecią sklepów (DEC-5) | [PROPOZYCJA] Ceny produktów i koszt drinka | |
| Okazja: gotowe okazje i własny opis (brief) | [PROPOZYCJA] Sprawdzanie, czy wystarczy sztuk (limonek) | |
| Liczba osób 1–10 z przeliczaniem ilości (brief) | [PROPOZYCJA] Dodawanie własnego produktu spoza katalogu | |
| Profil smaku; moc z opisami poziomów (brief) | [PROPOZYCJA] Ulubione drinki | |
| Baza drinka opcjonalna, z alkoholi w barku (brief, W1) | [PROPOZYCJA] Skanowanie kodów kreskowych przy dodawaniu | |
| Propozycje z oznaczeniem „brakuje” i „za mało” (brief) | [PROPOZYCJA] Przypomnienie o kończącym się produkcie | |
| Szczegóły drinka: Produkty Premium, Produkty Dyskontowe, Zamienniki Produktów, przygotowanie (brief) | [PROPOZYCJA] Generowanie przepisów przez model AI | |
| Dopasowanie smaku i mocy, zamiennik bezalkoholowy; pamiętane w ramach wizyty (brief) | | |
| „Wybieram ten drink” i lista rzeczy do kupienia (brief) | | |
| Instalacja na telefonie jako PWA (DEC-3) | | |

---

## 5. Ekrany w kolejności głównej ścieżki
**Główna ścieżka:** użytkownik → loguje się → przedstawia się (pierwsze wejście) → sprawdza i uzupełnia barek → wybiera okazję, liczbę osób i preferencje → przegląda propozycje → dopasowuje drinka → wybiera go i dostaje listę zakupów z konkretnymi produktami.

| Kolejność | ID | Ekran | Z prototypu | Funkcje |
|---|---|---|---|---|
| 1 | E0 | Logowanie i rejestracja | nowy (DEC-2) | F01 |
| 2 | E1 | Powitanie (imię przy pierwszym wejściu, potem „Cześć, …!”) | zmieniony: imię zapisane w profilu | F02 |
| 3 | E2 | Barek z formularzem „Dodaj do barku” | bez zmian | F05, F06 |
| 3a | E3 | Szczegóły produktu (ze zdjęciem) | zmieniony: prawdziwe produkty | F07 |
| 4 | E4 | Okazja | bez zmian | F08 |
| 5 | E5 | Propozycje | bez zmian | F09 |
| 6 | E6 | Szczegóły drinka | zmieniony: konkretne produkty w zakładkach | F10, F11 |
| 7 | E7 | Wybrano drink i lista zakupów | zmieniony: konkretne produkty i sieć sklepów | F12 |
| — | E8 | Konto: wylogowanie, usunięcie konta | nowy (P1) | F01, F14 |

---

## 6. Historyjki użytkownika
Kryteria w formie „Gdy…, to…”; linia **Sprawdzam** to krok ręcznego sprawdzenia. Pełne kryteria z wartościami granicznymi i błędami trafią do kart funkcji.

**HU0 · Konto (E0, E8)** — Jako użytkownik chcę mieć konto, żeby mój barek był na komputerze i telefonie.
- Gdy zarejestruję się e-mailem i hasłem (A1), to trafiam na ekran powitania.
- Gdy zaloguję się na drugim urządzeniu, to widzę ten sam barek.
- Gdy zaloguje się inna osoba, to nie widzi mojego barku ani imienia (N1).
- **Sprawdzam:** zakładam konto A na komputerze, dodaję produkt, loguję się na telefonie — produkt jest; konto B go nie widzi.

**HU1 · Powitanie (E1)** — Jako użytkownik chcę, żeby aplikacja zwracała się do mnie po imieniu.
- Gdy przy pierwszym wejściu wpiszę „Ania”, to widzę „Cześć, Ania!”, a imię jest w nagłówku.
- Gdy zostawię pole puste, to widzę komunikat błędu i zostaję na ekranie; imię ma najwyżej 30 znaków (A2).
- Gdy wrócę następnego dnia, to aplikacja pamięta imię.
- **Sprawdzam:** podaję imię, wylogowuję się, loguję ponownie — imię jest.

**HU2 · Barek (E2)** — Jako użytkownik chcę widzieć, co mam, pogrupowane w kategorie.
- Gdy otworzę barek, to przy każdym produkcie widzę nazwę z marką, pojemność (np. „700 ml”) lub sztuki (np. „6 szt.”) i stan.
- Gdy zamknę aplikację i otworzę ją ponownie, to barek jest taki sam (DEC-2).
- Gdy barek jest pusty, to widzę komunikat z instrukcją, jak dodać produkt.
- **Sprawdzam:** dodaję produkt, zamykam przeglądarkę, otwieram — produkt jest.

**HU3 · Dodanie produktu (E2)** — Jako użytkownik chcę dodać produkt z listy, bez wpisywania.
- Gdy kliknę „Dodaj do barku”, to pojawiają się pola: kategoria, produkt, pojemność lub ilość.
- Gdy wybiorę produkt, to lista pokazuje prawdziwe produkty z marką; produkty, które już mam, są wyszarzone.
- Gdy nie wybiorę produktu, to widzę „Wybierz kategorię i produkt z listy”.
- Gdy zapis się nie uda (brak sieci), to widzę „Nie udało się dodać produktu. Spróbuj ponownie”, a wybór zostaje w formularzu.
- **Sprawdzam:** dodaję ciemny rum 1 l i 6 limonek.

**HU4 · Usunięcie produktu (E2)** — Jako użytkownik chcę usunąć produkt, którego już nie mam.
- Gdy kliknę „✕”, to produkt znika z barku na wszystkich urządzeniach.
- Gdy usunę alkohol wybrany jako baza, to wybór bazy wraca do „Bez bazy”.
- **Sprawdzam:** usuwam gin na komputerze, odświeżam telefon — ginu nie ma.

**HU5 · Szczegóły produktu (E3)** — Jako użytkownik chcę poznać charakter produktu.
- Gdy kliknę produkt, to widzę zdjęcie, nazwę z marką, opis, cechy smaku, pojemność, moc, pochodzenie, stan i pasujące drinki.
- Gdy produkt nie ma zdjęcia w źródle, to widzę grafikę zastępczą (A9).
- Przy zdjęciu z zewnętrznej bazy widać podpis ze źródłem (A9).
- **Sprawdzam:** otwieram produkt z barku i przechodzę do pasującego drinka.

**HU6 · Okazja (E4)** — Jako użytkownik chcę wybrać okazję albo opisać ją po swojemu.
- Gdy kliknę „Letni wieczór”, to przycisk jest zaznaczony; drugie kliknięcie odznacza.
- Gdy wpiszę „wieczór filmowy ze Star Wars” bez wyboru okazji, to dostaję propozycje na wieczór filmowy (A6).
- Gdy opis nie pasuje do żadnej okazji, to widzę wszystkie drinki z informacją, że nie rozpoznano okazji (A7).
- Gdy nie wybiorę niczego, to widzę komunikat nad przyciskiem „Pokaż propozycje drinków”.
- **Sprawdzam:** opisuję wieczór filmowy i dostaję pasujące drinki.

**HU7 · Liczba osób (E4–E7)** — Jako osoba planująca spotkanie chcę wiedzieć, ile czego potrzebuję.
- Gdy ustawię 1 osobę, to „−” jest nieaktywny; przy 10 osobach nieaktywny jest „+”.
- Gdy ustawię 6 osób, to ilości są na 6 drinków (1 drink na osobę, A3).
- Gdy mam 330 ml, a potrzeba 600 ml, to składnik jest oznaczony „za mało: potrzebujesz 600 ml, masz ok. 330 ml”.
- **Sprawdzam:** 6 osób, drink z ginger beer — widzę ilości na 6 drinków i ostrzeżenie.

**HU8 · Baza drinka (E4)** — Jako użytkownik chcę opcjonalnie wskazać alkohol z barku jako bazę.
- Gdy otworzę pole, to widzę znacznik „opcjonalnie” i tylko alkohole z mojego barku, z liczbą pasujących drinków.
- Gdy dodam do barku nowy alkohol, to od razu mogę go wybrać jako bazę (W1).
- Gdy dla bazy nie ma przepisów, to widzę „Nie mamy jeszcze przepisów na bazie: …”.
- **Sprawdzam:** dodaję ciemny rum, wybieram go jako bazę i widzę drinki z ciemnym rumem.

**HU9 · Propozycje (E5)** — Jako użytkownik chcę zobaczyć pasujące drinki i to, czego mi brakuje.
- Gdy otworzę propozycje, to każda karta ma zdjęcie, nazwę, opis, sposób podania i składniki oznaczone „✓”, „za mało” albo „brakuje”.
- Wyżej są drinki, do których brakuje mniej składników.
- **Sprawdzam:** „Letni wieczór” — drink z pełnym zestawem jest wyżej niż drink z brakami.

**HU10 · Szczegóły drinka (E6)** — Jako użytkownik chcę wiedzieć, jakie konkretne produkty kupić.
- Gdy otworzę „Produkty Premium”, to przy każdym składniku widzę konkretny produkt z marką i zdjęciem.
- Gdy otworzę „Produkty Dyskontowe”, to widzę tańsze odpowiedniki z siecią sklepów (np. „rum marki własnej — Lidl”).
- Gdy rodzaj składnika nie ma rekomendacji dyskontowej, to widzę „Brak tańszego odpowiednika”.
- Gdy otworzę „Zamienniki Produktów”, to przy rzadkim składniku widzę alternatywę z alkoholem i bez.
- **Sprawdzam:** w drinku z rumem porównuję zakładki premium i dyskontową.

**HU11 · Dopasowanie smaku i mocy (E6)** — Jako użytkownik chcę zmienić drinka pod siebie.
- Gdy zmniejszę kwaśność o 1 stopień, to ilość składników kwaśnych spada o 25% (A8).
- Gdy zmniejszę moc poniżej domyślnej, to widzę propozycję zamiennika bezalkoholowego.
- Gdy wrócę do drinka w tej samej wizycie, to ustawienia są zachowane; po wylogowaniu wracają domyślne (A5).
- **Sprawdzam:** zmniejszam kwaśność i widzę mniejszą ilość soku z limonki.

**HU12 · Wybór drinka i lista zakupów (E7)** — Jako osoba planująca spotkanie chcę wiedzieć, co kupić w sklepie.
- Gdy kliknę „Wybieram ten drink”, to widzę listę brakujących składników z ilościami i konkretnym produktem (premium albo dyskontowym — ten, który wybrałem w zakładce).
- Gdy niczego nie brakuje, to widzę „Masz wszystko, co potrzeba”.
- Stan barku po wyborze: **DO WERYFIKACJI** (Q5).
- **Sprawdzam:** wybieram drink na 6 osób i widzę listę zakupów z ilościami i sklepem.

**HU13 · Instalacja na telefonie (PWA)** — Jako użytkownik chcę mieć ikonę aplikacji na telefonie.
- Gdy otworzę aplikację w przeglądarce telefonu, to mogę dodać ją do ekranu głównego; ikona ma nazwę VibeKoktajl.
- Gdy uruchomię ją z ikony, to otwiera się bez paska adresu, z ekranem startowym w kolorach z `DESIGN.md`.
- Gdy nie ma internetu, to widzę „Brak połączenia z internetem. VibeKoktajl działa online.” (A10).
- **Sprawdzam:** instaluję na Androidzie i iPhonie, uruchamiam z ikony i w trybie samolotowym.

**HU14 · Usunięcie konta (E8)** — Jako użytkownik chcę usunąć konto i swoje dane.
- Gdy potwierdzę usunięcie, to konto, imię i barek znikają naprawdę, a ja jestem wylogowany (N4).
- **Sprawdzam:** usuwam konto testowe i nie mogę się na nie zalogować.

---

## 7. Luki, decyzje, kierunek i plan budowy
### Model danych (skrót)
| Encja | Pola | Należy do |
|---|---|---|
| Konto | e-mail, hasło (obsługuje usługa logowania) | użytkownik |
| Profil | imię (do 30 znaków) | użytkownik |
| Rodzaj składnika | nazwa (np. „Biały rum”), kategoria, jednostka (ml / szt.), rekomendacja premium → Produkt, rekomendacja dyskontowa → Produkt, zamiennik z alkoholem, zamiennik bez alkoholu | właściciel treści |
| Produkt (katalog) | nazwa, marka, rodzaj składnika, kategoria, pojemność, moc, pochodzenie, opis, cechy smaku, zdjęcie, źródło zdjęcia, kod kreskowy, sieć sklepów (przy dyskontowych) | właściciel treści |
| Pozycja w barku | użytkownik, produkt, pojemność lub liczba sztuk, stan % | użytkownik |
| Przepis | nazwa, opis, sposób podania, okazje, profil smaku, moc, kroki, zdjęcie, zamiennik bezalkoholowy | właściciel treści |
| Składnik przepisu | przepis, rodzaj składnika, ilość na 1 drink, jednostka, rola smakowa (kwaśny / słodki / baza / dodatek) | właściciel treści |
| Okazja | nazwa, słowa kluczowe do własnego opisu | właściciel treści |

### Funkcje
| ID | Funkcja | Priorytet | Złożoność → poziom | Zależy od |
|---|---|---|---|---|
| F00 | Fundament i zabezpieczenia (szkielet, `DESIGN.md` w stylach, dane startowe, testy, `.env`) | MVP-1 | wysoka → Wysoki | — |
| F01 | Konto: rejestracja, logowanie, wylogowanie | MVP-1 | wysoka → Wysoki (logowanie, dane osobowe) | F00 |
| F02 | Powitanie i imię w profilu | MVP-1 | wysoka → Wysoki (pierwszy zapis danych osobowych) | F01 |
| F03 | Katalog produktów z zewnętrznej bazy, zdjęcia, rekomendacje premium/dyskont | MVP-1 | wysoka → Wysoki (usługa zewnętrzna) | F00 |
| F04 | Przepisy, okazje i zamienniki w bazie | MVP-1 | średnia → Średni (treści bez danych osobowych) | F03 |
| F05 | Barek: przegląd i usuwanie | MVP-1 | wysoka → Wysoki (reguły dostępu, test dwóch kont) | F01, F03 |
| F06 | Dodawanie produktu do barku | MVP-1 | średnia → Średni | F05 |
| F07 | Szczegóły produktu | MVP-2 | niska → Średni | F03, F05 |
| F08 | Ekran okazji i dobór propozycji (okazja, opis, osoby, smak, moc, baza) | MVP-1 | wysoka → Wysoki (wiele przypadków brzegowych) | F04, F05 |
| F09 | Propozycje z brakami i przeliczeniem ilości | MVP-1 | średnia → Średni | F08 |
| F10 | Szczegóły drinka: zakładki produktów, przygotowanie | MVP-1 | średnia → Średni | F09 |
| F11 | Dopasowanie smaku i mocy, zamiennik bezalkoholowy | MVP-2 | średnia → Średni | F10 |
| F12 | Wybór drinka i lista zakupów | MVP-1 | niska → Średni | F10 |
| F13 | Instalacja jako PWA | MVP-2 | średnia → Średni | F00 |
| F14 | Usunięcie konta i danych | MVP-2 | wysoka → Wysoki (dane osobowe) | F01, F05 |

### Decyzje (Twoje, 16.11.2026)
- DEC-1: Funkcje dodane w prototypie v2–v8 wchodzą do MVP; brief uzupełniony (wersja 2).
- DEC-2: Barek i imię zapisywane w bazie danych, wspólne dla komputera i telefonu → konta użytkowników.
- DEC-3: PWA zamiast natywnej aplikacji mobilnej.
- DEC-4: Bez weryfikacji wieku; użytkownicy 30–50 lat.
- DEC-5: Prawdziwe produkty z markami i zdjęciami; rekomendacja premium i dyskontowa dla rodzaju składnika. Zmienia zasadę z prototypu „bez nazw istniejących firm”.
- DEC-6: Aplikacja działa online; bez trybu offline.

### Założenia do akceptacji
- A1: Logowanie e-mailem i hasłem przez usługę logowania (bez logowania przez Google/Apple w MVP).
- A2: Imię ma 1–30 znaków; spacje na początku i końcu są usuwane.
- A3: 1 drink na osobę; liczba osób 1–10.
- A4: Katalog, rekomendacje, przepisy i okazje uzupełniasz Ty w panelu bazy danych; bez ekranu administratora w aplikacji.
- A5: Ustawienia smaku i mocy pamiętane w ramach wizyty (do wylogowania lub zamknięcia aplikacji), zgodnie z briefem.
- A6: Własny opis okazji dopasowywany regułą słów kluczowych przypisanych do okazji, bez modelu AI.
- A7: Opis bez rozpoznanej okazji → wszystkie drinki pasujące do pozostałych kryteriów, z informacją.
- A8: Suwak kwaśności i słodyczy zmienia ilość składników z daną rolą smakową o 25% na stopień; suwak mocy — ilość alkoholi.
- A9: Zdjęcia z zewnętrznej bazy mają podpis ze źródłem; brak zdjęcia → grafika zastępcza w stylu `DESIGN.md`.
- A10: Bez internetu aplikacja pokazuje komunikat o braku połączenia; żadne dane nie znikają.
- A11: Usunięcie produktu bez potwierdzenia (jak w prototypie).

### Niezmienniki
- N1: Użytkownik nigdy nie widzi ani nie zmienia barku i imienia innego użytkownika — test dwóch kont, także z pominięciem interfejsu.
- N2: Katalog, rekomendacje, przepisy i okazje może zmienić tylko właściciel treści; zapis z konta użytkownika jest odrzucany przez bazę — test.
- N3: Klucze usług z pełnymi uprawnieniami i klucze płatnych API są wyłącznie po stronie serwera — test/przegląd kodu przeglądarki.
- N4: Usunięcie konta usuwa naprawdę profil i wszystkie pozycje barku — test.
- N5: Dane z zewnętrznej bazy produktów nie nadpisują poprawek wprowadzonych ręcznie przez właściciela treści — test ponownego importu.

**Poziom ochrony danych: P1** — konta z e-mailem, imię i zawartość barku; brak danych szczególnych kategorii i danych dzieci.

### Kierunek techniczny (propozycja do potwierdzenia)
- **Aplikacja webowa PWA z logowaniem i bazą danych jako usługą** (np. Supabase, z regionem w UE), kod w prywatnym repozytorium (np. GitHub), hosting (np. Vercel), na darmowych planach. Uzasadnienie: barek ma być wspólny dla telefonu i komputera, więc dane muszą być na serwerze.
- **Produkty:** katalog we własnej bazie, uzupełniany z otwartej bazy produktów (np. Open Food Facts) po kodach kreskowych, które wskażesz; zdjęcia kopiowane do własnego magazynu z podpisem źródła. Aplikacja nie pyta zewnętrznej bazy przy każdym wejściu użytkownika — szybciej, stabilniej i niezależnie od dostępności źródła. Pokrycie polskich alkoholi i warunki licencji do sprawdzenia w Fazie A.
- **Przepisy:** własne, po polsku, w bazie; zewnętrzna baza przepisów (np. TheCocktailDB) najwyżej jako inspiracja przy przygotowaniu treści — jej warunki dla aplikacji publicznej do sprawdzenia.
- **Rekomendacje premium/dyskont i „gdzie kupić”:** przygotowujesz Ty; sieci sklepów nie udostępniają publicznie takich danych, a pobieranie ich ze stron sklepów może łamać regulaminy.

### Pytania otwarte i ryzyka
- Q1: Czas na pierwszą wersję — blokuje: podział MVP-1/MVP-2.
- Q2: Claude Code czy Codex — blokuje: `AGENTS.md`, poziomy rozumowania.
- Q3: Kto i ile treści przygotuje na start (przepisy, rodzaje składników, pary premium/dyskont z kodami kreskowymi) — blokuje: F03, F04.
- Q4: Wybór 1–2 drinków na spotkanie ze wspólną listą zakupów — w MVP czy później — blokuje: F12.
- Q5: Czy „Wybieram ten drink” odejmuje zużyte ilości z barku w MVP — blokuje: F12.
- Q6: Liczba i przebieg testów prototypu — blokuje: sekcję „Co pokazały testy”.
- R1: Główna ścieżka sprawdzona tylko na prototypie, bez zapisanych liczb z testów — mitygacja: test aplikacji z 3–5 osobami w wieku 30–50 lat przed publikacją.
- R2: Przygotowanie treści (produkty, zdjęcia, pary premium/dyskont, przepisy) to najdłuższa praca poza kodem — mitygacja: zacząć równolegle z Fazą A; na start np. 20–30 przepisów.
- R3: Nazwy marek i zdjęcia produktów: prawa do zdjęć i znaków towarowych — mitygacja: tylko źródła z jasną licencją, podpis źródła, konsultacja z prawnikiem przed publikacją.
- R4: Zewnętrzna baza może nie mieć części produktów (zwłaszcza marek własnych sieci) albo ich zdjęć — mitygacja: uzupełnianie ręczne w panelu bazy, grafika zastępcza.
- R5: Zakres (F00 + 14 kart) jest większy niż typowe MVP na tydzień — orientacyjnie 3–4 tygodnie pracy wieczorami; przy krótszym czasie część MVP-2 przechodzi do „Później”.

### Plan budowy
1. **Zadania właściciela przed Fazą A:** odpowiedzi na Q1–Q5; prywatne repozytorium na GitHub; projekt w usłudze bazy danych z regionem w UE (osobny deweloperski i, później, produkcyjny); konto w usłudze hostingu; początek przygotowania treści (R2).
2. **Faza A — plan techniczny** (nowa sesja, poziom Najwyższy): przegląd specyfikacji, sprawdzenie usług i licencji (Open Food Facts, TheCocktailDB, darmowe plany), `docs/plan.md`.
3. **Faza B — budowa w trzech kamieniach**, jedna karta na sesję, po każdej karcie Faza C (weryfikacja):
   - **Kamień 1 — barek, który się zapisuje:** F00 → F01 → F02 → F03 → F05 → F06. Efekt: logujesz się na telefonie i komputerze i widzisz ten sam barek z prawdziwymi produktami.
   - **Kamień 2 — cała ścieżka:** F04 → F08 → F09 → F10 → F12. Efekt: od okazji do listy zakupów z konkretnymi produktami.
   - **Kamień 3 — dopracowanie:** F07 → F11 → F13 → F14. Efekt: szczegóły produktu, dopasowanie smaku, instalacja na telefonie, usunięcie konta.
4. **Weryfikacja całego MVP i bramka prawdziwych danych:** osobne środowisko produkcyjne, region UE, test dwóch kont, informacja o przetwarzaniu danych, usuwanie konta, lista usług zewnętrznych.
5. **Testy z 3–5 osobami w wieku 30–50 lat**, potem publikacja.

**Następny krok:** akceptacja tego szkieletu (zakres, A1–A11, N1–N5, P1, kierunek) i odpowiedzi na Q1–Q5. Potem piszę `docs/specyfikacja.md`, karty funkcji, `AGENTS.md`, `CLAUDE.md` i `README.md`.
