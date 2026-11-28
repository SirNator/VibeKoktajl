// F13-KA1: opis aplikacji dla telefonu ma wszystko, czego wymaga instalacja, a pliki, które wskazuje,
// istnieją i są dostępne także bez logowania. Bez sieci.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import config from '../../next.config.ts';
import manifest from '../../src/app/manifest.ts';
import {
  EKRANY_STARTOWE,
  IKONY_MANIFESTU,
  PLIK_SERWISU,
  STRONA_BRAKU_POLACZENIA,
} from '../../src/domena/pwa.ts';
import { config as konfiguracjaProxy } from '../../src/proxy.ts';
import {
  KOLORY_IKONY,
  jednakoweKonce,
  obrazy,
  serwisZWersja,
  stronaBrakuPolaczenia,
} from '../../skrypty/pwa-pliki.ts';

const KATALOG = fileURLToPath(new URL('../../', import.meta.url));
const sciezka = (plik: string) => join(KATALOG, plik);
const tekst = (plik: string) => jednakoweKonce(readFileSync(sciezka(plik), 'utf8'));

/** Piksele obrazka jako liczby RGB(A) oraz jego wymiary i informacja o przezroczystości. */
async function piksele(plik: string) {
  const obraz = sharp(sciezka(plik));
  const opis = await obraz.metadata();
  const { data, info } = await obraz.raw().toBuffer({ resolveWithObject: true });
  const punkt = (x: number, y: number) => {
    const od = (y * info.width + x) * info.channels;
    return [data[od], data[od + 1], data[od + 2]];
  };
  return { opis, szerokosc: info.width, wysokosc: info.height, punkt };
}

const czarny = (kolor: number[]) => kolor.every((skladowa) => skladowa === 0);

describe('opis aplikacji dla telefonu (manifest)', () => {
  const opis = manifest();

  it('ma nazwę, adres startowy i wyświetlanie bez paska adresu, w pionie', () => {
    expect(opis).toMatchObject({
      id: '/',
      name: 'VibeKoktajl',
      short_name: 'VibeKoktajl',
      lang: 'pl',
      start_url: '/barek',
      scope: '/',
      display: 'standalone',
      orientation: 'portrait',
    });
  });

  it('ma czarny ekran startowy', () => {
    expect(opis.background_color).toBe('#000000');
    expect(opis.theme_color).toBe('#000000');
  });

  it('ma ikony 192 i 512 oraz wersje przycinane przez telefon', () => {
    const rozmiary = opis.icons?.map((ikona) => `${ikona.sizes} ${ikona.purpose}`);
    expect(rozmiary).toEqual(['192x192 any', '512x512 any', '192x192 maskable', '512x512 maskable']);
  });

  it('niczego nie bierze z danych użytkownika', () => {
    expect(opis.start_url).not.toContain('?');
  });
});

describe('ikony i ekrany startowe', () => {
  it.each(IKONY_MANIFESTU)('$src ma zadeklarowany rozmiar, czarne tło i brak przezroczystości', async (ikona) => {
    const obraz = await piksele(`public${ikona.src}`);
    const bok = Number(ikona.sizes.split('x')[0]);
    expect([obraz.opis.format, obraz.szerokosc, obraz.wysokosc]).toEqual(['png', bok, bok]);
    expect(obraz.opis.hasAlpha).toBe(false);
    expect(czarny(obraz.punkt(0, 0))).toBe(true);
    expect(czarny(obraz.punkt(bok - 1, bok - 1))).toBe(true);
    // Przez środek ikony biegnie biała nóżka kieliszka.
    expect(obraz.punkt(bok / 2, Math.round(bok * 0.6))).toEqual([255, 255, 255]);
  });

  it.each(IKONY_MANIFESTU.filter((ikona) => ikona.purpose === 'maskable'))(
    '$src mieści kieliszek w kole, którego telefon nie obetnie (40% boku)',
    async (ikona) => {
      const obraz = await piksele(`public${ikona.src}`);
      const srodek = obraz.szerokosc / 2;
      let najdalej = 0;
      for (let y = 0; y < obraz.wysokosc; y++) {
        for (let x = 0; x < obraz.szerokosc; x++) {
          if (!czarny(obraz.punkt(x, y))) najdalej = Math.max(najdalej, Math.hypot(x - srodek, y - srodek));
        }
      }
      expect(najdalej).toBeGreaterThan(0);
      expect(najdalej).toBeLessThan(obraz.szerokosc * 0.4);
    },
  );

  it('ma ikonę dla iPhone’a (180 × 180) i ikonę karty przeglądarki', async () => {
    const iphone = await piksele('src/app/apple-icon.png');
    expect([iphone.szerokosc, iphone.wysokosc, iphone.opis.hasAlpha]).toEqual([180, 180, false]);
    expect(czarny(iphone.punkt(0, 0))).toBe(true);
    expect(existsSync(sciezka('src/app/icon.png'))).toBe(true);
  });

  it.each(EKRANY_STARTOWE)('ekran startowy $plik ma rozmiar ekranu i czarne tło', async (ekran) => {
    const obraz = await piksele(`public${ekran.plik}`);
    expect([obraz.szerokosc, obraz.wysokosc]).toEqual([ekran.piksele.szerokosc, ekran.piksele.wysokosc]);
    expect(czarny(obraz.punkt(0, 0))).toBe(true);
    expect(ekran.warunek).toContain('orientation: portrait');
  });

  it('każdy rozmiar ekranu startowego ma własny warunek', () => {
    const warunki = new Set(EKRANY_STARTOWE.map((ekran) => ekran.warunek));
    expect(warunki.size).toBe(EKRANY_STARTOWE.length);
  });

  it('skrypt tworzy dokładnie te obrazki, które są w projekcie', () => {
    expect(obrazy().filter((obraz) => !existsSync(sciezka(obraz.plik)))).toEqual([]);
  });

  it('kolory obrazków są kolorami z DESIGN.md', () => {
    const tokeny = tekst('src/style/tokeny.css');
    expect(tokeny).toContain(`--text: ${KOLORY_IKONY.linia};`);
    expect(tokeny).toContain(`--ok: ${KOLORY_IKONY.kropla};`);
    expect(tokeny).toContain(`--bg: ${manifest().background_color};`);
  });
});

describe('ekran „Brak połączenia”', () => {
  const strona = tekst(`public${STRONA_BRAKU_POLACZENIA}`);

  it('ma komunikat z karty i przycisk „Spróbuj ponownie”, który wczytuje stronę od nowa', () => {
    expect(strona).toContain('<p>Brak połączenia z internetem. VibeKoktajl działa online.</p>');
    expect(strona).toContain('<button type="button" id="ponow">Spróbuj ponownie</button>');
    expect(strona).toContain('location.reload()');
    expect(strona).toContain('<html lang="pl">');
  });

  it('jest samodzielny: bez sieci niczego nie musi pobierać', () => {
    expect(strona).not.toMatch(/\b(src|href)\s*=/);
    expect(strona).not.toMatch(/url\((?!data:)/);
    expect(strona).not.toContain('@import');
    expect(strona).toContain('data:font/woff2;base64,');
  });

  it('plik w projekcie jest aktualny (po zmianie uruchom „npm run pwa:pliki”)', () => {
    expect(strona === stronaBrakuPolaczenia(KATALOG)).toBe(true);
  });

  it('numer wersji w sw.js odpowiada temu ekranowi, więc nowy ekran zastąpi stary', () => {
    const serwis = tekst(`public${PLIK_SERWISU}`);
    expect(serwisZWersja(serwis, strona)).toBe(serwis);
    expect(serwisZWersja(serwis, `${strona}zmiana`)).not.toBe(serwis);
    expect(serwis).toContain(`const STRONA = '${STRONA_BRAKU_POLACZENIA}';`);
  });
});

describe('pliki instalacji są dostępne bez logowania i zawsze świeże', () => {
  const przezProxy = (url: string) =>
    unstable_doesMiddlewareMatch({ config: konfiguracjaProxy, nextConfig: {}, url });

  it.each([
    '/manifest.webmanifest',
    PLIK_SERWISU,
    STRONA_BRAKU_POLACZENIA,
    '/apple-icon.png',
    '/icon.png',
    ...IKONY_MANIFESTU.map((ikona) => ikona.src),
    ...EKRANY_STARTOWE.map((ekran) => ekran.plik),
  ])('proxy nie odsyła na logowanie spod %s', (adres) => {
    expect(przezProxy(adres)).toBe(false);
  });

  it('barek nadal przechodzi przez proxy (kontrola)', () => {
    expect(przezProxy('/barek')).toBe(true);
  });

  it('przeglądarka nie zapamiętuje sw.js', async () => {
    const reguly = await config.headers!();
    const serwis = reguly.find((regula) => regula.source === PLIK_SERWISU);
    expect(serwis?.headers).toContainEqual({
      key: 'Cache-Control',
      value: 'no-cache, no-store, must-revalidate',
    });
  });
});
