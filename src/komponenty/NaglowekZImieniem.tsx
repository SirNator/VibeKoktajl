// Nagłówek z powitaniem dla ekranów innych niż powitalny. Tylko po stronie serwera.
import { odczytajImie } from '../dane/profil.ts';
import { klientSerwera } from '../dane/serwer.ts';
import { Naglowek } from './Naglowek.tsx';

export async function NaglowekZImieniem({ aktywne }: { aktywne?: 'konto' }) {
  // Bez profilu albo przy błędzie odczytu nagłówek jest po prostu bez powitania.
  const profil = await odczytajImie(await klientSerwera());
  return <Naglowek aktywne={aktywne} imie={profil.ok ? profil.imie : null} />;
}
