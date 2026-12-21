// Erzeugt src/ai/training-guide.ts aus src/ai/training-guide.md.
// Grund: Der Server-Code (Expo API-Route) bündelt keine .md-Dateien – als TS-Text ist der Leitfaden überall verfügbar.
// Aufruf nach jeder Änderung am Leitfaden: npm run leitfaden
// Ein Test (training-guide.test.ts) schlägt fehl, wenn die beiden Dateien nicht übereinstimmen.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const md = readFileSync(join(root, 'src/ai/training-guide.md'), 'utf8').replace(/\r\n/g, '\n');
const ts = `// AUTOMATISCH ERZEUGT aus training-guide.md – nicht von Hand ändern. Neu erzeugen: npm run leitfaden

export const TRAINING_GUIDE = ${JSON.stringify(md)};
`;
writeFileSync(join(root, 'src/ai/training-guide.ts'), ts);
console.log('src/ai/training-guide.ts aktualisiert');
