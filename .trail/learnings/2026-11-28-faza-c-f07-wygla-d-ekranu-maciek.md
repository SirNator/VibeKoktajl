---
title: "Faza C F07: wygląd ekranu trzeba sprawdzać na prawdziwych zdjęciach, nie tylko po treści stylów"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 1, tokens: 2655 }
id: l-5027d2c1
scope: repo
status: active
src: agent
touches:
  - src/style/globalne.css
  - docs/weryfikacja/K3.md
  - testy/komponenty/produkt.test.tsx
---

## Decided
Gotowe strony zalogowanego konta tymczasowego oglądamy jako zapisane strony bez skryptów, ze stylami ze zbudowanej aplikacji, bo daje to prawdziwe dane i zdjęcia bez wpisywania hasła w przeglądarce.

## Tried and ruled out
Test, który sprawdza w `src/style/globalne.css` tylko zapis `aspect-ratio: 1`, nie wykrył, że `.ramka-zdjecia` przy pionowym zdjęciu i wąskim ekranie nie jest kwadratem. Strona zapisana bez skryptów pokazuje sam napis o wczytywaniu, dopóki ukrytej części z treścią nie wstawi się na jego miejsce.

## Watch out
Ramka z `aspect-ratio` rośnie razem z wysoką zawartością. Dla `.ramka-zdjecia` propozycją jest `min-height: 0`, sprawdzone na próbę przy 320 px i jeszcze niewprowadzone (K3-Z1 w `docs/weryfikacja/K3.md`).
