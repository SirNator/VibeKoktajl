---
title: "Faza C MVP: zmiana hasła nie odbiera od razu dostępu staremu logowaniu"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 1, tokens: 3382 }
id: l-6ac0b9df
scope: repo
status: active
src: agent
touches:
  - skrypty/haslo/zmien.ts
  - testy/baza/zmiana-hasla.test.ts
  - README.md
---

## Watch out
`getUser` i odświeżanie odrzucają starą sesję od razu, więc test tylko na nich (`testy/baza/zmiana-hasla.test.ts`) nie pokazuje, że zapytania do bazy nadal przechodzą. Po zmianie hasła przez `zmienHaslo` w `skrypty/haslo/zmien.ts` baza przyjmuje wcześniej wydany żeton dostępu aż do jego wygaśnięcia (3600 s na projekcie deweloperskim, sprawdzone 28.11.2026), bo wygaśnięcie jest częścią żetonu.
