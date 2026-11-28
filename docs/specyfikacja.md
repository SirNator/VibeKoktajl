# Specyfikacja MVP: VibeKoktajl
Wersja 10 · 28.11.2026 · Zmiany: akceptacja A12–A20 (v2), DEC-15 „martini” = wermut (v3), DEC-16–DEC-22 po Fazie A: sztuki bez %, zużyte produkty znikają z barku, grafika zastępcza, TheCocktailDB wyłączona, F15 w porcjach, Faza C, pola techniczne, rozmiary tekstu (v4), DEC-23 ilustracje drinków zamiast zdjęć (v5), DEC-24 składniki w innej jednostce niż w barku (v6), DEC-25 obrazy drinków z Gemini zamiast ilustracji (v7), doprecyzowane rozpoznawanie produktów przy ponownym imporcie (v8), w A18 lista pojemności „inne” zamiast przedziału (v9), w A15 i §7 zapomniane hasło zmienia właściciel poleceniem zamiast w panelu usługi (v10) · Źródła: `docs/brief.md` (wersja 2), `prototyp/index.html` (v8), `docs/wnioski-z-testow.md`, `docs/plan-testu.md`, `DESIGN.md` (v2), odpowiedzi właściciela z 16.11.2026, `docs/szkic-specyfikacji.md` (szkic 1–2).

## 1. Cel i użytkownicy
VibeKoktajl jest dla osób w wieku ok. 30–50 lat, które planują spotkanie i chcą przygotować drinka dopasowanego do okazji. Znają podstawowe drinki, szukają inspiracji i niestandardowych smaków. Dziś muszą same szukać przepisów i proporcji, sprawdzać, co mają w domu, i zgadywać, jaki tańszy produkt zastąpi drogi. Aplikacja dobiera co najmniej 5 propozycji na podstawie wirtualnego barku, przelicza składniki na liczbę gości, podaje konkretne produkty premium i dyskontowe oraz listę zakupów do sklepu. Barek i ustawienia są zapisane i dostępne na komputerze i telefonie.

## 2. Co pokazały testy
Testy prototypu: liczba testerów i ich związek z grupą docelową nie zostały zapisane (Q6). Niesprawdzone założenia są w sekcji 12 jako ryzyka.

| ID | Obserwacja | Wniosek | Decyzja | Gdzie |
|---|---|---|---|---|
| W1 | Po dodaniu ciemnego rumu do barku nie dało się go wybrać jako bazy drinka (zgłoszone przez właściciela; liczba testerów nieznana) | Lista baz musi wynikać z zawartości barku | zmiana: baza wybierana z alkoholi w barku | E4, F08 |
| W2 | Zmiana zlecona po testach: ekran powitalny z imieniem; obserwacja nie zapisana | — | zmiana (DEC-1) | E1, F02 |
| W3 | Zmiana zlecona po testach: formularz dodawania widoczny dopiero po przycisku „Dodaj do barku”; obserwacja nie zapisana | Dodawanie było mało widoczne (interpretacja właściciela) | zmiana (DEC-1); do sprawdzenia w kolejnych testach | E2, F06 |
| W4 | Zmiana zlecona po testach: liczba osób 1–10 przelicza ilości; obserwacja nie zapisana | — | zmiana (DEC-1) | E4, F09 |
| W5 | Zmiana zlecona po testach: nowy układ ekranu okazji (okazja i opis razem, szczegóły, baza opcjonalna); obserwacja nie zapisana | Układ był niejasny (interpretacja właściciela) | zmiana (DEC-1); do sprawdzenia w kolejnych testach | E4, F08 |

## 3. Zakres MVP
**Główna ścieżka MVP:** użytkownik loguje się nickiem i hasłem → przy pierwszym wejściu podaje imię → sprawdza i uzupełnia barek → wybiera okazję lub opisuje sytuację, liczbę osób, smak, moc i opcjonalnie bazę → przegląda co najmniej 5 propozycji → otwiera drinka, porównuje produkty premium, dyskontowe i zamienniki, dopasowuje smak → wybiera drinka, dostaje listę zakupów, a po przygotowaniu odejmuje zużyte ilości z barku.

**Czas na pierwszą wersję:** ok. 2 tygodnie (odpowiedź właściciela, 16.11.2026). Narzędzie: Claude Code.

**W MVP:** konto (nick i hasło); powitanie z imieniem; barek zapisany w bazie; dodawanie z pojemnością lub sztukami; usuwanie; szczegóły produktu; katalog prawdziwych produktów ze zdjęciami; rekomendacje premium i dyskontowe; przepisy, okazje i zamienniki przygotowane przez agenta z researchu; ekran okazji (okazja lub opis, osoby 1–10, smak, moc z opisami, baza opcjonalna); co najmniej 5 propozycji z oznaczeniem braków; szczegóły drinka z trzema zakładkami; dopasowanie smaku i mocy zapisane między wizytami; wybór jednego drinka i lista zakupów; odejmowanie zużytych ilości z barku; instalacja jako PWA; usunięcie konta i danych.

**Później:**
- druga ścieżka: drink „od razu”, bez planowania zakupów — brief;
- wybór kilku drinków naraz ze wspólną listą zakupów — DEC-12, na start jeden drink;
- „dopasowanie do jedzenia” jako działająca funkcja — brief; przycisk widoczny, nieaktywny;
- historia zużycia produktów — brief;
- reset hasła przez e-mail — DEC-7, brak adresu e-mail w MVP;
- tryb offline — DEC-6;
- ekran administratora treści — DEC-9;
- [PROPOZYCJE agenta, bez decyzji]: lista zakupów do wysłania lub wydruku, ceny produktów, sprawdzanie liczby sztuk, własny produkt spoza katalogu, ulubione drinki, skanowanie kodów kreskowych, przypomnienie o kończącym się produkcie, przepisy generowane przez model AI.

## 4. Role i uprawnienia
| Rola | Co widzi | Co tworzy | Co zmienia | Co usuwa |
|---|---|---|---|---|
| Użytkownik (zalogowany) | swój profil, swój barek, swoje ustawienia drinków i wybory; cały katalog, przepisy, okazje, zamienniki | swoje konto, profil, pozycje barku, ustawienia drinków, wybory | swoje imię, stan i pozycje barku, ustawienia drinków | swoje pozycje barku; swoje konto ze wszystkimi danymi |
| Gość (niezalogowany) | ekran logowania i rejestracji | konto | — | — |
| Właściciel treści (poza aplikacją) | wszystko w panelu bazy deweloperskiej i produkcyjnej | treści przygotowane przez agenta (F15), wgrywane importem | katalog, rekomendacje, przepisy, okazje, zamienniki | treści; konto użytkownika na jego prośbę |

Aplikacja nie ma ekranu administratora. Rola „właściciel treści” to dostęp właściciela do panelu usługi bazy danych; nie jest polem w profilu i nie da się jej nadać z aplikacji.

## 5. Ekrany i ścieżki
| ID | Ekran | Rola | Z prototypu | Funkcje |
|---|---|---|---|---|
| E0 | Logowanie i rejestracja | gość | nowy (DEC-7) | F01 |
| E1 | Powitanie | użytkownik | zmieniony: imię zapisane w profilu, pytanie tylko przy pierwszym wejściu | F02 |
| E2 | Barek | użytkownik | bez zmian (W3) | F05, F06 |
| E3 | Szczegóły produktu | użytkownik | zmieniony: prawdziwy produkt ze zdjęciem | F07 |
| E4 | Okazja | użytkownik | bez zmian (W1, W5) | F08 |
| E5 | Propozycje | użytkownik | zmieniony: co najmniej 5 propozycji | F09 |
| E6 | Szczegóły drinka | użytkownik | zmieniony: konkretne produkty w zakładkach, ustawienia zapisywane | F10, F11 |
| E7 | Wybrano drink | użytkownik | zmieniony: lista zakupów z produktami i siecią sklepów; odejmowanie z barku | F12, F16 |
| E8 | Konto | użytkownik | nowy | F01, F14 |

Główna ścieżka: E0 → E1 → E2 (opcjonalnie E3) → E4 → E5 → E6 → E7. Z nagłówka każdego ekranu (poza E0) można przejść do E8 (wylogowanie, usunięcie konta). Pasek kroków „Barek → Okazja → Propozycje → Drink” jak w prototypie. Stany puste i błędy opisują karty.

## 6. Model danych
Kategorie danych: **zwykłe** (treści i preferencje bez danych osobowych), **osobowe** (identyfikują lub opisują użytkownika). Przykłady są fikcyjne.

### Konto
Tożsamość użytkownika w usłudze logowania. Hasło przechowuje i sprawdza wyłącznie usługa logowania; aplikacja go nie zapisuje i nie widzi.

| Pole | Znaczenie | Typ | Wymagane | Przykład fikcyjny | Kategoria danych | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| nick | login użytkownika | tekst 3–20 znaków: litery bez polskich znaków, cyfry, „_”; bez rozróżniania wielkości liter; unikalny (A17) | tak | ania_88 | osobowe (pseudonim) | użytkownik | tylko właściciel konta |
| hasło | sekret logowania | tekst min. 8 znaków (A17) | tak | — | osobowe, poufne | użytkownik, przechowuje usługa | nikt |

### Profil
Dane widoczne w aplikacji, jeden profil na konto.

| Pole | Znaczenie | Typ | Wymagane | Przykład fikcyjny | Kategoria danych | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| konto | do kogo należy | odwołanie do Konta | tak | konto „ania_88” | osobowe | aplikacja, z sesji | tylko właściciel |
| imię | jak zwracać się do użytkownika | tekst 1–30 znaków, bez spacji na początku i końcu (A2) | tak | Ania | osobowe | użytkownik | tylko właściciel |

### Rodzaj składnika
Rodzaj produktu używany w przepisach (np. „Biały rum”). Należy do właściciela treści.

| Pole | Znaczenie | Typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| nazwa | nazwa rodzaju | tekst, unikalny | tak | Biały rum | zwykłe | właściciel treści | wszyscy zalogowani |
| kategoria | grupa w barku | wybór: mocne alkohole, wino, piwo, inne | tak | mocne alkohole | zwykłe | właściciel treści | wszyscy |
| jednostka | jak liczyć w barku | wybór: ml, szt. | tak | ml | zwykłe | właściciel treści | wszyscy |
| alkohol | czy może być bazą drinka | tak/nie | tak | tak | zwykłe | właściciel treści | wszyscy |
| rodzina bazy | do liczenia przepisów na każdą bazę (F15, DEC-21) | wybór: rum, wermut, prosecco, gin, whisky; puste, jeśli rodzaj nie należy do żadnej | nie | rum | zwykłe | właściciel treści | wszyscy |
| produkt premium | rekomendacja premium | odwołanie do Produktu | tak, jeśli rodzaj jest w przepisie | Bacardi Carta Blanca 0,7 l | zwykłe | właściciel treści | wszyscy |
| produkt dyskontowy | tańszy odpowiednik | odwołanie do Produktu | nie | rum marki własnej sieci dyskontów | zwykłe | właściciel treści | wszyscy |
| zamiennik z alkoholem | alternatywa | tekst do 300 znaków | nie | „Biały rum z łyżeczką syropu…” | zwykłe | właściciel treści | wszyscy |
| zamiennik bez alkoholu | alternatywa bezalkoholowa | tekst do 300 znaków | nie | „Woda gazowana z sokiem z limonki…” | zwykłe | właściciel treści | wszyscy |

### Produkt
Konkretny produkt z marką, z katalogu. Należy do właściciela treści.

| Pole | Znaczenie | Typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| nazwa | nazwa handlowa | tekst do 120 znaków | tak | Carta Blanca | zwykłe | import / właściciel treści | wszyscy |
| marka | producent lub marka („bez marki” dla artykułów bez marki, np. lód, DEC-21) | tekst do 60 znaków | tak | Bacardi | zwykłe | import / właściciel treści | wszyscy |
| rodzaj składnika | czym jest | odwołanie do Rodzaju składnika | tak | Biały rum | zwykłe | właściciel treści | wszyscy |
| pojemność standardowa | typowa butelka | liczba ml; 0 dla produktów na sztuki | tak | 700 | zwykłe | import / właściciel treści | wszyscy |
| moc | zawartość alkoholu | liczba 0–100 (% obj.) | tak | 37,5 | zwykłe | import / właściciel treści | wszyscy |
| pochodzenie | kraj | tekst | nie | Portoryko | zwykłe | właściciel treści | wszyscy |
| opis | krótka charakterystyka | tekst do 400 znaków | tak | … | zwykłe | właściciel treści | wszyscy |
| cechy smaku | znaczniki | lista tekstów, 1–6 pozycji | tak | wanilia, lekko słodki | zwykłe | właściciel treści | wszyscy |
| zdjęcie | zdjęcie produktu | plik obrazu w magazynie aplikacji | nie | — | zwykłe | import | wszyscy |
| licencja zdjęcia | warunki użycia i źródło | tekst | tak, jeśli jest zdjęcie | „Open Food Facts, licencja do sprawdzenia” | zwykłe | import | tylko właściciel treści (DEC-11) |
| kod kreskowy | identyfikator do importu | tekst (zachowuje zera na początku) | nie | 0080480000000 | zwykłe | właściciel treści | tylko właściciel treści |
| sieć sklepów | gdzie kupić | tekst do 60 znaków | nie (tak przy dyskontowym) | Lidl | zwykłe | właściciel treści | wszyscy |
| poziom | rola w rekomendacjach | wybór: premium, dyskont, standard | tak | premium | zwykłe | właściciel treści | wszyscy |
| poprawiony ręcznie | chroni przed nadpisaniem przy imporcie | tak/nie | tak | nie | zwykłe | aplikacja (import) / właściciel treści | tylko właściciel treści |
| wycofany | produkt usunięty z katalogu, który jest w czyimś barku (A20, DEC-21) | tak/nie, domyślnie nie | tak | nie | zwykłe | właściciel treści | wszyscy |
| źródło informacji | skąd pochodzą dane (F15-KA4, DEC-21) | tekst: adresy i daty odczytu | tak | … | zwykłe | import / właściciel treści | tylko właściciel treści |

### Pozycja w barku
Produkt, który użytkownik ma w domu. Należy do użytkownika.

| Pole | Znaczenie | Typ | Wymagane | Przykład fikcyjny | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| właściciel | do kogo należy | odwołanie do Konta | tak | konto „ania_88” | osobowe | aplikacja, z sesji | tylko właściciel |
| produkt | co ma | odwołanie do Produktu | tak | Gin Lubuski | zwykłe | użytkownik | tylko właściciel |
| pojemność | wielkość butelki | liczba ml z listy dla kategorii (A18); puste przy sztukach | tak dla ml | 700 | zwykłe | użytkownik | tylko właściciel |
| liczba sztuk | ile sztuk | liczba całkowita 1–20; puste przy ml | tak dla szt. | 6 | zwykłe | użytkownik | tylko właściciel |
| stan | ile zostało (tylko produkty w ml; przy sztukach pokazujemy samą liczbę sztuk, DEC-16) | liczba 1–100 (%); puste przy sztukach | tak dla ml | 100 | zwykłe | aplikacja (100 przy dodaniu, zmniejsza F16) | tylko właściciel |
| dodano | kiedy | data i godzina | tak | 16.11.2026, 20:10 | zwykłe | aplikacja | tylko właściciel |

### Przepis
Drink z instrukcją. Należy do właściciela treści.

| Pole | Znaczenie | Typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| nazwa | nazwa drinka | tekst, unikalny | tak | Negroni | zwykłe | właściciel treści | wszyscy |
| opis | krótki opis | tekst do 200 znaków | tak | … | zwykłe | właściciel treści | wszyscy |
| sposób podania | szkło, lód, dekoracja | tekst do 200 znaków | tak | … | zwykłe | właściciel treści | wszyscy |
| okazje | do jakich okazji | lista odwołań do Okazji, min. 1 | tak | Randka, Święta | zwykłe | właściciel treści | wszyscy |
| profile smaku | charakter | lista wyborów: orzeźwiający, słodki, kwaśny, wytrawny, gorzkawy | tak | gorzkawy | zwykłe | właściciel treści | wszyscy |
| moc | poziom | wybór: lekki, średni, mocny | tak | mocny | zwykłe | właściciel treści | wszyscy |
| moc % | szacowana moc drinka | liczba 0–40 | tak | 24 | zwykłe | właściciel treści | wszyscy |
| kroki | przygotowanie | lista tekstów, 2–8 kroków | tak | … | zwykłe | właściciel treści | wszyscy |
| zdjęcie | zdjęcie drinka | plik obrazu | nie | — | zwykłe | import | wszyscy |
| licencja zdjęcia | warunki użycia i źródło (DEC-21) | tekst | tak, jeśli jest zdjęcie | „Unsplash License, adres zdjęcia” | zwykłe | import | tylko właściciel treści |
| zamiennik bezalkoholowy | nazwa i opis | tekst do 300 znaków | tak | Bezalkoholowe Negroni: … | zwykłe | właściciel treści | wszyscy |
| popularny | czy klasyk | tak/nie | tak | tak | zwykłe | właściciel treści | wszyscy |

### Składnik przepisu
| Pole | Znaczenie | Typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| przepis | do którego drinka | odwołanie | tak | Negroni | zwykłe | właściciel treści | wszyscy |
| rodzaj składnika | co | odwołanie | tak | Gin | zwykłe | właściciel treści | wszyscy |
| ilość na 1 drink | ile | liczba (może być ułamkiem, np. 0,25) | tak, poza „do uzupełnienia” | 30 | zwykłe | właściciel treści | wszyscy |
| jednostka | w czym | wybór: ml, szt., listki, krople, łyżeczki, do uzupełnienia | tak | ml | zwykłe | właściciel treści | wszyscy |
| rola smakowa | do suwaków (A8) | wybór: baza, kwaśny, słodki, dodatek, dekoracja | tak | baza | zwykłe | właściciel treści | wszyscy |

### Okazja
| Pole | Znaczenie | Typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| nazwa | okazja do kliknięcia | tekst, unikalny | tak | Wieczór filmowy | zwykłe | właściciel treści | wszyscy |
| słowa kluczowe | do dopasowania opisu (A6) | lista tekstów | tak | film, kino, popcorn, star wars | zwykłe | właściciel treści | wszyscy |
| kolejność | pozycja na ekranie | liczba | tak | 4 | zwykłe | właściciel treści | wszyscy |

### Ustawienia drinka
Dopasowanie drinka przez użytkownika, zapisywane między wizytami (DEC-10). Jedno na parę konto–przepis.

| Pole | Znaczenie | Typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| właściciel | do kogo należy | odwołanie do Konta | tak | „ania_88” | osobowe | aplikacja, z sesji | tylko właściciel |
| przepis | którego drinka dotyczy | odwołanie | tak | Mojito | zwykłe | aplikacja | tylko właściciel |
| kwaśność, słodycz | zmiana względem przepisu | liczba całkowita −2…+2, domyślnie 0 | tak | −1 | zwykłe | użytkownik | tylko właściciel |
| moc | zmiana mocy | liczba całkowita −2…+2 albo „bez alkoholu” | tak | 0 | zwykłe | użytkownik | tylko właściciel |
| wersja produktów | ostatnio wybrana zakładka | wybór: premium, dyskont | tak | dyskont | zwykłe | użytkownik | tylko właściciel |

### Wybór drinka
Ostatni wybrany drink użytkownika, do listy zakupów i odejmowania z barku. Jeden aktualny wybór na konto (A19).

| Pole | Znaczenie | Typ | Wymagane | Przykład | Kategoria | Kto ustawia | Kto widzi |
|---|---|---|---|---|---|---|---|
| właściciel | do kogo należy | odwołanie do Konta | tak | „ania_88” | osobowe | aplikacja, z sesji | tylko właściciel |
| przepis | co wybrał | odwołanie | tak | Dark ’n’ Stormy | zwykłe | użytkownik | tylko właściciel |
| liczba osób | na ile drinków | liczba 1–10 | tak | 6 | zwykłe | użytkownik | tylko właściciel |
| wersja produktów | premium czy dyskont | wybór | tak | dyskont | zwykłe | użytkownik | tylko właściciel |
| odjęto z barku | czy stan zmniejszono | tak/nie, domyślnie nie | tak | nie | zwykłe | aplikacja (F16) | tylko właściciel |
| data | kiedy wybrano | data i godzina | tak | 16.11.2026, 21:00 | zwykłe | aplikacja | tylko właściciel |

**Powiązania:** konto ma jeden profil, wiele pozycji barku, wiele ustawień drinków i jeden aktualny wybór. Produkt należy do jednego rodzaju składnika; rodzaj wskazuje produkt premium i opcjonalnie dyskontowy. Przepis ma wiele składników przepisu i wiele okazji.

**Usuwanie:** pozycję barku użytkownik usuwa trwale; pozycję zużytą w całości po „Przygotowałem — odejmij z barku” (F16) aplikacja usuwa automatycznie — w barku nie zostaje produkt z ilością 0 ani ze stanem „Skończył się” (DEC-16). Usunięcie konta trwale usuwa konto, profil, pozycje barku, ustawienia drinków i wybór (N4). Treści (produkty, przepisy) usuwa tylko właściciel treści; produkt z barku jakiegoś użytkownika nie może zostać usunięty z katalogu, dopóki jest w barku — zamiast tego dostaje oznaczenie „wycofany” (A20).

**Duplikaty:** jeden produkt najwyżej raz w barku danego użytkownika (formularz wyszarza produkt, baza odrzuca drugi zapis). Nick jest unikalny bez względu na wielkość liter („Ania_88” = „ania_88”). Ponowny import katalogu nie dubluje produktów — rozpoznaje je po kodzie kreskowym, a bez kodu po marce i nazwie. Rekord o innym kluczu technicznym import uznaje za ten sam produkt tylko przy zmianie klucza (starego nie ma już w plikach, a nowego nie ma jeszcze w bazie), więc poprawienie błędnego kodu kreskowego nie zamienia jednego produktu w drugi.

**Różne jednostki w barku i w przepisie (DEC-24):** gdy rodzaj składnika jest liczony w barku w sztukach, a składnik przepisu ma inną jednostkę (np. cukier w łyżeczkach, kawa w ml, mięta w listkach), aplikacja sprawdza tylko, czy produkt tego rodzaju jest w barku: nie pokazuje „za mało” i niczego nie odejmuje. Z barku odejmuje sztuki tylko wtedy, gdy składnik przepisu ma jednostkę „szt.”.

**Pola techniczne (DEC-21):** każdy rekord treści (Rodzaj składnika, Produkt, Przepis, Okazja) ma `klucz` — stały, unikalny identyfikator tekstowy z plików treści, po którym import łączy rekordy; nie zmienia zachowania aplikacji. Artykuły bez marki (lód, woda, cytrusy, mięta, cukier) mają markę „bez marki”, sieć sklepów „dowolny sklep”, a jako produkt premium i dyskontowy rodzaju wskazany jest ten sam produkt — zakładka dyskontowa nie pokazuje wtedy „Brak tańszego odpowiednika”.

**Wartości zniekształcane przez narzędzia:** kod kreskowy jest tekstem; moc i ilości mają przecinek w interfejsie, kropkę w plikach importu (format ustala plan).

## 7. Ochrona danych i bezpieczeństwo
**Poziom:** P1 — konta z nickiem i hasłem, imię, zawartość barku i preferencje; brak e-maila, danych szczególnych kategorii i danych dzieci.

**Dane osobowe w MVP:**
- nick → logowanie i rozpoznanie użytkownika → widzi tylko właściciel konta (i właściciel treści w panelu) → do usunięcia konta;
- hasło → logowanie → nikt; przechowuje usługa logowania → do usunięcia konta;
- imię → powitanie → tylko właściciel konta → do usunięcia konta;
- barek, ustawienia drinków, wybór → działanie aplikacji → tylko właściciel konta → do usunięcia konta.

**Usługi zewnętrzne przetwarzające dane:**
- Supabase (logowanie, baza, magazyn zdjęć) → nick, hasło, imię, barek → do sprawdzenia: region UE, warunki usługi, limity darmowego planu;
- hosting aplikacji (np. Vercel) → adresy IP i logi zapytań → do sprawdzenia: region, warunki, czy logi zawierają dane;
- Google Fonts, jeśli fonty ładowane z serwerów Google → adres IP odwiedzającego → do sprawdzenia; rekomendacja: fonty serwowane z własnego hostingu (decyzja Fazy A);
- Open Food Facts i inne źródła treści → tylko pobieranie danych produktów podczas importu; nie wysyłamy danych użytkowników.

**Niezmienniki:**
- N1: Użytkownik nigdy nie widzi ani nie zmienia profilu, barku, ustawień i wyboru innego użytkownika — test na kontach „tester_a” i „tester_b”, także zapytaniem z pominięciem interfejsu.
- N2: Produkty, rodzaje składników, przepisy, okazje i zamienniki zmienia tylko właściciel treści; zapis z konta użytkownika jest odrzucany przez bazę — test.
- N3: Klucz z pełnymi uprawnieniami do bazy jest wyłącznie po stronie serwera i skryptów importu; nie ma go w kodzie wysyłanym do przeglądarki — test przeszukujący zbudowaną aplikację.
- N4: Usunięcie konta trwale usuwa konto, profil, pozycje barku, ustawienia i wybór — test liczby rekordów po usunięciu.
- N5: Ponowny import katalogu nie nadpisuje produktu oznaczonego „poprawiony ręcznie” — test.

**Zasady dla agenta programującego:**
1. W pracy z agentem tylko dane fikcyjne: konta testowe „tester_a”, „tester_b” z wymyślonymi imionami i barkami (F00). Treści katalogu i przepisów są publiczne i prawdziwe — to nie są dane osobowe.
2. Osobne środowiska: deweloperski projekt Supabase z danymi fikcyjnymi; produkcyjny konfiguruje właściciel. Agent nie dostaje kluczy produkcyjnych ani połączenia z bazą produkcyjną (także przez MCP).
3. Klucze w `.env` (w `.gitignore`), w repozytorium `.env.example` bez wartości. Agent nie czyta, nie wypisuje i nie zmienia `.env`; blokada w `.claude/settings.json` (F00).
4. Klucz z pełnymi uprawnieniami Supabase tylko po stronie serwera i w skryptach importu uruchamianych lokalnie przez właściciela; reguły dostępu w bazie (Row Level Security) włączone dla każdej tabeli.
5. Domyślnie brak dostępu: każdy odczyt i zapis danych użytkownika sprawdza baza na podstawie sesji logowania, nie danych z formularza ani adresu URL.
6. Bez danych osobowych (nick, imię) w logach, komunikatach błędów i adresach URL.
7. Prawdziwe dane użytkowników nie trafiają do rozmowy z agentem; przy błędzie produkcyjnym właściciel opisuje go słowami lub odtwarza na kontach testowych.
8. Nic prawdziwego w repozytorium: żadnych eksportów bazy produkcyjnej ani kluczy; klucz z historii gita uznaje się za ujawniony i zmienia.
9. Minimalizacja: bez e-maila, daty urodzenia i innych pól bez celu w MVP.
10. Bezpieczne wartości domyślne: odejmowanie z barku tylko po kliknięciu użytkownika (F16); usuwanie konta tylko po potwierdzeniu (F14); testy nie wywołują zewnętrznych usług — używają atrap.

**Funkcje z modelem AI:** nie dotyczy — MVP nie wywołuje modelu AI; własny opis okazji dopasowuje reguła (A6). Research treści (F15) wykonuje agent w trakcie budowy, nie aplikacja.

**Ograniczenia:**
- Bez e-maila nie ma samodzielnego resetu hasła: zapomniane hasło oznacza utratę dostępu, dopóki właściciel nie zmieni hasła poleceniem uruchamianym na swoim komputerze (A15).
- Nick może zdradzać tożsamość, jeśli użytkownik wpisze imię i nazwisko — aplikacja go nie sprawdza.
- Zabezpieczenia nie chronią przed kimś, kto ma dostęp do odblokowanego urządzenia z zalogowaną sesją.

**Lista kontrolna weryfikacji (każda karta):**
- każde kryterium akceptacji z dowodem: spełnione / niespełnione / nie da się sprawdzić;
- niezmienniki N1–N5 nadal prawdziwe, ich testy przechodzą;
- testy nie osłabione: żaden oczekiwany wynik nie zmienił się bez uzasadnienia;
- brak kluczy, haseł i prawdziwych danych w zmienionych plikach i commicie;
- klucz z pełnymi uprawnieniami wyłącznie po stronie serwera i w skryptach importu;
- test dwóch kont: „tester_a” nie widzi i nie zmienia danych „tester_b”, także z pominięciem interfejsu;
- walidacja danych w bazie lub na serwerze, nie tylko w formularzu;
- brak nicku i imienia w logach i komunikatach błędów;
- zgodność z `DESIGN.md` i sekcją 9;
- brak zmian poza zakresem karty;
- wnioski z sesji w sekcji „Wnioski” w `docs/plan.md` zgodne z kodem i bez danych osobowych.

**Bramka prawdziwych danych (przed testami z ludźmi na ich kontach i przed publikacją):**
- osobny projekt produkcyjny Supabase i osobne klucze;
- region usług przechowujących dane: UE (sprawdzone w ustawieniach projektu);
- test dwóch kont przechodzi na środowisku produkcyjnym;
- informacja dla użytkowników: jakie dane aplikacja zbiera (nick, imię, barek, ustawienia) i po co, dostępna z ekranu E0 i E8;
- usunięcie konta i danych działa (F14);
- lista usług zewnętrznych (Supabase, hosting, fonty) z warunkami sprawdzonymi w aktualnych dokumentach;
- sprawdzone warunki licencji zdjęć i danych produktów oraz użycia nazw marek (R3) — przy wątpliwościach konsultacja z prawnikiem.

## 8. Założenia techniczne
- **Kierunek:** aplikacja webowa PWA z logowaniem i bazą danych w Supabase (DEC-8), kod w prywatnym repozytorium GitHub, hosting np. Vercel (do potwierdzenia przez właściciela), na darmowych planach. Uzasadnienie: barek ma być wspólny dla telefonu i komputera, więc dane muszą być na serwerze.
- **Logowanie:** nick i hasło przez usługę logowania Supabase; aplikacja nie ma własnego mechanizmu haseł (DEC-7).
- **Urządzenia:** aktualne Chrome, Safari, Edge, Firefox; telefon (Android, iPhone) i komputer; instalacja na ekranie głównym telefonu (PWA).
- **Język interfejsu:** polski.
- **Działanie online:** bez trybu offline (DEC-6).
- **Treści:** katalog, przepisy, okazje i zamienniki przygotowuje agent z researchu (F15) w plikach w repozytorium; skrypty importu wgrywają je do bazy (F03, F04). Aplikacja nie odpytuje zewnętrznych baz podczas korzystania przez użytkownika.
- **Nie budujemy sami:** logowania, przechowywania haseł, magazynu plików.

**Decyzje dla Fazy A:**
- jak zrealizować logowanie nickiem w usłudze Supabase, która domyślnie loguje e-mailem (np. adres techniczny tworzony z nicku, bez wysyłki e-maili) — sprawdzić w aktualnej dokumentacji; skutek dla resetu hasła;
- framework, struktura projektu, sposób budowy PWA (manifest, ikony, ekran startowy, komunikat o braku sieci);
- format plików treści (F15) i sposób importu z ochroną ręcznych poprawek (N5);
- źródła danych i zdjęć produktów: pokrycie polskich alkoholi i marek własnych sieci w Open Food Facts, warunki licencji, czy zdjęcia mogą być pokazywane bez podpisu (DEC-11, R3); źródła zdjęć drinków (Q7);
- warunki TheCocktailDB (sprawdzone w Fazie A; nie używamy jej — DEC-18), limity darmowych planów Supabase i hostingu, region UE;
- fonty z `DESIGN.md`: z serwerów Google czy z własnego hostingu;
- jak zmiany struktury bazy trafią do działającego środowiska (migracje) i jak właściciel uruchamia import na produkcji;
- sposób obliczania stanu po odejmowaniu (F16) przy pozycjach na sztuki.

## 9. Wymagania ogólne
- Wygląd zgodny z `DESIGN.md` v2 (monochromatyczny, ciemny; fonty Saira Condensed / EB Garamond / JetBrains Mono; 0 px zaokrągleń kart, pigułki dla przycisków).
- Dostępność: kontrast WCAG AA, tekst treści co najmniej 16 px (w `DESIGN.md` 18 px), a etykiety, znaczniki, przyciski i nawigacja co najmniej 14 px (DEC-22), elementy klikalne co najmniej 44×44 px, widoczny fokus.
- Komunikaty błędów zrozumiałe, po polsku, na „Ty”, bez kodów technicznych.
- Brak połączenia: komunikat „Brak połączenia z internetem. VibeKoktajl działa online.”; nic nie znika, wpisane dane zostają w formularzu (A10).
- Każdy zapis do bazy: komunikat sukcesu dopiero po zapisie; podwójne kliknięcie nie tworzy dwóch zapisów.
- **Propozycje zmian w `DESIGN.md`** (do decyzji właściciela przy odpowiednich kartach — DEC-22; plik się nie zmienia bez zgody):
  - wygląd ekranu logowania i rejestracji (pola z linią na dole, jak inne pola);
  - ikona aplikacji i ekran startowy PWA (biały kieliszek na czerni);
  - zdjęcia produktów zwykle mają białe tło — propozycja: zdjęcie w jasnym kwadracie z 0 px zaokrągleń albo przyciemnienie, żeby nie „świeciło” na czarnym tle;
  - grafika zastępcza dla produktu bez zdjęcia (sylwetka butelki wg kategorii, 0 px zaokrągleń; DEC-17);
  - ekran i komunikat „Brak połączenia”.

## 10. Funkcje
| ID | Funkcja | Priorytet | Złożoność → poziom | Zależy od | Karta |
|---|---|---|---|---|---|
| F00 | Fundament i zabezpieczenia | MVP-1 | wysoka → Wysoki | — | docs/funkcje/F00-fundament.md |
| F15 | Treści startowe z researchu | MVP-1 | wysoka → Wysoki | F00 | docs/funkcje/F15-tresci-startowe.md |
| F01 | Konto: rejestracja, logowanie, wylogowanie | MVP-1 | wysoka → Wysoki | F00 | docs/funkcje/F01-konto.md |
| F02 | Powitanie i imię w profilu | MVP-1 | wysoka → Wysoki | F01 | docs/funkcje/F02-powitanie.md |
| F03 | Katalog produktów: import i zdjęcia | MVP-1 | wysoka → Wysoki | F00, F15 | docs/funkcje/F03-katalog-produktow.md |
| F04 | Przepisy, okazje i zamienniki: import | MVP-1 | średnia → Średni | F03 | docs/funkcje/F04-przepisy.md |
| F05 | Barek: przegląd i usuwanie | MVP-1 | wysoka → Wysoki | F01, F03 | docs/funkcje/F05-barek.md |
| F06 | Dodawanie produktu do barku | MVP-1 | średnia → Średni | F05 | docs/funkcje/F06-dodawanie-produktu.md |
| F08 | Okazja i dobór propozycji | MVP-1 | wysoka → Wysoki | F04, F05 | docs/funkcje/F08-okazja-i-dobor.md |
| F09 | Propozycje z brakami i przeliczeniem | MVP-1 | średnia → Średni | F08 | docs/funkcje/F09-propozycje.md |
| F10 | Szczegóły drinka: zakładki i przygotowanie | MVP-1 | średnia → Średni | F09 | docs/funkcje/F10-szczegoly-drinka.md |
| F12 | Wybór drinka i lista zakupów | MVP-1 | średnia → Średni | F10 | docs/funkcje/F12-wybor-i-lista-zakupow.md |
| F16 | Odejmowanie zużytych ilości z barku | MVP-2 | wysoka → Wysoki | F12 | docs/funkcje/F16-odejmowanie-z-barku.md |
| F11 | Dopasowanie smaku i mocy | MVP-2 | średnia → Średni | F10 | docs/funkcje/F11-dopasowanie-smaku.md |
| F07 | Szczegóły produktu | MVP-2 | niska → Średni | F05 | docs/funkcje/F07-szczegoly-produktu.md |
| F13 | Instalacja jako PWA | MVP-2 | średnia → Średni | F00 | docs/funkcje/F13-pwa.md |
| F14 | Usunięcie konta i danych | MVP-2 | wysoka → Wysoki | F01, F05 | docs/funkcje/F14-usuniecie-konta.md |

Kolejność w tabeli to proponowana kolejność budowy.

## 11. Decyzje i założenia
- DEC-1 · 16.11.2026: Funkcje dodane w prototypie v2–v8 wchodzą do MVP; brief uzupełniony do wersji 2 — źródło: właściciel.
- DEC-2 · 16.11.2026: Barek, imię i ustawienia zapisywane w bazie danych, wspólne dla komputera i telefonu — odrzucone: zapis tylko na urządzeniu — źródło: właściciel.
- DEC-3 · 16.11.2026: PWA zamiast natywnej aplikacji mobilnej — źródło: właściciel.
- DEC-4 · 16.11.2026: Bez weryfikacji wieku; użytkownicy 30–50 lat — źródło: właściciel.
- DEC-5 · 16.11.2026: Prawdziwe produkty z markami i zdjęciami; rekomendacja premium i dyskontowa dla rodzaju składnika — źródło: właściciel. Zmienia zasadę z prototypu „bez nazw istniejących firm”.
- DEC-6 · 16.11.2026: Aplikacja działa online, bez trybu offline — źródło: właściciel.
- DEC-7 · 16.11.2026: Logowanie nickiem i hasłem, bez e-maila, najprostsze możliwe; potrzebne, bo barek ma być wspólny dla dwóch urządzeń — odrzucone: e-mail i hasło, brak logowania — źródło: właściciel (odpowiedź na A1). Zmienia A1 ze szkicu 2.
- DEC-8 · 16.11.2026: Baza danych i logowanie w Supabase — źródło: właściciel.
- DEC-9 · 16.11.2026: Treści (katalog, rekomendacje, przepisy, okazje, zamienniki) przygotowuje agent z researchu internetowego, w pracy z właścicielem; bez panelu administratora — źródło: właściciel (odpowiedź na A4 i Q3).
- DEC-10 · 16.11.2026: Ustawienia drinka zapisywane w bazie i zachowane między wizytami — źródło: właściciel (odpowiedź na A5). Zmienia brief v1 („w ramach sesji”).
- DEC-11 · 16.11.2026: Zdjęcia bez podpisu ze źródłem — źródło: właściciel (odpowiedź na A9). Ryzyko licencyjne: R3.
- DEC-12 · 16.11.2026: Użytkownik wybiera jeden drink; lista propozycji ma co najmniej 5 pozycji — źródło: właściciel.
- DEC-13 · 16.11.2026: Odejmowanie zużytych ilości z barku w MVP — źródło: właściciel.
- DEC-14 · 16.11.2026: Czas na pierwszą wersję ok. 2 tygodnie; narzędzie Claude Code — źródło: właściciel.
- DEC-15 · 16.11.2026: „Martini” w bazach startowych oznacza rodzaj alkoholu — wermut (np. marki Martini), a nie koktajl Martini; wymóg co najmniej 5 przepisów dotyczy drinków z wermutem — odrzucone: koktajl Martini jako osobna baza — źródło: właściciel (odpowiedź na Q8).
- DEC-16 · 16.11.2026: Produkty liczone w sztukach nie mają stanu w procentach — pokazujemy liczbę sztuk. Produkt zużyty w całości (F16) znika z barku; nie ma stanu 0% ani opisu „Skończył się” (dotyczy produktów w ml i na sztuki) — odrzucone: stan 0% z opisem „Skończył się”, procent liczony od początkowej liczby sztuk — źródło: właściciel (odpowiedź na PA-4 z Fazy A). Zmienia sekcję 6 oraz karty F05, F06, F07, F09, F16.
- DEC-17 · 16.11.2026: Produkt bez zdjęcia z jasną licencją dostaje grafikę zastępczą; strona „Źródła danych” (A16) jest obowiązkowa dla zdjęć z licencją wymagającą wskazania źródła (np. CC BY-SA z Open Food Facts); zapytania do Open Food Facts mają w nagłówku nazwę aplikacji, bez adresu kontaktowego — źródło: właściciel (odpowiedź na PA-3 z Fazy A).
- DEC-18 · 16.11.2026: TheCocktailDB nie jest źródłem danych ani zdjęć; przepisy przygotowuje agent własnymi słowami po sprawdzeniu w co najmniej dwóch niezależnych źródłach — źródło: właściciel (odpowiedź na PA-12 z Fazy A).
- DEC-19 · 16.11.2026: Karta F15 jest realizowana w kilku sesjach (porcjach): lista przepisów, rodzaje i produkty, przepisy, okazje i zamienniki; każda porcja kończy się akceptacją właściciela, wpisem w `tresci/akceptacja.md` i osobnym commitem; F03 startuje po zaakceptowanych produktach, F04 po przepisach. Wyjątek od zasady „jedna karta, jedna sesja” — źródło: właściciel („wybierz najlepszą decyzję”, PA-10); wariant wybrany przez agenta.
- DEC-20 · 16.11.2026: Faza C (weryfikacja w osobnej sesji) jest obowiązkowa po kartach F00, F01, F02, F03, F05, F14 i F16, a dla pozostałych kart zbiorcza po każdym kamieniu; przed publikacją weryfikacja całego MVP — odrzucone: Faza C po każdej karcie, Faza C tylko na końcu — źródło: właściciel („wybierz najoptymalniejszą opcję”, PA-11); wariant wybrany przez agenta. Zmienia sekcję 13.
- DEC-21 · 16.11.2026: Model danych dostaje pola techniczne: `klucz` (Rodzaj składnika, Produkt, Przepis, Okazja), `wycofany` i `źródło informacji` (Produkt), `rodzina bazy` (Rodzaj składnika), `licencja zdjęcia` (Przepis); artykuły bez marki (lód, woda, cytrusy, mięta, cukier) mają markę „bez marki” i ten sam produkt jako premium i dyskontowy — źródło: właściciel (akceptacja propozycji PA-5 z Fazy A). Zmienia sekcję 6 i F15-KA1.
- DEC-22 · 16.11.2026: Tekst treści ma co najmniej 16 px (w `DESIGN.md` 18 px), a etykiety, znaczniki, przyciski i nawigacja co najmniej 14 px; fonty serwowane z własnej domeny aplikacji, nie z serwerów Google; pozostałe propozycje zmian `DESIGN.md` z sekcji 9 właściciel rozstrzyga przy odpowiednich kartach — odrzucone: etykiety 11–12 px, wszystko dokładnie 16 px — źródło: właściciel (akceptacja propozycji PA-6 z Fazy A). Zmienia sekcję 9 i `DESIGN.md`.
- DEC-23 · 26.11.2026: Zamiast zdjęć drinków aplikacja pokazuje realistyczne ilustracje w jednym stylu, tworzone w projekcie, bez zewnętrznych zdjęć (opis w `DESIGN.md`, wzór w `docs/wzor-grafik/`) — odrzucone na MVP: zdjęcia z Unsplash/Pexels, gradient z sylwetką szklanki z prototypu — źródło: właściciel (odpowiedź na Q7; PA-2 w planie). Zastąpiona przez DEC-25.
- DEC-24 · 26.11.2026: Składnik, który w barku liczy się w sztukach, a w przepisie ma inną jednostkę, aplikacja tylko sprawdza pod kątem obecności w barku — bez „za mało” i bez odejmowania — odrzucone: odejmowanie sztuk na podstawie łyżeczek lub ml (zabrałoby z barku wiele opakowań) — źródło: właściciel (PA-13 w planie). Zmienia sekcję 6 oraz karty F09, F12, F16.
- DEC-25 · 26.11.2026: Zamiast ilustracji drinków aplikacja pokazuje fotorealistyczne obrazy w jednym stylu, wygenerowane w Gemini według `docs/wzor-grafik/prompt-gemini.md`, wczytywane importem przepisów z licencją „obraz wygenerowany w Gemini”. Zastępuje DEC-23 — odrzucone: ilustracje tworzone w projekcie, pliki statyczne — źródło: właściciel (PA-2 w planie).
- A2: Imię 1–30 znaków, bez spacji na początku i końcu — zaakceptowane: 16.11.2026.
- A3: 1 drink na osobę; liczba osób 1–10 — zaakceptowane: 16.11.2026.
- A6: Własny opis okazji dopasowany regułą słów kluczowych, bez AI — zaakceptowane: 16.11.2026.
- A7: Opis bez rozpoznanej okazji → drinki pasujące do pozostałych kryteriów, z informacją — zaakceptowane: 16.11.2026.
- A8: Suwak kwaśności i słodyczy zmienia ilość składników z daną rolą smakową o 25% na stopień (−2…+2); suwak mocy zmienia ilość składników z rolą „baza” o 25% na stopień, a „bez alkoholu” pokazuje zamiennik bezalkoholowy — zaakceptowane: 16.11.2026.
- A10: Bez internetu komunikat o braku połączenia, dane w formularzu zostają — zaakceptowane: 16.11.2026.
- A11: Usunięcie produktu z barku bez potwierdzenia — zaakceptowane: 16.11.2026.
- A12: Na start ok. 40 przepisów: popularne klasyki oraz co najmniej 5 przepisów dla każdej bazy: rum, wermut (np. Martini), prosecco, gin, whisky; każda okazja ma co najmniej 5 przepisów — zaakceptowane: 16.11.2026.
- A13: Gdy dokładnych trafień jest mniej niż 5, lista uzupełnia się drinkami najbliższymi kryteriom, oznaczonymi „Podobne”; wybrana baza zawsze obowiązuje, a gdy baza ma mniej niż 5 przepisów, pokazujemy wszystkie dla tej bazy z informacją — zaakceptowane: 16.11.2026.
- A14: Odejmowanie z barku następuje po osobnym kliknięciu „Przygotowałem — odejmij z barku” na ekranie E7, a nie w chwili wyboru — bo wybór zwykle następuje przed zakupami i spotkaniem — zaakceptowane: 16.11.2026.
- A15: W MVP brak samodzielnego resetu hasła; właściciel zmienia hasło na prośbę użytkownika poleceniem uruchamianym na swoim komputerze (panel usługi tego nie umożliwia) — zaakceptowane: 16.11.2026, zmienione 28.11.2026.
- A16: Źródła zdjęć i danych wymienione w jednym miejscu (ekran E8, sekcja „Źródła danych”), jeśli licencja tego wymaga — bez podpisów przy zdjęciach (DEC-11) — zaakceptowane: 16.11.2026.
- A17: Nick 3–20 znaków (litery bez polskich znaków, cyfry, „_”), unikalny bez względu na wielkość liter; hasło min. 8 znaków; po 5 nieudanych próbach logowania komunikat i chwilowa blokada według możliwości usługi — zaakceptowane: 16.11.2026.
- A18: Pojemności do wyboru jak w prototypie: mocne alkohole 200/500/700/1000 ml, wino 375/750/1500 ml, piwo 330/500 ml, inne 200/250/330/500/1000/1500 ml; sztuki 1–20 — zaakceptowane: 16.11.2026; lista „inne” zamiast przedziału 200–1500 ml: 26.11.2026.
- A19: Pamiętany jest tylko ostatni wybór drinka; nowy wybór zastępuje poprzedni — zaakceptowane: 16.11.2026.
- A20: Produkt usunięty z katalogu, który jest w czyimś barku, zostaje w barku z oznaczeniem „wycofany” — zaakceptowane: 16.11.2026.
- A1, A4, A5, A9 ze szkicu 2 zastąpione przez DEC-7, DEC-9, DEC-10, DEC-11.

## 12. Pytania otwarte i ryzyka
- Q6: Liczba i przebieg testów prototypu — blokuje: nic (sekcja 2 zostaje z oznaczeniem) — termin: przed testami aplikacji — kto: właściciel.
- Q7: rozstrzygnięte 26.11.2026 → DEC-23, zmienione tego samego dnia na DEC-25.
- Q8: rozstrzygnięte 16.11.2026 → DEC-15.
- Q9: Hosting Vercel (propozycja) — potwierdzenie — blokuje: pierwsze wdrożenie (blokada przesunięta z F00 za zgodą właściciela, 16.11.2026; F00 działa lokalnie) — termin: przed pierwszym wdrożeniem — kto: właściciel. Uwaga z Fazy A: Vercel Hobby jest tylko do użytku niekomercyjnego, a przed prawdziwymi użytkownikami potrzebna jest decyzja o planie (`docs/plan.md`, PA-1).
- R1: Ścieżka sprawdzona tylko na prototypie, bez zapisanych liczb z testów — skutek: niezauważone problemy z obsługą — test aplikacji z 3–5 osobami w wieku 30–50 lat przed publikacją.
- R2: Treści z researchu mogą zawierać błędy (ceny, dostępność w sieciach, moc, pojemność) — skutek: zła rekomendacja — każda pozycja ma źródło, właściciel przegląda i akceptuje treści (F15).
- R3: Zdjęcia i nazwy marek bez podpisu źródła (DEC-11) mogą naruszać licencję zdjęć lub prawa do znaków — skutek: konieczność usunięcia treści — tylko źródła z jasną licencją, sprawdzenie w Fazie A, A16, konsultacja z prawnikiem przed publikacją. Przyjęte ryzyko jest decyzją właściciela.
- R4: Zewnętrzne bazy mogą nie mieć części produktów (marek własnych sieci) albo ich zdjęć — skutek: braki w katalogu — dane z researchu, grafika zastępcza.
- R5: Zakres (F00 + 16 kart) przy 2 tygodniach jest bardzo napięty — skutek: niedokończone MVP — kolejność budowy od MVP-1; jeśli po pierwszym tygodniu zostaje więcej niż połowa kart, do „Później” w tej kolejności: F07, F11, F13. F14 musi być zrobiona przed bramką prawdziwych danych.
- R6: Logowanie bez e-maila — zapomniane hasło to utrata dostępu (A15) — skutek: frustracja użytkowników — komunikat przy rejestracji „Zapamiętaj hasło — nie da się go odzyskać e-mailem”.

## 13. Jak budować z tą specyfikacją
**Zadania właściciela poza kodem:**
1. Odpowiedź na Q9 — przed pierwszym wdrożeniem (przesunięte z F00 za zgodą właściciela, 16.11.2026) (A12–A20 zaakceptowane, Q8 rozstrzygnięte 16.11.2026, Q7 rozstrzygnięte 26.11.2026).
2. Prywatne repozytorium na GitHub (konto właściciel już ma); przegląd, czy w historii nie ma kluczy i prawdziwych danych — przed pierwszym wysłaniem kodu.
3. Projekt deweloperski w Supabase z regionem w UE — przed F00 (późniejsza zmiana regionu jest kosztowna).
4. Wpisanie kluczy deweloperskich do `.env` (agent podaje nazwy w `.env.example`) — przed F00.
5. Konto w usłudze hostingu (np. Vercel) — przed publikacją.
6. Przegląd i akceptacja treści przygotowanych przez agenta — w F15, przed F03.
7. Projekt produkcyjny Supabase, klucze produkcyjne, import treści na produkcję — przed bramką prawdziwych danych.

Trail-code jest zainstalowany; wnioski z pracy trafiają do `.trail/learnings/`.

**Fazy:**
- **Faza A — plan techniczny** (nowa sesja, poziom Najwyższy, raz): przegląd specyfikacji (PASS / WARNING / FAIL), sprawdzenie usług i licencji w aktualnej dokumentacji, `docs/plan.md`. Bez kodu.
- **Faza B — budowa** (jedna karta na sesję, poziom z karty; wyjątek: F15 w porcjach — DEC-19), w kolejności z sekcji 10. Kamienie:
  - Kamień 1 (ok. dni 1–5): F00, F15, F01, F02, F03, F05, F06 — logowanie na dwóch urządzeniach i ten sam barek z prawdziwymi produktami;
  - Kamień 2 (ok. dni 6–9): F04, F08, F09, F10, F12 — cała ścieżka od okazji do listy zakupów;
  - Kamień 3 (ok. dni 10–14): F16, F11, F07, F13, F14 — odejmowanie z barku, dopasowanie smaku, szczegóły produktu, instalacja na telefonie, usunięcie konta.
- **Faza C — weryfikacja** (nowa sesja, poziom Najwyższy) obowiązkowo po kartach F00, F01, F02, F03, F05, F14 i F16 (dane użytkownika, klucze i reguły dostępu; DEC-20), a dla pozostałych kart zbiorczo po każdym kamieniu (K1, K2, K3); raport w `docs/weryfikacja/F…md` i `docs/weryfikacja/K1.md` (K2, K3). Przed testami z ludźmi i publikacją — weryfikacja całego MVP (`docs/weryfikacja/MVP.md`) i bramka prawdziwych danych.

**Polecenia:**
```
Faza A · poziom Najwyższy
Przeczytaj AGENTS.md, docs/specyfikacja.md i wszystkie karty w docs/funkcje/. Zacznij od przeglądu specyfikacji (PASS / WARNING / FAIL) i sprawdź w aktualnej dokumentacji założenia o usługach (Supabase: logowanie nickiem, region UE, darmowy plan; Open Food Facts i TheCocktailDB: licencje i pokrycie; hosting; fonty). Potem przygotuj docs/plan.md według sekcji 13 specyfikacji. Nie pisz kodu. Jeśli coś w specyfikacji jest niejasne lub sprzeczne, wypisz pytania na końcu planu i zatrzymaj się.
```
```
Faza B · poziom z karty
Zbuduj funkcję F03 według docs/funkcje/F03-katalog-produktow.md i części F03 w docs/plan.md. Przestrzegaj AGENTS.md. Zacznij od planu w 3–5 punktach.
```
```
Faza C · poziom Najwyższy
Zweryfikuj funkcję F03. Przeczytaj AGENTS.md, docs/funkcje/F03-katalog-produktow.md, sekcję 7 docs/specyfikacja.md, zmiany z commita „F03: …” i wnioski z sekcji „Wnioski” w docs/plan.md dotyczące zmienionych plików. Sprawdź każde kryterium akceptacji z dowodem, niezmienniki i listę kontrolną weryfikacji. Nie poprawiaj kodu. Zapisz raport z werdyktem PASS / WARNING / FAIL i sposobem odtworzenia każdego znaleziska w docs/weryfikacja/F03.md.
```
(W poleceniach Fazy B i C podmień F03 i nazwę pliku na kartę, nad którą pracujesz.)

**Zawartość repozytorium:**
| Element | Ścieżka | Powstaje | Kryterium |
|---|---|---|---|
| README | `README.md` | specyfikacja, prowadzony do końca budowy | sekcje według wzoru; brak znaczników `[uzupełnia: …]` na koniec; tabela „Stan funkcji” zgodna z `docs/plan.md`; brak haseł, kluczy i danych osobowych |
| Materiały wejściowe | `docs/brief.md`, `prototyp/`, `docs/plan-testu.md`, `docs/wnioski-z-testow.md`, `design testy/` | przed specyfikacją | wnioski oddzielają obserwacje od interpretacji |
| Wygląd | `DESIGN.md` | przed specyfikacją | aplikacja z niego korzysta |
| Specyfikacja i karty | `docs/specyfikacja.md`, `docs/funkcje/` | specyfikacja | wersja i data w nagłówku; karta dla każdej funkcji z sekcji 10 |
| Treści startowe | według `docs/plan.md` (F15) | F15 | każda pozycja ma źródło; zaakceptowane przez właściciela |
| Zasady dla agentów | `AGENTS.md`, `CLAUDE.md` | specyfikacja | zasady ochrony danych i niezmienniki |
| Plan techniczny | `docs/plan.md` | Faza A | statusy kart; sekcje „Później”, „Następny krok”, „Wnioski” |
| Raporty weryfikacji | `docs/weryfikacja/F00.md`…, `K1.md`… | Faza C | raport z werdyktem dla kart z DEC-20 i zbiorczy dla każdego kamienia |
| Testy aplikacji z ludźmi | `docs/wnioski-z-testow-aplikacji.md` | po zbudowaniu MVP | obserwacje oddzielone od interpretacji |
| Weryfikacja całego MVP | `docs/weryfikacja/MVP.md` | przed publikacją | werdykt; bramka prawdziwych danych z datą |
| Kod i testy | według `docs/plan.md` | Faza B | testy jednym poleceniem przechodzą |
| Konfiguracja | `.env.example`, `.gitignore`, `.claude/settings.json` | F00 | `.env.example` bez wartości; `.gitignore` z `.env`, `.env.*`, `!.env.example` |
| Historia zmian | git | Faza B | osobny commit dla każdej karty („F03: …”); F15 — dla każdej porcji („F15: porcja 2 …”) |

Czego w repozytorium nie ma, także w historii: pliku `.env`, kluczy, haseł, eksportów bazy produkcyjnej i danych prawdziwych użytkowników.
