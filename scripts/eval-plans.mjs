// npm run eval:plans – Testpläne für alle Testpersonen mit der ECHTEN KI (kostet Guthaben!).
// Nur manuell und nur mit ausdrücklichem OK starten.
//
//   npm run eval:plans                         → zeigt nur, was passieren würde (keine Kosten)
//   npm run eval:plans -- --probelauf          → ohne KI, mit Code-Beispielplänen (keine Kosten)
//   npm run eval:plans -- --bestaetigt         → echte KI, alle Testpersonen (14 Pläne)
//   npm run eval:plans -- --bestaetigt --nur=boxen-anfaenger,ringen-jugend-16
//   npm run eval:plans -- --bestaetigt --ernaehrung [--nur=mma-profi-8w] [--ernaehrungsform=vegan] [--unvertraeglich=Laktose,Soja] [--mahlzeiten=5]
//                                              → 1 echter Ernährungsplan (über npx expo start)
//   … --ernaehrung --kampfwoche=mann|frau      → 1 echter Plan für die Kampfwoche (feste Testperson)
//   npm run eval:plans -- --bestaetigt --zeitfenster --nur=mma-profi-8w   → mit festen Test-Zeitfenstern (wenig Zeit)
//   npm run eval:plans -- --bestaetigt --unterscheidbarkeit   → zusätzlich 7 Pläne (gleiche Person, jede Sportart)
//
// Der API-Schlüssel wird nur aus .env gelesen und nie ausgegeben. Ergebnis: docs/eval/testplaene-<Datum>.md und .html

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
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
if (args.includes('--zeitfenster')) env.EVAL_WINDOWS = '1';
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

if (args.includes('--ernaehrung')) {
  await nutritionEval();
  process.exit(0);
}

if (args.includes('--server')) {
  await trainingViaServer();
}

const r = spawnSync('npx', ['jest', '--testMatch', '**/scripts/eval/plans.eval.ts', '--runInBand', '--verbose=false'], {
  cwd: root,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (env.EVAL_TRAINING_IN && existsSync(env.EVAL_TRAINING_IN)) unlinkSync(env.EVAL_TRAINING_IN);
process.exit(r.status ?? 1);

/** --server: 1 echter Trainingsplan über den laufenden Expo-Server (nur mit --nur=<eine id>). Danach prüft Jest die Antwort. */
async function trainingViaServer() {
  const req = join(root, 'docs', 'eval', '.training-anfrage.json');
  const resp = join(root, 'docs', 'eval', '.training-antwort.json');
  const prep = spawnSync('npx', ['jest', '--testMatch', '**/scripts/eval/plans.eval.ts', '--verbose=false'], {
    cwd: root,
    env: { ...env, EVAL_TRAINING_OUT: req },
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (prep.status !== 0 || !existsSync(req)) process.exit(1);
  const body = readFileSync(req, 'utf8');
  unlinkSync(req);
  const url = (process.env.EVAL_SERVER || 'http://localhost:8081') + '/api/training-plan';
  const t0 = Date.now();
  let data;
  try {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    data = await res.json();
    console.log(`Antwort nach ${Math.round((Date.now() - t0) / 1000)} s, Status ${res.status}`);
  } catch {
    console.error('Server nicht erreichbar. Läuft „npx expo start“?');
    process.exit(1);
  }
  writeFileSync(resp, JSON.stringify(data), 'utf8');
  env.EVAL_TRAINING_IN = resp;
}

/** 1 echter Ernährungsplan über den laufenden Expo-Server (npx expo start, Port 8081). */
async function nutritionEval() {
  const fw = (args.find((a) => a.startsWith('--kampfwoche=')) ?? '').split('=')[1] ?? '';
  const tmp = join(root, 'docs', 'eval', `.ernaehrung-anfrage${fw}.json`);
  const prep = spawnSync('npx', ['jest', '--testMatch', '**/scripts/eval/nutrition.eval.ts', '--verbose=false'], {
    cwd: root,
    env: {
      ...env,
      EVAL_NUTRITION_OUT: tmp,
      EVAL_FIGHTWEEK: fw,
      EVAL_DIET: (args.find((a) => a.startsWith('--ernaehrungsform=')) ?? '').split('=')[1] ?? '',
      EVAL_INTOLERANCES: (args.find((a) => a.startsWith('--unvertraeglich=')) ?? '').split('=')[1] ?? '',
      EVAL_MEALS: (args.find((a) => a.startsWith('--mahlzeiten=')) ?? '').split('=')[1] ?? '',
    },
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (prep.status !== 0) process.exit(1);
  const { id, today, body, names, micros, dayTypes } = JSON.parse(readFileSync(tmp, 'utf8'));
  unlinkSync(tmp);
  const infoFile = `${tmp}.info.json`;
  const info = existsSync(infoFile) ? JSON.parse(readFileSync(infoFile, 'utf8')) : null;
  if (info) unlinkSync(infoFile);
  const url = (process.env.EVAL_SERVER || 'http://localhost:8081') + '/api/nutrition-plan';
  const t0 = Date.now();
  let res;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    console.error('Server nicht erreichbar. Läuft „npx expo start“?');
    process.exit(1);
  }
  const data = await res.json();
  console.log(`Antwort nach ${Math.round((Date.now() - t0) / 1000)} s, Status ${res.status}`);
  if (!res.ok) {
    console.error(data.error);
    process.exit(1);
  }
  const r = (n) => Math.round(n);
  const n = body.profile.nutrition;
  const lines = [`# Ernährungsplan (echte KI) – ${id}, ${today}`, '', `Person: ${body.profile.sex === 'female' ? 'Frau' : 'Mann'}, ${body.profile.age} J., ${body.profile.currentWeightKg} kg · Ernährung: ${n.diet}${n.intolerances.length ? ', ohne ' + n.intolerances.join('/') : ''} · ${n.mealsPerDay} Mahlzeiten`, '', 'Nährwerte vom Code nachgerechnet (nach dem Angleichen der Mengen).', ''];
  if (info) {
    const p = body.profile;
    const w = info.weight;
    lines.push('## Vorgaben des Codes', '', `Größe ${p.heightCm} cm, Körperfett ${p.bodyFatPercent} %, Wiegen ${p.weighInHoursBeforeFight} h vor dem Kampf. Start der Kampfwoche ${w.currentKg} kg → Ziel ${w.targetKg} kg.`, '', `- Über Ernährung (Fett): ${w.dietLossKg} kg, akuter Cut: ${w.cutKg} kg (${w.cutPercent.toFixed(2)} %)`, `- Bausteine in %: ${JSON.stringify(w.cutStages)}`, `- Grenzen akut: ${JSON.stringify(info.limit)}`, `- Energie: ${JSON.stringify(info.energy)}, Untergrenze ${info.floor} kcal`, `- Training: ${p.trainingSessions.map((s) => `${s.day} ${s.startTime} ${s.durationMin} Min. Intensität ${s.intensity}`).join('; ')}`, ...info.warnings.map((x) => `- Hinweis in der App: ${x}`), '');
  }
  for (const t of data.plan.tage) {
    const d = data.week.days.find((x) => x.day === t.tag);
    const s = data.totals[t.tag];
    lines.push(`## ${t.tag} – ${dayTypes[d.type]}`, '');
    if (d.fight) lines.push(`${d.fight.daysBefore} Tag(e) vor dem Wiegen · Trinken ${d.fight.drinkL.join('–')} l · Kohlenhydrat-Stufe ${d.fight.carbs} · Grenzen ${JSON.stringify(d.fight.cut)}  `);
    lines.push(`Ziel: ${d.targets.kcal} kcal, E ${d.targets.proteinG} g, KH ${d.targets.carbsG} g, F ${d.targets.fatG} g  `);
    const mic = [0, 1, 2].map((k) => t.mahlzeiten.reduce((sum, m) => sum + m.zutaten.reduce((a, z) => a + ((micros[z.food_id]?.[k] ?? 0) * z.gramm) / 100, 0), 0));
    lines.push(`Plan: ${r(s.kcal)} kcal, E ${r(s.protein)} g, KH ${r(s.kh)} g, F ${r(s.fett)} g, Ballaststoffe ${r(s.ballaststoffe)} g  `);
    lines.push(`Calcium ${r(mic[0])} mg, Eisen ${r(mic[1] * 10) / 10} mg, Natrium ${r(mic[2])} mg (ohne Salz und Gewürze)`, '');
    for (const m of t.mahlzeiten) {
      lines.push(`**${m.name}** (${m.zeitpunkt}): ${m.gericht}  `);
      lines.push(m.zutaten.map((z) => `${z.gramm} g ${names[z.food_id] ?? z.food_id}`).join(', ') + '  ');
      lines.push(`_${m.zubereitung}_`, '');
    }
  }
  lines.push('## Tipps', '', ...data.plan.tipps.map((x) => `- ${x}`), '');
  const file = join(root, 'docs', 'eval', `ernaehrungsplan-${today}-${id}.md`);
  writeFileSync(file, lines.join('\n'));
  console.log('Gespeichert:', file);
}
