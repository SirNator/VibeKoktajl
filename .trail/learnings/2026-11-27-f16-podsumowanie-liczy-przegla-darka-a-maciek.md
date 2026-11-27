---
title: "F16: podsumowanie liczy przeglądarka, a funkcja bazy zapisuje tylko, gdy barek się nie zmienił"
author: Maciek
date: 2026-11-27
branch: main
cost: { minutes: 29, tokens: 823076 }
id: l-b407ea69
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - src/dane/barek.ts
  - src/dane/wybor.ts
  - src/dane/zuzycie.ts
  - src/domena/zuzycie.ts
  - src/komponenty/ListaZakupow.tsx
  - src/komponenty/OdejmowanieZBarku.tsx
  - src/komponenty/WybierzDrinka.tsx
  - src/style/globalne.css
---

## Decided
Zmiany liczy `planZuzycia` w `src/domena/zuzycie.ts`, a funkcja `odejmij_z_barku` zapisuje je tylko przy zgodnej dacie wyboru i ilości „przed” (inaczej odrzuca całość) i działa z uprawnieniami wywołującego, bo dzięki temu reguły obliczeń są w jednym miejscu, nieaktualne podsumowanie niczego nie zmienia, a cudzych danych pilnują reguły tabel.

## Tried and ruled out
Przepisanie funkcji `sprawdz_pozycje_barku`, żeby przepuszczała samą zmianę ilości (F03-Z7), odrzucone, bo powieliłoby listy pojemności w kolejnej migracji; zamiast tego wyzwalacz rozdzielono na dodanie i zmianę z warunkiem.

## Watch out
Nowa kolumna, od której zależy jednostka lub pojemność pozycji, musi trafić do warunku `when` wyzwalacza `pozycje_barku_sprawdz_zmiane` w `supabase/migrations/20261127180000_odejmowanie_z_barku.sql`, inaczej baza nie sprawdzi jej zmiany.
