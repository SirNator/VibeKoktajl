# F11 · Dopasowanie smaku i mocy
**Status:** do zrobienia · **Priorytet:** MVP-2 · **Złożoność:** średnia → poziom Średni — przeliczenie ilości wg ról smakowych i zapis ustawień z regułą dostępu z F10
**Zależy od:** F10 · **Źródło:** brief §3, §5, DEC-10, A8

## Do przeczytania
AGENTS.md · docs/specyfikacja.md: sekcja 6 (Ustawienia drinka, Składnik przepisu — rola smakowa), sekcja 11 (A8) · DESIGN.md: suwaki, banner · prototyp: `#drink/mojito` (karta „Dostosuj do swojego gustu”)

## Cel
Użytkownik zmienia kwaśność, słodycz i moc drinka; ilości składników zmieniają się odpowiednio, a ustawienia zostają przy kolejnych wizytach.

## Zachowanie
1. Karta „Dostosuj do swojego gustu” w E6: suwaki „Kwaśność”, „Słodycz”, „Moc”, każdy od −2 do +2 (opis: „mniej / jak w przepisie / więcej”); przycisk „Przywróć przepis”.
2. Każdy stopień zmienia ilość składników z daną rolą o 25%: kwaśność → rola „kwaśny”, słodycz → „słodki”, moc → „baza” (A8). Ilości w zakładkach F10 i braki na E6 przeliczają się od razu.
3. Moc < 0: banner z zamiennikiem bezalkoholowym drinka i przyciskiem „Użyj zamiennika” — ustawia moc „bez alkoholu”; zakładki pokazują wtedy wersję bezalkoholową z zamienników.
4. Ustawienia zapisują się w Ustawieniach drinka.

## Dane
Tworzy/zmienia Ustawienia drinka (kwaśność, słodycz, moc) zalogowanego użytkownika.

## Kryteria akceptacji
- F11-KA1 [test]: Gdy przepis ma 25 ml soku z limonki (rola „kwaśny”) i ustawię kwaśność −1, to ilość na 1 drink wynosi 18,75 → wyświetlana „19 ml”; przy −2 — „13 ml”.
- F11-KA2 [test]: Gdy ustawię słodycz +2 przy 15 ml syropu, to „23 ml” (15 × 1,5 = 22,5 → zaokrąglenie w górę do pełnego ml).
- F11-KA3 [test]: Gdy ustawię moc −1, to składniki z rolą „baza” mają 75% ilości, a banner pokazuje zamiennik bezalkoholowy.
- F11-KA4 [test, ręcznie]: Gdy ustawię kwaśność −1, wyloguję się i otworzę drink na telefonie, to suwak jest na −1.
- F11-KA5 [test]: Gdy kliknę „Przywróć przepis”, to wszystkie suwaki = 0, a ilości jak w przepisie.
- F11-KA6 [test]: Gdy „tester_b” spróbuje zmienić Ustawienia drinka „tester_a”, to baza odmawia (N1).

## Przypadki brzegowe i błędy
- Wartość spoza −2…+2 (z pominięciem interfejsu): zapis odrzucony.
- Przepis bez składników kwaśnych: suwak kwaśności nieaktywny z opisem „Ten drink nie ma kwaśnych składników”.
- Błąd zapisu: ustawienie działa na ekranie, komunikat „Nie udało się zapisać ustawień”; ponowienie przy następnej zmianie.

## Ochrona danych
P1 — tylko własne ustawienia.

## Poza zakresem tej karty
Własne przepisy użytkownika, zapis wielu wariantów jednego drinka.

## Jak sprawdzić ręcznie
1. W Mojito zmniejsz kwaśność — mniej soku z limonki w zakładkach.
2. Zmniejsz moc — pojawia się zamiennik bezalkoholowy.
3. Zaloguj się na drugim urządzeniu — ustawienia zostały.
