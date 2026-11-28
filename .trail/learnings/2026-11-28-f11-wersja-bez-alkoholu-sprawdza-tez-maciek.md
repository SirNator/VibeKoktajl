---
title: "F11: wersja bez alkoholu sprawdza też moc produktu, nie tylko oznaczenie rodzaju"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 39, tokens: 739303 }
id: l-58c3ebad
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - src/dane/dobor.ts
  - src/dane/drink.ts
  - src/domena/braki.ts
  - src/domena/dopasowanie.ts
  - src/domena/drink.ts
  - src/domena/zakupy.ts
  - src/domena/zapis-wersji.ts
  - src/komponenty/DopasowanieSmaku.tsx
---

## Decided
Dopasowanie zmienia tylko listę składników (`dopasujDrink` w `src/domena/dopasowanie.ts`), z której liczą się braki, lista zakupów i `planZuzycia`, bo dzięki temu reguły obliczeń z F10, F12 i F16 zostały bez zmian; nowy ekran liczący ilości drinka użytkownika musi jej użyć.

## Tried and ruled out
Samo pole „alkohol” rodzaju nie wystarcza, bo Angostura ma „nie”, a produkt 44,7%; zamiast zmieniać treści (to pole wybiera też bazy w F08) `maAlkohol` w `src/dane/drink.ts` patrzy także na moc polecanych produktów.

## Watch out
Składnik z alkoholem bez polecanego produktu i z oznaczeniem „nie” zostałby w wersji bez alkoholu, więc nowe treści trzeba pod tym kątem sprawdzać.
