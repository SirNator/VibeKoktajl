---
title: "Faza C F14: konta tymczasowe sprząta ustawienie testów po każdym pliku"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 48, tokens: 813940 }
id: l-b4590147
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - docs/weryfikacja/F14.md
  - testy/baza/pomoc.ts
  - testy/baza/sprzatanie.ts
  - testy/jednostkowe/konta-tymczasowe.test.ts
  - testy/jednostkowe/usuwanie-konta.test.ts
  - testy/komponenty/ekran-konta.test.tsx
  - testy/komponenty/usuwanie-konta.test.tsx
  - vitest.config.ts
---

## Decided
Pozostałe konta usuwa `testy/baza/sprzatanie.ts`, a nie sama `kontoTymczasowe` w `testy/baza/pomoc.ts` przy błędzie logowania, bo przy dwóch kontach zakładanych naraz drugie, udane, też zostawało.

## Tried and ruled out
Wczytanie `pomoc.ts` na górze pliku ustawień odrzucone, bo omijało atrapy z pliku testów; wczytujemy go dopiero w `afterAll`.

## Watch out
Limit logowań usługi (`over_request_rate_limit`) potrafi wywrócić `npm test` uruchamiany kilka razy w krótkim czasie; powtórzyć po kilku minutach.
