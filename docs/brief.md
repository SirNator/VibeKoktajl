# Brief prototypu: Barek – dobór drinków na okazję

## 1. Problem
Użytkownik chce skomponować drinka dopasowanego do konkretnej okazji — może to być np. tematyczne święta, urodziny, ale też zwyczajny letni wieczór na tarasie — i nie wie, jaki drink da się zrobić z produktów, które akurat ma. Czasem planuje menu z wyprzedzeniem i musi ustalić, jakich produktów mu brakuje, żeby je skompletować przed wydarzeniem.

## 2. Użytkownik
Osoba, która planuje menu drinków z wyprzedzeniem (np. na imprezę) i sprawdza, jakie drinki może przygotować z posiadanych produktów, a czego jeszcze musi dokupić. Istnieje też drugi typ użytkownika — osoba komponująca drink od razu, w danym momencie, z tego, co akurat ma w barku — ale jego część zostaje poza prototypem.

## 3. Wartość
Użytkownik szybko i pewnie dobiera drink i składniki do konkretnej sytuacji, bez samodzielnego szukania proporcji i przepisów w internecie, i wie, jakich tańszych substytutów może użyć zamiast drogich produktów, które wykorzystałby tylko sporadycznie. Może też dopasować drinka do własnego gustu — zmienić proporcje smakowe (np. zmniejszyć kwaśność) albo moc alkoholową — a aplikacja zapamiętuje te zmiany i potrafi np. zaproponować bezalkoholowy zamiennik zachowujący profil smakowy.

## 4. Zakres
Prototyp pokazuje jedną ścieżkę użytkownika na komputerze (działa też w przeglądarce na telefonie).

**Ekran 1 · Wirtualny barek:** lista posiadanych produktów (alkohole i inne), podzielona na kategorie (mocne alkohole, wino, piwo, inne), z widoczną pojemnością i stanem każdego produktu. Lista jest wstępnie wypełniona przykładowymi, fikcyjnymi produktami — jakby użytkownik dodał je wcześniej. Użytkownik może dodać nowy produkt, wybierając kategorię i produkt z rozwijalnej listy (bez wpisywania ręcznie).

**Ekran 2 · Wybór okazji/nastroju:** użytkownik wybiera z klikalnych przycisków kategorię dopasowania (np. konkretna okazja lub profil smakowy) i doprecyzowuje parametry przyciskami lub listami rozwijalnymi. Może też, poza zdefiniowanymi opcjami, wpisać własny, swobodny opis sytuacji (np. „wieczór filmowy ze Star Wars, przystawki: chipsy, popcorn, deska serów”), a aplikacja dobiera do niego propozycje drinków.

**Ekran 3 · Lista propozycji:** karty drinków dopasowanych do wybranych parametrów, każda ze zdjęciem, nazwą, krótkim opisem i propozycją podania. Na każdej karcie wyraźnie wyróżnione są składniki, których użytkownikowi brakuje w barku, żeby mógł je dokupić przed imprezą.

**Ekran 4 · Szczegóły drinka:** pełna lista składników w wersji premium i w wersji z tańszymi substytutami, oraz instrukcja wykonania drinka krok po kroku. Użytkownik może tu dostosować drinka do swojego gustu: zmienić proporcje smakowe (np. mniej kwaśny) i moc alkoholową (mniej/więcej alkoholu) — przy zmniejszeniu mocy aplikacja proponuje zamiennik zachowujący profil smakowy (np. bezalkoholowy odpowiednik likieru). Zmiany są zapamiętane w ramach tej sesji. Na tym ekranie jest też przycisk „Wybieram ten drink” — jego kliknięcie jest jasnym zakończeniem ścieżki w prototypie; w wersji docelowej aplikacji odjąłby zużyte ilości produktów z wirtualnego barku.

**Styl wizualny:** ciemna, elegancka, „luksusowa” kolorystyka; estetyczne zdjęcia drinków; wybór przez przyciski i listy rozwijalne, nie przez wpisywanie tekstu.

**Dane w prototypie:** produkt w barku: nazwa, kategoria (mocne alkohole / wino / piwo / inne), pojemność, stan/ilość. Fikcyjne produkty mają te same pola.

**Poza prototypem:** logowanie, zapisywanie stanu barku, historii zużycia produktów i spersonalizowanych ustawień drinka między sesjami (w prototypie działa to tylko w ramach jednej sesji), druga ścieżka użytkownika (komponowanie drinka od razu, w danym momencie, bez wcześniejszego planowania zakupów), pozostała kategoria wyboru drinka „dopasowanie do jedzenia” jako w pełni działająca funkcja — może być widoczna jako przycisk, ale nieaktywna.

## 5. Co testujemy
**Założenie o użyteczności:** Użytkownik bez podpowiedzi przejdzie całą ścieżkę — od sprawdzenia/dodania produktów w barku, przez wybór okazji/nastroju, do wybrania konkretnego drinka ze szczegółami. Nie potwierdzi się, jeśli co najmniej dwóch z trzech testerów zatrzyma się na ekranie wyboru okazji/nastroju i będzie potrzebować dodatkowych wyjaśnień, albo nie dojdzie do ekranu ze szczegółami drinka.

**Założenie o technologii:** Plik HTML pokaże całą ścieżkę na danych fikcyjnych — dodanie produktu do barku, wygenerowanie listy drinków dopasowanych do wybranych parametrów i przejście do szczegółów z przepisem. Nie potwierdzi się, jeśli po dodaniu produktu lub wybraniu parametrów lista drinków się nie zmieni, albo dane zgubią się przy przejściu między ekranami.
