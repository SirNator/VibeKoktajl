---
title: "F00: ESLint pomija folder .trail, a trail init poszerza uprawnienia"
author: Maciek
date: 2026-11-26
branch: main
cost: { minutes: 7, tokens: 169670 }
id: l-4b4d29c2
scope: repo
status: active
src: agent
touches:
  - AGENTS.md
  - README.md
  - docs/plan.md
  - eslint.config.mjs
  - docs/specyfikacja.md
---

## Decided
- `eslint.config.mjs` pomija `.trail/**`, bo to pliki narzędzia używające `require()`, przez które `npm run lint` zgłaszał 11 błędów.

## Watch out
- `trail init` dopisuje do `.claude/settings.local.json` reguły uruchamiania poleceń bez pytania (m.in. `npx graft`). Zostały usunięte, żeby nie poluzować uprawnień, więc po ponownym `trail init` trzeba sprawdzić ten plik.
