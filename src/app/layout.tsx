import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

// Fonty z paczek npm trafiają do aplikacji; przeglądarka nie łączy się z serwerami Google (DEC-22).
// Tylko grubość 400, znaki łacińskie i polskie.
import '@fontsource/saira-condensed/latin-400.css';
import '@fontsource/saira-condensed/latin-ext-400.css';
import '@fontsource/eb-garamond/latin-400.css';
import '@fontsource/eb-garamond/latin-ext-400.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-ext-400.css';

import '../style/tokeny.css';
import '../style/globalne.css';

import { EKRANY_STARTOWE, KOLOR_TLA, NAZWA_APLIKACJI, OPIS_APLIKACJI } from '../domena/pwa.ts';
import { RejestracjaSerwisu } from '../komponenty/RejestracjaSerwisu.tsx';

export const metadata: Metadata = {
  title: NAZWA_APLIKACJI,
  description: OPIS_APLIKACJI,
  applicationName: NAZWA_APLIKACJI,
  // iPhone („Do ekranu początkowego”, F13): nazwa pod ikoną, czarny pasek systemowy i ekran startowy.
  appleWebApp: {
    capable: true,
    title: NAZWA_APLIKACJI,
    statusBarStyle: 'black',
    startupImage: EKRANY_STARTOWE.map((ekran) => ({ url: ekran.plik, media: ekran.warunek })),
  },
  // Next.js dodaje tylko nowszą nazwę tego znacznika; ekran startowy iPhone’a korzysta ze starszej.
  other: { 'apple-mobile-web-app-capable': 'yes' },
};

export const viewport: Viewport = {
  themeColor: KOLOR_TLA,
};

export default function Uklad({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body>
        {children}
        <RejestracjaSerwisu />
      </body>
    </html>
  );
}
