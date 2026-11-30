# DESIGN.md — VibeKoktajl

Wersja 2 — kierunek wybrany po testach designu (wariant 1 z folderu `design testy`).
Źródło: `design testy/DESIGN-bugatti.md` (kolory, typografia, kształty), z poprawkami czytelności opisanymi niżej.
Wersja 1 (ciemny ze złotym akcentem) jest w historii gita.
Poprawki z 16.11.2026 (DEC-22): etykiety, znaczniki i nawigacja mają 14 px zamiast 11–12 px; fonty są serwowane z własnej domeny aplikacji, nie z serwerów Google.
Poprawki z 26.11.2026 (F01, za zgodą właściciela): dopisany wygląd logowania i rejestracji; doprecyzowana nawigacja na ekranie powitalnym.
Poprawka z 26.11.2026 (wybór właściciela, PA-2, DEC-25): zamiast gradientu z sylwetką szklanki — fotorealistyczne obrazy drinków z Gemini (wcześniejszy wybór ilustracji zastąpiony).
Poprawka z 28.11.2026 (F07, wybór właściciela, DEC-22): ramka zdjęć produktów (wariant ciemny) i grafika zastępcza według kategorii.
Poprawka z 28.11.2026 (F13, wybór właściciela, DEC-22): ikona aplikacji, ekran startowy i ekran „Brak połączenia”.

Charakter: surowy, monochromatyczny luksus. Czysta czerń, biały tekst, nagłówki WERSALIKAMI z szerokim odstępem liter, brak ozdobników. Jedynym kolorem są „zdjęcia” drinków i stany składników (mam / brakuje).

## Kolory
| Rola | Token | Wartość |
|---|---|---|
| Tło strony | `--bg` | `#000000` |
| Powierzchnia (karty) | `--surface` | `#141414` |
| Powierzchnia podniesiona | `--surface2` | `#1f1f1f` |
| Linia podziału | `--border` | `#262626` |
| Linia mocniejsza (pola, przyciski drugorzędne) | `--border-strong` | `#3a3a3a` |
| Główny (przyciski, nagłówki) | `--gold`* / `--text` | `#ffffff` |
| Tekst na białym | `--on-gold` | `#000000` |
| Tekst podstawowy | `--body` | `#cccccc` |
| Tekst wzmocniony | `--body-strong` | `#e6e6e6` |
| Tekst pomocniczy | `--muted` | `#999999` |
| Link w tekście | `--link` | `#c3d9f3` |
| Sukces („masz”) | `--ok` | `#5fa657` |
| Ostrzeżenie („brakuje”, „za mało”) | `--warn` | `#d4a017` |
| Błąd walidacji | `--err` | `#ff8a80` (dopowiedziany — brak w źródle) |

\* Nazwa zmiennej `--gold` została z wersji 1; w tym designie oznacza kolor główny (biel).

Kontrast: tekst podstawowy `#cccccc` i pomocniczy `#999999` na `#141414` spełniają WCAG AA.

## Typografia
Trzy rodziny, każda ma swoją rolę i się nie mieszają:
- **Nagłówki i nazwa aplikacji:** `"Saira Condensed", -apple-system, "Segoe UI", Roboto, sans-serif` — WERSALIKI, odstęp liter 1–6 px.
- **Tekst:** `"EB Garamond", Garamond, "Times New Roman", serif` — zwykła pisownia, bez odstępu liter.
- **Przyciski, etykiety pól, znaczniki, nawigacja, stopka:** `"JetBrains Mono", ui-monospace, "Cascadia Mono", monospace` — WERSALIKI, odstęp liter 2–2,5 px.

Fonty (Saira Condensed, EB Garamond, JetBrains Mono; licencja SIL Open Font License) są serwowane z własnej domeny aplikacji, a przeglądarka użytkownika nie łączy się z serwerami Google; gdy font się nie wczyta, działa font zastępczy z listy.

| Rola | Rozmiar | Odstęp liter |
|---|---|---|
| Nazwa aplikacji na ekranie powitalnym | 48 px | 3 px |
| H1 | 32 px | 2 px |
| H2 (sekcje formularza) | 24 px | 1,5 px |
| H3 | 20 px | 1 px |
| Nazwa w nagłówku strony | 14 px | 6 px |
| Tekst | 18 px | 0 |
| Tekst mały | 16 px | 0 |
| Przyciski | 14 px | 2,5 px |
| Nawigacja | 14 px | 2 px |
| Etykiety pól, znaczniki | 14 px | 2 px |

Bez pogrubień — wszystko w grubości 400. Wyróżnienie daje rozmiar, wersaliki, odstęp liter i kolor (biały zamiast `#cccccc`).

## Odstępy i kształt
- Skala odstępów: 4, 8, 12, 16, 24, 40, 64 px. Wnętrze kart 24 px, odstęp między elementami w karcie 24 px, między kartami w siatce 40 px.
- Zaokrąglenia: **0 px** dla kart, pól, „zdjęć”, pasków stanu i komunikatów. **Pigułka (9999 px)** tylko dla przycisków, chipów i zakładek nawigacji.
- Bez cieni i gradientów w interfejsie. Głębia tylko przez `--surface` / `--surface2` i linie `--border`.

## Komponenty
- **Przycisk główny:** białe tło, czarny tekst, kształt pigułki, min. 44 px wysokości. Jeden na ekranie.
- **Przycisk drugorzędny:** przezroczysty, obrys `--border-strong`, tekst `--muted`; po najechaniu biały obrys i tekst.
- **Przycisk nieodwracalnego działania** (np. „Usuń na zawsze”): jak drugorzędny, ale z obrysem w kolorze błędu (`--err`) i białym tekstem.
- **Duży przycisk „Dodaj do barku”:** pełna szerokość, min. 64 px, przezroczysty z białym obrysem.
- **Chip (wybór):** pigułka z obrysem; zaznaczony — białe tło, czarny tekst.
- **Pola formularza i listy rozwijane:** bez ramki, tylko linia na dole (`--border-strong`); przy fokusie linia biała.
- **Karta:** `--surface`, obramowanie 1 px `--border`, 0 px zaokrąglenia.
- **Znaczniki składników:** sam tekst (mono, wersaliki, 14 px), bez tła i ramki; kolor wg stanu: `--ok`, `--warn` lub biały.
- **Komunikat (banner):** przezroczysty, ramka `--border`, lewa krawędź 2 px w kolorze stanu.
- **Licznik osób:** okrągłe przyciski „−” / „+” 44 px i wartość w foncie nagłówków 20 px.
- **Nawigacja:** zakładki-pigułki z obrysem; aktywna ma biały obrys i tekst. Zakładki są ukryte na ekranie powitalnym; przycisk „Konto” w nagłówku jest na każdym ekranie poza logowaniem (specyfikacja, sekcja 5). Po podaniu imienia w nagłówku „CZEŚĆ, {IMIĘ}!”.
- **Ekran powitalny:** wyśrodkowana karta (max 520 px): ikona kieliszka (biała linia, zielona kropla), nazwa aplikacji 48 px (przy szerokości do 400 px: 40 px, bo większa nie mieści się na wąskim telefonie), jedno zdanie, pole imienia i przycisk główny.
- **Logowanie i rejestracja:** karta jak na ekranie powitalnym, dwie zakładki-pigułki, pola z linią na dole, błąd pod polem w kolorze błędu (`--err`), jeden przycisk główny.
- **„Zdjęcia” drinków:** fotorealistyczne obrazy w jednym stylu — czarne tło, poświata w kolorze drinka, czarny granitowy blat z odbiciem, kryształ szlifowany w romby (kubki metalowe bez wzoru); proporcje 4:3, 0 px zaokrąglenia — jedyny element z kolorem. Opis stylu (wzorzec zaakceptowany 26.11.2026): `docs/wzor-grafik/prompt-gemini.md`; pliki: `tresci/zdjecia/przepisy/`. Cienie i poświata na obrazach nie podlegają zasadzie „bez cieni i gradientów w interfejsie”.
- **Zdjęcia produktów:** ciemny kwadrat `--surface2` o boku najwyżej 320 px, linia 1 px `--border`, 0 px zaokrąglenia, margines wewnętrzny 16 px. Zdjęcie w całości (bez przycinania), przygaszone do 90% jasności, żeby białe tło nie raziło na czerni. Miniatury przy składnikach drinka (64 px, bez linii i marginesu) są przygaszone tak samo.
- **Produkt bez zdjęcia:** w tym samym miejscu biała sylwetka z linii, bez napisu, według kategorii: butelka mocnego alkoholu, butelka wina, butelka piwa, a dla „inne” słoik. Czytnik ekranu czyta „Brak zdjęcia produktu”. Dotyczy dużego zdjęcia i miniatur; drink bez obrazu ma ikonę kieliszka.
- **Stopka „Prototyp — dane fikcyjne”:** mono 11 px, wersaliki, na czarnym tle.
- **Ikona aplikacji:** kieliszek z ekranu powitalnego (biała linia, zielona kropla) na czarnym tle, bez napisu. Linie trochę grubsze, żeby były widoczne w małym rozmiarze. Margines taki, żeby telefon nie obciął kieliszka przy przycinaniu do koła.
- **Ekran startowy:** czarny, z kieliszkiem pośrodku. Na Androidzie układ ustawia sam telefon i może dodać nazwę aplikacji.
- **Ekran „Brak połączenia”:** karta jak na ekranie powitalnym: ikona kieliszka, tekst „Brak połączenia z internetem. VibeKoktajl działa online.” i przycisk główny „Spróbuj ponownie”. Bez nagłówka i zakładek.

## Odstępstwa od źródła (świadome)
- Tekst 18 px i EB Garamond zamiast Cormorant Garamond 16 px — czytelność list składników.
- Przycisk główny wypełniony bielą — źródło każe zostawić go przezroczystym, ale wtedy nie odróżniał się od drugorzędnego.
- Wybrany chip wypełniony bielą — inaczej zaznaczenie byłoby niewidoczne.
- Kolor błędu `#ff8a80` — źródło nie ma koloru błędu.
- Etykiety, znaczniki i nawigacja 14 px zamiast 11–12 px — czytelność dla użytkowników 30–50 lat i zgodność ze specyfikacją §9 (DEC-22).

## Ton komunikatów
Uprzejmy, rzeczowy, po polsku, na „Ty”. Krótko. Przykład: „Brakuje Ci 2 składników”.
