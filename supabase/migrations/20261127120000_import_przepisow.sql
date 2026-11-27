-- F04: import przepisów. Nie zmienia żadnych danych.
-- 1) magazyn obrazów drinków (DEC-25), na tych samych zasadach co zdjęcia produktów (F03),
-- 2) funkcja zapisująca przepis razem ze składnikami i okazjami: w całości albo wcale.

-- Odczyt publiczny pod adresem pliku, przyjmuje tylko WebP. Na storage.objects nie ma reguł
-- dla tego kubełka, więc pliki zmienia wyłącznie klucz secret w skrypcie importu (N2).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('zdjecia-przepisow', 'zdjecia-przepisow', true, 1048576, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- p_id puste = nowy przepis. Funkcja działa z uprawnieniami wywołującego (nie podnosi ich),
-- a wywołać ją może tylko klucz secret.
create function public.zapisz_przepis(p_id uuid, p_przepis jsonb, p_skladniki jsonb, p_okazje uuid[])
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
begin
  -- Przepis bez składników wyglądałby jak drink, do którego niczego nie brakuje.
  if coalesce(jsonb_array_length(p_skladniki), 0) = 0 then
    raise exception 'Przepis musi mieć składniki' using errcode = '23514';
  end if;
  if coalesce(cardinality(p_okazje), 0) = 0 then
    raise exception 'Przepis musi mieć okazję' using errcode = '23514';
  end if;

  if p_id is null then
    insert into public.przepisy (
      klucz, nazwa, opis, sposob_podania, profile_smaku, moc, moc_procent, kroki,
      zamiennik_bezalkoholowy, popularny
    )
    select r.klucz, r.nazwa, r.opis, r.sposob_podania, r.profile_smaku, r.moc, r.moc_procent, r.kroki,
           r.zamiennik_bezalkoholowy, r.popularny
      from jsonb_populate_record(null::public.przepisy, p_przepis) as r
    returning id into v_id;
  else
    update public.przepisy as p
       set klucz = r.klucz,
           nazwa = r.nazwa,
           opis = r.opis,
           sposob_podania = r.sposob_podania,
           profile_smaku = r.profile_smaku,
           moc = r.moc,
           moc_procent = r.moc_procent,
           kroki = r.kroki,
           zamiennik_bezalkoholowy = r.zamiennik_bezalkoholowy,
           popularny = r.popularny
      from jsonb_populate_record(null::public.przepisy, p_przepis) as r
     where p.id = p_id
    returning p.id into v_id;

    if v_id is null then
      raise exception 'Nie ma takiego przepisu' using errcode = 'P0002';
    end if;
  end if;

  delete from public.skladniki_przepisu where przepis_id = v_id;
  insert into public.skladniki_przepisu (przepis_id, rodzaj_id, ilosc, jednostka, rola)
  select v_id, s.rodzaj_id, s.ilosc, s.jednostka, s.rola
    from jsonb_populate_recordset(null::public.skladniki_przepisu, p_skladniki) as s;

  delete from public.przepisy_okazje where przepis_id = v_id;
  insert into public.przepisy_okazje (przepis_id, okazja_id)
  select v_id, unnest(p_okazje);

  return v_id;
end;
$$;

revoke execute on function public.zapisz_przepis(uuid, jsonb, jsonb, uuid[]) from public, anon, authenticated;
grant execute on function public.zapisz_przepis(uuid, jsonb, jsonb, uuid[]) to service_role;
