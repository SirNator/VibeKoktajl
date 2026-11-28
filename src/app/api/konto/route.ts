// DELETE /api/konto: usunięcie konta zalogowanego użytkownika (karta F14).
// Proxy nie przekierowuje tej trasy; sesję sprawdza ona sama i odpowiada kodem, nie stroną.
import { NextResponse } from 'next/server';
import { klientSerwera } from '../../../dane/serwer.ts';
import {
  nickZZapytania,
  zTegoSamegoAdresu,
  type WynikUsuwania,
} from '../../../domena/usuwanie-konta.ts';
import { klientPelnychUprawnien } from '../../../serwer/klient-pelny.ts';
import { usunKonto } from '../../../serwer/usuwanie-konta.ts';

const STATUSY: Record<WynikUsuwania, number> = { usuniete: 200, zly_nick: 400, brak_sesji: 401, blad: 500 };

/** W odpowiedzi jest tylko kod wyniku: bez nicku i bez treści błędów usługi. */
const odpowiedz = (wynik: string, status: number) =>
  NextResponse.json({ wynik }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function DELETE(zapytanie: Request) {
  if (!zTegoSamegoAdresu(zapytanie.headers, zapytanie.url)) return odpowiedz('obce_zapytanie', 403);

  const nick = nickZZapytania(await zapytanie.json().catch(() => null));
  if (nick === null) return odpowiedz('zle_zapytanie', 400);

  const wynik = await usunKonto(await klientSerwera(), klientPelnychUprawnien, nick);
  return odpowiedz(wynik, STATUSY[wynik]);
}
