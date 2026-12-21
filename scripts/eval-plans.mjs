// npm run eval:plans – Testpläne für alle Testpersonen mit der ECHTEN KI (kostet Guthaben!).
// Nur manuell und nur mit ausdrücklichem OK starten.
//
//   npm run eval:plans                         → zeigt nur, was passieren würde (keine Kosten)
//   npm run eval:plans -- --probelauf          → ohne KI, mit Code-Beispielplänen (keine Kosten)
//   npm run eval:plans -- --bestaetigt         → echte KI, alle Testpersonen (14 Pläne)
//   npm run eval:plans -- --bestaetigt --nur=boxen-anfaenger,ringen-jugend-16
//   npm run eval:plans -- --bestaetigt --unterscheidbarkeit   → zusätzlich 7 Pläne (gleiche Person, jede Sportart)
//
// Der API-Schlüssel wird nur aus .env gelesen und nie ausgegeben. Ergebnis: docs/eval/testplaene-<Datum>.md und .html

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const confirmed = args.includes('--bestaetigt');
const dry = args.includes('--probelauf');
const same = args.includes('--unterscheidbarkeit');
const only = (args.find((a) => a.startsWith('--nur=')) ?? '').slice(6);

if (!confirmed && !dry) {
  console.log('Dieser Befehl erstellt Trainingspläne mit der echten KI und kostet Guthaben.');
  console.log(`Ohne Auswahl: 14 Testpersonen${same ? ' + 7 für die Unterscheidbarkeit' : ''}.`);
  console.log('Zum Starten:  npm run eval:plans -- --bestaetigt');
  console.log('Kostenloser Probelauf:  npm run eval:plans -- --probelauf');
  process.exit(0);
}

const env = { ...process.env, EVAL_PLANS: '1' };
if (dry) env.EVAL_DRY = '1';
if (same) env.EVAL_SAME = '1';
if (only) env.EVAL_ONLY = only;

if (!dry) {
  const envFile = join(root, '.env');
  if (!env.ANTHROPIC_API_KEY && existsSync(envFile)) {
    for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*ANTHROPIC_API_KEY\s*=\s*(.*)\s*$/);
      if (m) env.ANTHROPIC_API_KEY = m[1].replace(/^["']|["']$/g, '');
    }
  }
  if (!env.ANTHROPIC_API_KEY) {
    console.error('Kein API-Schlüssel gefunden (.env mit ANTHROPIC_API_KEY).');
    process.exit(1);
  }
}

const r = spawnSync('npx', ['jest', '--testMatch', '**/scripts/eval/*.eval.ts', '--runInBand', '--verbose=false'], {
  cwd: root,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
process.exit(r.status ?? 1);
