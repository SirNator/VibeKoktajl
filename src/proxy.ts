// Działa przed każdą stroną: odświeża sesję w ciasteczkach i odsyła niezalogowanych na logowanie.
// Danych strzegą reguły w bazie; to przekierowanie jest dodatkową warstwą.
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { ustawieniaCiasteczek } from './domena/ciasteczka.ts';
import { przekierowanie } from './domena/dostep.ts';
import {
  ZMIENNE_APLIKACJI,
  brakujaceZmienne,
  publiczneZmienneZNiedozwolonymKluczem,
} from './domena/konfiguracja.ts';

export async function proxy(zadanie: NextRequest) {
  let odpowiedz = NextResponse.next({ request: zadanie });
  let zalogowany = false;
  // Nagłówki zakazujące zapamiętywania odpowiedzi z ciasteczkami sesji.
  let naglowki: Record<string, string> = {};

  // Przy złych ustawieniach nikt nie jest zalogowany, a ekran startowy pokazuje, czego brakuje.
  const gotowe =
    brakujaceZmienne(process.env, ZMIENNE_APLIKACJI).length === 0 &&
    publiczneZmienneZNiedozwolonymKluczem(process.env).length === 0;

  if (gotowe) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!.trim(),
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
      {
        cookieOptions: ustawieniaCiasteczek(
          zadanie.headers.get('x-forwarded-proto') ?? zadanie.nextUrl.protocol,
        ),
        cookies: {
          getAll: () => zadanie.cookies.getAll(),
          setAll: (nowe, doUstawienia) => {
            for (const { name, value } of nowe) zadanie.cookies.set(name, value);
            odpowiedz = NextResponse.next({ request: zadanie });
            for (const { name, value, options } of nowe) odpowiedz.cookies.set(name, value, options);
            naglowki = { ...naglowki, ...doUstawienia };
          },
        },
      },
    );
    // getUser pyta usługę logowania, więc nie wystarczy podrobione ciasteczko.
    const { data } = await supabase.auth.getUser();
    zalogowany = Boolean(data.user);
  }

  const cel = przekierowanie(zadanie.nextUrl.pathname, zalogowany);
  let wynik = odpowiedz;
  if (cel) {
    const adres = zadanie.nextUrl.clone();
    adres.pathname = cel;
    adres.search = '';
    wynik = NextResponse.redirect(adres);
    // Odświeżona albo skasowana sesja musi dotrzeć do przeglądarki także z przekierowaniem.
    for (const ciasteczko of odpowiedz.cookies.getAll()) wynik.cookies.set(ciasteczko);
  }
  for (const [nazwa, wartosc] of Object.entries(naglowki)) wynik.headers.set(nazwa, wartosc);
  return wynik;
}

export const config = {
  // Wszystko poza plikami aplikacji i obrazkami.
  matcher: ['/((?!_next/|__next|.*\\.(?:ico|png|jpg|webp|svg|woff2|webmanifest|js|html|txt)$).*)'],
};
