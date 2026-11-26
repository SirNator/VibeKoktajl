-- F03: magazyn zdjęć produktów (D-A5). Odczyt publiczny pod adresem pliku, przyjmuje tylko WebP.
-- Zapisu, zmiany i usuwania nie dostaje żadna rola aplikacji: na storage.objects nie ma reguł
-- dla tego kubełka, więc pliki zmienia wyłącznie klucz secret w skrypcie importu (N2).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('zdjecia-produktow', 'zdjecia-produktow', true, 1048576, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
