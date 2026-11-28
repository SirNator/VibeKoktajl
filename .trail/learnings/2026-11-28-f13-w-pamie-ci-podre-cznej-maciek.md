---
title: "F13: w pamięci podręcznej leży tylko jeden samodzielny ekran braku połączenia"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 1, tokens: 67586 }
id: l-e4df48f5
scope: repo
status: active
src: agent
touches:
  - public/sw.js
  - public/offline.html
  - src/style/tokeny.css
  - testy/jednostkowe/pwa.test.ts
---

## Decided
`public/sw.js` zapisuje wyłącznie `public/offline.html`, który ma czcionki i style w środku, bo F13-KA5 zabrania przechowywania danych, a jeden plik łatwo sprawdzić testem. Wersję w `sw.js` wyznacza treść ekranu (`npm run pwa:pliki`).

## Tried and ruled out
Odrzucone przy projektowaniu: osobne zapisywanie czcionek i stylów aplikacji, bo każdy dodatkowy zapisany plik to więcej do pilnowania przy KA5.

## Watch out
Po zmianie `src/style/tokeny.css`, czcionek albo komunikatu o braku sieci trzeba uruchomić `npm run pwa:pliki`, inaczej `testy/jednostkowe/pwa.test.ts` nie przejdzie, bo ekran jest wygenerowaną kopią.
