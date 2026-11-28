// Grafika zastępcza produktu bez zdjęcia (DESIGN.md): biała sylwetka z linii według kategorii.
// Trzy butelki i słoik dla „inne”.
import type { Kategoria } from '../domena/barek.ts';

const KSZTALTY: Record<Kategoria, string> = {
  mocne_alkohole: 'M52 18h16v20c10 4 14 10 14 18v46H38V56c0-8 4-14 14-18zM52 26h16M38 66h44M38 88h44',
  wino: 'M54 14h12v30c0 12 12 16 12 30v30H42V74c0-14 12-18 12-30zM54 24h12M42 80h36M42 96h36',
  piwo: 'M52 24h16v6h-2v18c0 8 10 12 10 24v32H44V72c0-12 10-16 10-24V30h-2zM44 76h32M44 94h32',
  inne: 'M42 24h36v12H42zM46 36v6c-6 3-8 7-8 14v46h44V56c0-7-2-11-8-14v-6M38 66h44M38 88h44',
};

export function SylwetkaProduktu({ kategoria }: { kategoria: Kategoria }) {
  return (
    <svg className="sylwetka" data-kategoria={kategoria} viewBox="0 0 120 120" aria-hidden="true">
      <path
        d={KSZTALTY[kategoria]}
        fill="none"
        stroke="var(--text)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        // Linia ma tę samą grubość w dużej ramce i w miniaturze.
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
