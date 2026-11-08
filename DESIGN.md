# DESIGN.md — VibeKoktajl

Wersja 1 — kierunek przyjęty na etapie prototypu, do dalszego rozwijania.

Charakter: ciemny, elegancki, „luksusowy bar hotelowy”. Spokojne, ciepłe złoto na głębokiej czerni. Dużo oddechu, mało ozdób.

## Kolory
| Rola | Wartość |
|---|---|
| Tło | `#0f0e0d` |
| Powierzchnia (karty) | `#1a1816` |
| Powierzchnia podniesiona | `#25221f` |
| Obramowanie | `#3a3530` |
| Główny / akcent (złoto) | `#d4ac56` |
| Akcent – hover | `#e6c176` |
| Tekst na akcencie | `#1a1306` |
| Tekst podstawowy | `#f3ede2` |
| Tekst pomocniczy | `#b8ae9e` |
| Sukces | `#7fcf9a` |
| Ostrzeżenie (brakuje składnika) | `#f0a95b` |
| Błąd | `#ff8a80` |

Kontrasty: tekst podstawowy i pomocniczy na tle/kartach ≥ 7:1 / ≥ 4.5:1 (AA).

## Typografia
- Nagłówki: `Georgia, "Times New Roman", serif`.
- Tekst: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Rozmiary: tekst 16 px; mały 14 px; H3 20 px; H2 26 px; H1 34 px. Interlinia 1.5.

## Odstępy i kształt
- Skala odstępów: 4, 8, 12, 16, 24, 32, 48 px.
- Promienie: 10 px (pola, przyciski), 16 px (karty), 999 px (chipy).
- Cienie: `0 8px 24px rgba(0,0,0,.45)` na kartach.

## Komponenty
- **Przycisk główny:** złote tło, ciemny tekst, min. 44×44 px, jedna akcja główna na ekranie. **Drugorzędny:** obrys złoty, przezroczyste tło.
- **Chip (wybór):** obrys, po wyborze złote tło. Min. 44 px wysokości.
- **Pola / listy rozwijane:** powierzchnia podniesiona, obramowanie, focus = złoty obrys 2 px.
- **Karta drinka:** „zdjęcie” (gradient + sylwetka szklanki), nazwa, opis, podanie, znaczniki składników (brakujące w kolorze ostrzeżenia).
- **Nawigacja:** pasek kroków (Barek → Okazja → Propozycje → Drink).
- **Stany:** hover jaśniejszy, focus widoczny obrys, disabled przygaszony z `not-allowed`.

## Ton komunikatów
Uprzejmy, rzeczowy, po polsku, na „Ty”. Krótko. Przykład: „Brakuje Ci 2 składników”.
