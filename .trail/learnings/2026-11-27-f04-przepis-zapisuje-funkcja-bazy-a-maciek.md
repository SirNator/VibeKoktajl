---
title: "F04: przepis zapisuje funkcja bazy, a obraz ma w adresie skrót pliku"
author: Maciek
date: 2026-11-27
branch: main
cost: { minutes: 20, tokens: 423267 }
id: l-13edee2b
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - skrypty/import.ts
  - skrypty/import/magazyn-przepisow-supabase.ts
  - skrypty/import/magazyn-przepisow.ts
  - skrypty/import/magazyn-supabase.ts
  - skrypty/import/wykonaj-przepisy.ts
  - skrypty/import/wykonaj.ts
  - skrypty/tresci/czytaj.ts
  - src/domena/import-przepisow.ts
---

## Decided
Przepis ze składnikami i okazjami zapisuje funkcja `zapisz_przepis` (`supabase/migrations/20261127120000_import_przepisow.sql`), bo przy osobnych zapisach przerwane połączenie mogłoby zostawić przepis bez składników, wyglądający jak drink bez braków. Adres obrazu zawiera skrót pliku (`src/domena/zdjecia-przepisow.ts`), bo dzięki temu import wykrywa wymianę obrazu bez nowej kolumny w bazie.

## Watch out
`zapisz_przepis` wymienia kolumny przepisu po nazwie, więc nowa kolumna w `przepisy` wymaga także nowej migracji tej funkcji, inaczej import jej nie zapisze.
