// Skrypt działający w tle (F13). Robi jedną rzecz: gdy strony nie da się pobrać, bo nie ma sieci,
// pokazuje ekran „Brak połączenia”. W pamięci podręcznej zapisuje wyłącznie ten ekran — nigdy
// odpowiedzi aplikacji ani danych barku i profilu (F13-KA5).

// Numer wersji nadaje „npm run pwa:pliki” na podstawie treści ekranu: nowy ekran to nowa pamięć,
// a stara jest usuwana.
const WERSJA = '399cca6f';
const PAMIEC = `vibekoktajl-${WERSJA}`;
const STRONA = '/offline.html';

self.addEventListener('install', (zdarzenie) => {
  zdarzenie.waitUntil(
    (async () => {
      const pamiec = await caches.open(PAMIEC);
      // „reload”: świeży plik z serwera, z pominięciem zwykłej pamięci przeglądarki.
      await pamiec.add(new Request(STRONA, { cache: 'reload' }));
      // Nowa wersja działa od razu, bez czekania na zamknięcie aplikacji.
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (zdarzenie) => {
  zdarzenie.waitUntil(
    (async () => {
      const nazwy = await caches.keys();
      await Promise.all(nazwy.filter((nazwa) => nazwa !== PAMIEC).map((nazwa) => caches.delete(nazwa)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (zdarzenie) => {
  // Zajmujemy się tylko otwieraniem stron. Dane i pliki idą do sieci tak, jakby skryptu nie było.
  if (zdarzenie.request.mode !== 'navigate') return;
  zdarzenie.respondWith(
    fetch(zdarzenie.request).catch(async () => {
      const zapisana = await caches.match(STRONA, { cacheName: PAMIEC });
      return zapisana ?? Response.error();
    }),
  );
});
