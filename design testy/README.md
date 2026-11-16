# Testy designu — 3 warianty prototypu VibeKoktajl

Każdy plik to ten sam prototyp co `prototyp/index.html` (wersja v7). Logika, ekrany i dane są identyczne. Różni się tylko warstwa wizualna, zbudowana na podstawie jednego pliku DESIGN.
Oryginalne pliki DESIGN leżą obok, bez zmian.

| Plik | Źródło stylu | Charakter |
|---|---|---|
| `prototyp-bugatti.html` | `DESIGN-bugatti.md` | czysta czerń, monochrom, nagłówki WERSALIKAMI z szerokim odstępem liter, szeryfowy tekst, przyciski-pigułki z obrysem, ostre karty, bez pogrubień |
| `prototyp-binance.html` | `DESIGN-binance.md` | grafitowa czerń, jeden żółty akcent na przyciskach głównych, Inter, zaokrąglone karty (12 px), jasna stopka |
| `prototyp-lamborghini.html` | `DESIGN-lamborghini.md` | czysta czerń, złoty prostokątny przycisk główny, ogromne nagłówki WERSALIKAMI, zero zaokrągleń, przyciski-duchy z 50% przezroczystością |

Otwórz plik dwukrotnym kliknięciem. Mapa ekranów jest pod `#mapa`, np. `prototyp-bugatti.html#mapa`.

## Fonty
Firmowe fonty z plików DESIGN nie są publicznie dostępne. Użyłem zamienników wskazanych w plikach, ładowanych z Google Fonts:
- Bugatti: Saira Condensed, Cormorant Garamond, JetBrains Mono.
- Binance: Inter, IBM Plex Sans.
- Lamborghini: Roboto.

Bez internetu włączają się fonty systemowe z listy zastępczej. Prototyp działa, ale wygląda mniej „markowo”.

## Gdzie dopowiedziałem design (pliki tego nie określały)
**Wszystkie warianty**
- Stany „mam / za mało / brakuje” w składnikach, komunikaty błędów, licznik osób, pasek stanu butelki i chmurka z komunikatem. Żaden plik nie opisuje takich elementów aplikacji. Dobrałem je z tokenów danego pliku.

**Bugatti**
- Brak koloru błędu: użyłem `#ff8a80`.
- Plik zakazuje wypełnionych przycisków. Przycisk główny ma więc biały obrys, a drugorzędny szary obrys i szary tekst.
- Wybrany „chip” (okazja, moc) ma białe wypełnienie. Bez tego zaznaczenie byłoby niewidoczne.

**Binance**
- Plik zakazuje używania zieleni i czerwieni „giełdowych” do zwykłych stanów sukcesu i błędu.
  - Dla „masz” użyłem turkusu `#2dbdb6`, który w pliku jest akcentem tylko jednego produktu.
  - Ostrzeżenie `#ff9f43` i błąd `#ff7b72` dobrałem sam.
- Żółty jest tylko na przyciskach głównych, nazwie aplikacji i linkach. Wybrany chip ma żółtą ramkę, a nie wypełnienie.

**Lamborghini**
- Brak kolorów sukcesu i błędu.
  - Dla „masz” użyłem Cyan Pulse `#29ABE2`, opisanego jako kolor informacji zwrotnej.
  - Dla „brakuje” użyłem Gold Text `#FFCE3E`, dozwolonego w pliku dla wyróżnionych etykiet.
  - Błąd `#ff6b6b` dobrałem sam.
- Plik jest niespójny co do koloru tekstu podstawowego: w sekcji kolorów biały, w „Quick Reference” szary Ash. Przyjąłem biały, a Ash dla tekstów pomocniczych.
- Duży przycisk „Dodaj do barku” to wariant „White Filled” z pliku, przeznaczony na akcje, gdzie złoto nie pasuje.

## Problemy z wytycznymi (zastosowane zgodnie z plikiem, do decyzji)
| Wariant | Problem | Propozycja poprawki |
|---|---|---|
| Binance | Tekst podstawowy ma 14 px, poniżej przyjętego minimum 16 px. | Tekst 16 px, etykiety 14 px. |
| Binance | Szary tekst pomocniczy `#707a8a` na kartach `#1e2329` ma kontrast ok. 3,6:1. Poniżej WCAG AA (4,5:1), etykiety są słabo czytelne. | Użyć `#929aa5` (muted-strong z pliku). |
| Binance | Przyciski mają 40 px wysokości, poniżej minimum 44 px. | Wysokość 44 px. |
| Binance | Obwódka fokusu z 50% przezroczystością jest słabo widoczna przy obsłudze klawiaturą. | Pełny kolor `#3b82f6`. |
| Lamborghini | Szary tekst pomocniczy `#7D7D7D` na kartach `#202020` ma kontrast ok. 4:1, poniżej AA. | Użyć Steel `#969696` lub Smoke `#F5F5F5`. |
| Lamborghini | Znaczniki (białe 10 px na `#969696`) mają kontrast ok. 3:1 i bardzo mały tekst. | Ciemny tekst `#202020` na `#969696` i min. 12 px. |
| Lamborghini | Przyciski drugorzędne mają przezroczystość 50%. Wyglądają na wyłączone, więc wyłączone musiały dostać 20%. | Pełna nieprzezroczystość z cienką ramką. |
| Lamborghini | Nagłówki do 80 px wersalikami zajmują na telefonie większość ekranu. | Na telefonie maks. 40 px. |
| Bugatti | Brak pogrubień i szeryfowy, cienki tekst 16 px (Cormorant) czyta się słabiej w listach składników. | Tekst 17–18 px albo bardziej czytelny szeryf, np. EB Garamond. |
| Bugatti | Przycisk główny i drugorzędny różnią się tylko kolorem obrysu. Hierarchia akcji jest słaba. | Zostawić, jeśli test ma sprawdzić odbiór minimalizmu, albo wypełnić przycisk główny. |

## Uwaga o marce
Warianty używają tylko kolorów, typografii i kształtów z plików DESIGN. Nie ma w nich logotypów ani nazw tych firm, a w tytule karty przeglądarki jest „test designu 1/2/3”. Same nazwy plików wskazują źródło, żeby było wiadomo, który jest który.
