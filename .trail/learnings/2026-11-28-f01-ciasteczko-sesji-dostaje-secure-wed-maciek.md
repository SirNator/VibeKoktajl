---
title: "F01: ciasteczko sesji dostaje „Secure” według protokołu połączenia, nie trybu budowania"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 19, tokens: 351091 }
id: l-6d19bd6e
scope: repo
status: active
src: agent
touches:
  - src/domena/ciasteczka.ts
  - src/dane/przegladarka.ts
  - src/dane/serwer.ts
  - src/proxy.ts
  - testy/baza/usuwanie-konta.test.ts
  - testy/jednostkowe/ciasteczka.test.ts
  - testy/komponenty/ciasteczko-https.test.tsx
  - testy/komponenty/ciasteczko-http.test.tsx
  - testy/komponenty/ciasteczko-pomoc.ts
  - skrypty/polaczenie.ts
---

## Decided
`ustawieniaCiasteczek` w `src/domena/ciasteczka.ts` włącza „Secure” tylko dla `https` (przeglądarka patrzy na adres strony, `src/dane/serwer.ts` i `src/proxy.ts` na `x-forwarded-proto`), bo logowanie po `http://` w sieci domowej i na `localhost` musi działać.

## Tried and ruled out
Rozpoznawanie po `NODE_ENV` odrzucone, bo `npm run start` w sieci domowej to też wersja produkcyjna.

## Watch out
`klientSerwera` czyta teraz także `headers`, więc test udający `next/headers` musi je dostarczać.
