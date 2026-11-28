'use client';

// Włącza skrypt działający w tle (public/sw.js), który bez sieci pokazuje ekran „Brak połączenia” (F13).
// Tylko w zbudowanej aplikacji: przy pracy nad kodem przeszkadzałby w odświeżaniu stron.
import { useEffect } from 'react';
import { PLIK_SERWISU } from '../domena/pwa.ts';

export function RejestracjaSerwisu() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    // „none”: nowej wersji skryptu przeglądarka zawsze szuka na serwerze, nie w swojej pamięci.
    // Gdy rejestracja się nie uda (np. tryb prywatny), aplikacja działa dalej, tylko bez tego ekranu.
    navigator.serviceWorker.register(PLIK_SERWISU, { scope: '/', updateViaCache: 'none' }).catch(() => {});
  }, []);

  return null;
}
