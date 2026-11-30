// „Informacja o danych” mówi, kto przetwarza dane: baza i hosting (MVP-Z3). Brzmienie
// zaakceptowane przez właściciela 30.11.2026.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EkranODanych from '../../src/app/dane/page.tsx';
import { ZbieraneDane } from '../../src/komponenty/ZbieraneDane.tsx';

const tekst = () => document.body.textContent!.replace(/\s+/g, ' ');

describe('informacja o danych', () => {
  it('mówi, gdzie Supabase przechowuje dane', () => {
    render(<ZbieraneDane />);

    expect(tekst()).toContain(
      'usługa bazy danych i logowania Supabase na serwerach w Unii Europejskiej (Frankfurt)',
    );
  });

  it('wymienia hosting: co przetwarza Vercel, jak długo trzyma dzienniki i że także poza UE', () => {
    render(<ZbieraneDane />);

    for (const fragment of [
      'Stronę aplikacji udostępnia firma Vercel.',
      'przetwarza ona Twój adres IP i dane zapytań',
      'Dzienniki działania aplikacji przechowuje w obecnym planie przez godzinę',
      'także poza Unią Europejską, głównie w Stanach Zjednoczonych',
      'Zapisy w dziennikach Vercel znikają według zasad tej usługi.',
    ]) {
      expect(tekst()).toContain(fragment);
    }
  });

  it('ten sam tekst widać na ekranie dostępnym bez logowania', () => {
    render(<EkranODanych />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Informacja o danych');
    expect(tekst()).toContain('Stronę aplikacji udostępnia firma Vercel.');
  });
});
