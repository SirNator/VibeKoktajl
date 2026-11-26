-- F00: model danych (specyfikacja, sekcja 6; plan, sekcja 6) wraz z regułami dostępu.
-- Zasada: domyślnie brak dostępu. RLS jest włączone na każdej tabeli, a uprawnienia nadajemy jawnie.

-- Nowe tabele i funkcje nie dostają uprawnień dla ról aplikacji, dopóki ich nie nadamy.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Treści (należą do właściciela treści; N2: zapis tylko kluczem secret)
-- ---------------------------------------------------------------------------

create table public.rodzaje_skladnikow (
  id uuid primary key default gen_random_uuid(),
  klucz text not null unique check (klucz ~ '^[a-z0-9-]+$'),
  nazwa text not null unique check (btrim(nazwa) <> ''),
  kategoria text not null check (kategoria in ('mocne_alkohole', 'wino', 'piwo', 'inne')),
  jednostka text not null check (jednostka in ('ml', 'szt')),
  alkohol boolean not null,
  rodzina_bazy text check (rodzina_bazy in ('rum', 'wermut', 'prosecco', 'gin', 'whisky')),
  -- Odwołania do produktów uzupełnia import w drugim przebiegu (zależność okrężna).
  produkt_premium_id uuid,
  produkt_dyskont_id uuid,
  zamiennik_alkoholowy text check (char_length(zamiennik_alkoholowy) <= 300),
  zamiennik_bezalkoholowy text check (char_length(zamiennik_bezalkoholowy) <= 300)
);

create table public.produkty (
  id uuid primary key default gen_random_uuid(),
  klucz text not null unique check (klucz ~ '^[a-z0-9-]+$'),
  nazwa text not null check (char_length(nazwa) between 1 and 120),
  marka text not null check (char_length(marka) between 1 and 60),
  rodzaj_id uuid not null references public.rodzaje_skladnikow (id) on delete restrict,
  pojemnosc_standardowa integer not null check (pojemnosc_standardowa >= 0),
  moc numeric not null check (moc between 0 and 100),
  pochodzenie text,
  opis text not null check (char_length(opis) between 1 and 400),
  cechy_smaku text[] not null check (cardinality(cechy_smaku) between 1 and 6),
  zdjecie text,
  siec_sklepow text check (char_length(siec_sklepow) <= 60),
  poziom text not null check (poziom in ('premium', 'dyskont', 'standard')),
  wycofany boolean not null default false,
  constraint produkt_dyskontowy_ma_siec check (poziom <> 'dyskont' or siec_sklepow is not null)
);

create index produkty_rodzaj on public.produkty (rodzaj_id);

alter table public.rodzaje_skladnikow
  add constraint rodzaje_produkt_premium
    foreign key (produkt_premium_id) references public.produkty (id) on delete restrict,
  add constraint rodzaje_produkt_dyskont
    foreign key (produkt_dyskont_id) references public.produkty (id) on delete restrict;

-- Pola widoczne tylko dla właściciela treści. RLS nie ukrywa kolumn, stąd osobna tabela bez reguł.
create table public.produkty_wewn (
  produkt_id uuid primary key references public.produkty (id) on delete cascade,
  kod_kreskowy text,
  licencja_zdjecia text,
  zrodlo text not null,
  poprawiony_recznie boolean not null default false
);

create unique index produkty_wewn_kod on public.produkty_wewn (kod_kreskowy) where kod_kreskowy is not null;

create table public.przepisy (
  id uuid primary key default gen_random_uuid(),
  klucz text not null unique check (klucz ~ '^[a-z0-9-]+$'),
  nazwa text not null unique check (btrim(nazwa) <> ''),
  opis text not null check (char_length(opis) between 1 and 200),
  sposob_podania text not null check (char_length(sposob_podania) between 1 and 200),
  profile_smaku text[] not null check (
    cardinality(profile_smaku) >= 1
    and profile_smaku <@ array['orzezwiajacy', 'slodki', 'kwasny', 'wytrawny', 'gorzkawy']
  ),
  moc text not null check (moc in ('lekki', 'sredni', 'mocny')),
  moc_procent numeric not null check (moc_procent between 0 and 40),
  kroki text[] not null check (cardinality(kroki) between 2 and 8),
  zdjecie text,
  zamiennik_bezalkoholowy text not null check (char_length(zamiennik_bezalkoholowy) between 1 and 300),
  popularny boolean not null
);

create table public.przepisy_wewn (
  przepis_id uuid primary key references public.przepisy (id) on delete cascade,
  licencja_zdjecia text
);

create table public.skladniki_przepisu (
  id uuid primary key default gen_random_uuid(),
  przepis_id uuid not null references public.przepisy (id) on delete cascade,
  rodzaj_id uuid not null references public.rodzaje_skladnikow (id) on delete restrict,
  ilosc numeric check (ilosc > 0),
  jednostka text not null check (jednostka in ('ml', 'szt', 'listki', 'krople', 'lyzeczki', 'do_uzupelnienia')),
  rola text not null check (rola in ('baza', 'kwasny', 'slodki', 'dodatek', 'dekoracja')),
  constraint skladnik_ma_ilosc check (jednostka = 'do_uzupelnienia' or ilosc is not null)
);

create index skladniki_przepisu_przepis on public.skladniki_przepisu (przepis_id);

create table public.okazje (
  id uuid primary key default gen_random_uuid(),
  klucz text not null unique check (klucz ~ '^[a-z0-9-]+$'),
  nazwa text not null unique check (btrim(nazwa) <> ''),
  slowa_kluczowe text[] not null check (cardinality(slowa_kluczowe) >= 1),
  kolejnosc integer not null
);

create table public.przepisy_okazje (
  przepis_id uuid not null references public.przepisy (id) on delete cascade,
  okazja_id uuid not null references public.okazje (id) on delete cascade,
  primary key (przepis_id, okazja_id)
);

-- ---------------------------------------------------------------------------
-- Dane użytkowników. Usunięcie konta usuwa je kaskadowo (N4).
-- ---------------------------------------------------------------------------

create table public.profile (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- char_length liczy punkty kodowe Unicode.
  imie text not null check (char_length(imie) between 1 and 30)
);

create table public.pozycje_barku (
  id uuid primary key default gen_random_uuid(),
  wlasciciel uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- restrict: produktu z czyjegoś barku nie da się usunąć z katalogu (A20).
  produkt_id uuid not null references public.produkty (id) on delete restrict,
  pojemnosc_ml integer,
  liczba_sztuk integer check (liczba_sztuk between 1 and 20),
  stan integer check (stan between 1 and 100),
  dodano timestamptz not null default now(),
  constraint produkt_raz_w_barku unique (wlasciciel, produkt_id)
);

create table public.ustawienia_drinka (
  wlasciciel uuid not null default auth.uid() references auth.users (id) on delete cascade,
  przepis_id uuid not null references public.przepisy (id) on delete cascade,
  kwasnosc smallint not null default 0 check (kwasnosc between -2 and 2),
  slodycz smallint not null default 0 check (slodycz between -2 and 2),
  moc smallint not null default 0 check (moc between -2 and 2),
  bez_alkoholu boolean not null default false,
  wersja_produktow text not null default 'premium' check (wersja_produktow in ('premium', 'dyskont')),
  primary key (wlasciciel, przepis_id)
);

create table public.wybory_drinka (
  -- Klucz główny na właścicielu: jeden aktualny wybór na konto (A19).
  wlasciciel uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  przepis_id uuid not null references public.przepisy (id) on delete cascade,
  liczba_osob smallint not null check (liczba_osob between 1 and 10),
  wersja_produktow text not null check (wersja_produktow in ('premium', 'dyskont')),
  odjeto_z_barku boolean not null default false,
  data timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Wyzwalacze walidujące
-- ---------------------------------------------------------------------------

create function public.przytnij_imie()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.imie := regexp_replace(new.imie, '^\s+|\s+$', '', 'g');
  return new;
end;
$$;

create trigger profile_przytnij_imie
  before insert or update on public.profile
  for each row execute function public.przytnij_imie();

-- Pola pozycji muszą pasować do jednostki rodzaju, a pojemność do listy dla kategorii (A18).
-- Dla kategorii „inne” obowiązuje na razie przedział 200–1500 ml; dokładną listę ustali F06 (PA-8).
create function public.sprawdz_pozycje_barku()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_jednostka text;
  v_kategoria text;
begin
  select r.jednostka, r.kategoria
    into v_jednostka, v_kategoria
    from public.produkty p
    join public.rodzaje_skladnikow r on r.id = p.rodzaj_id
   where p.id = new.produkt_id;

  -- Nieistniejący produkt odrzuci klucz obcy.
  if not found then
    return new;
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
      else new.pojemnosc_ml between 200 and 1500
    end
  ) then
    raise exception 'Pojemność spoza listy dla kategorii' using errcode = '23514';
  end if;

  return new;
end;
$$;

create trigger pozycje_barku_sprawdz
  before insert or update on public.pozycje_barku
  for each row execute function public.sprawdz_pozycje_barku();

-- Konta tylko z technicznym adresem utworzonym z nicku (D-A1).
-- Funkcja jest gotowa, ale wyzwalacz włączy F01 po próbie na projekcie deweloperskim:
--   create trigger konta_sprawdz_nick before insert or update of email on auth.users
--     for each row execute function public.sprawdz_nick_konta();
create function public.sprawdz_nick_konta()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.email is null or new.email !~ '^[a-z0-9_]{3,20}@vibekoktajl\.invalid$' then
    raise exception 'Niedozwolony format konta' using errcode = '23514';
  end if;
  return new;
end;
$$;

-- Pomocnicze dla testów: tabele bez włączonego RLS (powinno nie być żadnej).
create function public.tabele_bez_rls()
returns setof text
language sql
stable
set search_path = ''
as $$
  select c.relname::text
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relkind in ('r', 'p')
     and not c.relrowsecurity;
$$;

revoke execute on function public.przytnij_imie() from public, anon, authenticated;
revoke execute on function public.sprawdz_pozycje_barku() from public, anon, authenticated;
revoke execute on function public.sprawdz_nick_konta() from public, anon, authenticated;
revoke execute on function public.tabele_bez_rls() from public, anon, authenticated;
grant execute on function public.tabele_bez_rls() to service_role;

-- ---------------------------------------------------------------------------
-- Row Level Security i uprawnienia
-- ---------------------------------------------------------------------------

alter table public.rodzaje_skladnikow enable row level security;
alter table public.produkty enable row level security;
alter table public.produkty_wewn enable row level security;
alter table public.przepisy enable row level security;
alter table public.przepisy_wewn enable row level security;
alter table public.skladniki_przepisu enable row level security;
alter table public.okazje enable row level security;
alter table public.przepisy_okazje enable row level security;
alter table public.profile enable row level security;
alter table public.pozycje_barku enable row level security;
alter table public.ustawienia_drinka enable row level security;
alter table public.wybory_drinka enable row level security;

revoke all on table
  public.rodzaje_skladnikow,
  public.produkty,
  public.produkty_wewn,
  public.przepisy,
  public.przepisy_wewn,
  public.skladniki_przepisu,
  public.okazje,
  public.przepisy_okazje,
  public.profile,
  public.pozycje_barku,
  public.ustawienia_drinka,
  public.wybory_drinka
from anon, authenticated;

grant all on table
  public.rodzaje_skladnikow,
  public.produkty,
  public.produkty_wewn,
  public.przepisy,
  public.przepisy_wewn,
  public.skladniki_przepisu,
  public.okazje,
  public.przepisy_okazje,
  public.profile,
  public.pozycje_barku,
  public.ustawienia_drinka,
  public.wybory_drinka
to service_role;

-- Treści: zalogowani tylko czytają. Brak uprawnień i reguł zapisu (N2).
grant select on table
  public.rodzaje_skladnikow,
  public.produkty,
  public.przepisy,
  public.skladniki_przepisu,
  public.okazje,
  public.przepisy_okazje
to authenticated;

create policy odczyt_dla_zalogowanych on public.rodzaje_skladnikow for select to authenticated using (true);
create policy odczyt_dla_zalogowanych on public.produkty for select to authenticated using (true);
create policy odczyt_dla_zalogowanych on public.przepisy for select to authenticated using (true);
create policy odczyt_dla_zalogowanych on public.skladniki_przepisu for select to authenticated using (true);
create policy odczyt_dla_zalogowanych on public.okazje for select to authenticated using (true);
create policy odczyt_dla_zalogowanych on public.przepisy_okazje for select to authenticated using (true);
-- produkty_wewn i przepisy_wewn: żadnych reguł, więc dostęp ma wyłącznie klucz secret.

-- Dane użytkowników: każdy widzi i zmienia tylko swoje wiersze (N1).
grant select, insert, update on table public.profile to authenticated;
grant select, insert, update, delete on table public.pozycje_barku to authenticated;
grant select, insert, update on table public.ustawienia_drinka to authenticated;
grant select, insert, update on table public.wybory_drinka to authenticated;

create policy wlasne_odczyt on public.profile for select to authenticated
  using ((select auth.uid()) = id);
create policy wlasne_dodanie on public.profile for insert to authenticated
  with check ((select auth.uid()) = id);
create policy wlasne_zmiana on public.profile for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy wlasne_odczyt on public.pozycje_barku for select to authenticated
  using ((select auth.uid()) = wlasciciel);
create policy wlasne_dodanie on public.pozycje_barku for insert to authenticated
  with check ((select auth.uid()) = wlasciciel);
create policy wlasne_zmiana on public.pozycje_barku for update to authenticated
  using ((select auth.uid()) = wlasciciel) with check ((select auth.uid()) = wlasciciel);
create policy wlasne_usuniecie on public.pozycje_barku for delete to authenticated
  using ((select auth.uid()) = wlasciciel);

create policy wlasne_odczyt on public.ustawienia_drinka for select to authenticated
  using ((select auth.uid()) = wlasciciel);
create policy wlasne_dodanie on public.ustawienia_drinka for insert to authenticated
  with check ((select auth.uid()) = wlasciciel);
create policy wlasne_zmiana on public.ustawienia_drinka for update to authenticated
  using ((select auth.uid()) = wlasciciel) with check ((select auth.uid()) = wlasciciel);

create policy wlasne_odczyt on public.wybory_drinka for select to authenticated
  using ((select auth.uid()) = wlasciciel);
create policy wlasne_dodanie on public.wybory_drinka for insert to authenticated
  with check ((select auth.uid()) = wlasciciel);
create policy wlasne_zmiana on public.wybory_drinka for update to authenticated
  using ((select auth.uid()) = wlasciciel) with check ((select auth.uid()) = wlasciciel);
