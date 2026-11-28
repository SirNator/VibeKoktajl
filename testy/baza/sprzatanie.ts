// Ustawienie testów bazy: po każdym pliku żadne konto tymczasowe nie zostaje na projekcie.
// Działa po sprzątaniu samego testu (vitest wykonuje „afterAll” od ostatnio dodanego).
import { afterAll } from 'vitest';

// Pomocnik wczytujemy dopiero po testach: wczytany wcześniej ominąłby atrapy zakładane przez plik
// testów. To ten sam egzemplarz, którego używał test, więc zna jego konta.
afterAll(async () => {
  const { usunPozostaleKonta } = await import('./pomoc.ts');
  await usunPozostaleKonta();
});
