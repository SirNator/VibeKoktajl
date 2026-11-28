---
title: "F07: ekran produktu czyta dane tylko sesją użytkownika, bo cudzą ilość ukrywają reguły bazy"
author: Maciek
date: 2026-11-28
branch: main
cost: { minutes: 24, tokens: 400557 }
id: l-cf013566
scope: repo
status: active
src: agent
touches:
  - DESIGN.md
  - README.md
  - docs/plan.md
  - "src/app/produkt/[klucz]/loading.tsx"
  - "src/app/produkt/[klucz]/page.tsx"
  - src/dane/barek.ts
  - src/dane/drink.ts
  - src/dane/produkt.ts
  - src/domena/barek.ts
  - src/domena/dostep.ts
---

## Decided
`odczytajProdukt` w `src/dane/produkt.ts` czyta produkt, przepisy z jego rodzajem i pozycję barku jednym zapytaniem bez filtra po koncie, bo reguły bazy pokazują tylko własny wiersz (F07-KA4 sprawdza `testy/baza/produkt.test.ts`).

## Tried and ruled out
Biały kolor „Szczegóły →” nadany samą klasą `.pozycja-szczegoly` nie działał, bo `.znacznik` stoi dalej w `src/style/globalne.css` i przy tej samej wadze wygrywa; testy tego nie wykryły, więc selektor to `.pozycja-link .pozycja-szczegoly`.

## Watch out
To samo zapytanie wykonane kluczem z pełnymi uprawnieniami zwróciłoby pozycje wszystkich kont i ekran mógłby pokazać cudzą ilość, więc wolno je wywoływać tylko klientem z sesją użytkownika.
