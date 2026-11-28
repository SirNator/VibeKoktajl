'use client';

// Obraz drinka (karty F09 i F10), zdjęcie produktu (F07) i jego miniatura. Bez pliku albo gdy się
// nie wczyta, pokazujemy grafikę zastępczą w tym samym miejscu: dla drinka kieliszek, dla
// produktu sylwetkę według kategorii.
import { useState, type ReactNode } from 'react';
import type { Kategoria } from '../domena/barek.ts';
import { KOMUNIKATY_PRODUKTU } from '../domena/produkt.ts';
import { IkonaKieliszka } from './IkonaKieliszka.tsx';
import { SylwetkaProduktu } from './SylwetkaProduktu.tsx';

function Obraz({
  adres,
  klasa,
  szerokosc,
  wysokosc,
  zastepczy,
  opisZastepczego,
  odRazu = false,
}: {
  adres: string | null;
  klasa: string;
  szerokosc: number;
  wysokosc: number;
  zastepczy: ReactNode;
  /** Czytany przez czytnik ekranu zamiast brakującego obrazu; bez niego grafika jest ozdobą. */
  opisZastepczego?: string;
  /** Obraz na górze ekranu wczytujemy bez czekania na przewinięcie. */
  odRazu?: boolean;
}) {
  const [nieWczytany, setNieWczytany] = useState(false);
  if (!adres || nieWczytany) {
    return (
      <div
        className={`${klasa} obraz-zastepczy`}
        role={opisZastepczego && 'img'}
        aria-label={opisZastepczego}
      >
        {zastepczy}
      </div>
    );
  }
  return (
    // Plik ma już rozmiar przygotowany przy imporcie, więc nie przetwarzamy go drugi raz.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={klasa}
      src={adres}
      // Obraz powtarza nazwę, która stoi obok.
      alt=""
      width={szerokosc}
      height={wysokosc}
      loading={odRazu ? 'eager' : 'lazy'}
      // Obraz mógł się nie wczytać, zanim ekran ożył w przeglądarce.
      ref={(obraz) => {
        if (obraz?.complete && obraz.naturalWidth === 0) setNieWczytany(true);
      }}
      onError={() => setNieWczytany(true)}
    />
  );
}

export function ObrazDrinka({ adres }: { adres: string | null }) {
  return (
    <Obraz
      key={adres}
      adres={adres}
      klasa="obraz-drinka"
      szerokosc={480}
      wysokosc={360}
      zastepczy={<IkonaKieliszka />}
    />
  );
}

type ZdjecieZKategoria = { adres: string | null; kategoria: Kategoria };

/** Duże zdjęcie produktu w ciemnej ramce (E3). */
export function ZdjecieProduktu({ adres, kategoria }: ZdjecieZKategoria) {
  return (
    <div className="ramka-zdjecia">
      <Obraz
        key={adres}
        adres={adres}
        klasa="zdjecie-produktu"
        szerokosc={480}
        wysokosc={480}
        zastepczy={<SylwetkaProduktu kategoria={kategoria} />}
        opisZastepczego={KOMUNIKATY_PRODUKTU.brakZdjecia}
        odRazu
      />
    </div>
  );
}

export function MiniaturaProduktu({ adres, kategoria }: ZdjecieZKategoria) {
  return (
    <Obraz
      key={adres}
      adres={adres}
      klasa="miniatura"
      szerokosc={64}
      wysokosc={64}
      zastepczy={<SylwetkaProduktu kategoria={kategoria} />}
      opisZastepczego={KOMUNIKATY_PRODUKTU.brakZdjecia}
    />
  );
}
