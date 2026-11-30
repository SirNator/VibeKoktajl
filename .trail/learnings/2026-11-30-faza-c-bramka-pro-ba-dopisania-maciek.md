---
title: "Faza C Bramka: próba dopisania w cudzym imieniu musi być zwykłym dodaniem"
author: Maciek
date: 2026-11-30
branch: main
cost: { minutes: 1, tokens: 2159 }
id: l-2fa51416
scope: repo
status: active
src: agent
touches:
  - skrypty/dwa-konta/sprawdz.ts
  - testy/baza/tester-a-i-b.test.ts
---

## Watch out
`upsert` na istniejący wiersz kończy się odmową `42501` także przy zbyt szerokiej regule dodawania, bo baza sprawdza wtedy regułę zmiany. Dlatego ta próba w `skrypty/dwa-konta/sprawdz.ts` nie dowodzi reguły dodawania; dowodzi jej zwykłe `insert`, jak w `testy/baza/tester-a-i-b.test.ts`.
