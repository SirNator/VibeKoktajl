---
title: "Faza C Bramka: próby dopisania w teście dwóch kont to zwykłe insert i pilnuje tego test"
author: Maciek
date: 2026-11-30
branch: main
cost: { minutes: 19, tokens: 220161 }
id: l-9ee703d6
scope: repo
status: active
replaces: l-2fa51416
src: agent
touches:
  - docs/weryfikacja/Bramka.md
  - README.md
  - docs/plan.md
  - DESIGN.md
  - skrypty/haslo/zmien.ts
  - testy/build/kod-przegladarki.test.ts
  - testy/jednostkowe/repozytorium.test.ts
  - tresci/akceptacja.md
  - tresci/rodzaje.yaml
  - docs/weryfikacja/MVP.md
---

## Decided
Próby dopisania w cudzym imieniu w `skrypty/dwa-konta/sprawdz.ts` to zwykłe `insert`, bo `upsert` na istniejący wiersz dostaje odmowę `42501` także przy zbyt szerokiej regule dodawania (baza sprawdza wtedy regułę zmiany). Rodzaju zapytania pilnuje `testy/baza/dwa-konta.test.ts`, bo próba z kluczem administracyjnym jako drugim kontem tej różnicy nie wykrywa.

## Watch out
Próba zapisu przez `upsert` w `skrypty/dwa-konta/sprawdz.ts` nie dowodzi ochrony przed dopisaniem w cudzym imieniu.
