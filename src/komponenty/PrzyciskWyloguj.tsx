'use client';

import { useState } from 'react';
import { wyloguj } from '../dane/konto.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { EKRAN_LOGOWANIA } from '../domena/dostep.ts';
import { pojedynczo } from '../domena/pojedynczo.ts';
import { wyczyscWybory } from './pamiecWyborow.ts';

export function PrzyciskWyloguj() {
  const [wylogowywanie, ustawWylogowywanie] = useState(false);
  const [raz] = useState(pojedynczo);

  return (
    <button
      type="button"
      className="przycisk-glowny"
      disabled={wylogowywanie}
      onClick={() =>
        void raz(async () => {
          ustawWylogowywanie(true);
          await wyloguj(klientPrzegladarki());
          wyczyscWybory();
          // replace: przycisk „wstecz” nie wraca do ekranu konta.
          window.location.replace(EKRAN_LOGOWANIA);
        })
      }
    >
      Wyloguj się
    </button>
  );
}
