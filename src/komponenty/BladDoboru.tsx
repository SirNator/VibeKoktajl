'use client';

// Błąd wczytania danych do doboru (karta F08), drinka (F10) albo listy zakupów (F12). Ponowienie
// odczytuje dane od nowa; wybory zostają w pamięci karty przeglądarki i w adresie.
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { KOMUNIKATY_OKAZJI } from '../domena/wybory.ts';
import { useGotowy } from './useGotowy.ts';

export function BladDoboru({ komunikat = KOMUNIKATY_OKAZJI.bladDoboru }: { komunikat?: string }) {
  const [wczytuje, uruchom] = useTransition();
  const gotowy = useGotowy();
  const router = useRouter();

  return (
    <>
      <p className="komunikat komunikat-blad" role="alert">
        {komunikat}
      </p>
      <button
        type="button"
        className="przycisk-drugorzedny przycisk-zmien"
        disabled={!gotowy || wczytuje}
        onClick={() => uruchom(() => router.refresh())}
      >
        Odśwież
      </button>
    </>
  );
}
