// Instalacja na telefonie (F13): nazwa, ikony, ekrany startowe iPhone’a i komunikaty o braku sieci.
// Korzystają z tego manifest, układ strony i skrypt, który tworzy pliki w public/ (npm run pwa:pliki).
import { KOMUNIKATY } from './konto.ts';

export const NAZWA_APLIKACJI = 'VibeKoktajl';
export const OPIS_APLIKACJI = 'Dobierz drinki na każdą okazję z tego, co masz w barku.';
/** Tło ekranu startowego i kolor paska systemowego (`--bg` z DESIGN.md). */
export const KOLOR_TLA = '#000000';

export const PLIK_SERWISU = '/sw.js';
/** Jedyny plik, który aplikacja zapisuje w pamięci podręcznej przeglądarki (F13-KA5). */
export const STRONA_BRAKU_POLACZENIA = '/offline.html';

export const KOMUNIKATY_BRAKU_POLACZENIA = {
  tresc: KOMUNIKATY.brakSieci,
  przycisk: 'Spróbuj ponownie',
};

export type Ikona = { src: string; sizes: string; type: 'image/png'; purpose: 'any' | 'maskable' };

const ikona = (bok: number, purpose: Ikona['purpose'], nazwa: string): Ikona => ({
  src: `/ikony/${nazwa}-${bok}.png`,
  sizes: `${bok}x${bok}`,
  type: 'image/png',
  purpose,
});

/** „maskable” ma większy margines: Android przycina ją do koła albo innego kształtu. */
export const IKONY_MANIFESTU: Ikona[] = [
  ikona(192, 'any', 'ikona'),
  ikona(512, 'any', 'ikona'),
  ikona(192, 'maskable', 'ikona-maskowalna'),
  ikona(512, 'maskable', 'ikona-maskowalna'),
];

// Rozmiary ekranów iPhone’ów w pionie: szerokość i wysokość w punktach oraz gęstość pikseli.
// Telefon spoza listy uruchamia aplikację normalnie, tylko bez własnego ekranu startowego.
const EKRANY_IPHONE: [number, number, number][] = [
  [375, 667, 2],
  [414, 736, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 896, 3],
  [390, 844, 3],
  [428, 926, 3],
  [393, 852, 3],
  [430, 932, 3],
  [402, 874, 3],
  [420, 912, 3],
  [440, 956, 3],
];

export const EKRANY_STARTOWE = EKRANY_IPHONE.map(([szerokosc, wysokosc, gestosc]) => {
  const piksele = { szerokosc: szerokosc * gestosc, wysokosc: wysokosc * gestosc };
  return {
    plik: `/ikony/start-${piksele.szerokosc}x${piksele.wysokosc}.png`,
    gestosc,
    piksele,
    warunek:
      `(device-width: ${szerokosc}px) and (device-height: ${wysokosc}px) and ` +
      `(-webkit-device-pixel-ratio: ${gestosc}) and (orientation: portrait)`,
  };
});

/**
 * Kieliszek z ekranu powitalnego (`IkonaKieliszka`) jako fragment SVG. Rysunek zajmuje pole od 15 do 85
 * w poziomie i od 12 do 104 w pionie, więc jego środek to punkt (50, 58).
 */
export function rysunekKieliszka(kolory: { linia: string; kropla: string }, grubosc: number): string {
  const linia = `stroke="${kolory.linia}" stroke-width="${grubosc}"`;
  return (
    `<path d="M15 12h70L50 58z" fill="rgba(255,255,255,.08)" ${linia} stroke-linejoin="round"/>` +
    `<path d="M50 58v42M30 104h40" fill="none" ${linia} stroke-linecap="round"/>` +
    `<circle cx="68" cy="22" r="7" fill="${kolory.kropla}"/>`
  );
}
