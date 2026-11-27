// Nagłówek z powitaniem dla ekranów innych niż powitalny. Tylko po stronie serwera.
import { odczytajImie } from '../dane/profil.ts';
import { klientSerwera } from '../dane/serwer.ts';
import { Naglowek } from './Naglowek.tsx';
import type { Krok } from './PasekKrokow.tsx';

export async function NaglowekZImieniem({ aktywne, krok }: { aktywne?: 'konto'; krok?: Krok | null }) {
  // Bez profilu albo przy błędzie odczytu nagłówek jest po prostu bez powitania.
  const profil = await odczytajImie(await klientSerwera());
  return <Naglowek aktywne={aktywne} krok={krok} imie={profil.ok ? profil.imie : null} />;
}
