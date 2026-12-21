// Aufrufe vom Handy/Browser an unsere eigene Server-Funktion (nie direkt an Anthropic).

import { APP_LIMITS } from '@/config/app-limits';
import { localIsoDate } from '@/lib/calendar';
import { IS_VORSCHAU, demoTrainingPlan } from '@/lib/demo';
import { LIMIT_REACHED_TEXT } from '@/lib/plan-store';
import { deviceId, loadUsage, saveUsage } from '@/lib/storage';
import type { PlanFeedback } from '@/lib/training/feedback';
import type { TrainingPhase } from '@/lib/training/phases';
import type { DisplayPlan, TrainingPlan } from '@/lib/training/plan-schema';
import type { FighterProfile } from '@/types/profile';

export interface RequestOptions {
  feedback?: PlanFeedback | null;
  previous?: DisplayPlan | null;
}

export class LimitReachedError extends Error {
  constructor() {
    super(LIMIT_REACHED_TEXT);
  }
}

export async function requestTrainingPlan(
  profile: FighterProfile,
  options: RequestOptions = {},
): Promise<{ plan: TrainingPlan; phases: TrainingPhase[] }> {
  const today = localIsoDate(new Date());

  // Vorschau (GitHub Pages): kein Server vorhanden → Beispielplan statt KI.
  if (IS_VORSCHAU) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return demoTrainingPlan(profile, today);
  }

  // Tageslimit auf dem Gerät (der Server zählt zusätzlich).
  const usage = await loadUsage(today);
  if (usage.count >= APP_LIMITS.generationsPerDay) throw new LimitReachedError();

  let response: Response;
  try {
    // Relativer Pfad: In der Entwicklung landet das beim Expo-Server auf deinem Computer.
    response = await fetch('/api/training-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profile,
        today,
        deviceId: await deviceId(),
        feedback: options.feedback ?? null,
        previous: options.previous ?? undefined,
      }),
    });
  } catch {
    throw new Error('Keine Verbindung zum Server. Läuft „npx expo start“ auf deinem Computer?');
  }

  let data: { error?: string; plan?: TrainingPlan; phases?: TrainingPhase[] } = {};
  try {
    data = await response.json();
  } catch {
    // keine JSON-Antwort
  }
  if (response.status === 429 && data.error === LIMIT_REACHED_TEXT) throw new LimitReachedError();
  if (!response.ok || !data.plan || !data.phases) {
    throw new Error(data.error ?? `Der Server hat mit einem Fehler geantwortet (${response.status}).`);
  }
  await saveUsage({ date: today, count: usage.count + 1 });
  return { plan: data.plan, phases: data.phases };
}
