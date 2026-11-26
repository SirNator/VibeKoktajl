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

export const metadata: Metadata = {
  title: 'VibeKoktajl',
  description: 'Dobierz drinki na każdą okazję z tego, co masz w barku.',
};

export const viewport: Viewport = {
  themeColor: '#000000',
};

export default function Uklad({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
