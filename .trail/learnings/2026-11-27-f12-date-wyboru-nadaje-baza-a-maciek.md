---
title: "F12: datę wyboru nadaje baza, a po zapisie odświeżamy zapamiętane ekrany"
author: Maciek
date: 2026-11-27
branch: main
cost: { minutes: 19, tokens: 216905 }
id: l-e8850129
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - src/app/wybor/loading.tsx
  - src/app/wybor/page.tsx
  - src/dane/drink.ts
  - src/dane/wybor.ts
  - src/domena/braki.ts
  - src/domena/dostep.ts
  - src/domena/drink.ts
  - src/domena/zakupy.ts
---

## Decided
`zapiszWybor` w `src/dane/wybor.ts` wysyła datę jako tekst „now”, bo baza zamienia go na chwilę zapisu: nie trzeba migracji ani polegać na zegarze urządzenia. `src/komponenty/WybierzDrinka.tsx` po zapisie wywołuje też `router.refresh`, żeby starszy wpis listy w historii przeglądarki nie pokazał poprzedniego wyboru.

## Watch out
Zapis wyboru zmienia tylko wysłane kolumny, dlatego `odjeto_z_barku` trzeba wysyłać jawnie jako „nie”; inaczej po F16 nowy wybór odziedziczy „tak”.
