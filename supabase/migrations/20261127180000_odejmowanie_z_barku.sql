-- F16: odejmowanie zużytych ilości z barku (docs/plan.md, sekcja 6 i D-A8).
-- 1) funkcja `odejmij_z_barku` wykonuje wszystkie zmiany barku i oznacza wybór jako odjęty
--    w jednej transakcji: w całości albo wcale i tylko raz,
-- 2) sprawdzanie pozycji barku nie blokuje już samej zmiany ilości (F03-Z7).
-- Nie zmienia żadnych danych.

-- Jednostkę i pojemność sprawdzamy przy dodawaniu i przy zmianie tego, co o nich decyduje.
-- Sama zmiana stanu albo liczby sztuk musi się udać także wtedy, gdy import zmienił później
-- jednostkę lub kategorię rodzaju; zakresy 1–100 i 1–20 nadal pilnują ograniczenia tabeli.
drop trigger pozycje_barku_sprawdz on public.pozycje_barku;

create trigger pozycje_barku_sprawdz_dodanie
  before insert on public.pozycje_barku
  for each row execute function public.sprawdz_pozycje_barku();

create trigger pozycje_barku_sprawdz_zmiane
  before update on public.pozycje_barku
  for each row
  when (
    old.produkt_id is distinct from new.produkt_id
    or old.pojemnosc_ml is distinct from new.pojemnosc_ml
    or (old.stan is null) <> (new.stan is null)
    or (old.liczba_sztuk is null) <> (new.liczba_sztuk is null)
  )
  execute function public.sprawdz_pozycje_barku();

-- p_data    data wyboru, dla którego powstało podsumowanie,
-- p_zmiany  lista obiektów {"pozycja", "sztuki", "przed", "po"}; „po” równe 0 usuwa pozycję.
-- Wynik: 'odjete', 'juz_odjete' albo 'inny_wybor'. Gdy którejś pozycji nie da się zmienić
-- (nie ma jej, jest cudza albo ma inną ilość niż „przed”), funkcja zgłasza błąd i nic
-- się nie zmienia.
-- Działa z uprawnieniami wywołującego, więc o dostępie decydują reguły tabel (N1).
create function public.odejmij_z_barku(p_data timestamptz, p_zmiany jsonb)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_wybor record;
  v_zmiana record;
  v_wiersze integer;
begin
  -- Blokada wiersza: drugie równoczesne wywołanie czeka tutaj, a potem widzi „odjęto = tak”.
  select w.data, w.odjeto_z_barku
    into v_wybor
    from public.wybory_drinka w
   where w.wlasciciel = (select auth.uid())
     for update;

  if not found or v_wybor.data is distinct from p_data then
    return 'inny_wybor';
  end if;

  if v_wybor.odjeto_z_barku then
    return 'juz_odjete';
  end if;

  if p_zmiany is null or jsonb_array_length(p_zmiany) = 0 then
    raise exception 'Brak zmian do zapisania' using errcode = '22023';
  end if;

  for v_zmiana in
    select *
      from jsonb_to_recordset(p_zmiany) as z (pozycja uuid, sztuki boolean, przed integer, po integer)
  loop
    if v_zmiana.sztuki is null or v_zmiana.po is null then
      raise exception 'Niepełny opis zmiany' using errcode = '22023';
    end if;

    if v_zmiana.po = 0 then
      delete from public.pozycje_barku p
       where p.id = v_zmiana.pozycja
         and p.wlasciciel = (select auth.uid())
         and case when v_zmiana.sztuki then p.liczba_sztuk else p.stan end = v_zmiana.przed;
    elsif v_zmiana.sztuki then
      update public.pozycje_barku p
         set liczba_sztuk = v_zmiana.po
       where p.id = v_zmiana.pozycja
         and p.wlasciciel = (select auth.uid())
         and p.liczba_sztuk = v_zmiana.przed;
    else
      update public.pozycje_barku p
         set stan = v_zmiana.po
       where p.id = v_zmiana.pozycja
         and p.wlasciciel = (select auth.uid())
         and p.stan = v_zmiana.przed;
    end if;

    get diagnostics v_wiersze = row_count;
    if v_wiersze <> 1 then
      raise exception 'Barek zmienił się od przygotowania podsumowania' using errcode = 'P0001';
    end if;
  end loop;

  update public.wybory_drinka w
     set odjeto_z_barku = true
   where w.wlasciciel = (select auth.uid());

  return 'odjete';
end;
$$;

revoke execute on function public.odejmij_z_barku(timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.odejmij_z_barku(timestamptz, jsonb) to authenticated;
