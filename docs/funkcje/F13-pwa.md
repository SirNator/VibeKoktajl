# F13 · Instalacja jako PWA
**Status:** do zrobienia · **Priorytet:** MVP-2 · **Złożoność:** średnia → poziom Średni — konfiguracja instalacji, ikon i komunikatu o braku sieci; bez danych osobowych
**Zależy od:** F00 · **Źródło:** DEC-3, DEC-6, A10

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 8, sekcja 9 (brak połączenia, propozycje do DESIGN.md: ikona i ekran startowy) · DESIGN.md: kolory, ikona kieliszka z ekranu powitalnego · docs/plan.md: F13

## Cel
Użytkownik dodaje VibeKoktajl do ekranu głównego telefonu i uruchamia go jak aplikację; bez internetu widzi jasny komunikat.

## Zachowanie
1. Aplikacja spełnia warunki instalacji PWA w Chrome (Android) i Safari (iPhone, „Dodaj do ekranu początkowego”).
2. Nazwa „VibeKoktajl”, ikona: biały kieliszek na czarnym tle (w rozmiarach wymaganych przez systemy), ekran startowy czarny.
3. Uruchomiona z ikony: bez paska adresu, w orientacji pionowej na telefonie.
4. Bez sieci: ekran „Brak połączenia z internetem. VibeKoktajl działa online.” z przyciskiem „Spróbuj ponownie”; aplikacja nie zapisuje danych offline.

## Dane
Nie dotyczy danych w bazie.

## Kryteria akceptacji
- F13-KA1 [test]: Gdy sprawdzę aplikację narzędziem audytu PWA w przeglądarce, to kryteria instalowalności są spełnione.
- F13-KA2 [ręcznie]: Gdy na Androidzie wybiorę „Zainstaluj aplikację”, to na ekranie głównym jest ikona VibeKoktajl, a po uruchomieniu nie ma paska adresu.
- F13-KA3 [ręcznie]: Gdy na iPhonie dodam stronę do ekranu początkowego, to ikona i nazwa są poprawne.
- F13-KA4 [ręcznie]: Gdy włączę tryb samolotowy i otworzę aplikację z ikony, to widzę komunikat o braku połączenia, a po wyłączeniu trybu i „Spróbuj ponownie” — swój barek.
- F13-KA5 [test]: Gdy aplikacja jest offline, to w pamięci podręcznej przeglądarki nie ma zapisanych odpowiedzi z danymi barku ani profilu.

## Przypadki brzegowe i błędy
- Nowa wersja aplikacji: po ponownym uruchomieniu użytkownik dostaje nową wersję (bez starych plików w pamięci podręcznej).
- Sesja wygasła: po uruchomieniu z ikony — E0.

## Ochrona danych
P1 — dane użytkownika nie są przechowywane w pamięci podręcznej PWA (F13-KA5).

## Poza zakresem tej karty
Tryb offline, powiadomienia push.

## Jak sprawdzić ręcznie
1. Zainstaluj na Androidzie i iPhonie, uruchom z ikony.
2. Włącz tryb samolotowy i otwórz aplikację.
