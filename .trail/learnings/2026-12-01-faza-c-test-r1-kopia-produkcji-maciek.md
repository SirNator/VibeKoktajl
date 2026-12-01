---
title: "Faza C test R1: kopia produkcji idzie przez połączony projekt i wymaga Dockera"
author: Maciek
date: 2026-12-01
branch: main
cost: { minutes: 8, tokens: 387149 }
id: l-c1bcb6b2
scope: repo
status: active
src: agent
touches:
  - docs/plan.md
  - docs/test-r1.md
  - README.md
  - docs/plan-testu.md
  - docs/specyfikacja.md
  - docs/wnioski-z-testow.md
  - src/komponenty/ZbieraneDane.tsx
---

## Decided
W `docs/test-r1.md` kopia bazy produkcyjnej to `supabase db dump --remote` po `supabase link`, a na koniec `supabase logout`, żeby hasło bazy nie trafiło do historii poleceń. Kopię uruchamia wyłącznie właściciel w osobnej kopii projektu.

## Tried and ruled out
Adres połączenia z hasłem wpisany w poleceniu: hasło zostałoby w historii terminala.

## Watch out
Inaczej niż `db push --remote`, `db dump` potrzebuje Docker Desktop, a jego `--dry-run` wypisuje hasło. Ręczna kopia z `docs/test-r1.md` przechowuje też dane kont usuniętych później, a „Informacja o danych” mówi tylko o kopiach usługi. Tych poleceń nie uruchomiono jeszcze na bazie.
