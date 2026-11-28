// MVP-Z6 (F02-Z6): strona „nie znaleziono” po polsku, z nagłówkiem i drogą powrotną.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NieZnaleziono, { metadata } from '../../src/app/not-found.tsx';

describe('strona „nie znaleziono”', () => {
  it('ma polski nagłówek, wyjaśnienie i tytuł karty', () => {
    render(<NieZnaleziono />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Nie znaleziono strony');
    expect(screen.getByText('Pod tym adresem nic nie ma. Sprawdź adres albo wróć do aplikacji.')).toBeDefined();
    expect(metadata.title).toBe('Nie znaleziono strony — VibeKoktajl');
    expect(document.body.textContent).not.toMatch(/not\s*found|could not/i);
  });

  it('ma jeden przycisk główny prowadzący do aplikacji', () => {
    render(<NieZnaleziono />);

    expect(document.querySelectorAll('.przycisk-glowny')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Wróć do aplikacji' }).getAttribute('href')).toBe('/');
  });

  it('ma nagłówek aplikacji z „Konto” i paskiem kroków, bez zaznaczenia', () => {
    render(<NieZnaleziono />);

    expect(screen.getByRole('link', { name: 'Konto' }).getAttribute('href')).toBe('/konto');
    expect(screen.getByRole('navigation', { name: 'Kroki' })).toBeDefined();
    expect(document.querySelector('[aria-current]')).toBeNull();
  });
});
