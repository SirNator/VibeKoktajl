// Odczyt tresci/zrodla.yaml po stronie serwera. Plik dołącza do wdrożenia next.config.ts.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import yaml from 'js-yaml';
import { zrodlaZPliku, type Zrodlo } from '../domena/zrodla.ts';

/** Null przy kłopocie z plikiem: ekran konta działa dalej, tylko bez listy. */
export async function czytajZrodla(): Promise<Zrodlo[] | null> {
  try {
    const zawartosc = await readFile(join(process.cwd(), 'tresci', 'zrodla.yaml'), 'utf8');
    return zrodlaZPliku(yaml.load(zawartosc, { schema: yaml.FAILSAFE_SCHEMA }));
  } catch {
    return null;
  }
}
