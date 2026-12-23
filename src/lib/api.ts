// Aufrufe vom Handy/Browser an unsere eigene Server-Funktion (nie direkt an Anthropic).

import { APP_LIMITS } from '@/config/app-limits';
import { CONSENT_NEEDED_TEXT } from '@/config/privacy';
import { localIsoDate } from '@/lib/calendar';
import { IS_VORSCHAU, demoTrainingPlan } from '@/lib/demo';
import { LIMIT_REACHED, LIMIT_REACHED_TEXT } from '@/lib/plan-store';
import { deviceId, hasConsent, loadTesterCode, loadUsage, saveUsage } from '@/lib/storage';
import { TESTER_CODE_HEADER, normalizeCode } from '@/lib/tester-code';
import type { PlanFeedback } from '@/lib/training/feedback';
import type { TrainingPhase } from '@/lib/training/phases';
import type { DisplayPlan, TrainingPlan } from '@/lib/training/plan-schema';
import type { NutritionWeek } from '@/lib/nutrition/day-targets';
import { examplePlan } from '@/lib/nutrition/example-plan';
import type { NutritionFeedback } from '@/lib/nutrition/feedback';
import type { NutritionPlan } from '@/lib/nutrition/plan-schema';
import { weekTargets } from '@/lib/nutrition/week-targets';
import type { WeightProgress } from '@/lib/weight/progress';
import type { FighterProfile } from '@/types/profile';
import { lang, t, type Lang } from '@/i18n';

export interface RequestOptions {
  feedback?: PlanFeedback | null;
  previous?: DisplayPlan | null;
}

export class LimitReachedError extends Error {
  constructor() {
    super(t(LIMIT_REACHED, APP_LIMITS.generationsPerDay));
  }
}

/** Ohne Zustimmung verlässt nichts das Gerät. */
async function requireConsent(profile: FighterProfile): Promise<void> {
  if (!(await hasConsent(profile.age))) throw new Error(t(CONSENT_NEEDED_TEXT));
}

async function jsonHeaders(): Promise<Record<string, string>> {
  const code = await loadTesterCode();
  return { 'Content-Type': 'application/json', ...(code ? { [TESTER_CODE_HEADER]: code } : {}) };
}

/** Fragt den Server, ob der Einladungscode gilt. Wirft einen Fehler mit Erklärung, wenn nicht. */
export async function checkTesterCode(code: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch('/api/einladung', { method: 'POST', headers: { [TESTER_CODE_HEADER]: normalizeCode(code) } });
  } catch {
    throw new Error(t('Keine Verbindung zum Server. Bitte versuche es noch einmal.'));
  }
  if (response.ok) return;
  if (response.status === 401) throw new Error(t('Dieser Einladungscode ist nicht gültig. Bitte prüfe ihn.'));
  const data = (await response.json().catch(() => ({}))) as { error?: string };
  throw new Error(data.error ? t(data.error) : t('Der Server hat mit einem Fehler geantwortet ({0}).', response.status));
}

export async function requestTrainingPlan(
  profile: FighterProfile,
  options: RequestOptions = {},
): Promise<{ plan: TrainingPlan; phases: TrainingPhase[]; lang: Lang }> {
  const today = localIsoDate(new Date());

  // Vorschau (GitHub Pages): kein Server vorhanden → Beispielplan statt KI.
  if (IS_VORSCHAU) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { ...demoTrainingPlan(profile, today), lang: lang() };
  }

  // Tageslimit auf dem Gerät (der Server zählt zusätzlich).
  await requireConsent(profile);
  const usage = await loadUsage(today);
  if (usage.count >= APP_LIMITS.generationsPerDay) throw new LimitReachedError();

  let response: Response;
  try {
    // Relativer Pfad: In der Entwicklung landet das beim Expo-Server auf deinem Computer.
    response = await fetch('/api/training-plan', {
      method: 'POST',
      headers: await jsonHeaders(),
      body: JSON.stringify({
        profile,
        language: lang(),
        today,
        deviceId: await deviceId(),
        feedback: options.feedback ?? null,
        previous: options.previous ?? undefined,
      }),
    });
  } catch {
    throw new Error(t('Keine Verbindung zum Server. Prüfe dein Internet und versuche es noch einmal.'));
  }

  let data: { error?: string; plan?: TrainingPlan; phases?: TrainingPhase[] } = {};
  try {
    data = await response.json();
  } catch {
    // keine JSON-Antwort
  }
  if (response.status === 429 && data.error === LIMIT_REACHED_TEXT) throw new LimitReachedError();
  if (!response.ok || !data.plan || !data.phases) {
    throw new Error(data.error ? t(data.error) : t('Der Server hat mit einem Fehler geantwortet ({0}).', response.status));
  }
  await saveUsage({ date: today, count: usage.count + 1 });
  return { plan: data.plan, phases: data.phases, lang: lang() };
}

export interface NutritionRequestOptions {
  /** Aktueller Trainingsplan: sein Zusatztraining zählt beim Verbrauch mit. */
  trainingPlan?: DisplayPlan | null;
  feedback?: NutritionFeedback | null;
  previous?: NutritionPlan | null;
  /** Aus dem Gewichts-Tagebuch: der Server rechnet damit dieselben Ziele aus. */
  progress?: WeightProgress | null;
}

export async function requestNutritionPlan(
  profile: FighterProfile,
  options: NutritionRequestOptions = {},
): Promise<{ plan: NutritionPlan; week: NutritionWeek; lang: Lang }> {
  const today = localIsoDate(new Date());

  // Vorschau (GitHub Pages): kein Server → Beispielplan, vom Code berechnet.
  if (IS_VORSCHAU) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const target = weekTargets(profile, today, options.trainingPlan, options.progress);
    if (!target) throw new Error(t('Mit deinen Angaben kann die App keinen sicheren Ernährungsplan erstellen. Die Gründe stehen unter „Heute“.'));
    return { plan: examplePlan(profile, target.week), week: target.week, lang: lang() };
  }

  await requireConsent(profile);
  const usage = await loadUsage(today);
  if (usage.count >= APP_LIMITS.generationsPerDay) throw new LimitReachedError();

  let response: Response;
  try {
    response = await fetch('/api/nutrition-plan', {
      method: 'POST',
      headers: await jsonHeaders(),
      body: JSON.stringify({
        profile,
        language: lang(),
        today,
        deviceId: await deviceId(),
        trainingPlan: options.trainingPlan ?? undefined,
        progress: options.progress ?? null,
        feedback: options.feedback ?? null,
        previous: options.previous ?? undefined,
      }),
    });
  } catch {
    throw new Error(t('Keine Verbindung zum Server. Prüfe dein Internet und versuche es noch einmal.'));
  }

  let data: { error?: string; plan?: NutritionPlan; week?: NutritionWeek } = {};
  try {
    data = await response.json();
  } catch {
    // keine JSON-Antwort
  }
  if (response.status === 429 && data.error === LIMIT_REACHED_TEXT) throw new LimitReachedError();
  if (!response.ok || !data.plan || !data.week) {
    throw new Error(data.error ? t(data.error) : t('Der Server hat mit einem Fehler geantwortet ({0}).', response.status));
  }
  await saveUsage({ date: today, count: usage.count + 1 });
  return { plan: data.plan, week: data.week, lang: lang() };
}
