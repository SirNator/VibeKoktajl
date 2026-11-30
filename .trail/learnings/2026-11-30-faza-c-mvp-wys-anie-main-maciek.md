---
title: "Faza C MVP: wysłanie main wdraża teraz podgląd i produkcję"
author: Maciek
date: 2026-11-30
branch: main
cost: { minutes: 150, tokens: 1822575 }
id: l-e1e85414
scope: repo
status: active
replaces: l-3a930db9
src: agent
touches:
  - docs/plan.md
  - README.md
  - vercel.json
---

## Decided
Produkcja to osobny projekt w Vercel z produkcyjną bazą, a `vibe-koktajl` zostaje podglądem na danych fikcyjnych, żeby dało się go sprawdzać bez dostępu agenta do produkcji; polecenia produkcyjne uruchamia właściciel z osobnej kopii projektu (D-A7 w `docs/plan.md`).

## Watch out
Każde wysłanie `main` wdraża oba adresy, więc zgoda na wysłanie to zgoda na zmianę na produkcji. Przed `npm ci` zatrzymaj `npm run dev`, bo trzyma plik pakietu i instalacja przerywa się w połowie.
