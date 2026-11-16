# F00 · Fundament i zabezpieczenia
**Status:** do zrobienia · **Priorytet:** MVP-1 · **Złożoność:** wysoka → poziom Wysoki — tworzy szkielet, konfigurację kluczy, reguły dostępu i dane startowe, na których opierają się wszystkie karty
**Zależy od:** Faza A (`docs/plan.md`) · **Źródło:** specyfikacja sekcje 7, 8, 13

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Konto, Profil, Pozycja w barku), sekcja 7 (zasady dla agenta), sekcja 8 · DESIGN.md: cały · prototyp: `prototyp/index.html` (style w bloku `<style>` jako wzór wartości)

## Cel
Projekt da się uruchomić lokalnie, ma bezpiecznie skonfigurowane klucze, style z `DESIGN.md`, dane startowe na kontach fikcyjnych i testy uruchamiane jednym poleceniem.

## Zachowanie
1. Szkielet aplikacji według planu z Fazy A, z pustym ekranem startowym w stylu `DESIGN.md` (czarne tło, fonty, kolory jako zmienne).
2. `.env.example` z nazwami zmiennych (adres projektu Supabase, klucz publiczny, klucz z pełnymi uprawnieniami tylko dla skryptów i serwera) bez wartości; `.gitignore` uzupełniony o `!.env.example`.
3. `.claude/settings.json` z regułami „deny” blokującymi odczyt `.env` i `.env.*` (poza `.env.example`); składnia według aktualnej dokumentacji Claude Code.
4. Połączenie z deweloperskim projektem Supabase (region UE, utworzony przez właściciela); reguły dostępu (Row Level Security) włączone domyślnie dla tabel z danymi użytkowników.
5. Dane startowe ładowane jednym poleceniem: konta „tester_a” i „tester_b” z wymyślonymi imionami, hasłami testowymi zapisanymi w `.env.example` jako opis (bez prawdziwych haseł) i kilkoma pozycjami barku; tymczasowe 3–5 produktów i 2 przepisy, dopóki F03/F04 nie wgrają treści.
6. Testy uruchamiane jednym poleceniem; atrapa dla pobierania danych z zewnętrznych baz produktów (używana przez F03).
7. Sekcja „Jak uruchomić lokalnie” w `README.md`.

## Dane
Tworzy strukturę wszystkich encji z sekcji 6 (według planu), bez treści produkcyjnych. Zapis do tabel treści (Produkt, Rodzaj składnika, Przepis, Okazja) tylko kluczem z pełnymi uprawnieniami (N2).

## Kryteria akceptacji
- F00-KA1 [ręcznie]: Gdy właściciel wykona kroki z „Jak uruchomić lokalnie”, to aplikacja otwiera się w przeglądarce z czarnym tłem i fontami z `DESIGN.md`.
- F00-KA2 [test]: Gdy `git status` po utworzeniu `.env`, to `.env` nie jest widoczny do commita, a `.env.example` jest.
- F00-KA3 [ręcznie]: Gdy agent spróbuje odczytać `.env`, to narzędzie odmawia.
- F00-KA4 [test]: Gdy uruchomię ładowanie danych startowych dwa razy, to istnieją dokładnie dwa konta testowe i ich barki bez duplikatów.
- F00-KA5 [test]: Gdy zapytam bazę o tabele z danymi użytkowników bez zalogowania, to dostaję pusty wynik albo odmowę (reguły dostępu włączone).
- F00-KA6 [test]: Gdy przeszukam zbudowany kod aplikacji dla przeglądarki, to nie ma w nim klucza z pełnymi uprawnieniami (N3).

## Przypadki brzegowe i błędy
- Brak `.env` lub pusta zmienna: aplikacja przy starcie pokazuje komunikat, której zmiennej brakuje (nazwa, nie wartość), i nie łączy się z bazą.
- Błędne klucze: komunikat „Nie można połączyć się z bazą danych”, bez szczegółów klucza.

## Ochrona danych
P1. Tylko konta fikcyjne. Agent nie dostaje kluczy produkcyjnych ani połączenia z bazą produkcyjną. Klucz z pełnymi uprawnieniami nigdy w kodzie przeglądarki.

## Poza zakresem tej karty
Ekrany i logika funkcji F01–F16; import prawdziwych treści (F03, F04); konfiguracja produkcji.

## Jak sprawdzić ręcznie
1. Skopiuj `.env.example` do `.env`, wpisz klucze deweloperskie z panelu Supabase.
2. Uruchom polecenie danych startowych, potem aplikację — widzisz czarny ekran startowy.
3. W panelu Supabase sprawdź, że są konta „tester_a” i „tester_b” i że tabele mają włączone RLS.
