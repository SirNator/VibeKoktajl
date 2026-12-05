# VibeKoktajl
Aplikacja dla osób planujących spotkanie: dobiera drinki do okazji na podstawie domowego barku, przelicza składniki na liczbę gości i podaje konkretne produkty premium i dyskontowe do kupienia.

## Wypróbuj
- Aplikacja: [uzupełnia: właściciel po publikacji]
- Konto testowe: rola użytkownik, na danych demonstracyjnych. Dane logowania są przekazywane poza repozytorium.
- Klikalny prototyp (bez logowania, dane fikcyjne): `prototyp/index.html` — otwórz dwukrotnym kliknięciem.

## Główna ścieżka
Użytkownik loguje się nickiem i hasłem → przy pierwszym wejściu podaje imię → sprawdza i uzupełnia barek → wybiera okazję lub opisuje sytuację, liczbę osób, smak, moc i opcjonalnie bazę → przegląda co najmniej 5 propozycji → porównuje produkty premium, dyskontowe i zamienniki, dopasowuje smak → wybiera drinka, dostaje listę zakupów, a po przygotowaniu odejmuje zużyte ilości z barku.

## Stan funkcji
| ID | Funkcja | Priorytet | Status | Weryfikacja |
|---|---|---|---|---|
| F00 | Fundament i zabezpieczenia | MVP-1 | zrobione | testy 92/92; Faza C: WARNING, poprawione Z-02, Z-04, Z-07; 26.11.2026 właściciel potwierdził ekran startowy i panel Supabase |
| F15 | Treści startowe z researchu | MVP-1 | zrobione | 58 rodzajów, 87 produktów, 40 przepisów, 6 okazji i zamienniki zaakceptowane przez właściciela 26.11.2026; `tresci:sprawdz` bez błędów, testy 226/226; Faza C (zbiorcza K1, 27.11.2026): PASS z uwagami (`docs/weryfikacja/K1.md`), K1-Z3 poprawione przy F04, K1-Z4 poprawione 28.11.2026 (ostrzeżenie o alkoholu w ekstrakcie migdałowym, wgrane na bazę deweloperską; MPP-Z2 poprawione 30.11.2026: zamiast rady „wybierz bezalkoholowy” bez źródła jest „sprawdź etykietę, a jeśli go zawiera, pomiń ekstrakt”, wgrane na bazę deweloperską, a przez właściciela także na produkcję); przy części produktów i zamienników źródła są słabe |
| F01 | Konto: rejestracja, logowanie, wylogowanie | MVP-1 | zrobione | testy 177/177; Faza C: WARNING, poprawione Z2 i Z4; sprawdzone ręcznie na komputerze i telefonie 26.11.2026; 28.11.2026 po weryfikacji MVP: ciasteczko sesji z „Secure” pod `https://` (MVP-Z1) i polecenie zmiany zapomnianego hasła (MVP-Z2, testy na kontach tymczasowych; właściciel sprawdził ręcznie 29.11.2026, działa); testy 1169/1169; Faza C tych poprawek (28–29.11.2026): WARNING (`docs/weryfikacja/MVP-poprawki.md`), MPP-Z1 poprawione 30.11.2026 (komunikat i instrukcja mówią, że wcześniejsze logowanie przestaje działać najpóźniej po godzinie); 29.11.2026 na wdrożonym podglądzie „Secure” sprawdzone skryptem (odświeżenie sesji i usunięcie konta), a właściciel potwierdził je po zalogowaniu w przeglądarce (logowania na telefonie po tej zmianie nie potwierdzono) |
| F02 | Powitanie i imię w profilu | MVP-1 | zrobione | testy 206/206; sprawdzone ręcznie na komputerze i telefonie 26.11.2026; Faza C: WARNING, poprawione Z3 i Z4; polska strona „nie znaleziono” 28.11.2026 (F02-Z6, MVP-Z6; testy i przeglądarka na udawanej usłudze, 29.11.2026 także skryptem na wdrożonym podglądzie) |
| F03 | Katalog produktów: import i zdjęcia | MVP-1 | zrobione | testy 301/301; import na bazie deweloperskiej 26.11.2026: 58 rodzajów, 87 produktów, 31 zdjęć; Faza C: WARNING (`docs/weryfikacja/F03.md`), poprawione F03-Z1…Z5; 26.11.2026 właściciel sprawdził zdjęcia w panelu Supabase (bez uwag) |
| F04 | Przepisy, okazje i zamienniki: import | MVP-1 | zrobione | testy 476/476, w tym import próbny i odmowa zapisu z konta `tester_a` na bazie deweloperskiej; 27.11.2026 migracja i import tam: 40 przepisów, 6 okazji, zamienniki przy 55 rodzajach, 40 obrazów; 27.11.2026 właściciel sprawdził w panelu składniki i role Mojito (zgodne); Faza C (zbiorcza K2, 27.11.2026): PASS (`docs/weryfikacja/K2.md`) |
| F05 | Barek: przegląd i usuwanie | MVP-1 | zrobione | testy 367/367, w tym dwa konta i dwie sesje na bazie deweloperskiej; ekran sprawdzony w przeglądarce na udawanej usłudze (komputer i 375 px); 26.11.2026 właściciel sprawdził barek ręcznie na komputerze i telefonie (usuwanie, pusty barek, drugie konto, brak sieci); Faza C: WARNING (`docs/weryfikacja/F05.md`), 4 drobne znaleziska F05-Z1…Z4 poprawione przy F06 (26.11.2026); układ 5 produktów w 3 kategoriach sprawdzony ręcznie 27.11.2026 |
| F06 | Dodawanie produktu do barku | MVP-1 | zrobione | testy 430/430, w tym zapisy na bazie deweloperskiej; migracja wysłana tam 26.11.2026; sprawdzone ręcznie na komputerze 27.11.2026 (nie na telefonie); Faza C (zbiorcza K1, 27.11.2026): WARNING (`docs/weryfikacja/K1.md`), 2 drobne znaleziska K1-Z1 i K1-Z2 poprawione przy F08 |
| F08 | Okazja i dobór propozycji | MVP-1 | zrobione | testy 578/578, w tym odczyt do doboru i dwa konta na bazie deweloperskiej; ekrany sprawdzone w przeglądarce na udawanej usłudze (komputer, 375 i 320 px); 27.11.2026 właściciel sprawdził ręcznie na komputerze kroki 2–11 (nie na telefonie); Faza C (zbiorcza K2, 27.11.2026): WARNING (`docs/weryfikacja/K2.md`); K2-Z1 poprawione 27.11.2026, nowe słowa kluczowe wgrane na bazę deweloperską tego samego dnia (jeszcze nie sprawdzone ręcznie) |
| F09 | Propozycje z brakami i przeliczeniem | MVP-1 | zrobione | testy 608/608, w tym odczyt danych kart i obraz z magazynu na bazie deweloperskiej; ekran sprawdzony w przeglądarce na udawanej usłudze (komputer i 320 px); 27.11.2026 właściciel sprawdził ręcznie na komputerze „za mało” i „✓” po zmianie liczby osób oraz kolejność 5 kart (nie na telefonie); Faza C (zbiorcza K2, 27.11.2026): PASS z uwagą (`docs/weryfikacja/K2.md`); K2-Z2 poprawione 27.11.2026 (brakujące sztuki), na liście zakupów sprawdzone ręcznie tego samego dnia |
| F10 | Szczegóły drinka: zakładki i przygotowanie | MVP-1 | zrobione | testy 681/681, w tym zapis zakładki widziany w drugiej sesji i odmowa dla drugiego konta na bazie deweloperskiej; ekran sprawdzony w przeglądarce na udawanej usłudze (komputer i 320 px); 27.11.2026 właściciel sprawdził ręcznie na komputerze zakładki premium i dyskontową Cuba Libre na 6 osób (nie sprawdził zapisanej zakładki na drugim urządzeniu ani telefonu); Faza C (zbiorcza K2, 27.11.2026): PASS z uwagami (`docs/weryfikacja/K2.md`) |
| F12 | Wybór drinka i lista zakupów | MVP-1 | zrobione | testy 726/726, w tym jeden wybór na konto, odczyt w drugiej sesji i odmowa dla drugiego konta na bazie deweloperskiej; ekrany sprawdzone w przeglądarce na udawanej usłudze (komputer, 375 i 320 px); 27.11.2026 właściciel sprawdził ręcznie na komputerze i telefonie (lista, zastąpienie wyboru, brakująca limonka, „Masz wszystko, co potrzeba”, drugie konto, brak sieci, ten sam wybór na telefonie); Faza C (zbiorcza K2, 27.11.2026): WARNING (`docs/weryfikacja/K2.md`); K2-Z2 poprawione 27.11.2026, K2-Z3 (komunikat bez sieci) poprawione przy F16 |
| F16 | Odejmowanie zużytych ilości z barku | MVP-2 | zrobione | testy 820/820, w tym jednorazowe odjęcie (także dwa równoczesne wywołania), „wszystko albo nic” i odmowa dla drugiego konta na bazie deweloperskiej; migracja wysłana tam 27.11.2026; ekran sprawdzony w przeglądarce na udawanej usłudze (komputer i 320 px); 28.11.2026 właściciel sprawdził ręcznie na komputerze kroki z README, także klawiaturę po braku sieci i wąskie okno (nie na telefonie); Faza C (27.11.2026): WARNING (`docs/weryfikacja/F16.md`), 2 drobne znaleziska F16-Z1 i F16-Z2 poprawione 27.11.2026 (testy 833/833; w F16-Z1 bez rzadkiego przypadku butelek i sztuk naraz) |
| F11 | Dopasowanie smaku i mocy | MVP-2 | zrobione | testy 903/903, w tym zapis suwaków widziany w drugiej sesji, odrzucenie wartości spoza −2…+2 i odmowa dla drugiego konta na bazie deweloperskiej; ekrany sprawdzone w przeglądarce na udawanej usłudze (komputer i 320 px); 28.11.2026 właściciel sprawdził ręcznie na komputerze suwaki, wersję bez alkoholu, listę zakupów i podsumowanie odejmowania, brak sieci i drugie konto, a na telefonie zachowane ustawienia (bez przesuwania suwaków na telefonie i bez samego odjęcia); Faza C (zbiorcza K3, 28.11.2026): PASS (`docs/weryfikacja/K3.md`), brakujący test odświeżenia po zapisie suwaków dopisany 28.11.2026 (K3-Z2) |
| F07 | Szczegóły produktu | MVP-2 | zrobione | testy 1036/1036, w tym odczyt produktu i brak cudzej ilości dla drugiego konta na bazie deweloperskiej; ekrany sprawdzone w przeglądarce na udawanej usłudze (komputer i 320 px); Faza C (zbiorcza K3, 28.11.2026): WARNING (`docs/weryfikacja/K3.md`) — kryteria z testów spełnione, na wąskim ekranie ramka zdjęcia nie była kwadratem (K3-Z1, poprawione 28.11.2026; testy 1121/1121, ramka sprawdzona w przeglądarce przy 320, 375 i 1024 px, nie na telefonie); 28.11.2026 właściciel sprawdził ręcznie na komputerze ekran produktu (także w wąskim oknie), przejście do drinka i z powrotem, produkt bez zdjęcia, cudzy produkt i błędny adres (nie na telefonie) |
| F13 | Instalacja jako PWA | MVP-2 | zrobione | testy 1118/1118, w tym pamięć podręczna bez danych i pola instalacji; w przeglądarce na zbudowanej aplikacji (komputer): w pamięci podręcznej tylko ekran „Brak połączenia”, ekran po zatrzymaniu serwera i działający przycisk „Spróbuj ponownie” (bez logowania); Faza C (zbiorcza K3, 28.11.2026): PASS w części sprawdzalnej (`docs/weryfikacja/K3.md`), brakujący test włączania skryptu w tle dopisany 28.11.2026 (K3-Z2); 28.11.2026 właściciel sprawdził ręcznie na komputerze w Edge opis aplikacji i ikonę instalowania, pamięć podręczną, ekran „Brak połączenia” i powrót do barku; 28.11.2026 na wdrożonej aplikacji, na telefonie z Androidem, instalację (KA2) oraz brak sieci i powrót do barku (KA4); 28.11.2026 na iPhonie dodanie z Safari do ekranu początkowego, ikonę, nazwę i uruchomienie bez paska adresu (KA3) oraz brak sieci i powrót do barku (KA4) |
| F14 | Usunięcie konta i danych | MVP-2 | zrobione | testy 982/982, w tym usunięcie kont tymczasowych na bazie deweloperskiej (dane drugiego konta i `tester_b` bez zmian, odmowa usunięcia cudzego konta, błąd usługi zostawia dane); usunięcie przez uruchomioną aplikację i bazę deweloperską; ekran sprawdzony w przeglądarce na udawanej usłudze (komputer i 320 px); 28.11.2026 właściciel sprawdził ręcznie na bazie deweloperskiej potwierdzenie z anulowaniem, brak sieci, usunięcie, nieudane logowanie, brak wierszy w czterech tabelach i pusty barek nowego konta z tym samym nickiem (nie na telefonie); Faza C (obowiązkowa) 28.11.2026: WARNING, `npm test` 982/982, 76 prób na bazie deweloperskiej bez niezgodności, 2 drobne znaleziska (`docs/weryfikacja/F14.md`), oba poprawione po raporcie (testy 998/998); 28.11.2026 właściciel usunął konto próbne we wdrożonej aplikacji i zobaczył „Konto zostało usunięte”; 30.11.2026 w „Źródłach danych” dodane link do CC BY-SA 3.0, informacja o zmniejszonych zdjęciach i o obrazach z AI (teksty zaakceptowane przez właściciela; sprawdzone w przeglądarce na udawanej usłudze przy 375 px, bez osobnej weryfikacji); 30.11.2026 „Informacja o danych” wymienia hosting Vercel, region bazy i przetwarzanie poza UE (MVP-Z3; tekst zaakceptowany przez właściciela, ekran `/dane` sprawdzony przy 375 px, bez osobnej weryfikacji) |

## Zmiany względem specyfikacji
- W nagłówku obok „Konto” jest przycisk „Zakupy” prowadzący do listy zakupów (decyzja właściciela 27.11.2026).

## Znane ograniczenia
- Aplikacja działa tylko online: bez internetu zamiast otwieranej strony widać ekran „Brak połączenia”.
- Zainstalowana aplikacja trzyma się pionu na Androidzie; iPhone według dostępnej wiedzy tego nie wymusza. Czarny ekran startowy mają mieć iPhone’y o rozmiarach z listy w `src/domena/pwa.ts` (bez iPadów). Przy sprawdzeniu na iPhonie (28.11.2026) nie sprawdzano obracania telefonu ani innych rozmiarów ekranu.
- Brak samodzielnego resetu hasła (logowanie nickiem bez e-maila); zapomniane hasło zmienia właściciel aplikacji poleceniem na swoim komputerze (sekcja „Zapomniane hasło”).
- Po wielu błędnych próbach logowania nie ma blokady konta, tylko limit usługi logowania na adres internetowy.
- Liczba testerów prototypu nie została zapisana; działającej aplikacji nie testowano z osobami z grupy docelowej. Z testu z 3–5 osobami (R1) właściciel zrezygnował 1.12.2026; plan testu: `docs/test-r1.md`.
- Licencje zdjęć i użycie nazw marek przejrzane 30.11.2026 bez konsultacji z prawnikiem; ryzyko przyjął właściciel (`docs/plan.md`, sekcja 4).
- Zdjęcie ma 31 z 87 produktów; pozostałe mają na ekranie produktu i drinka sylwetkę butelki albo słoika według kategorii (słoik dostają też np. limonka i lód). Barek to lista bez zdjęć. Po wymianie zdjęcia produktu przez ok. godzinę może być widać stare. Właściciel sprawdził zdjęcia z Open Food Facts w panelu Supabase i nie miał uwag (26.11.2026).
- Do barku dodaje się tylko produkty z katalogu; dziś nie ma w nim piwa. Pojemności są z listy: bez np. litrowego wina i syropu 700 ml.
- Sztuki aplikacja liczy tylko wtedy, gdy przepis podaje je w sztukach (limonka, cytryna, pomarańcza): wtedy pokazuje „za mało” i ile dokupić. Przy innych jednostkach (np. cukier w łyżeczkach, kawa w ml, mięta w listkach) sprawdza tylko, czy produkt jest w barku.
- Okazję z własnego opisu aplikacja rozpoznaje po słowach kluczowych, bez rozumienia zdania.
- „Dopasowanie do jedzenia” jeszcze nie działa.
- Ze szczegółów produktu nie można go dodać ani edytować; dodaje się tylko z barku.
- Odjęcia z barku nie można cofnąć ani poprawić ręcznie: pozycję trzeba usunąć i dodać od nowa. Po odjęciu lista zakupów znika do czasu nowego wyboru.
- Stan butelki po odjęciu jest zaokrąglany do pełnych procentów (nie niżej niż 1%).
- Pamiętany jest tylko ostatni wybrany drink; nowy wybór zastępuje poprzedni.
- Liczba butelek na liście zakupów dotyczy jednej polecanej pojemności. Przy składnikach, których ilości aplikacja nie liczy (np. cukier, mięta, lód), nie ma liczby opakowań.
- Lista zakupów liczy się z aktualnego barku: po dodaniu kupionych produktów skraca się sama; nie można jej odhaczać ani wysłać.
- Suwaki smaku i mocy zmieniają ekran drinka, listę zakupów i odejmowanie z barku, ale nie karty propozycji: karta może mówić „Masz wszystko”, a ekran drinka „za mało”.
- Po usunięciu konta dane aplikacji znikają, ale dzienniki usługi Supabase mogą przez pewien czas zawierać nick. Dziennik zdarzeń logowania w bazie jest pusty: w deweloperskiej (sprawdzone 28.11.2026) i w produkcyjnej, gdzie zapis do bazy jest wyłączony (30.11.2026, potwierdzenie właściciela; PA-22 w `docs/plan.md`).
- Zamiennik bezalkoholowy to opis: jego składników nie ma na liście zakupów, nie są odejmowane z barku, a zmiany, które opis wprowadza w pozostałych składnikach, nie są wliczone w ilości.

## Bezpieczeństwo i dane
- Poziom ochrony danych: P1
- Bramka prawdziwych danych: zaliczona decyzją właściciela 30.11.2026, z dwoma odstępstwami — bez konsultacji z prawnikiem mimo wątpliwości (m.in. zakaz reklamy alkoholu; specyfikacja §7 przewiduje wtedy konsultację) i bez akapitu RODO w „Informacji o danych”; szczegóły w `docs/plan.md`, sekcja 2
- Weryfikacja całego MVP: 28.11.2026, WARNING — `docs/weryfikacja/MVP.md` (stan z tego dnia); poprawki i ich weryfikacja: `docs/weryfikacja/MVP-poprawki.md`
- Weryfikacja zmian wokół bramki: 30.11.2026, WARNING — `docs/weryfikacja/Bramka.md` (stan z tego dnia); tego samego dnia poprawione BR-Z1, BR-Z4, BR-Z5 i BR-Z6 (poprawki bez osobnej weryfikacji), BR-Z2 i BR-Z3 na później; po poprawce właściciel powtórzył test dwóch kont na produkcji: wszystkie 76 sprawdzeń w porządku

## Jak uruchomić lokalnie
Polecenia wpisujesz w terminalu (PowerShell), w folderze projektu. Potrzebujesz: Node.js 22.18 lub nowszy (najlepiej wersja LTS 24+), git i deweloperskiego projektu Supabase w regionie UE. Docker nie jest potrzebny.

Jeśli Windows odpowie, że uruchamianie skryptów jest wyłączone (`running scripts is disabled`), pisz `npm.cmd` zamiast `npm` i `npx.cmd` zamiast `npx`. Ustawień zabezpieczeń nie trzeba zmieniać.

**1. Pobierz projekt i pakiety** (pierwsze polecenie pomiń, jeśli folder już masz):

```powershell
git clone https://github.com/SirNator/VibeKoktajl.git
```

```powershell
npm ci
```

**2. Ustaw logowanie w panelu Supabase** (Authentication → Sign In / Providers): włączone tylko logowanie e-mailem, rejestracja włączona, „Confirm email” wyłączone, logowanie anonimowe, telefon i zewnętrzni dostawcy wyłączone, minimalna długość hasła 8.

**3. Utwórz plik z kluczami** i wypełnij go według opisów w środku. Pliku `.env` nikomu nie wysyłaj i nie wklejaj do rozmowy z agentem.

```powershell
Copy-Item .env.example .env
```

```powershell
notepad .env
```

**4. Utwórz tabele w bazie** (tylko przy pierwszym uruchomieniu i po nowych migracjach). `IDENTYFIKATOR` to część adresu projektu przed `.supabase.co`. Jeśli polecenie zapyta o hasło bazy, wpisz je w terminalu.

```powershell
npx supabase login
```

```powershell
npx supabase link --project-ref IDENTYFIKATOR
```

```powershell
npx supabase db push --remote
```

Bez `--remote` polecenie celuje w lokalną bazę, której tu nie ma.

`supabase login` daje dostęp do całego Twojego konta Supabase. Zanim powstanie projekt produkcyjny, wyloguj się (`npx supabase logout`), jeśli przy tym komputerze pracuje agent.

**5. Sprawdź logowanie:**

```powershell
npm run sprawdz:logowanie
```

**6. Wgraj treści** z `tresci/`: katalog produktów (rodzaje i produkty, zdjęcia z Open Food Facts), a potem okazje, przepisy, zamienniki i obrazy drinków. Najpierw przebieg próbny — pokazuje, co zostanie dodane, zmienione, pominięte i dlaczego, bez zapisu:

```powershell
npm run import:proba
```

```powershell
npm run import:zapisz
```

Drugie polecenie pokazuje ten sam raport i zapisuje dopiero po wpisaniu `TAK`. Pobieranie zdjęć trwa kilka minut (limit usługi). Przy komunikacie „źródło niedostępne” uruchom je ponownie później — pobierze tylko brakujące. Produktu, który w tabeli `produkty_wewn` ma `poprawiony_recznie` = `true`, import nie zmienia.

Przepisy i okazje import rozpoznaje po kluczu, a po zmianie klucza po nazwie, więc kolejne uruchomienia ich nie dublują. Przepis z błędem (np. nieistniejący składnik albo brak okazji) raport wymienia jako odrzucony, a pozostałe są zapisywane. Obraz drinka to plik `tresci/zdjecia/przepisy/{klucz}.jpg`: wymieniony zostanie wgrany ponownie, a po usunięciu pliku obraz zniknie z bazy. Treść w plikach jest ważniejsza niż poprawki wpisane w panelu — import nadpisze zmieniony tam przepis, okazję lub zamiennik (ochrona „poprawiony ręcznie” dotyczy tylko produktów).

Błędny kod kreskowy poprawiasz w pliku produktu razem z `zdjecie.adres` — zdjęcie pobiera się tylko, gdy ten adres to strona w Open Food Facts z tym samym kodem. Jeśli raport mówi, że kod ma w bazie inny produkt, którego import nie zmienia, usuń mu w panelu kod (`produkty_wewn`, `kod_kreskowy`) i zdjęcie (`produkty`, `zdjecie`), a potem uruchom przebieg próbny; przy produkcie „poprawionym ręcznie”, który mają poprawić pliki, wystarczy odznaczyć `poprawiony_recznie`.

Na produkcji robi to wyłącznie właściciel, w osobnej kopii projektu, której agent nie otwiera: osobny plik `.env.production` (ten sam wzór, `SRODOWISKO=prod`), wysłana tam migracja i polecenie niżej; zapis wymaga wpisania słowa `PRODUKCJA`. Przed potwierdzeniem porównaj wypisany adres projektu z panelem.

```powershell
npm.cmd run import:zapisz -- --produkcja
```

**7. Załaduj dane startowe i uruchom aplikację:**

```powershell
npm run dane:startowe
```

```powershell
npm run dev
```

Aplikacja działa pod adresem http://localhost:3000 (zatrzymanie: Ctrl+C). Po zmianie `.env` uruchom ją ponownie. Dane startowe to konta fikcyjne `tester_a` i `tester_b` z hasłami z Twojego `.env` i kilkoma produktami z katalogu w barku (dlatego najpierw import); można je ładować wielokrotnie.

**Konto do nagrywania filmu (`demo_film`):** fikcyjne konto „Ola” z barkiem 20 produktów (rumy, gin, tequila, bourbon, aperol, campari, prosecco, toniki, cytrusy, mięta, lód), osobne od `tester_a` i `tester_b`. Dopisz w swoim `.env` linię `DEMO_HASLO=` z wymyślonym hasłem (min. 8 znaków), uruchom `npm.cmd run demo:konto` i zaloguj się nickiem `demo_film`. Polecenie można powtarzać: za każdym razem przywraca barek, kasuje wybrany drink i ustawienia suwaków tego jednego konta. Działa tylko na bazie deweloperskiej.

**Konta dla recenzentów (podgląd):** dwa konta z tym samym barkiem 20 produktów co `demo_film`, logowanie pod `https://vibe-koktajl.vercel.app`. Nicki i hasła są tylko w Twoim `.env` (`RECENZENT_1_NICK`, `RECENZENT_1_HASLO`, `RECENZENT_2_NICK`, `RECENZENT_2_HASLO`, wzór w `.env.example`), więc nie trafiają do repozytorium. Uruchom `npm.cmd run konta:recenzentow`. Imienia polecenie nie ustawia: aplikacja zapyta o nie przy pierwszym logowaniu. Ponowne uruchomienie przywraca barek i kasuje imię, wybrany drink i ustawienia suwaków obu kont, a hasła ustawia na te z `.env`; nie uruchamiaj go w trakcie recenzji. Polecenie odmawia nicków `tester_a`, `tester_b`, `demo_film` i nie zmienia konta o tym samym nicku, którego samo nie założyło. Działa tylko na bazie deweloperskiej. Po recenzji konta usuwa „Usuń konto” w aplikacji.

**Sprawdzenie ręczne katalogu (F03):**

1. Uruchom `npm run import:proba`. Po wykonanym imporcie raport pokazuje 0 dodanych i 0 zmienionych, a zdjęć do pobrania 0.
2. Uruchom `npm run import:zapisz` — pojawi się „Nie ma nic do zapisania.” i liczby w bazie się nie zmienią.
3. W panelu Supabase: Table Editor → `produkty`, znajdź `tanqueray-london-dry` (kolumna `klucz`) i skopiuj jego `id`. Potem Storage → `zdjecia-produktow` → folder o tej nazwie → `480.webp`: powinno być zdjęcie tej butelki. Powtórz dla kilku produktów.
4. Table Editor → `produkty_wewn`: przy produktach ze zdjęciem jest `licencja_zdjecia`, a kody zaczynające się od zera zachowują zero.
5. Ochrona poprawek: w `produkty_wewn` ustaw przy jednym produkcie `poprawiony_recznie` = `true` i uruchom przebieg próbny — raport wymienia go jako „pominięty – poprawiony ręcznie”. Potem przywróć `false`.

**Sprawdzenie ręczne przepisów (F04):**

1. Uruchom `npm run import:proba`. Po wykonanym imporcie przy okazjach, przepisach i zamiennikach jest 0 dodanych i 0 zmienionych, a obrazów do wysłania 0.
2. Uruchom `npm run import:zapisz` — pojawi się „Nie ma nic do zapisania.”.
3. W panelu Supabase otwórz SQL Editor, wklej zapytanie niżej i kliknij „Run” (tylko odczyt):

```sql
select r.nazwa as skladnik, s.rola, s.ilosc, s.jednostka
from skladniki_przepisu s
join przepisy p on p.id = s.przepis_id
join rodzaje_skladnikow r on r.id = s.rodzaj_id
where p.klucz = 'mojito'
order by s.rola;
```

Role i jednostki to wewnętrzne kody bez polskich liter (to nie błąd). Powinno być 7 wierszy, w tym: Rum biały — `baza` (50 ml), Sok z limonki — `kwasny` (20 ml), Cukier — `slodki` (2 łyżeczki), Limonka — `dekoracja` (0.25 szt.).

4. Table Editor → `przepisy`, znajdź `mojito` (kolumna `klucz`) i skopiuj jego `id`. Potem Storage → `zdjecia-przepisow` → folder o tej nazwie → plik kończący się na `-480.webp`: powinien to być obraz Mojito.
5. Table Editor → `okazje`: 6 okazji ze słowami kluczowymi.

**Sprawdzenie ręczne konta (F01):**

1. Przy działającym `npm run dev` otwórz http://localhost:3000, wybierz „Załóż konto”, wpisz zmyślony nick i hasło testowe (min. 8 znaków). Powinien pojawić się ekran „Cześć!”.
2. Kliknij „Konto”, potem „Wyloguj się”. Wróci ekran logowania; po wpisaniu adresu http://localhost:3000/barek nadal widzisz logowanie.
3. Załóż konto z nickiem `tester_a` — zobaczysz „Ten nick jest już zajęty”. Zaloguj się złym hasłem — „Nieprawidłowy nick lub hasło”.
4. Telefon w tej samej sieci Wi-Fi: zatrzymaj `npm run dev` i uruchom dwa polecenia niżej. Na telefonie otwórz adres z linii „Network”, którą wypisze drugie polecenie, i zaloguj się tym samym nickiem. Gdy Windows zapyta o zaporę, zezwól tylko dla sieci prywatnej. To połączenie nie jest szyfrowane, więc używaj wyłącznie kont testowych.

```powershell
npm run build
```

```powershell
npm run start
```

**Sprawdzenie ręczne powitania (F02):**

1. Załóż nowe konto próbne (zmyślony nick). Powinno pojawić się pytanie „Jak masz na imię?”.
2. Kliknij „Zaczynamy” przy pustym polu — pod polem zobaczysz „Wpisz imię.”. Potem wpisz zmyślone imię, np. `Ania`: powinno być „Cześć, Ania!”.
3. Kliknij „Przejdź do barku” — w nagłówku widać „Cześć, Ania!”. Kliknij nazwę aplikacji, żeby wrócić.
4. Kliknij „Zmień imię”, zapisz `Ola` i przejdź do barku — nagłówek pokazuje „Cześć, Ola!”.
5. Zaloguj się tym kontem na telefonie (jak w kroku 4 sprawdzenia konta; po zmianach w kodzie najpierw znów `npm run build`): od razu widać „Cześć, Ola!”, bez pytania o imię.

**Sprawdzenie ręczne barku (F05):**

1. Uruchom `npm run dane:startowe`, potem `npm run dev`. Zaloguj się jako `tester_a` (hasło z Twojego `.env`) i kliknij „Przejdź do barku”. Widzisz nagłówek z imieniem i karty „Mocne alkohole” oraz „Inne”: rum z pojemnością i paskiem, limonki jako „6 szt.” bez paska, wodę z paskiem.
2. W prywatnym oknie przeglądarki zaloguj się jako `tester_b` — widzisz inny barek (gin ze stanem 35% i żółtym paskiem oraz tonik).
3. Dwa urządzenia: zatrzymaj `npm run dev`, uruchom `npm run build` i `npm run start`, otwórz na telefonie adres z linii „Network” i zaloguj się jako `tester_a`. Na komputerze usuń jedną pozycję przyciskiem „✕” — pojawia się „Usunięto: …”. Odśwież telefon: pozycji nie ma.
4. Błąd: na komputerze w narzędziach przeglądarki (klawisz F12 → karta „Network”/„Sieć”) włącz tryb „Offline” i kliknij „✕” — pojawia się komunikat o braku połączenia, a pozycja zostaje. Potem wyłącz „Offline”.
5. Pusty barek: usuń wszystkie pozycje — widzisz „Nie masz jeszcze produktów” i wskazówkę.
6. Usunięte pozycje kont testowych przywraca ponowne `npm run dane:startowe`.

**Sprawdzenie ręczne dodawania (F06):**

1. Uruchom `npm run dev`, zaloguj się jako `tester_a` i przejdź do barku. Usuń „✕” pozycję „Woda gazowana” — komunikat „Usunięto: …” znika sam po ok. 5 sekundach.
2. Kliknij „+ Dodaj do barku”, a potem od razu „Dodaj produkt” — widzisz „Wybierz kategorię i produkt z listy”.
3. Wybierz „Mocne alkohole” → „Havana Club Añejo 7 Años” → „1 l” → „Dodaj produkt”. Karta się zamyka, nowa pozycja ma „1 l”, 100% i znacznik „nowy”, a na dole jest „Dodano: … (1 l)”.
4. Otwórz kartę ponownie i wybierz „Mocne alkohole” — ten rum jest wyszarzony z dopiskiem „(już w barku)”.
5. Dodaj „Inne” → „Cytryna” → ilość 6 (pozycja „6 szt.” bez paska) oraz „Wino” → „Martini Rosso” → „750 ml”. Barek ze świeżych danych startowych ma teraz 5 produktów w 3 kategoriach. Produkt, który już masz, jest wyszarzony — wtedy go pomiń.
6. Błąd: w narzędziach przeglądarki (F12 → „Network”/„Sieć”) włącz „Offline” i spróbuj dodać produkt — pojawia się komunikat o braku połączenia, a wybór zostaje. Wyłącz „Offline”.
7. Odśwież stronę — dodane pozycje nadal są.

**Sprawdzenie ręczne okazji i propozycji (F08):**

1. Uruchom `npm run dev` (jeśli już działa, odśwież stronę), zaloguj się jako `tester_a`, przejdź do barku i kliknij „Dalej: wybierz okazję →”.
2. Kliknij „Pokaż propozycje drinków” bez wybierania — nad przyciskiem widzisz „Wybierz okazję albo opisz sytuację własnymi słowami (sekcja 1)”.
3. Licznik osób: przy 1 nie działa „−”, przy 10 „+”. „Dopasowanie do jedzenia” pokazuje „Ta funkcja będzie dostępna później”.
4. Kliknij „Letni wieczór” i „Pokaż propozycje drinków” — lista ma 18 drinków, żaden nie ma znacznika „Podobne”.
5. Kliknij „← Zmień okazję” — wybór nadal jest zaznaczony. Odznacz okazję, wpisz „wieczór filmowy ze Star Wars” i pokaż propozycje — 15 drinków, tych samych co po wybraniu „Wieczór filmowy”. Opisu nie ma w adresie strony.
6. Opisz „zwykły wtorek” — widzisz „Nie rozpoznaliśmy okazji z opisu” i listę drinków.
7. Wyczyść opis, wybierz „Randka”, smak „Orzeźwiający” i moc „Lekki” — na górze Bellini i Rossini, pod nimi 3 drinki „Podobne”.
8. W barku dodaj „Mocne alkohole” → „Havana Club Añejo 7 Años” (jeśli jest wyszarzony, już go masz). Wróć do okazji, odznacz okazję, smak i moc, w sekcji 3 wybierz „Rum ciemny — 2 przepisy” i pokaż propozycje — 2 drinki i „Dla tej bazy mamy tylko 2 przepisy”.
9. Usuń w barku ten rum i wróć do okazji — w sekcji 3 jest znów „Bez bazy — dobierz za mnie”.
10. Błąd: na ekranie okazji w narzędziach przeglądarki (F12 → „Network”/„Sieć”) włącz „Offline” i pokaż propozycje — komunikat o braku połączenia, a wybory zostają. Wyłącz „Offline”.
11. Barek obsługiwany klawiaturą: klawiszem Tab przejdź na „✕”, naciśnij Enter i poczekaj ok. 5 sekund — po komunikacie nie zostaje biała kreska na dole ekranu.
12. Usunięte pozycje kont testowych przywraca `npm run dane:startowe`.
13. Po imporcie treści (krok 6 z „Jak uruchomić lokalnie”): „wieczór przy kominku” pokazuje „Nie rozpoznaliśmy okazji z opisu”, „wielka randka” ma w linii kryteriów „Randka”, a „czas świąt” — „Święta”.

**Sprawdzenie ręczne kart drinków (F09):**

1. Uruchom `npm run dev` (jeśli już działa, odśwież stronę), zaloguj się jako `tester_a` i przejdź do barku. Dodaj „Inne” → „Fever-Tree Ginger Beer” → „330 ml” (jeśli jest wyszarzony, już go masz; ma mieć 330 ml i 100% — w razie czego usuń go „✕” i dodaj od nowa).
2. Przejdź do okazji, wybierz „Wieczór filmowy” (opis pusty, bez smaku, mocy i bazy), ustaw 6 osób i pokaż propozycje. Na kartach „Moscow Mule” i „Dark ’n’ Stormy” widzisz żółte „za mało: Piwo imbirowe”. Pod nagłówkiem jest linia „Kryteria: Wieczór filmowy · 6 osób”.
3. Kliknij „← Zmień okazję”, ustaw 1 osobę i pokaż propozycje — na tych kartach jest zielone „✓ Piwo imbirowe”.
4. Obejrzyj dowolną kartę: obraz, nazwa, opis, „Podanie: …”, znaczniki składników („✓”, „za mało:”, „brakuje:”), zdanie „Do dokupienia na 1 osobę: …” (albo „Masz wszystko na 1 osobę”) i przycisk „Zobacz szczegóły”.
5. Wybierz „Randka”, smak „Orzeźwiający” i moc „Lekki” (opis pusty) — widzisz 5 kart: najpierw Bellini i Rossini, na końcu 3 ze znacznikiem „Podobne”.
6. W barku dodaj „Inne” → „Cukier” → ilość 1. Dla okazji „Letni wieczór” i 6 osób karta „Mojito” ma „✓ Cukier”. Usuń cukier i pokaż propozycje jeszcze raz — „brakuje: Cukier”.
7. Otwórz nową kartę przeglądarki i wejdź na http://localhost:3000/propozycje — widzisz „Nie wybrano jeszcze okazji” z przyciskiem „Wybierz okazję”.
8. W wąskim oknie przeglądarki (albo na telefonie) karty stoją jedna pod drugą i nic nie trzeba przewijać w bok.
9. Dodane do barku produkty możesz usunąć „✕”.

**Sprawdzenie ręczne szczegółów drinka (F10):**

1. Uruchom `npm.cmd run dane:startowe`, potem `npm.cmd run dev` (jeśli już działa, odśwież stronę) i zaloguj się jako `tester_a`. Przejdź do okazji, wybierz „Urodziny”, ustaw 6 osób, pokaż propozycje i na dowolnej karcie kliknij „Zobacz szczegóły”. Widzisz obraz, nazwę, opis, banner z brakami, „Składniki na 6 drinków”, „Przygotowanie” i przycisk „Wybieram ten drink”.
2. Wejdź na http://localhost:3000/drink/cuba-libre?osoby=6 i kliknij „Produkty Premium”: „Rum biały · 300 ml” (Bacardí Carta Blanca), „Sok z limonki · 60 ml”, „Cola · 720 ml”, „Ćwiartka limonki × 6”.
3. Kliknij „Produkty Dyskontowe”: te same ilości, przy białym rumie „James Cook Rum biały” i „Lidl”, a przy soku z limonki „Brak tańszego odpowiednika” i produkt z zakładki premium.
4. Kliknij „Zamienniki Produktów”: przy składnikach „✓ masz” albo „brakuje” (rum biały i limonka są w barku), alternatywy z alkoholem i bez, a na dole „Cały drink bez alkoholu”.
5. W adresie zmień 6 na 10 — w obu zakładkach z produktami cola ma „1,2 l”.
6. Wejdź na http://localhost:3000/drink/old-fashioned?osoby=4 — widzisz „4 łyżeczki” i „80 kropli”.
7. Zapis zakładki: przy Cuba Libre zostaw „Produkty Dyskontowe”, kliknij „Konto” → „Wyloguj się”, zaloguj się znów i wejdź na ten sam adres — drink jest na „Produkty Dyskontowe”. Najlepiej zrób to na telefonie (jak w kroku 4 sprawdzenia konta: `npm.cmd run build`, `npm.cmd run start`, adres z linii „Network” z dopiskiem `/drink/cuba-libre`). Drink, w którym zakładki nie były zmieniane, zaczyna od „Produkty Premium”.
8. Na komputerze po zmianie zakładki kliknij „← Wróć do propozycji”, a potem „Wstecz” w przeglądarce — zakładka zostaje ta sama.
9. Błąd zapisu: na ekranie drinka w narzędziach przeglądarki (F12 → „Network”/„Sieć”) włącz „Offline” i zmień zakładkę — zmienia się bez komunikatu. Wyłącz „Offline”, kliknij dowolną inną zakładkę i odśwież stronę — otwiera się ostatnio wybrana zakładka z produktami.
10. „zmień liczbę osób” prowadzi do okazji. Z barku kliknij na pasku „4 · Drink” — wraca ostatnio oglądany drink.
11. Wejdź na http://localhost:3000/drink/nie-ma-takiego — „Nie znaleziono drinka” i przycisk „Wróć do propozycji”.
12. W wąskim oknie przeglądarki (albo na telefonie) nic nie trzeba przewijać w bok.

**Sprawdzenie ręczne wyboru drinka i listy zakupów (F12):**

1. Uruchom `npm.cmd run dane:startowe`, potem `npm.cmd run dev` (jeśli już działa, odśwież stronę) i zaloguj się jako `tester_a`.
2. Wejdź na http://localhost:3000/drink/cuba-libre?osoby=6, kliknij „Produkty Dyskontowe”, a potem „Wybieram ten drink”. Otwiera się „Wybrano: Cuba Libre” i zdanie „…, świetny wybór na 6 osób!”.
3. Na liście „Do kupienia przed spotkaniem” są tylko składniki, których nie masz albo masz za mało, np. „Cola: dokup 720 ml — Freeway Cola 1,5 l × 1” z siecią „Lidl”, „Sok z limonki: dokup 60 ml — Limmi Sok z limonki 200 ml × 1” z napisem „Brak tańszego odpowiednika” i „Lód — Lód”. Jeśli część tych produktów masz już w barku, na liście ich nie ma albo ilość jest mniejsza.
4. Wybierz tak samo http://localhost:3000/drink/mojito?osoby=6 — lista pokazuje już tylko Mojito. Przy mięcie, jeśli nie masz jej w barku, jest „potrzebujesz 60 listków” bez liczby opakowań.
5. „Masz wszystko, co potrzeba”: wróć do Cuba Libre i kliknij „Wybieram ten drink”. Kliknij „Do barku” i dodaj brakujące produkty z listy („Inne”: Coca-Cola 1,5 l, Limmi Sok z limonki 200 ml, Lód 1). Kliknij „Zakupy” w nagłówku — widzisz „Masz wszystko, co potrzeba”. Dodane produkty możesz potem usunąć „✕”.
6. Na telefonie (jak w kroku 4 sprawdzenia konta: `npm.cmd run build`, `npm.cmd run start`, adres z linii „Network”) zaloguj się jako `tester_a` i kliknij „Zakupy” — jest ten sam wybór.
7. Zaloguj się jako `tester_b` i kliknij „Zakupy” — nie widać wyboru `tester_a` („Nie wybrano jeszcze drinka” albo własny wybór tego konta).
8. Błąd zapisu: na ekranie drinka w narzędziach przeglądarki (F12 → „Network”/„Sieć”) włącz „Offline” i kliknij „Wybieram ten drink” — pojawia się „Brak połączenia z internetem. VibeKoktajl działa online.” i zostajesz na drinku. Wyłącz „Offline” i kliknij jeszcze raz.
9. W wąskim oknie nic nie trzeba przewijać w bok.
10. Brakujące sztuki: w barku usuń limonki „✕” i dodaj je od nowa w liczbie 1 („Inne” → Limonka). Na http://localhost:3000/drink/mojito?osoby=6 w ramce jest „Limonka — za mało: potrzebujesz 2 szt., masz 1 szt.”, a po „Wybieram ten drink” na liście „Limonka: dokup 1 szt. — Limonka”. Po zmianie adresu na `osoby=4` limonki nie ma w ramce.

**Sprawdzenie ręczne odejmowania z barku (F16):** wymaga migracji F16 na bazie (krok 4 z „Jak uruchomić lokalnie”).

1. Uruchom `npm.cmd run dane:startowe`, potem `npm.cmd run dev` (jeśli już działa, odśwież stronę), zaloguj się jako `tester_a` i przejdź do barku. Usuń „✕” rum „Bacardí Carta Blanca” i limonki (jeśli są), a potem dodaj je od nowa: „Mocne alkohole” → „Bacardí Carta Blanca” → „700 ml” oraz „Inne” → „Limonka” → 6.
2. Wejdź na http://localhost:3000/drink/cuba-libre?osoby=6, kliknij „Wybieram ten drink”, a potem „Przygotowałem — odejmij z barku”. Podsumowanie pokazuje m.in. „Bacardí Carta Blanca: −300 ml (stan 100% → 57%)” i „Limonka: −2 szt. (6 szt. → 4 szt.)”; składniki, których nie masz, mają „nie było w barku”.
3. Kliknij „Anuluj” — podsumowanie znika, a w barku nic się nie zmieniło.
4. Otwórz podsumowanie jeszcze raz i kliknij „Odejmij”. Widzisz „Zaktualizowano barek” i wyszarzony przycisk „Odjęto z barku ✓”; listy zakupów już nie ma.
5. Odśwież stronę — przycisk nadal wyszarzony. Kliknij „Do barku”: rum ma 57%, limonek są 4 szt.
6. Znikanie pozycji: wejdź na http://localhost:3000/drink/cuba-libre?osoby=10 i wybierz drink (przycisk odejmowania znów jest aktywny). W podsumowaniu jest „Bacardí Carta Blanca: −399 ml (zużyty w całości — zniknie z barku)” i „Limonka: −3 szt. (4 szt. → 1 szt.)”. Po „Odejmij” w barku nie ma tego rumu, a limonka jest 1.
7. Cukier w łyżeczkach: dodaj „Inne” → „Cukier” → 1, wybierz http://localhost:3000/drink/mojito?osoby=6 i odejmij — w podsumowaniu cukru nie ma, a w barku nadal jest 1 szt.
8. Bez sieci: dodaj rum od nowa (700 ml), wybierz Cuba Libre na 6 osób, otwórz podsumowanie, w narzędziach przeglądarki (F12 → „Network”/„Sieć”) włącz „Offline” i kliknij „Odejmij” — „Brak połączenia z internetem. VibeKoktajl działa online.”, podsumowanie zostaje. Wyłącz „Offline” i kliknij „Odejmij” jeszcze raz.
9. Dwie karty: wybierz drink, otwórz http://localhost:3000/wybor w dwóch kartach przeglądarki. W pierwszej odejmij, w drugiej (bez odświeżania) kliknij „Przygotowałem — odejmij z barku” — od razu pokazuje „Odjęto z barku ✓”, a barek nie zmienia się drugi raz.
10. Nie ma czego odjąć: zaloguj się jako `tester_b` (barek z ginem i tonikiem), wybierz Cuba Libre i kliknij „Przygotowałem — odejmij z barku” — „Nie ma czego odjąć z barku” i tylko przycisk „Anuluj”.
11. W wąskim oknie przeglądarki (albo na telefonie) nic nie trzeba przewijać w bok. Usunięte pozycje kont testowych przywraca `npm.cmd run dane:startowe`.

**Sprawdzenie ręczne suwaków smaku i mocy (F11):**

1. Uruchom `npm.cmd run dane:startowe`, potem `npm.cmd run dev` (jeśli już działa, odśwież stronę), zaloguj się jako `tester_a` i wejdź na http://localhost:3000/drink/mojito?osoby=6. Pod składnikami jest karta „Dostosuj do swojego gustu” z trzema suwakami. Jeśli któryś nie stoi na środku, kliknij „Przywróć przepis”.
2. Przesuń „Kwaśność” o jeden w lewo (−1): sok z limonki zmienia się ze 120 ml na 90 ml.
3. Przesuń „Moc” na −1: biały rum zmienia się z 300 ml na 225 ml i pojawia się „Zamiennik bezalkoholowy” z przyciskiem „Użyj zamiennika”.
4. Kliknij „Użyj zamiennika”: w obu zakładkach z produktami zamiast rumu jest blok „Zamiast alkoholu”, a przy suwaku mocy napis „bez alkoholu”.
5. Odśwież stronę — ustawienia zostały. Wyloguj się, zaloguj na telefonie (jak w kroku 4 sprawdzenia konta: `npm.cmd run build`, `npm.cmd run start`, adres z linii „Network”) i otwórz Mojito — suwaki stoją tak samo (F11-KA4).
6. Kliknij „Wybieram ten drink”: na liście zakupów nie ma rumu. Kliknij „Przygotowałem — odejmij z barku”: w podsumowaniu nie ma rumu, a sok z limonki (jeśli go masz) ubywa 90 ml. Kliknij „Anuluj”.
7. Wróć na Mojito i kliknij „Przywróć przepis”: wszystkie suwaki na środku, ilości jak w przepisie.
8. Margarita (http://localhost:3000/drink/margarita?osoby=2): „Moc” −1 i „Użyj zamiennika” — znikają tequila i likier pomarańczowy, a suwak słodyczy jest wyszarzony z opisem.
9. Przepis bez kwaśnych składników (http://localhost:3000/drink/negroni): suwak kwaśności wyszarzony z napisem „Ten drink nie ma kwaśnych składników”.
10. Błąd zapisu: w narzędziach przeglądarki (F12 → „Network”/„Sieć”) włącz „Offline” i przesuń suwak — ilości się zmieniają i pojawia się „Brak połączenia z internetem. VibeKoktajl działa online.”. Wyłącz „Offline” i przesuń suwak jeszcze raz — komunikat znika.
11. Zaloguj się jako `tester_b` i otwórz Mojito — suwaki stoją na środku (ustawienia `tester_a` są tylko jego konta).
12. W wąskim oknie nic nie trzeba przewijać w bok.

**Sprawdzenie ręczne usuwania konta (F14):** tylko na nowym koncie próbnym — nie na `tester_a` ani `tester_b`.

1. Uruchom `npm.cmd run dev` (jeśli już działa, odśwież stronę), otwórz prywatne okno przeglądarki, „Załóż konto” z nickiem `proba_usun` i zmyślonym hasłem, podaj zmyślone imię. Dodaj do barku jeden produkt, otwórz http://localhost:3000/drink/mojito?osoby=2, przesuń suwak i kliknij „Wybieram ten drink”.
2. W panelu Supabase: „Authentication” → „Users” → konto `proba_usun@vibekoktajl.invalid` → skopiuj „UID”.
3. W aplikacji kliknij „Konto”. Widzisz nick, „Wyloguj się”, „Twoje dane”, „Źródła danych” (Open Food Facts z licencją, reszta po rozwinięciu „Pozostałe źródła”) i „Usuń konto”.
4. „Usuń konto” — pojawia się ostrzeżenie. Wpisz inny nick: „Usuń na zawsze” jest wyszarzony. Wpisz `proba_usun`: przycisk się włącza. „Anuluj” zamyka potwierdzenie i nic nie jest usuwane.
5. Bez sieci: otwórz potwierdzenie jeszcze raz, wpisz nick, w narzędziach przeglądarki (F12 → „Network”/„Sieć”) włącz „Offline” i kliknij „Usuń na zawsze” — „Brak połączenia z internetem. VibeKoktajl działa online.”. Wyłącz „Offline”.
6. Kliknij „Usuń na zawsze” — otwiera się ekran logowania z napisem „Konto zostało usunięte”.
7. Spróbuj się zalogować tym nickiem i hasłem — „Nieprawidłowy nick lub hasło”.
8. W panelu Supabase: w „Authentication” → „Users” konta nie ma; w „Table Editor” w tabelach `profile` (kolumna `id`) oraz `pozycje_barku`, `ustawienia_drinka` i `wybory_drinka` (kolumna `wlasciciel`) filtr „równa się” skopiowanemu UID nie zwraca żadnego wiersza.
9. Załóż konto z tym samym nickiem — aplikacja pyta o imię, a barek jest pusty (F14-KA6). Na koniec usuń to konto tak samo.

**Sprawdzenie ręczne szczegółów produktu (F07):**

1. Uruchom `npm.cmd run dane:startowe` (dokłada brakujące produkty startowe), potem `npm.cmd run dev` (jeśli już działa, odśwież stronę). Zaloguj się jako `tester_b` i kliknij „Barek”.
2. Kliknij nazwę „Tanqueray London Dry Gin”: zdjęcie w ciemnym kwadracie bez podpisu, „Mocne alkohole”, nazwa, „Gin”, opis, cechy smaku, pojemność i stan z Twojego barku, moc, pochodzenie i lista „Pasuje do drinków” (F07-KA1).
3. Kliknij jeden z drinków — otwiera się ekran drinka (F07-KA5). Wróć przyciskiem „Wstecz” przeglądarki, potem „← Wróć do barku”.
4. Kliknij „Freeway Tonic Water”: zamiast zdjęcia biała sylwetka słoika (F07-KA2).
5. http://localhost:3000/produkt/castelgy-london-dry — sylwetka butelki i „Stan w Twoim barku: nie masz tego produktu”.
6. http://localhost:3000/produkt/bacardi-carta-blanca (produkt z barku `tester_a`) — widzisz opis, ale „nie masz tego produktu” (F07-KA4; o ile `tester_b` go sobie nie dodał).
7. http://localhost:3000/produkt/nie-ma-takiego — „Nie znaleziono produktu” i przycisk powrotu (F07-KA3).
8. Zaloguj się jako `tester_a` i otwórz „Limonka”: liczba sztuk bez procentu.
9. Na ekranie drinka (np. http://localhost:3000/drink/mojito) małe obrazki produktów bez zdjęcia to sylwetki.
10. W wąskim oknie nic nie trzeba przewijać w bok.

**Sprawdzenie ręczne instalacji na komputerze (F13, KA1 i KA5):** potrzebna jest zbudowana aplikacja; przy `npm run dev` ekran „Brak połączenia” się nie włącza.

1. Zatrzymaj `npm run dev` (Ctrl+C w jego oknie), potem uruchom po kolei dwa polecenia:

```powershell
npm.cmd run build
```

```powershell
npm.cmd run start
```

2. W Chrome otwórz http://localhost:3000, naciśnij F12 i wybierz „Application” („Aplikacja”) → „Manifest”: nazwa VibeKoktajl, ikony z kieliszkiem, brak błędów instalacji; w pasku adresu jest ikona instalowania (KA1).
3. Zaloguj się jako `tester_a`, otwórz „Barek” i „Konto”. W tym samym panelu „Cache storage” → `vibekoktajl-…`: jest tylko `/offline.html` (KA5).
4. Wróć na „Barek”. Zatrzymaj serwer (Ctrl+C w jego oknie) — dla przeglądarki to tak, jakby nie było sieci — i odśwież stronę: widać kieliszek, „Brak połączenia z internetem. VibeKoktajl działa online.” i przycisk „Spróbuj ponownie”.
5. Uruchom znów `npm.cmd run start`, poczekaj, aż wypisze adres, i kliknij „Spróbuj ponownie” — wraca barek. Na koniec zatrzymaj serwer. Jeśli później przy `npm run dev` pokaże się ekran „Brak połączenia”, sprawdź, czy serwer działa.

**Sprawdzenie ręczne na telefonach (F13, KA2–KA4):** potrzebny jest adres `https://` — użyj wdrożonego podglądu (sekcja „Wdrożenie podglądu”). Sposób z domową siecią Wi-Fi z kroku 4 sprawdzenia konta tu nie wystarczy.

1. Android, Chrome: otwórz adres, menu ⋮ → „Zainstaluj aplikację” (albo „Dodaj do ekranu głównego” → „Zainstaluj”). Na ekranie głównym jest kieliszek z napisem VibeKoktajl; po uruchomieniu nie ma paska adresu, a po obróceniu telefonu ekran zostaje w pionie (KA2).
2. iPhone, Safari: otwórz adres, „Udostępnij” → „Do ekranu początkowego” (jeśli jest przełącznik otwierania jako aplikacji internetowej, zostaw go włączony). Sprawdź ikonę i nazwę. Po uruchomieniu z ikony: czarny ekran z kieliszkiem, bez paska adresu; zaloguj się (osobno niż w Safari) (KA3).
3. Na obu: zaloguj się, zamknij aplikację, włącz tryb samolotowy (i wyłącz Wi-Fi), otwórz z ikony — ekran „Brak połączenia”. Wyłącz tryb samolotowy, poczekaj na sieć i dotknij „Spróbuj ponownie” — widzisz swój barek (KA4).

**Ikony i ekran „Brak połączenia”:** po zmianie rysunku, kolorów, czcionek albo treści odtwórz pliki (bez sieci i bez `.env`) i zapisz je razem ze zmianą:

```powershell
npm run pwa:pliki
```

**Testy:**

```powershell
npm test
```

Sprawdza typy, styl kodu, testy lokalne, zbudowaną aplikację i bazę deweloperską (wymaga `.env`). Wersja bez sieci i bez `.env`:

```powershell
npm run test:szybkie
```

**Sprawdzenie treści (F15):** po zmianie plików w `tresci/` uruchom polecenie niżej (bez sieci i bez `.env`). Wypisze liczbę rekordów oraz przepisów na bazę i okazję, a na końcu „Treści są poprawne.” albo listę błędów z nazwą rekordu i pola.

```powershell
npm run tresci:sprawdz
```

## Zapomniane hasło
Aplikacja nie ma e-maili, a panel Supabase nie pozwala wpisać nowego hasła, więc zmienia je właściciel aplikacji na prośbę użytkownika. Potrzebny jest plik z kluczami z „Jak uruchomić lokalnie”. Polecenie uruchom **samodzielnie, w osobnym oknie PowerShell** w folderze projektu (nie przez agenta i nie w jego terminalu), a przy prawdziwych kontach nie wklejaj tego, co pokaże, do rozmowy z agentem.

```powershell
npm.cmd run haslo:zmien
```

1. Polecenie pokazuje adres projektu i pyta o nick konta.
2. Pyta dwa razy o nowe hasło (8 znaków lub więcej). Przy wpisywaniu nic się nie pojawia — to celowe.
3. Wpisz `TAK` i naciśnij Enter. Zobaczysz „Hasło zostało zmienione: trzeba zalogować się nowym hasłem. Wcześniejsze logowania tego konta przestaną działać najpóźniej po godzinie.”. Przez ten czas ekrany od razu proszą o logowanie, ale otwarta już strona może jeszcze czytać i zmieniać dane tego konta.
4. Przekaż hasło użytkownikowi bezpieczną drogą. Aplikacja nie ma dziś zmiany hasła przez użytkownika.

Nicku ani hasła nie dopisuj do polecenia — zostałyby w historii terminala. Przy komunikacie „Nie ma konta o takim nicku” sprawdź pisownię nicku; przy braku połączenia uruchom polecenie jeszcze raz. Ctrl+C przerywa bez zmian. Na produkcji (plik `.env.production`, tylko w osobnej kopii projektu) polecenie wymaga wpisania słowa `PRODUKCJA`:

```powershell
npm.cmd run haslo:zmien -- --produkcja
```

## Test dwóch kont
Warunek bramki prawdziwych danych. Polecenie z pominięciem ekranów sprawdza, że drugie konto i gość nie czytają ani nie zmieniają danych pierwszego, że konta nie zmieniają treści ani magazynów zdjęć, że ochrona wierszy jest na każdej tabeli i że usunięcie konta usuwa jego dane. Zakłada dwa konta tymczasowe (nicki `tmp_…`) i je usuwa; treści nie zmienia, także gdyby któraś reguła nie działała. Na bazie deweloperskiej:

```powershell
npm.cmd run test:dwoch-kont
```

Na produkcji uruchamia je wyłącznie właściciel, w osobnym oknie PowerShell, w osobnej kopii projektu (najpierw `git pull`, żeby mieć aktualny kod). Przed wpisaniem `PRODUKCJA` porównaj wypisany adres z panelem:

```powershell
npm.cmd run test:dwoch-kont -- --produkcja
```

Na końcu powinno być „Wynik: wszystkie … sprawdzeń w porządku.”. Przy jakimkolwiek „ŹLE” nie wpuszczaj prawdziwych użytkowników i opisz agentowi nazwy sprawdzeń (bez adresu projektu). Test nie sprawdza ekranów aplikacji ani tego, czy dziennik logowania jest pusty (`PA-22` w `docs/plan.md`).

**Sprawdzenie ręczne poprawek po weryfikacji MVP:**

1. Zmiana hasła: uruchom polecenie wyżej, wpisz `tester_b` i dwa razy zmyślone hasło, potem `TAK`. Uruchom `npm.cmd run dev` i zaloguj się jako `tester_b`: nowe hasło działa, stare pokazuje „Nieprawidłowy nick lub hasło”. Hasło z pliku `.env` przywraca `npm.cmd run dane:startowe`.
2. Nieznany adres: po zalogowaniu wejdź na http://localhost:3000/nie-ma-takiej-strony — „Nie znaleziono strony” po polsku, a „Wróć do aplikacji” prowadzi na ekran powitalny.
3. Zamiennik: wejdź na http://localhost:3000/drink/mai-tai, wybierz „Zamienniki Produktów” — przy syropie migdałowym w wersji bez alkoholu jest „Uwaga: ekstrakt migdałowy może zawierać alkohol…”.
4. Ciasteczko lokalnie: na http://localhost:3000 po zalogowaniu, F12 → „Application” („Aplikacja”) → „Cookies”: przy ciasteczku `sb-…-auth-token` kolumna „Secure” jest pusta i logowanie działa (tak samo na telefonie w sieci domowej, krok 4 sprawdzenia konta).
5. Ciasteczko na podglądzie (zmiany są tam od 29.11.2026): wyloguj się i zaloguj na koncie testowym pod `https://vibe-koktajl.vercel.app` — w tym samym miejscu przy ciasteczku jest znacznik w kolumnie „Secure”.

## Wdrożenie podglądu
Od 28.11.2026 aplikacja działa pod adresem `https://vibe-koktajl.vercel.app` (Vercel, darmowy plan Hobby; serwer we Frankfurcie, ustawiony w `vercel.json`). Korzysta z **deweloperskiej** bazy Supabase, więc obowiązują tylko dane fikcyjne. Adres jest publiczny: każdy, kto go zna, może założyć konto, dlatego go nie udostępniaj.

- **Produkcja:** od 30.11.2026 osobny projekt w Vercel, `https://vibekoktajl-produkcja.vercel.app`, z **produkcyjną** bazą Supabase. Bramkę prawdziwych danych właściciel uznał za zaliczoną 30.11.2026 (z odstępstwami — sekcja „Bezpieczeństwo i dane”) i tego dnia zdecydował, że adres wolno udostępniać. Rejestracja jest otwarta: konto może założyć każdy, kto zna adres.
- **Aktualizacja:** każde wysłanie gałęzi `main` na GitHub wdraża nową wersję w obu projektach, więc także na produkcji.
- **Zmienne w Vercel** („Environment Variables” w menu projektu, tylko „Production”): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (bez przedrostka `NEXT_PUBLIC_`). Wartości wpisuje właściciel; po zmianie trzeba wdrożyć ponownie.
- **Ustawienie konta Vercel:** „Data Preferences” → „Improve models with my data” wyłączone.
- **Nie dodawaj** integracji Supabase proponowanej przez Vercel: aplikacja łączy się z bazą przez zmienne.
- **Gdy adres pokazuje błąd:** sprawdź myślnik w `vibe-koktajl`. Jeśli baza była nieużywana przez tydzień, Supabase mógł ją wstrzymać — wznów projekt w jego panelu.
- Warunki planów i to, co trzeba zdecydować przed prawdziwymi użytkownikami: PA-1 w `docs/plan.md`.

## Dokumentacja
- Brief, prototyp i testy prototypu: docs/brief.md, prototyp/, docs/plan-testu.md, docs/wnioski-z-testow.md
- Wygląd: DESIGN.md (warianty porównawcze: design testy/)
- Specyfikacja i karty funkcji: docs/specyfikacja.md, docs/funkcje/
- Plan techniczny: docs/plan.md
- Raporty weryfikacji: docs/weryfikacja/
- Wnioski z pracy z agentem: `.trail/learnings/` (Trail-code); wpisy sprzed instalacji w sekcji „Wnioski” w docs/plan.md
