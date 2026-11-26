// Pomocnicze dla testów komponentów. Usługę udają atrapy: testy nie łączą się z siecią.

/** Obietnica, którą test kończy sam: pozwala zobaczyć ekran w trakcie zapisu. */
export function wstrzymana<T>() {
  let zakoncz!: (wartosc: T) => void;
  const obietnica = new Promise<T>((spelnij) => {
    zakoncz = spelnij;
  });
  return { obietnica, zakoncz };
}
