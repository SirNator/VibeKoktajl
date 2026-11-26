-- F01 (D-A1): konto może mieć tylko techniczny adres utworzony z nicku, także gdy ktoś założy je
-- albo zmieni z pominięciem aplikacji. Funkcja sprawdz_nick_konta powstała w migracji fundamentu
-- i ma już odebrane prawo wykonania dla PUBLIC.
create trigger konta_sprawdz_nick
  before insert or update of email on auth.users
  for each row execute function public.sprawdz_nick_konta();
