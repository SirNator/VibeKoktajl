---
title: "Faza C F16: sama zmiana ilości w barku nie sprawdza już katalogu"
author: Maciek
date: 2026-11-27
branch: main
cost: { minutes: 58, tokens: 1978282 }
id: l-7d7a5a9e
scope: repo
status: active
replaces: l-ab6a8fe3
src: agent
touches:
  - src/komponenty/DodawanieProduktu.tsx
  - src/dane/barek.ts
  - src/domena/barek.ts
  - supabase/migrations/20261126220000_dodawanie_do_barku.sql
  - supabase/migrations/20261127180000_odejmowanie_z_barku.sql
  - src/komponenty/OdejmowanieZBarku.tsx
  - testy/komponenty/zuzycie.test.tsx
---

## Decided
Po odrzuceniu zapisu `src/komponenty/DodawanieProduktu.tsx` wczytuje listy od nowa, bo produkt mógł już trafić do barku albo import go zmienił; bez sieci tego nie robi, żeby nie zgubić wyboru.
`src/komponenty/OdejmowanieZBarku.tsx` przywraca zaznaczenie dopiero, gdy przycisk znów jest aktywny, i tylko jeśli nie przeszło gdzie indziej, bo przeglądarka zdejmuje je z wyłączonego przycisku.

## Tried and ruled out
Próbę ekranu w folderze projektu zastępuje kopia bez pliku z kluczami, z udawaną usługą i `next dev --webpack`, bo nie wymaga zatrzymywania działającego serwera ani prawdziwych kluczy.
Przywracanie tylko po zamknięciu podsumowania nie wystarczało, bo przycisk bywał wtedy jeszcze wyłączony, a po błędzie odczytu podsumowanie w ogóle się nie otwiera.

## Watch out
Po migracji F16 funkcja `sprawdz_pozycje_barku` działa przy dodaniu oraz przy zmianie produktu, pojemności lub zapisu (butelka albo sztuki), a nie przy samej zmianie ilości, więc nową regułę dla ilości trzeba dodać jako ograniczenie tabeli albo do warunku wyzwalacza. Listy pojemności są w `src/domena/barek.ts` i w tej funkcji, więc ich zmiana wymaga migracji.
Udawana przeglądarka w testach (jsdom) sama nie zdejmuje zaznaczenia z wyłączonego przycisku, więc test w `testy/komponenty/zuzycie.test.tsx` musi to odtworzyć, inaczej przejdzie także bez poprawki.
