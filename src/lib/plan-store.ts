// Logik rund um gespeicherte Pläne: veraltet?, Tageslimit, Plan sicher ersetzen.
// Reine Funktionen mit austauschbarem Speicher, damit sie sich ohne Handy testen lassen.

import { APP_LIMITS } from '@/config/app-limits';
import type { TrainingPhase } from '@/lib/training/phases';
import type { TrainingPlan } from '@/lib/training/plan-schema';
import type { FighterProfile } from '@/types/profile';

import type { StoredTrainingPlan, Usage } from './storage';
import { msg, translate } from '@/i18n';

/**
 * Nur die Angaben, die den Plan beeinflussen. Ändert sich eine davon, ist der Plan „veraltet“:
 * Gewicht, Zielgewicht, Kampfdatum, Wiegezeit, Allergien, Trainingszeiten, Erfahrungsstand, Wiedereinstieg – und
 * alles Weitere, was die KI für den Trainingsplan bekommt.
 */
export function planKey(p: FighterProfile): string {
  return JSON.stringify([
    p.sport,
    p.fightDate,
    p.weighInHoursBeforeFight,
    p.age,
    p.sex,
    p.currentWeightKg,
    p.targetWeightKg,
    p.trainingSessions.map((s) => [s.day, s.startTime, s.durationMin, s.intensity, s.type]),
    p.equipment,
    p.injuries,
    p.nutrition.intolerances,
    p.experience ?? 'fortgeschritten',
    p.comeback ?? null,
    p.wishes ?? '',
    // Nur anhängen, wenn gesetzt – sonst würden alle älteren Pläne als „veraltet“ gelten.
    ...(p.fightFormat ? [p.fightFormat] : []),
    ...(p.weighInDaysBeforeFight != null ? [{ weighInDay: p.weighInDaysBeforeFight }] : []),
    ...(p.availability ? [{ availability: p.availability }] : []),
  ]);
}

export const isOutdated = (stored: StoredTrainingPlan | null, profile: FighterProfile) =>
  stored !== null && planKey(stored.profile) !== planKey(profile);

/** Angaben, die den Ernährungsplan beeinflussen (Ziele, Trainingstage, Ernährungsdaten, Wünsche). */
export function nutritionPlanKey(p: FighterProfile): string {
  const n = p.nutrition;
  return JSON.stringify([
    p.fightDate,
    p.weighInHoursBeforeFight,
    p.age,
    p.sex,
    p.heightCm,
    p.currentWeightKg,
    p.targetWeightKg,
    p.weightCutWanted,
    p.trainingSessions.map((s) => [s.day, s.startTime, s.durationMin, s.intensity]),
    [n.diet, n.dietCustom, n.intolerances, n.dislikes, n.mealsPerDay ?? 4],
    p.wishes ?? '',
    ...(p.weighInDaysBeforeFight != null ? [{ weighInDay: p.weighInDaysBeforeFight }] : []),
  ]);
}

export const isNutritionOutdated = (stored: { profile: FighterProfile } | null, profile: FighterProfile) =>
  stored !== null && nutritionPlanKey(stored.profile) !== nutritionPlanKey(profile);

/** Hat sich das Kampfdatum (oder „kein Kampfdatum“) geändert? Dann läuft die Änderung über „Kampfdatum hat sich geändert“. */
export const fightChanged = (a: FighterProfile, b: FighterProfile) =>
  a.fightDate !== b.fightDate || a.weighInHoursBeforeFight !== b.weighInHoursBeforeFight || (a.weighInDaysBeforeFight ?? null) !== (b.weighInDaysBeforeFight ?? null);

// ---------- Tageslimit (Kosten-Schutz) ----------

export const generationsLeft = (usage: Usage, limit: number = APP_LIMITS.generationsPerDay) => Math.max(0, limit - usage.count);

export const LIMIT_REACHED = msg('Du hast heute schon {0} Pläne erstellen lassen. Morgen geht es wieder – dein aktueller Plan bleibt so lange erhalten.');
/** So antwortet der Server (immer deutsch). Die App erkennt den Fall daran und zeigt ihn in der Sprache des Nutzers. */
export const LIMIT_REACHED_TEXT = translate('de', LIMIT_REACHED, APP_LIMITS.generationsPerDay);

// ---------- Plan sicher ersetzen ----------

export interface PlanStore {
  saveProfile: (p: FighterProfile) => Promise<void>;
  saveTrainingPlan: (s: StoredTrainingPlan) => Promise<void>;
  /** Entfernt Vorschlag aus „Plan anpassen“ und Einkaufszettel-Haken des alten Plans. */
  deleteLeftovers: () => Promise<void>;
}

export type Generate = (profile: FighterProfile) => Promise<{ plan: TrainingPlan; phases: TrainingPhase[] }>;

/**
 * Kampf verschoben/abgesagt: Reihenfolge NEU ERZEUGEN → SPEICHERN → ALTES LÖSCHEN.
 * Schlägt das Erzeugen fehl (Netz, API, Tageslimit), bleibt alles beim Alten – der Nutzer steht nie ohne Plan da.
 */
export async function replacePlan(
  newProfile: FighterProfile,
  previousVersion: number,
  generate: Generate,
  store: PlanStore,
  now: Date = new Date(),
): Promise<StoredTrainingPlan> {
  const result = await generate(newProfile); // wirft bei Fehlern → nichts wurde verändert
  const next: StoredTrainingPlan = {
    ...result,
    profile: newProfile,
    createdAt: now.toISOString(),
    version: previousVersion + 1,
  };
  await store.saveTrainingPlan(next); // überschreibt den alten Plan
  await store.saveProfile(newProfile);
  await store.deleteLeftovers();
  return next;
}
