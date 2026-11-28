'use client';

// „Wybieram ten drink” na ekranie drinka (karta F12): zapisuje wybór i otwiera listę zakupów.
// Po nieudanym zapisie zostajemy na ekranie drinka z komunikatem; bez sieci mówi o połączeniu.
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import { zapiszWybor, type ZapisWyboru } from '../dane/wybor.ts';
import { EKRAN_WYBORU } from '../domena/dostep.ts';
import type { Wersja } from '../domena/drink.ts';
import { KOMUNIKATY } from '../domena/konto.ts';
import { pojedynczo } from '../domena/pojedynczo.ts';
import { KOMUNIKATY_ZAKUPOW } from '../domena/zakupy.ts';
import { useGotowy } from './useGotowy.ts';

export function WybierzDrinka({
  przepisId,
  osoby,
  wersja,
  zapiszUstawienia,
}: {
  przepisId: string;
  osoby: number;
  wersja: Wersja;
  /** Dopisuje suwaki, których jeszcze nie ma w bazie: z niej liczy się lista zakupów (F11). */
  zapiszUstawienia: () => Promise<ZapisWyboru>;
}) {
  const router = useRouter();
  const gotowy = useGotowy();
  const [raz] = useState(pojedynczo);
  const [zapisuje, ustawZapisuje] = useState(false);
  const [otwiera, uruchom] = useTransition();
  const [blad, ustawBlad] = useState<string | null>(null);

  function wybierz() {
    void raz(async () => {
      ustawZapisuje(true);
      ustawBlad(null);
      let zapis = await zapiszUstawienia();
      if (zapis === true) zapis = await zapiszWybor(klientPrzegladarki(), przepisId, osoby, wersja);
      if (zapis === true) {
        uruchom(() => {
          router.push(EKRAN_WYBORU);
          // Next pamięta ekrany dla przycisku „Wstecz”: bez odświeżenia wróciłby stary wybór.
          router.refresh();
        });
      } else ustawBlad(zapis === 'brak_sieci' ? KOMUNIKATY.brakSieci : KOMUNIKATY_ZAKUPOW.bladZapisu);
      ustawZapisuje(false);
    });
  }

  return (
    <div className="wybor-drinka">
      <button type="button" className="przycisk-glowny" disabled={!gotowy || zapisuje || otwiera} onClick={wybierz}>
        Wybieram ten drink
      </button>
      {blad && (
        <p className="komunikat komunikat-blad" role="alert">
          {blad}
        </p>
      )}
    </div>
  );
}
