// F00, Z-02: PostgreSQL pozwala domyślnie każdemu (PUBLIC, więc także bez logowania) wywołać
// nową funkcję. Zasada: po utworzeniu funkcji ta sama migracja odbiera to prawo:
//   revoke execute on function public.nazwa(...) from public, anon, authenticated;
// a potem nadaje je jawnie tylko tym, którzy go potrzebują.
// Test czyta pliki migracji; funkcji dodanych ręcznie w panelu Supabase nie widzi.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const KATALOG_MIGRACJI = new URL('../../supabase/migrations/', import.meta.url);

// Komentarze, teksty w apostrofach i ciała funkcji ($$ … $$) nie są poleceniami migracji.
const POMIJANE = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|(\$(?:[A-Za-z_]\w*)?\$)[\s\S]*?\1/g;

const pelnaNazwa = (nazwa: string) => {
  const czysta = nazwa.replaceAll('"', '').toLowerCase();
  return czysta.includes('.') ? czysta : `public.${czysta}`;
};

/** Funkcje i procedury utworzone w migracji, którym ta migracja nie odbiera potem prawa dla PUBLIC. */
function funkcjeBezOdebranegoPrawa(sql: string): string[] {
  const doOdebrania: string[] = [];

  for (const polecenie of sql.replace(POMIJANE, ' ').split(';')) {
    const utworzenie = /^\s*create\s+(?:or\s+replace\s+)?(?:function|procedure)\s+([\w."]+)\s*\(/i.exec(polecenie);
    if (utworzenie) {
      doOdebrania.push(pelnaNazwa(utworzenie[1]));
      continue;
    }

    const odebranie =
      /^\s*revoke\s+(?:execute|all(?:\s+privileges)?)\s+on\s+(?:function|procedure|routine)\s+([\s\S]+?)\s+from\s+([\s\S]+)$/i.exec(
        polecenie,
      );
    if (!odebranie || !/\bpublic\b(?!\s*\.)/i.test(odebranie[2])) continue;
    // Jedno „revoke” może wymieniać kilka funkcji. Każda pozycja zdejmuje jedno utworzenie.
    for (const [, nazwa] of odebranie[1].matchAll(/([\w."]+)\s*\(/g)) {
      const pozycja = doOdebrania.indexOf(pelnaNazwa(nazwa));
      if (pozycja >= 0) doOdebrania.splice(pozycja, 1);
    }
  }

  return doOdebrania;
}

describe('funkcje w migracjach', () => {
  const migracje = readdirSync(KATALOG_MIGRACJI)
    .filter((nazwa) => nazwa.endsWith('.sql'))
    .map((nazwa) => ({ nazwa, sql: readFileSync(new URL(nazwa, KATALOG_MIGRACJI), 'utf8') }));

  it('test widzi funkcje z migracji (kontrola, że patrzy we właściwe miejsce)', () => {
    // Po usunięciu poleceń „revoke” każda funkcja z fundamentu musi zostać zgłoszona.
    const fundament = migracje.find((m) => m.nazwa.endsWith('_fundament.sql'));
    const bezOdbierania = fundament!.sql.replace(/^revoke\b.*$/gim, '');
    expect(funkcjeBezOdebranegoPrawa(bezOdbierania)).toEqual([
      'public.przytnij_imie',
      'public.sprawdz_pozycje_barku',
      'public.sprawdz_nick_konta',
      'public.tabele_bez_rls',
    ]);
  });

  it.each(migracje)('$nazwa: każda funkcja ma „revoke execute … from public”', ({ sql }) => {
    expect(funkcjeBezOdebranegoPrawa(sql)).toEqual([]);
  });
});

describe('sprawdzanie migracji (przykłady)', () => {
  const FUNKCJA = 'create function public.f(a int) returns int language sql as $$ select a; $$;\n';
  const ODEBRANIE = 'revoke execute on function public.f(int) from public, anon, authenticated;\n';

  it.each([
    ['revoke po utworzeniu', FUNKCJA + ODEBRANIE],
    ['revoke all, nazwa bez schematu', FUNKCJA + 'REVOKE ALL ON FUNCTION f(int) FROM PUBLIC;'],
    ['nadanie roli po odebraniu', FUNKCJA + ODEBRANIE + 'grant execute on function public.f(int) to authenticated;'],
    [
      'dwie funkcje w jednym revoke',
      FUNKCJA +
        'create or replace function public.g() returns int language sql as $a$ select 1 $a$;\n' +
        'revoke execute\n  on function public.f(int), public.g()\n  from public;',
    ],
  ])('przyjmuje: %s', (_opis, sql) => {
    expect(funkcjeBezOdebranegoPrawa(sql)).toEqual([]);
  });

  it.each([
    ['brak revoke', FUNKCJA],
    ['revoke tylko od ról aplikacji', FUNKCJA + 'revoke execute on function public.f(int) from anon, authenticated;'],
    ['revoke w komentarzu', `${FUNKCJA}-- ${ODEBRANIE}/* ${ODEBRANIE} */`],
    ['revoke w ciele funkcji', `create function public.f() returns void language plpgsql as $$ begin ${ODEBRANIE} end $$;`],
    ['revoke przed utworzeniem', ODEBRANIE + FUNKCJA],
    ['revoke innej funkcji', FUNKCJA + 'revoke execute on function public.inna() from public;'],
    ['druga wersja tej samej nazwy bez revoke', FUNKCJA + FUNKCJA + ODEBRANIE],
  ])('zgłasza: %s', (_opis, sql) => {
    expect(funkcjeBezOdebranegoPrawa(sql)).toEqual(['public.f']);
  });
});
