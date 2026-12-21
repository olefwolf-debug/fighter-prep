// Baut die Vorschau-Version (nur Oberfläche + Testdaten, ohne Server und ohne API-Schlüssel)
// und lädt sie auf Wunsch ins öffentliche Repository für GitHub Pages hoch.
//   npm run vorschau:bauen      → nur bauen (Ordner dist-vorschau)
//   npm run vorschau            → bauen + hochladen (legt beim ersten Mal das ÖFFENTLICHE Repository an
//                                 und schaltet GitHub Pages ein)

import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'dist-vorschau';
const REPO_NAME = 'olefwolf-debug/fighter-prep-vorschau';
const REPO = `https://github.com/${REPO_NAME}.git`;
const PAGES_URL = 'https://olefwolf-debug.github.io/fighter-prep-vorschau/';
const upload = process.argv.includes('--hochladen');

execSync(`npx expo export -p web --output-dir ${OUT} --clear`, {
  stdio: 'inherit',
  env: { ...process.env, FP_VORSCHAU: '1', EXPO_PUBLIC_VORSCHAU: '1' },
});

// Sicherheitsprüfung: Es darf keine Server-Funktion und kein Schlüssel in der Vorschau landen.
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(OUT);
if (existsSync(join(OUT, 'server'))) throw new Error('Vorschau enthält einen Server-Ordner – Abbruch.');
for (const f of files) {
  if (!/\.(js|html|json|map|css)$/.test(f)) continue;
  const text = readFileSync(f, 'utf8');
  if (/sk-ant-|ANTHROPIC_API_KEY|@anthropic-ai\/sdk|api\.anthropic\.com|claude-opus|server-side-fallback|Du bist ein erfahrener Athletiktrainer|Sporternährungsberaterin für Kampfsportler/.test(text)) throw new Error(`Verdächtiger Inhalt in ${f} – Abbruch.`);
}
console.log(`\nVorschau gebaut: ${files.length} Dateien in ${OUT}, Sicherheitsprüfung bestanden.`);

if (upload) {
  const sh = (cmd) => execSync(cmd, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();

  // Beim ersten Mal: öffentliches Repository für die Vorschau anlegen.
  let exists = true;
  try {
    sh(`gh repo view ${REPO_NAME} --json name`);
  } catch {
    exists = false;
  }
  if (!exists) {
    console.log(`\nLege das öffentliche Repository ${REPO_NAME} an …`);
    sh(`gh repo create ${REPO_NAME} --public --description "Fighter Prep – Vorschau der Oberfläche mit Testdaten (ohne KI, ohne Server)"`);
  }

  execSync(`npx gh-pages --nojekyll --dotfiles -d ${OUT} -r ${REPO} -b gh-pages -m "Vorschau aktualisieren"`, {
    stdio: 'inherit',
  });

  // GitHub Pages einschalten (wenn schon an, passiert nichts).
  try {
    sh(`gh api -X POST repos/${REPO_NAME}/pages -f "source[branch]=gh-pages" -f "source[path]=/"`);
    console.log('GitHub Pages eingeschaltet.');
  } catch {
    // schon eingeschaltet
  }
  console.log(`\nHochgeladen. In 1–2 Minuten aktuell unter ${PAGES_URL}`);
}
