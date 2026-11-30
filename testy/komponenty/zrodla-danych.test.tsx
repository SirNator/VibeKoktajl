// „Źródła danych”: informacja o obrazach z AI i link do samej licencji zdjęć (przegląd R3, 30.11.2026).
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { zrodlaZPliku } from '../../src/domena/zrodla.ts';
import { ZrodlaDanych } from '../../src/komponenty/ZrodlaDanych.tsx';

const wpis = {
  klucz: 'baza',
  nazwa: 'Baza próbna',
  adres: 'https://baza.test',
  licencja: 'zdjęcia na licencji próbnej',
  adres_licencji: 'https://baza.test/warunki',
};
const zeZdjeciami = {
  ...wpis,
  licencja_zdjec: 'CC próbna',
  adres_licencji_zdjec: 'https://licencja.test/zdjecia',
};

describe('„Źródła danych”', () => {
  it('mówi, że obrazy drinków wygenerowała AI, bez rozwijania listy', () => {
    render(<ZrodlaDanych zrodla={zrodlaZPliku([wpis])} />);

    const zdanie = screen.getByText(
      'Obrazy drinków wygenerowała sztuczna inteligencja (Google Gemini). To nie są zdjęcia prawdziwych drinków.',
    );
    expect(zdanie.closest('details')).toBeNull();
  });

  it('obok warunków źródła daje link do samej licencji zdjęć', () => {
    render(<ZrodlaDanych zrodla={zrodlaZPliku([zeZdjeciami])} />);

    expect(screen.getByRole('link', { name: 'Warunki licencji Baza próbna' }).getAttribute('href')).toBe(
      'https://baza.test/warunki',
    );
    expect(screen.getByRole('link', { name: 'Licencja zdjęć: CC próbna' }).getAttribute('href')).toBe(
      'https://licencja.test/zdjecia',
    );
  });

  // BR-Z4: układ (osobne wiersze) sprawdzono w przeglądarce; tu pilnujemy wspólnej ramki linków.
  it('oba linki do licencji są w jednej ramce, która układa je jeden pod drugim', () => {
    render(<ZrodlaDanych zrodla={zrodlaZPliku([zeZdjeciami])} />);

    const ramka = screen.getByRole('link', { name: 'Warunki licencji Baza próbna' }).parentElement;
    expect(ramka?.className).toBe('linki-licencji');
    expect(screen.getByRole('link', { name: 'Licencja zdjęć: CC próbna' }).parentElement).toBe(ramka);
  });

  it.each([
    ['bez pól o zdjęciach', wpis],
    ['z nazwą bez adresu', { ...wpis, licencja_zdjec: 'CC próbna' }],
    ['z adresem, który nie jest stroną', { ...zeZdjeciami, adres_licencji_zdjec: 'javascript:alert(1)' }],
  ])('%s nie ma linku do licencji zdjęć', (_opis, dane) => {
    render(<ZrodlaDanych zrodla={zrodlaZPliku([dane])} />);

    expect(screen.queryByRole('link', { name: /Licencja zdjęć/ })).toBeNull();
  });
});
