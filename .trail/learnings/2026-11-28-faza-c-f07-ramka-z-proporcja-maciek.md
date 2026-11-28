---
title: "Faza C F07: ramka z proporcją potrzebuje minimalnej wysokości zero, a wygląd sprawdza się na prawdziwych zdjęciach"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 8, tokens: 67190 }
id: l-c5f2bf5b
scope: repo
status: active
replaces: l-5027d2c1
src: agent
touches:
  - src/style/globalne.css
  - testy/komponenty/produkt.test.tsx
  - docs/weryfikacja/K3.md
---

## Decided
`.ramka-zdjecia` w `src/style/globalne.css` ma `min-height: 0`, bo bez tego pionowe zdjęcie na wąskim ekranie rozciągało ją ponad kwadrat z `DESIGN.md`. Gotowe strony konta tymczasowego oglądamy jako zapisane strony bez skryptów, ze stylami ze zbudowanej aplikacji, bo daje to prawdziwe dane i zdjęcia bez wpisywania hasła w przeglądarce.

## Tried and ruled out
Test sprawdzający tylko treść pliku stylów nie wykrył błędu, bo udawana przeglądarka nie układa strony. Strona zapisana bez skryptów pokazuje sam napis o wczytywaniu, dopóki ukrytej części z treścią nie wstawi się na jego miejsce.

## Watch out
Test w `testy/komponenty/produkt.test.tsx` pilnuje tylko obecności linii `min-height: 0`, więc po zmianie stylów ramki trzeba sprawdzić jej wymiary na ekranie przy 320 px.
