// Opis aplikacji dla telefonu (F13): nazwa, ikony, czarny ekran startowy, bez paska adresu, w pionie.
// Next.js udostępnia go pod adresem /manifest.webmanifest i dopisuje odnośnik do każdej strony.
import type { MetadataRoute } from 'next';
import { EKRAN_BARKU } from '../domena/dostep.ts';
import { IKONY_MANIFESTU, KOLOR_TLA, NAZWA_APLIKACJI, OPIS_APLIKACJI } from '../domena/pwa.ts';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: NAZWA_APLIKACJI,
    short_name: NAZWA_APLIKACJI,
    description: OPIS_APLIKACJI,
    lang: 'pl',
    // Z ikony otwiera się barek; bez ważnej sesji proxy odsyła na logowanie.
    start_url: EKRAN_BARKU,
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: KOLOR_TLA,
    theme_color: KOLOR_TLA,
    icons: IKONY_MANIFESTU,
  };
}
