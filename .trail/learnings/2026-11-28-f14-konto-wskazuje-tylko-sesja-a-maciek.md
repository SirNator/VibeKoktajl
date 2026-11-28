---
title: "F14: konto wskazuje tylko sesja, a dziennik logowania trzeba sprawdzić przed produkcją"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 50, tokens: 435677 }
id: l-44f16b47
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - next.config.ts
  - package-lock.json
  - package.json
  - src/app/api/konto/route.ts
  - src/app/dane/page.tsx
  - src/app/konto/page.tsx
  - src/app/page.tsx
  - src/dane/usuwanie-konta.ts
---

## Decided
Trasa `src/app/api/konto/route.ts` usuwa wyłącznie konto z sesji jedną operacją usługi logowania, bo kaskada w bazie daje „wszystko albo nic”; `przekierowanie` w `src/domena/dostep.ts` jej nie przekierowuje, żeby przeglądarka odróżniała brak sesji od nieudanego usunięcia.

## Tried and ruled out
Przerwania usuwania w połowie nie wywoływano, bo wymagałoby zmian w bazie; test F14-KA5 używa prawdziwej odmowy usługi przez zły klucz.

## Watch out
Według kodu usługi wpis o usunięciu w `auth.audit_log_entries` zawiera nick; na projekcie deweloperskim tabela jest pusta (28.11.2026), a produkcję trzeba sprawdzić osobno (PA-22 w `docs/plan.md`).
