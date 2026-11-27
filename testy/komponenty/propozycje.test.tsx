// F09: karty drinków na ekranie propozycji. Treści i barek są wymyślone.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Ladowanie from '../../src/app/propozycje/loading.tsx';
import type { Przepis } from '../../src/domena/dobor.ts';
import type { DanePropozycji } from '../../src/domena/karty.ts';
import { BEZ_WYBORU } from '../../src/domena/wybory.ts';
import { ListaPropozycji, type Parametry } from '../../src/komponenty/ListaPropozycji.tsx';
import { wyczyscWybory, zapiszPamiec } from '../../src/komponenty/pamiecWyborow.ts';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));

function przepis(klucz: string, nazwa: string, reszta: Partial<Przepis> = {}): Przepis {
  return {
    klucz,
    nazwa,
    profileSmaku: ['kwasny'],
    moc: 'sredni',
    popularny: false,
    okazje: ['randka'],
    skladniki: [{ rodzaj: 'gin', ilosc: 40, jednostka: 'ml' }],
    ...reszta,
  };
}

const PRZEPISY = [
  przepis('mul', 'Muł', {
    popularny: true,
    skladniki: [
      { rodzaj: 'wodka', ilosc: 40, jednostka: 'ml' },
      { rodzaj: 'ginger-beer', ilosc: 100, jednostka: 'ml' },
      { rodzaj: 'cukier', ilosc: 1, jednostka: 'lyzeczki' },
    ],
  }),
  przepis('gimlet', 'Gimlet'),
  ...Array.from({ length: 4 }, (_, i) => przepis(`inny-${i + 1}`, `Inny ${i + 1}`, { okazje: ['urodziny'] })),
];

const DANE: DanePropozycji = {
  okazje: [{ klucz: 'randka', nazwa: 'Randka', slowaKluczowe: ['randk'], kolejnosc: 1 }],
  przepisy: PRZEPISY,
  barek: [
    { rodzaj: 'wodka', nazwaRodzaju: 'Wódka', alkohol: true, pojemnoscMl: 700, liczbaSztuk: null, stan: 100 },
    { rodzaj: 'ginger-beer', nazwaRodzaju: 'Ginger beer', alkohol: false, pojemnoscMl: 330, liczbaSztuk: null, stan: 100 },
    { rodzaj: 'gin', nazwaRodzaju: 'Gin', alkohol: true, pojemnoscMl: 700, liczbaSztuk: null, stan: 100 },
  ],
  drinki: Object.fromEntries(
    PRZEPISY.map((p) => [
      p.klucz,
      {
        opis: `Opis: ${p.nazwa}.`,
        sposobPodania: 'Wysoka szklanka z lodem.',
        obraz: p.klucz === 'gimlet' ? null : `https://usluga.invalid/${p.klucz}.webp`,
      },
    ]),
  ),
  nazwyRodzajow: { wodka: 'Wódka', 'ginger-beer': 'Ginger beer', cukier: 'Cukier', gin: 'Gin' },
};

const pokaz = async (parametry: Parametry) => {
  await act(async () => {
    render(<ListaPropozycji parametry={parametry} dane={DANE} />);
  });
};
const karty = () => screen.getAllByRole('listitem');
const karta = (nazwa: string) => screen.getByRole('heading', { level: 2, name: nazwa }).closest('li')!;
const znaczniki = (element: HTMLElement) =>
  [...element.querySelectorAll('.skladniki-karty .znacznik')].map((z) => z.textContent);

beforeEach(() => {
  wyczyscWybory();
});

describe('F09-KA4: karty w kolejności z doboru', () => {
  it('5 wyników to 5 kart, a „Podobne” stoją na końcu', async () => {
    await pokaz({ osoby: '1', okazja: 'randka' });

    expect(karty().map((k) => k.querySelector('h2')!.textContent)).toEqual([
      'Gimlet',
      'Muł',
      'Inny 1',
      'Inny 2',
      'Inny 3',
    ]);
    expect(karty().map((k) => within(k).queryByText('Podobne') !== null)).toEqual([false, false, true, true, true]);
  });
});

describe('zawartość karty', () => {
  it('ma obraz, nazwę, opis, podanie, znaczniki, podsumowanie i przycisk', async () => {
    await pokaz({ osoby: '6', okazja: 'randka' });
    const mul = karta('Muł');

    expect(mul.querySelector('img')!.getAttribute('src')).toBe('https://usluga.invalid/mul.webp');
    expect(within(mul).getByText('Opis: Muł.')).toBeTruthy();
    expect(mul.querySelector('.podanie')!.textContent).toBe('Podanie: Wysoka szklanka z lodem.');
    expect(znaczniki(mul)).toEqual(['✓ Wódka', 'za mało: Ginger beer', 'brakuje: Cukier']);
    expect(within(mul).getByText('Do dokupienia na 6 osób: 2 składniki')).toBeTruthy();
    // Szczegóły buduje F10; do tego czasu przycisk jest nieaktywny.
    const szczegoly = within(mul).getByRole('button', { name: 'Zobacz szczegóły' }) as HTMLButtonElement;
    expect(szczegoly.disabled).toBe(true);
    expect(within(mul).getByText('wkrótce')).toBeTruthy();
  });

  it('po zmianie z 6 osób na 1 „za mało” zmienia się w „✓”', async () => {
    await pokaz({ osoby: '1', okazja: 'randka' });

    expect(znaczniki(karta('Muł'))).toEqual(['✓ Wódka', '✓ Ginger beer', 'brakuje: Cukier']);
    expect(within(karta('Muł')).getByText('Do dokupienia na 1 osobę: 1 składnik')).toBeTruthy();
    expect(within(karta('Gimlet')).getByText('Masz wszystko na 1 osobę')).toBeTruthy();
  });

  it('bez obrazu pokazuje grafikę zastępczą', async () => {
    await pokaz({ osoby: '1', okazja: 'randka' });

    expect(karta('Gimlet').querySelector('img')).toBeNull();
    expect(karta('Gimlet').querySelector('.obraz-zastepczy svg')).not.toBeNull();
  });

  it('obraz, który się nie wczytał, zastępuje grafika', async () => {
    await pokaz({ osoby: '1', okazja: 'randka' });

    await act(async () => {
      fireEvent.error(karta('Muł').querySelector('img')!);
    });

    expect(karta('Muł').querySelector('img')).toBeNull();
    expect(karta('Muł').querySelector('.obraz-zastepczy')).not.toBeNull();
  });
});

describe('E5: linia kryteriów i stany', () => {
  it('pod nagłówkiem są kryteria z rozpoznaną okazją, bez treści opisu', async () => {
    zapiszPamiec({ wybory: BEZ_WYBORU, wyslane: { adres: '/propozycje?osoby=2', opis: 'romantyczna randka' } });

    await pokaz({ osoby: '2', smak: 'kwasny', baza: 'gin' });

    expect(screen.getByText('Kryteria: Randka · opis własny · 2 osoby · Kwaśny · baza: Gin')).toBeTruthy();
    expect(screen.queryByText(/romantyczna/)).toBeNull();
  });

  it('wejście bez wyników: „Nie wybrano jeszcze okazji”, bez kart i bez linii kryteriów', async () => {
    await pokaz({});

    expect(screen.getByRole('heading', { name: 'Nie wybrano jeszcze okazji' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Wybierz okazję' }).getAttribute('href')).toBe('/okazja');
    expect(screen.queryByRole('listitem')).toBeNull();
    expect(screen.queryByText(/^Kryteria:/)).toBeNull();
  });

  it('podczas wczytywania strony widać stan ładowania', () => {
    render(<Ladowanie />);

    expect(screen.getByRole('status').textContent).toBe('Dobieramy drinki…');
  });
});
