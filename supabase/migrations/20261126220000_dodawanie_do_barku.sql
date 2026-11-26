-- F06: dodawanie produktu do barku. Zmienia tylko funkcję sprawdzającą pozycje barku:
-- 1) kategoria „inne” przyjmuje pojemności z listy zamiast przedziału (A18, decyzja PA-8),
-- 2) produktu wycofanego nie da się dodać do barku (decyzja właściciela 26.11.2026).
-- Pozycje, które ktoś już ma w barku, zostają; nie zmienia żadnych danych.
-- Listy pojemności muszą być takie same jak w src/domena/barek.ts (pilnuje tego test).

create or replace function public.sprawdz_pozycje_barku()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_jednostka text;
  v_kategoria text;
  v_wycofany boolean;
  v_nowy_produkt boolean := true;
begin
  select r.jednostka, r.kategoria, p.wycofany
    into v_jednostka, v_kategoria, v_wycofany
    from public.produkty p
    join public.rodzaje_skladnikow r on r.id = p.rodzaj_id
   where p.id = new.produkt_id;

  -- Nieistniejący produkt odrzuci klucz obcy.
  if not found then
    return new;
  end if;

  -- „old” istnieje tylko przy zmianie, stąd osobny warunek.
  if tg_op = 'UPDATE' then
    v_nowy_produkt := new.produkt_id is distinct from old.produkt_id;
  end if;

  -- Wycofanego produktu nie można ani dodać, ani podstawić w istniejącej pozycji (A20).
  if v_nowy_produkt and v_wycofany then
    raise exception 'Produkt jest wycofany z katalogu' using errcode = '23514';
  end if;

  if v_jednostka = 'szt' then
    if new.liczba_sztuk is null or new.pojemnosc_ml is not null or new.stan is not null then
      raise exception 'Produkt na sztuki ma tylko liczbę sztuk' using errcode = '23514';
    end if;
    return new;
  end if;

  if tg_op = 'INSERT' and new.stan is null then
    new.stan := 100;
  end if;

  if new.liczba_sztuk is not null or new.pojemnosc_ml is null or new.stan is null then
    raise exception 'Produkt w ml ma pojemność i stan, bez liczby sztuk' using errcode = '23514';
  end if;

  if not (
    case v_kategoria
      when 'mocne_alkohole' then new.pojemnosc_ml in (200, 500, 700, 1000)
      when 'wino' then new.pojemnosc_ml in (375, 750, 1500)
      when 'piwo' then new.pojemnosc_ml in (330, 500)
      when 'inne' then new.pojemnosc_ml in (200, 250, 330, 500, 1000, 1500)
      else false
    end
  ) then
    raise exception 'Pojemność spoza listy dla kategorii' using errcode = '23514';
  end if;

  return new;
end;
$$;

revoke execute on function public.sprawdz_pozycje_barku() from public, anon, authenticated;
