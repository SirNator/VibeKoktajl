'use client';

// Obraz drinka i miniatura produktu (karty F09 i F10). Bez pliku albo gdy się nie wczyta,
// pokazujemy grafikę zastępczą w tym samym miejscu.
import { useState } from 'react';
import { IkonaKieliszka } from './IkonaKieliszka.tsx';

function Obraz({
  adres,
  klasa,
  szerokosc,
  wysokosc,
}: {
  adres: string | null;
  klasa: string;
  szerokosc: number;
  wysokosc: number;
}) {
  const [nieWczytany, setNieWczytany] = useState(false);
  if (!adres || nieWczytany) {
    return (
      <div className={`${klasa} obraz-zastepczy`}>
        <IkonaKieliszka />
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
      loading="lazy"
      // Obraz mógł się nie wczytać, zanim ekran ożył w przeglądarce.
      ref={(obraz) => {
        if (obraz?.complete && obraz.naturalWidth === 0) setNieWczytany(true);
      }}
      onError={() => setNieWczytany(true)}
    />
  );
}

export function ObrazDrinka({ adres }: { adres: string | null }) {
  return <Obraz key={adres} adres={adres} klasa="obraz-drinka" szerokosc={480} wysokosc={360} />;
}

export function MiniaturaProduktu({ adres }: { adres: string | null }) {
  return <Obraz key={adres} adres={adres} klasa="miniatura" szerokosc={64} wysokosc={64} />;
}
