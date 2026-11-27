---
title: "Faza C F08: okazję wybierają tylko początki słów, nigdy odwrotnie"
author: Maciek
date: 2026-11-27
branch: main
cost: { minutes: 41, tokens: 744774 }
id: l-e2c2d676
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - docs/weryfikacja/K2.md
  - src/domena/dobor.ts
  - testy/jednostkowe/dobor.test.ts
  - tresci/akceptacja.md
  - tresci/okazje.yaml
  - docs/funkcje/F09-propozycje.md
  - src/domena/braki.ts
  - src/domena/drink.ts
---

## Decided
`pasujeWyraz` w `src/domena/dobor.ts` dopasowuje tylko słowo z opisu zaczynające się od słowa kluczowego, a „=słowo” w `tresci/okazje.yaml` liczy się tylko w całości (PA-17), bo zwykłe słowa w opisie nie mogą zawężać listy do przypadkowej okazji.

## Tried and ruled out
Dopasowanie także w drugą stronę, bo „przy” wybierało „przyjaci…”; zwykłe słowo kluczowe „świąt”, bo łapałoby „światło”.

## Watch out
Przy nowym słowie kluczowym sprawdź, czy nie zaczyna zwykłych słów, i wgraj je importem.
