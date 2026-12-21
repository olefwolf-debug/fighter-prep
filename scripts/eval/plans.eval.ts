/**
 * @jest-environment node
 */
// Expertenprüfung (Paket 5): erzeugt Pläne für alle Testpersonen und schreibt einen Bericht (Markdown + HTML), sortiert nach Sportart.
// Läuft NUR über `npm run eval:plans -- --bestaetigt` (siehe scripts/eval-plans.mjs) – nie im normalen `npx jest`.
// EVAL_DRY=1: ohne KI, mit dem Code-Beispielplan (kostenlos, zum Prüfen des Ablaufs).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

import { exerciseById } from '@/data/exercises';
import { localIsoDate } from '@/lib/calendar';
import { examplePlan } from '@/lib/training/example-plan';
import { formatDose } from '@/lib/training/exercise-dose';
import { createClaudeCaller, generateTrainingPlan, type CallModel } from '@/lib/training/generate';
import { calcPhases, type TrainingPhase } from '@/lib/training/phases';
import type { TrainingPlan } from '@/lib/training/plan-schema';
import { exerciseSimilarity, planMetrics } from '@/lib/training/plan-metrics';
import { validatePlan } from '@/lib/training/validate-plan';
import { SPORTS, type Availability, type FighterProfile, type Sport } from '@/types/profile';

import { PERSONAS, sameAthleteAllSports } from '../../tests/fixtures/personas';

const DRY = process.env.EVAL_DRY === '1';
const ONLY = (process.env.EVAL_ONLY ?? '').split(',').map((x) => x.trim()).filter(Boolean);
const WITH_SAME = process.env.EVAL_SAME === '1';
/** EVAL_WINDOWS=1: feste Test-Zeitfenster (wenig Zeit) – prüft, ob die KI Uhrzeiten und Abstände einhält. */
const WITH_WINDOWS = process.env.EVAL_WINDOWS === '1';
/**
 * Über den Expo-Server (Jest erreicht die KI nicht direkt): EVAL_TRAINING_OUT schreibt die Anfrage,
 * EVAL_TRAINING_IN liest die Antwort des Servers und prüft sie wie einen KI-Plan.
 */
const REQUEST_OUT = process.env.EVAL_TRAINING_OUT ?? '';
const RESPONSE_IN = process.env.EVAL_TRAINING_IN ?? '';
const TEST_WINDOWS: Availability = {
  mo: [],
  di: [{ start: '07:00', end: '08:30' }],
  mi: [],
  do: [{ start: '12:00', end: '13:00' }],
  fr: [],
  sa: [{ start: '10:00', end: '12:00' }],
  so: [],
};
const OUT = process.env.EVAL_OUT ?? join(__dirname, '../../docs/eval');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pct = (x: number) => `${Math.round(x * 100)} %`;

function dryCaller(profile: FighterProfile, today: string): CallModel {
  const plan = examplePlan(profile, calcPhases(profile, today));
  return async () => ({ plan, assistantContent: [{ type: 'text', text: JSON.stringify(plan) }], stopReason: 'end_turn' });
}

interface Result {
  id: string;
  sport: Sport;
  title: string;
  focus: string;
  profile: FighterProfile;
  plan: TrainingPlan | null;
  phases: TrainingPhase[];
  error: string | null;
  errors: string[];
  seconds: number;
}

async function run(id: string, sport: Sport, title: string, focus: string, profile: FighterProfile, today: string): Promise<Result> {
  const t0 = Date.now();
  try {
    const saved = RESPONSE_IN && existsSync(RESPONSE_IN) ? (JSON.parse(readFileSync(RESPONSE_IN, 'utf8')) as { plan?: TrainingPlan; error?: string }) : null;
    if (saved && !saved.plan) throw new Error(saved.error ?? 'Server lieferte keinen Plan.');
    const caller: CallModel = saved
      ? async () => ({ plan: saved.plan!, assistantContent: [], stopReason: 'end_turn' })
      : DRY
        ? dryCaller(profile, today)
        : createClaudeCaller();
    const out = await generateTrainingPlan(profile, today, caller);
    const errors = validatePlan(out.plan, out.phases, profile);
    return { id, sport, title, focus, profile, plan: out.plan, phases: out.phases, error: null, errors, seconds: (Date.now() - t0) / 1000 };
  } catch (e) {
    return { id, sport, title, focus, profile, plan: null, phases: [], error: e instanceof Error ? e.message : String(e), errors: [], seconds: (Date.now() - t0) / 1000 };
  }
}

function profileLine(p: FighterProfile): string {
  const parts = [
    `${p.age} J., ${p.sex === 'female' ? 'w' : 'm'}`,
    `Erfahrung: ${p.experience ?? 'fortgeschritten'}`,
    p.fightDate ? `Kampf: ${p.fightDate} (Wiegen ${p.weighInHoursBeforeFight} h vorher)` : 'kein Kampfdatum',
    `Verein: ${p.trainingSessions.map((s) => `${s.day} ${s.type || 'Training'} (${s.intensity})`).join(', ')}`,
    `Ausrüstung: ${p.equipment.join(', ')}`,
  ];
  if (p.injuries) parts.push(`Beschwerden: ${p.injuries}`);
  if (p.comeback) parts.push(`Wiedereinstieg: ${p.comeback.reason}, Pause ${p.comeback.pause}, Freigabe ${p.comeback.clearance ? 'ja' : 'nein'}`);
  if (p.fightFormat) parts.push(`Format: ${p.fightFormat.rounds} × ${p.fightFormat.roundMin} Min.`);
  if (p.wishes) parts.push(`Wünsche: ${p.wishes}`);
  if (p.availability) {
    const w = Object.entries(p.availability)
      .map(([d, ws]) => `${d} ${ws.length ? ws.map((x) => `${x.start}–${x.end}`).join(', ') : 'keine Zeit'}`)
      .join(', ');
    parts.push(`Zeitfenster: ${w}`);
  }
  return parts.join(' · ');
}

function planMarkdown(r: Result): string {
  const lines: string[] = [];
  lines.push(`### ${r.title}`, '', `*Person:* ${profileLine(r.profile)}`, '', `*Darauf achten:* ${r.focus}`, '');
  if (!r.plan) {
    lines.push(`**Kein Plan:** ${r.error}`, '');
    return lines.join('\n');
  }
  const m = planMetrics(r.plan);
  lines.push(
    `*Automatische Prüfung:* ${r.errors.length === 0 ? 'bestanden' : `${r.errors.length} Fehler – ${r.errors.join(' / ')}`} · ` +
      `Übungen gesamt ${m.exercises} · Grappling-Anteil ${pct(m.grapplingShare)} · Schlag/Tritt-Anteil ${pct(m.strikingShare)}${RESPONSE_IN ? '' : ` · Dauer ${Math.round(r.seconds)} s`}`,
    '',
  );
  for (const ph of r.plan.phases) {
    const info = r.phases.find((p) => p.key === ph.phase);
    lines.push(`#### ${info?.name ?? ph.phase}${info ? ` (${info.startIso} bis ${info.endIso})` : ''}`, '', `**${ph.focus}** – ${ph.explanation}`, '');
    if (ph.sessions.length === 0) lines.push('_Keine Zusatzeinheiten._', '');
    for (const s of ph.sessions) {
      lines.push(`- **${s.day.toUpperCase()}${s.startTime ? ` ${s.startTime}` : ''} · ${s.title}** (${s.kind}, ${s.durationMin} Min., Intensität ${s.intensity})${s.note ? ` – ${s.note}` : ''}`);
      for (const e of s.exercises) lines.push(`  - ${exerciseById(e.exercise_id)?.name_de ?? e.exercise_id} – ${e.methode}: ${formatDose(e)}`);
    }
    lines.push('');
  }
  if (r.plan.injuryNote) lines.push(`*Beschwerden:* ${r.plan.injuryNote}`, '');
  if (r.plan.generalTips.length) lines.push(`*Tipps:* ${r.plan.generalTips.join(' · ')}`, '');
  lines.push('*Bewertung (1–5, siehe docs/plan-review-rubric.md):* Sportart __ · Methoden __ · Belastung __ · Übungen __ · Progression __ · Sicherheit __ · Verständlichkeit __', '', '*Kommentar:*', '', '---', '');
  return lines.join('\n');
}

function toHtml(md: string): string {
  // Schlichte Umwandlung für Überschriften, Listen und Hervorhebungen – reicht zum Lesen und Drucken.
  const body = md
    .split('\n')
    .map((l) => {
      const t = esc(l)
        .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
        .replace(/\*(.+?)\*/g, '<i>$1</i>')
        .replace(/_(.+?)_/g, '<i>$1</i>');
      if (l.startsWith('#### ')) return `<h4>${t.slice(5)}</h4>`;
      if (l.startsWith('### ')) return `<h3 class="pb">${t.slice(4)}</h3>`;
      if (l.startsWith('## ')) return `<h2>${t.slice(3)}</h2>`;
      if (l.startsWith('# ')) return `<h1>${t.slice(2)}</h1>`;
      if (l.startsWith('  - ')) return `<div class="ex">• ${t.slice(4)}</div>`;
      if (l.startsWith('- ')) return `<div class="se">${t.slice(2)}</div>`;
      if (l.startsWith('|')) return `<pre>${t}</pre>`;
      if (l === '---') return '<hr>';
      return l.trim() ? `<p>${t}</p>` : '';
    })
    .join('\n');
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Fighter Prep – Testpläne</title><style>
body{font-family:Segoe UI,Arial,sans-serif;font-size:12px;line-height:1.45;color:#1f2937;margin:24px}h1{font-size:22px}h2{font-size:18px;color:#b91c1c;border-bottom:2px solid #fecaca}
h3{font-size:15px;margin-top:18px}h4{font-size:13px;margin:12px 0 2px}.se{margin:4px 0 0 8px;font-weight:600}.ex{margin-left:24px}pre{margin:0;font-size:11px}
@media print{.pb{page-break-before:always}}</style></head><body>${body}</body></html>`;
}

const maybe = PERSONAS.length > 0 ? it : it.skip;

maybe(
  'Testpläne für die Expertenprüfung',
  async () => {
    const today = localIsoDate(new Date());
    const personas = ONLY.length ? PERSONAS.filter((p) => ONLY.includes(p.id)) : PERSONAS;
    const results: Result[] = [];
    for (const p of personas) {
      process.stdout.write(`Erstelle ${p.id} …\n`);
      const built = p.build(today);
      if (REQUEST_OUT) {
        const profile = WITH_WINDOWS ? { ...built, availability: TEST_WINDOWS } : built;
        writeFileSync(REQUEST_OUT, JSON.stringify({ profile, today, deviceId: 'evaltest01' }), 'utf8');
        return;
      }
      results.push(await run(p.id, p.sport, p.title, p.focus, WITH_WINDOWS ? { ...built, availability: TEST_WINDOWS } : built, today));
    }

    const md: string[] = [
      `# Fighter Prep – Testpläne zur Expertenprüfung`,
      '',
      `Erstellt am ${today} ${DRY ? '(Probelauf ohne KI: Code-Beispielpläne)' : 'mit der echten KI'}. ${results.length} Testpersonen, sortiert nach Sportart.`,
      'Bewertungsbogen: docs/plan-review-rubric.md. Übungsnamen und Anleitungen stammen aus der Übungsbibliothek.',
      '',
      '| Person | Ergebnis | Prüfung | Grappling | Schlag/Tritt |',
      '|---|---|---|---|---|',
      ...results.map((r) => {
        const m = r.plan ? planMetrics(r.plan) : null;
        return `| ${r.id} | ${r.plan ? 'Plan' : 'kein Plan'} | ${r.plan ? (r.errors.length ? `${r.errors.length} Fehler` : 'ok') : '–'} | ${m ? pct(m.grapplingShare) : '–'} | ${m ? pct(m.strikingShare) : '–'} |`;
      }),
      '',
    ];
    for (const sport of SPORTS) {
      const rs = results.filter((r) => r.sport === sport);
      if (rs.length === 0) continue;
      md.push(`## ${sport}`, '', ...rs.map(planMarkdown));
    }

    if (WITH_SAME) {
      const athletes = sameAthleteAllSports(today);
      const same: Partial<Record<Sport, TrainingPlan>> = {};
      for (const s of SPORTS) {
        process.stdout.write(`Unterscheidbarkeit: ${s} …\n`);
        const r = await run(`gleich-${s}`, s, s, '', athletes[s], today);
        if (r.plan) same[s] = r.plan;
      }
      md.push('## Unterscheidbarkeit (gleiche Person, andere Sportart)', '', 'Übungs-Ähnlichkeit (0 = nichts gemeinsam, 1 = gleich):', '');
      md.push(`| | ${SPORTS.join(' | ')} |`, `|---|${SPORTS.map(() => '---').join('|')}|`);
      for (const a of SPORTS) {
        md.push(`| ${a} | ${SPORTS.map((b) => (same[a] && same[b] ? exerciseSimilarity(same[a]!, same[b]!).toFixed(2) : '–')).join(' | ')} |`);
      }
      md.push('');
    }

    mkdirSync(OUT, { recursive: true });
    const name = `testplaene-${today}${WITH_WINDOWS ? '-zeitfenster' : ''}${DRY ? '-probelauf' : ''}`;
    writeFileSync(join(OUT, `${name}.md`), md.join('\n'), 'utf8');
    writeFileSync(join(OUT, `${name}.html`), toHtml(md.join('\n')), 'utf8');
    process.stdout.write(`Bericht: ${join(OUT, name)}.md / .html\n`);
    expect(results.length).toBeGreaterThan(0);
  },
  60 * 60 * 1000,
);
