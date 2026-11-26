// Wspólne ustawienia testów komponentów: React działa tu jak w przeglądarce (jsdom),
// a po każdym teście ekran jest czyszczony.
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});
