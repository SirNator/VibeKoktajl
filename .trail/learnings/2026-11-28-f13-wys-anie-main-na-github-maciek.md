---
title: "F13: wysłanie main na GitHub wdraża teraz publiczny podgląd"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 43, tokens: 318519 }
id: l-3a930db9
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - vercel.json
  - docs/funkcje/F13-pwa.md
  - docs/weryfikacja/F14.md
---

## Decided
Podgląd działa na Vercel Hobby jako wdrożenie „Production” z deweloperską bazą Supabase. `vercel.json` ustawia region `fra1`, bo domyślnie serwer ruszyłby w USA, daleko od bazy.

## Tried and ruled out
Integracji Supabase proponowanej przez Vercel nie dodano, bo aplikacja łączy się z bazą przez zmienne w panelu.

## Watch out
Każde wysłanie `main` na GitHub wdraża aplikację pod publicznym adresem, więc zgoda na wysłanie oznacza też zgodę na wdrożenie. Reguły w `.claude/settings.json` blokują też polecenia, w których nazwa pliku z kluczami pada tylko jako wzorzec wyszukiwania.
