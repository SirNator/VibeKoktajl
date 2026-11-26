'use client';

// E2: „+ Dodaj do barku” i karta z listami: kategoria → produkt → pojemność albo ilość (karta F06).
// Zapis idzie z przeglądarki prosto do bazy; ona sprawdza listę pojemności i czyj to barek.
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { dodajPozycje } from '../dane/barek.ts';
import { klientPrzegladarki } from '../dane/przegladarka.ts';
import {
  KATEGORIE,
  KOMUNIKATY_BARKU,
  domyslnaIlosc,
  nazwaZMarka,
  nowaPozycja,
  opcjeIlosci,
  produktyKategorii,
  type ProduktKatalogu,
} from '../domena/barek.ts';
import { useGotowy } from './useGotowy.ts';

export interface DodanaPozycja {
  id: string;
  komunikat: string;
}

export function DodawanieProduktu({
  katalog,
  wBarku,
  onDodano,
}: {
  katalog: ProduktKatalogu[];
  /** Identyfikatory produktów, które użytkownik już ma. */
  wBarku: ReadonlySet<string>;
  onDodano: (pozycja: DodanaPozycja) => void;
}) {
  const [otwarta, ustawOtwarta] = useState(false);
  const [kategoria, ustawKategorie] = useState('');
  const [produktId, ustawProduktId] = useState('');
  const [wybrana, ustawWybrana] = useState<number | null>(null);
  const [blad, ustawBlad] = useState<string | null>(null);
  const [zapisuje, ustawZapisuje] = useState(false);
  // Blokada podwójnego kliknięcia: działa przed odświeżeniem widoku.
  const wToku = useRef(false);
  // Klawiatura i czytnik ekranu idą za tym, co się otwiera, zamyka albo nie udaje.
  const fokus = useRef<'kategoria' | 'otworz' | 'zapisz' | null>(null);
  const gotowy = useGotowy();
  const router = useRouter();

  const skup = (cel: 'kategoria' | 'otworz' | 'zapisz') => (element: HTMLElement | null) => {
    if (!element || fokus.current !== cel || element.matches(':disabled')) return;
    fokus.current = null;
    element.focus();
  };

  const produkty = produktyKategorii(katalog, kategoria);
  const produkt = produkty.find((p) => p.id === produktId);
  const opcje = produkt ? opcjeIlosci(produkt) : [];
  // Dopóki użytkownik nic nie zmieni, obowiązuje wartość domyślna produktu.
  const wartosc = produkt
    ? (opcje.find((o) => o.wartosc === wybrana)?.wartosc ?? domyslnaIlosc(produkt))
    : null;

  function wyczysc() {
    ustawKategorie('');
    ustawProduktId('');
    ustawWybrana(null);
    ustawBlad(null);
  }

  function otworz() {
    wyczysc();
    fokus.current = 'kategoria';
    ustawOtwarta(true);
  }

  function zamknij() {
    wyczysc();
    ustawOtwarta(false);
  }

  async function dodaj(zdarzenie: FormEvent) {
    zdarzenie.preventDefault();
    if (wToku.current) return;
    if (!produkt || wartosc === null) {
      ustawBlad(KOMUNIKATY_BARKU.bezProduktu);
      return;
    }
    wToku.current = true;
    ustawZapisuje(true);
    ustawBlad(null);

    const wynik = await dodajPozycje(klientPrzegladarki(), nowaPozycja(produkt, wartosc));

    wToku.current = false;
    ustawZapisuje(false);
    if (!wynik.ok) {
      // Karta zostaje otwarta z tym samym wyborem.
      fokus.current = 'zapisz';
      ustawBlad(wynik.blad);
      // Produkt mógł już trafić do barku albo import go zmienił (F03-Z7): wczytujemy od nowa.
      if (wynik.odrzucone) router.refresh();
      return;
    }
    zamknij();
    const ilosc = opcje.find((o) => o.wartosc === wartosc)!.etykieta;
    onDodano({ id: wynik.id, komunikat: KOMUNIKATY_BARKU.dodano(nazwaZMarka(produkt), ilosc) });
    router.refresh();
  }

  if (!otwarta) {
    return (
      <button type="button" className="przycisk-dodaj" disabled={!gotowy} onClick={otworz} ref={skup('otworz')}>
        + Dodaj do barku
      </button>
    );
  }

  return (
    <section className="karta karta-dodawania" aria-labelledby="dodawanie-tytul">
      <h2 id="dodawanie-tytul">Dodaj produkt do barku</h2>
      <form className="formularz" onSubmit={(zdarzenie) => void dodaj(zdarzenie)} noValidate>
        <div className="pole">
          <label htmlFor="dodawanie-kategoria">Kategoria</label>
          <select
            id="dodawanie-kategoria"
            ref={skup('kategoria')}
            value={kategoria}
            disabled={zapisuje}
            onChange={(zdarzenie) => {
              ustawKategorie(zdarzenie.target.value);
              ustawProduktId('');
              ustawWybrana(null);
              ustawBlad(null);
            }}
          >
            <option value="">Wybierz kategorię…</option>
            {KATEGORIE.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nazwa}
              </option>
            ))}
          </select>
        </div>

        <div className="pole">
          <label htmlFor="dodawanie-produkt">Produkt</label>
          <select
            id="dodawanie-produkt"
            value={produktId}
            disabled={zapisuje || produkty.length === 0}
            onChange={(zdarzenie) => {
              ustawProduktId(zdarzenie.target.value);
              ustawWybrana(null);
              ustawBlad(null);
            }}
          >
            <option value="">
              {!kategoria
                ? 'Najpierw wybierz kategorię'
                : produkty.length === 0
                  ? 'Brak produktów w tej kategorii'
                  : 'Wybierz produkt…'}
            </option>
            {produkty.map((p) => (
              <option key={p.id} value={p.id} disabled={wBarku.has(p.id)}>
                {nazwaZMarka(p)}
                {wBarku.has(p.id) ? ' (już w barku)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="pole">
          <label htmlFor="dodawanie-ilosc">
            {!produkt ? 'Pojemność / ilość' : produkt.rodzaj.jednostka === 'szt' ? 'Ilość' : 'Pojemność'}
          </label>
          <select
            id="dodawanie-ilosc"
            value={wartosc ?? ''}
            disabled={zapisuje || !produkt}
            onChange={(zdarzenie) => ustawWybrana(Number(zdarzenie.target.value))}
          >
            {!produkt && <option value="">Najpierw wybierz produkt</option>}
            {opcje.map((o) => (
              <option key={o.wartosc} value={o.wartosc}>
                {o.etykieta}
              </option>
            ))}
          </select>
        </div>

        {blad && (
          <p className="komunikat komunikat-blad" role="alert">
            {blad}
          </p>
        )}

        <div className="przyciski">
          <button type="submit" className="przycisk-glowny" disabled={zapisuje} ref={skup('zapisz')}>
            Dodaj produkt
          </button>
          <button
            type="button"
            className="przycisk-drugorzedny"
            disabled={zapisuje}
            onClick={() => {
              fokus.current = 'otworz';
              zamknij();
            }}
          >
            Anuluj
          </button>
        </div>
      </form>
    </section>
  );
}
