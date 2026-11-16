# Brief: VibeKoktajl – dobór drinków na okazję
Wersja 2 · 16.11.2026 · Wersja 1 (brief prototypu „Barek”) jest w historii gita; zmiany opisuje sekcja 8.

## 1. Problem
Użytkownik chce skomponować drinka dopasowanego do konkretnej okazji — może to być np. tematyczne święta, urodziny, ale też zwyczajny letni wieczór na tarasie — i nie wie, jaki drink da się zrobić z produktów, które akurat ma. Czasem planuje menu z wyprzedzeniem i musi ustalić, jakich produktów mu brakuje, żeby je skompletować przed wydarzeniem.

## 2. Użytkownik
Osoba w wieku ok. 30–50 lat, która planuje menu drinków z wyprzedzeniem (np. na imprezę) i sprawdza, jakie drinki może przygotować z posiadanych produktów, a czego jeszcze musi dokupić.
- Zna podstawowe drinki i szuka inspiracji oraz niestandardowych smaków.
- Na jedno spotkanie przygotowuje zwykle 1–2 rodzaje drinków; więcej, jeśli są na tej samej bazie alkoholu i różnią się tylko dodatkami.
- Brakujące produkty kupuje najczęściej osobiście w sklepie.
- Korzysta z aplikacji na komputerze i na telefonie.

Istnieje też drugi typ użytkownika — osoba komponująca drink od razu, w danym momencie, z tego, co akurat ma w barku — ale jego ścieżka zostaje poza pierwszą wersją aplikacji (MVP).

## 3. Wartość
Użytkownik szybko i pewnie dobiera drink i składniki do konkretnej sytuacji, bez samodzielnego szukania proporcji i przepisów w internecie, i wie, jakich tańszych substytutów może użyć zamiast drogich produktów, które wykorzystałby tylko sporadycznie. Aplikacja podaje konkretne produkty z nazwy — rekomendację premium i jej tańszy, dyskontowy odpowiednik (np. biały rum premium znanej marki i rum marki własnej sieci dyskontów). Użytkownik może też dopasować drinka do własnego gustu — zmienić proporcje smakowe (np. zmniejszyć kwaśność) albo moc alkoholową — a aplikacja zapamiętuje te zmiany i potrafi np. zaproponować bezalkoholowy zamiennik zachowujący profil smakowy.

## 4. Platforma
- Aplikacja webowa działająca na komputerze i telefonie, instalowalna na telefonie jako PWA (ikona na ekranie głównym, wygląd i ładowanie dopasowane do telefonu). Nie jest natywną aplikacją mobilną.
- Działa głównie online, z dostępem do internetu.
- Dane użytkownika (barek, imię, ustawienia drinków) są zapisywane w bazie danych (Supabase) i zostają po zamknięciu aplikacji; ten sam barek jest dostępny na komputerze i telefonie.
- Żeby rozpoznać użytkownika na obu urządzeniach, aplikacja ma najprostsze logowanie: nick i hasło, bez adresu e-mail.
- Aplikacja nie wymaga weryfikacji wieku.

## 5. Zakres pierwszej wersji (MVP)
Główna ścieżka: osoba planująca spotkanie → przedstawia się → sprawdza i uzupełnia barek → wybiera okazję, liczbę osób i preferencje → przegląda propozycje → otwiera szczegóły drinka i dopasowuje go → wybiera drinka i dostaje listę rzeczy do kupienia.

**Ekran powitalny:** nazwa aplikacji VibeKoktajl i powitanie użytkownika po imieniu, które użytkownik podaje sam. Imię jest potem widoczne w nagłówku aplikacji.

**Wirtualny barek:** lista posiadanych produktów (alkohole i inne), podzielona na kategorie (mocne alkohole, wino, piwo, inne). Przy każdym produkcie widać konkretną nazwę z marką (np. „Gin Lubuski”), pojemność butelki albo liczbę sztuk oraz stan. Nad listą jest wyraźny przycisk „Dodaj do barku”; dopiero po jego kliknięciu pojawiają się pola: kategoria, produkt z listy i pojemność (napoje, alkohole) albo liczba sztuk (np. limonki). Produkty wybiera się z list, bez wpisywania ręcznie. Produkt można usunąć z barku.

**Szczegóły produktu:** po kliknięciu produktu w barku widać jego zdjęcie, nazwę z marką, krótką charakterystykę, cechy smaku, pojemność, moc, pochodzenie, stan w barku i drinki, do których pasuje.

**Wybór okazji/nastroju:** ekran ma trzy części:
1. Okazja — gotowe okazje do kliknięcia, a w tej samej części możliwość opisania sytuacji własnymi słowami (np. „wieczór filmowy ze Star Wars, przystawki: chipsy, popcorn, deska serów”).
2. Szczegóły — liczba osób od 1 do 10 (ilości składników są przeliczane na liczbę drinków), profil smaku oraz moc drinka z krótkim opisem każdego poziomu (lekki, średni, mocny: na bazie jakich alkoholi i ile procent alkoholu w drinku).
3. Baza drinka — pole wyraźnie oznaczone jako opcjonalne: wybór głównego alkoholu spośród alkoholi, które użytkownik ma w barku; pozostałe składniki są dobierane do tej bazy.

**Lista propozycji:** co najmniej 5 kart drinków dopasowanych do wybranych parametrów, każda ze zdjęciem, nazwą, krótkim opisem i propozycją podania. Na każdej karcie wyraźnie wyróżnione są składniki, których użytkownikowi brakuje w barku albo których jest za mało na podaną liczbę osób.

**Szczegóły drinka:** składniki z ilościami na podaną liczbę osób, w trzech zakładkach:
- „Produkty Premium” — konkretne produkty rekomendowane w wersji premium;
- „Produkty Dyskontowe” — konkretne tańsze odpowiedniki, z informacją, gdzie je kupić;
- „Zamienniki Produktów” — alternatywy dla rzadkich składników (np. angostury, likieru Triple Sec), z alkoholem i bez alkoholu, o podobnym smaku.

Do tego instrukcja wykonania krok po kroku. Użytkownik może dostosować drinka do swojego gustu: zmienić proporcje smakowe (np. mniej kwaśny) i moc alkoholową — przy zmniejszeniu mocy aplikacja proponuje zamiennik zachowujący profil smakowy (np. bezalkoholowy odpowiednik likieru). Zmiany są zapisywane i zostają przy kolejnych wizytach.

**Wybór drinka:** użytkownik wybiera jeden drink do przygotowania. Przycisk „Wybieram ten drink” pokazuje listę rzeczy do kupienia przed spotkaniem, z ilościami na podaną liczbę osób. Aplikacja odejmuje zużyte ilości produktów z wirtualnego barku.

**Styl wizualny:** zgodny z `DESIGN.md` (wersja 2): monochromatyczny, ciemny, „luksusowy”; zdjęcia produktów i drinków; wybór przez przyciski i listy rozwijane, nie przez wpisywanie tekstu (wyjątki: imię i własny opis sytuacji).

**Poza pierwszą wersją:** druga ścieżka użytkownika (komponowanie drinka od razu, bez planowania zakupów); historia zużycia produktów; wybór kilku drinków naraz; „dopasowanie do jedzenia” jako działająca funkcja — może być widoczne jako przycisk, ale nieaktywne.

## 6. Dane i źródła treści
**Barek użytkownika:** produkt z katalogu, pojemność albo liczba sztuk, stan. Zapisywany w bazie danych, przypisany do konta użytkownika.

**Katalog produktów:** prawdziwe produkty z nazwą, marką, kategorią, pojemnością, mocą, zdjęciem, opisem i cechami smaku. Dla każdego rodzaju składnika (np. biały rum) katalog wskazuje rekomendację premium i rekomendację dyskontową, a przy produkcie dyskontowym — sieć sklepów, w której go kupić.

**Przepisy:** drinki z opisem, sposobem podania, okazjami, profilem smaku, mocą, składnikami z ilościami, krokami przygotowania, zdjęciem i zamiennikiem bezalkoholowym; do tego zamienniki rzadkich składników.

**Kto przygotowuje treści:** agent, na podstawie researchu w internecie i pracy z właścicielem, który treści akceptuje. Aplikacja nie ma panelu administratora. Na start: wszystkie popularne drinki oraz drinki na bazie rumu, wermutu (np. Martini), prosecco, ginu i whisky.

**Możliwe źródła (do potwierdzenia w specyfikacji i planie technicznym):**
- Otwarta baza produktów spożywczych z kodami kreskowymi i zdjęciami (np. Open Food Facts) — źródło danych i zdjęć produktów; warunki licencji do sprawdzenia.
- Baza przepisów koktajlowych z API (np. TheCocktailDB) — inspiracja i dane przepisów; warunki użycia w aplikacji publicznej i ewentualne koszty do sprawdzenia.
- Rekomendacje premium/dyskont, informacja „gdzie kupić” i polskie opisy — z researchu agenta, akceptowane przez właściciela; sieci sklepów nie udostępniają publicznie takich danych.
- Zdjęcia produktów i drinków są pokazywane bez podpisu ze źródłem.

## 7. Co testujemy
Wnioski z testów prototypu: `docs/wnioski-z-testow.md`. Plan kolejnej rundy testów prototypu: `docs/plan-testu.md`.

**Założenie o użyteczności (prototyp):** Użytkownik bez podpowiedzi przejdzie całą ścieżkę — od sprawdzenia/dodania produktów w barku, przez wybór okazji/nastroju, do wybrania konkretnego drinka ze szczegółami. Nie potwierdzi się, jeśli co najmniej dwóch z trzech testerów zatrzyma się na ekranie wyboru okazji/nastroju i będzie potrzebować dodatkowych wyjaśnień, albo nie dojdzie do ekranu ze szczegółami drinka.

**Założenie o technologii (prototyp):** Plik HTML pokaże całą ścieżkę na danych fikcyjnych — dodanie produktu do barku, wygenerowanie listy drinków dopasowanych do wybranych parametrów i przejście do szczegółów z przepisem. Nie potwierdzi się, jeśli po dodaniu produktu lub wybraniu parametrów lista drinków się nie zmieni, albo dane zgubią się przy przejściu między ekranami.

## 8. Zmiany względem wersji 1
Źródło: decyzje właściciela z 8 i 16.11.2026 (prototyp v2–v8 i odpowiedzi na pytania do specyfikacji).
- Nazwa aplikacji: VibeKoktajl (zamiast „Barek”).
- Użytkownik: wiek, poziom wiedzy, liczba drinków na spotkanie, sposób zakupów.
- Platforma: komputer i telefon, PWA, praca online, bez weryfikacji wieku.
- Nowe elementy zakresu: ekran powitalny z imieniem; przycisk „Dodaj do barku” rozwijający formularz; pojemność i liczba sztuk przy dodawaniu; szczegóły produktu z cechami smaku; nowy układ ekranu okazji; liczba osób 1–10 z przeliczaniem ilości; opisy poziomów mocy; opcjonalna baza drinka z alkoholi w barku; zakładka „Zamienniki Produktów”; nowe nazwy zakładek; lista zakupów po wyborze drinka.
- Zapisywanie barku w bazie danych przeniesione z „Poza prototypem” do zakresu MVP; dlatego potrzebne są konta użytkowników.
- Prawdziwe produkty z markami i zdjęciami zamiast fikcyjnych; rekomendacje premium i dyskontowe; źródła danych (sekcja 6).
- Styl wizualny według `DESIGN.md` wersja 2.
- Uzupełnienie z 16.11.2026 (odpowiedzi do specyfikacji): logowanie nickiem i hasłem; ustawienia drinków zapisywane między wizytami; co najmniej 5 propozycji, wybór jednego drinka; odejmowanie zużytych ilości z barku w MVP; treści przygotowuje agent z researchu; zdjęcia bez podpisu ze źródłem.
