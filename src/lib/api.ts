// Aufrufe vom Handy/Browser an unsere eigene Server-Funktion (nie direkt an Anthropic).

import { localIsoDate } from '@/lib/calendar';
import { IS_VORSCHAU, demoTrainingPlan } from '@/lib/demo';
import type { TrainingPhase } from '@/lib/training/phases';
import type { TrainingPlan } from '@/lib/training/plan-schema';
import type { FighterProfile } from '@/types/profile';

export async function requestTrainingPlan(
  profile: FighterProfile,
): Promise<{ plan: TrainingPlan; phases: TrainingPhase[] }> {
  // Vorschau (GitHub Pages): kein Server vorhanden → Beispielplan statt KI.
  if (IS_VORSCHAU) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    return demoTrainingPlan(profile, localIsoDate(new Date()));
  }

  let response: Response;
  try {
    // Relativer Pfad: In der Entwicklung landet das beim Expo-Server auf deinem Computer.
    response = await fetch('/api/training-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile, today: localIsoDate(new Date()) }),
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
  if (!response.ok || !data.plan || !data.phases) {
    throw new Error(data.error ?? `Der Server hat mit einem Fehler geantwortet (${response.status}).`);
  }
  return { plan: data.plan, phases: data.phases };
}
