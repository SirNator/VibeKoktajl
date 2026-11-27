---
title: "F06: zapis pozycji barku po zmianie katalogu i próba ekranu bez prawdziwej usługi"
author: Maciek
date: 2026-11-27
branch: main
cost: { minutes: 45, tokens: 790627 }
id: l-ab6a8fe3
scope: repo
status: active
src: agent
touches:
  - README.md
  - docs/plan.md
  - docs/specyfikacja.md
  - src/app/barek/page.tsx
  - src/dane/barek.ts
  - src/dane/katalog.ts
  - src/domena/barek.ts
  - src/domena/tresci.ts
  - src/komponenty/DodawanieProduktu.tsx
  - src/komponenty/ListaBarku.tsx
---

## Decided
- Po odrzuceniu zapisu przez bazę `src/komponenty/DodawanieProduktu.tsx` wczytuje listy od nowa (`dodajPozycje` zwraca wtedy `odrzucone`), bo produkt mógł już trafić do barku albo import go zmienił; przy braku sieci tego nie robi, żeby ewentualne przeładowanie strony nie zgubiło wyboru (wniosek z rozumowania, odświeżania bez sieci nie próbowano).

## Tried and ruled out
- Próba ekranu w folderze projektu: działał tam już `next dev`, więc udawana usługa na 127.0.0.1 ruszyła z kopią aplikacji bez `.env`, z dowiązanym `node_modules` i `next dev --webpack`, bo dzięki temu nie trzeba było zatrzymywać serwera ani ryzykować użycia prawdziwych kluczy.

## Watch out
- `sprawdz_pozycje_barku` w `supabase/migrations/20261126220000_dodawanie_do_barku.sql` sprawdza pozycję także przy zmianie stanu, więc F16 dostanie odrzucenie dla pozycji, której jednostkę albo kategorię rodzaju zmienił import (F03-Z7).
- Listy pojemności są w dwóch miejscach, `POJEMNOSCI` w `src/domena/barek.ts` i w tej funkcji, dlatego zmiana listy wymaga nowej migracji; zgodność pilnuje `testy/jednostkowe/dodawanie.test.ts`.
