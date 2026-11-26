// Blokada podwójnego kliknięcia: dopóki akcja trwa, kolejne wywołania są pomijane.

export function pojedynczo(): (akcja: () => Promise<void>) => Promise<boolean> {
  let trwa = false;
  return async (akcja) => {
    if (trwa) return false;
    trwa = true;
    try {
      await akcja();
      return true;
    } finally {
      trwa = false;
    }
  };
}
