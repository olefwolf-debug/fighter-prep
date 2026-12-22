// Ernährungsziele je Wochentag – reiner Code, keine KI (Schritt 5.1).
// Grundlage ist die Planbasis aus Schritt 3 (Bedarf, Defizit, Untergrenzen).
// Neu: Der Verbrauch der Zusatzeinheiten aus dem Trainingsplan zählt mit, und die Energieverfügbarkeit
// (Zufuhr minus Trainingsverbrauch) wird pro Tag geprüft.

import { MEALS, NUTRITION, NUTRITION_PLAN, validMeals } from '@/config/safety-config';
import { TRAINING } from '@/config/training-config';
import { WEIGHT_LOSS } from '@/config/weight-loss-config';
import { sessionKcal } from '@/lib/calc/energy';
import { calcMacros, type DayTargets } from '@/lib/calc/macros';
import type { CarbStep } from '@/lib/calc/cut-stages';
import type { PlanBasis } from '@/lib/calc/plan-basis';
import type { TrainingPhase } from '@/lib/training/phases';
import type { DisplayPlan } from '@/lib/training/plan-schema';
import type { FighterProfile, TrainingSession, Weekday } from '@/types/profile';
import { msg, t } from '@/i18n';

const ALL_DAYS: Weekday[] = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];

/** Ruhetag, Trainingstag, Tag mit harter Einheit (Intensität ≥ TRAINING.hardSessionIntensity). */
export type DayType = 'ruhe' | 'training' | 'hart';

export const DAY_TYPE_LABEL: Record<DayType, string> = {
  ruhe: msg('Ruhetag'),
  training: msg('Trainingstag'),
  hart: msg('Harter Trainingstag'),
};

/** Eine Einheit mit Tag, Dauer und Intensität – aus dem Vereinstraining oder dem Zusatzplan. */
export type DaySession = Pick<TrainingSession, 'day' | 'durationMin' | 'intensity'> & {
  /** Startzeit HH:MM (Zusatzeinheiten ab 21.12.2026; ältere Pläne: leer). */
  startTime?: string;
};

/** Regeln für einen Tag in der Kampfwoche (Schritt 6.3). */
export interface FightDay {
  date: string; // ISO
  /** Tage bis zum Wiegen (1 = letzter Tag davor). */
  daysBefore: number;
  carbs: CarbStep;
  /** Trinkmenge in Litern (von, bis). */
  drinkL: [number, number];
  /** true = letzter Tag mit weniger Trinken (Stufe 4). */
  drinkLess: boolean;
  /** Grenzen an ballaststoffarmen Tagen; null = normaler Tag. */
  cut: { fiberMaxG: number; sodiumMg: number; carbsMaxG: number | null } | null;
}

export interface NutritionDay {
  day: Weekday;
  type: DayType;
  /** Zusätzlicher Verbrauch durch Training an diesem Tag (Verein + Zusatz), kcal. */
  exerciseKcal: number;
  targets: DayTargets;
  /** Kohlenhydrate in g pro kg Körpergewicht. */
  carbsPerKg: number;
  /** true = die Zufuhr wurde angehoben, damit die Energieverfügbarkeit nicht unter die Grenze fällt. */
  raisedForEnergyAvailability: boolean;
  /** Kleiner Zucker-Snack vor dieser Einheit (Startzeit, leer = Uhrzeit frei). Fehlt = kein Snack nötig. */
  quickCarbs?: { startTime: string };
  /** Nur in der Kampfwoche. */
  fight?: FightDay;
}

export interface NutritionWeek {
  days: NutritionDay[];
  mealsPerDay: number;
  /** Eiweiß pro Mahlzeit (g), gleichmäßig verteilt – für den Tag mit dem höchsten Eiweißziel. */
  proteinPerMealG: number;
  /** Hinweise für die Anzeige. */
  warnings: string[];
  /** Zusatzeinheiten dieser Woche (für das Timing der Mahlzeiten). Fehlt in älteren gespeicherten Plänen. */
  extraSessions?: DaySession[];
  /** Gesetzt = Plan für die Kampfwoche (nur die Tage bis zum Wiegen). */
  fightWeek?: { weighIn: string; startKg: number; targetKg: number; cut: boolean };
}

/** Zusatzeinheiten der Phase, in der das Datum liegt (leer ohne Plan oder außerhalb der Phasen). */
export function extraSessionsOn(plan: DisplayPlan | null | undefined, phases: TrainingPhase[], dateIso: string): DaySession[] {
  if (!plan) return [];
  const idx = phases.findIndex((p) => p.startIso <= dateIso && dateIso <= p.endIso);
  if (idx < 0) return [];
  const planPhase = plan.phases.find((p) => p.phase === phases[idx].key);
  return (planPhase?.sessions ?? []).map((s) => ({ day: s.day, durationMin: s.durationMin, intensity: s.intensity, startTime: s.startTime || '' }));
}

/**
 * Ziele für jeden Wochentag.
 * kcal = Alltag + Trainingsverbrauch des Tages − tägliches Defizit,
 * mindestens die Untergrenze aus der Planbasis UND Energieverfügbarkeit ≥ 30 kcal/kg Magermasse
 * nach Abzug des Trainingsverbrauchs (IOC REDs 2023).
 * null, wenn die Planbasis keinen Plan erlaubt (abgelehnt).
 */
export function nutritionWeek(
  profile: FighterProfile,
  basis: PlanBasis,
  extraSessions: DaySession[] = [],
): NutritionWeek | null {
  if (!basis.targets) return null;
  const weight = basis.weight.currentKg;
  const ffm = basis.limit.floorFatFreeMassKg;
  const deficit = basis.targets.dailyDeficitKcal;
  const inDeficit = deficit > 0;
  const sessions: DaySession[] = [...profile.trainingSessions, ...extraSessions];
  const warnings: string[] = [];

  const days = ALL_DAYS.map((day): NutritionDay => {
    const today = sessions.filter((s) => s.day === day);
    const exerciseKcal = today.reduce((sum, s) => sum + sessionKcal(s, weight), 0);
    const type: DayType = today.some((s) => s.intensity >= TRAINING.hardSessionIntensity)
      ? 'hart'
      : today.length
        ? 'training'
        : 'ruhe';
    // Schneller Zucker nur vor der härtesten Einheit, und nur wenn sie hart oder lang ist.
    const main = [...today].sort((a, b) => b.intensity - a.intensity || b.durationMin - a.durationMin)[0];
    const quick = main && (main.intensity >= TRAINING.hardSessionIntensity || (main.durationMin >= NUTRITION_PLAN.quickCarbs.minSessionMinutes && main.intensity >= NUTRITION_PLAN.quickCarbs.minLongIntensity));
    const planned = basis.energy.restDayTdee + exerciseKcal - deficit;
    const eaFloor = Math.round(WEIGHT_LOSS.minEnergyAvailabilityKcalPerKgFfm * ffm + exerciseKcal);
    const floor = Math.max(basis.targets!.kcalFloor, eaFloor);
    const kcal = Math.max(planned, floor);
    const targets = calcMacros(kcal, weight, inDeficit);
    return {
      day,
      type,
      exerciseKcal,
      targets,
      carbsPerKg: Math.round((targets.carbsG / weight) * 10) / 10,
      raisedForEnergyAvailability: eaFloor > planned && eaFloor > basis.targets!.kcalFloor,
      ...(quick ? { quickCarbs: { startTime: main.startTime ?? '' } } : {}),
    };
  });

  if (days.some((d) => d.raisedForEnergyAvailability)) {
    warnings.push(
      t('An Tagen mit viel Training planen wir mehr Essen ein, damit dein Körper genug Energie für Training und Erholung hat. Das Abnehmen geht dadurch etwas langsamer.'),
    );
  }
  const lowCarb = days.filter((d) => d.type !== 'ruhe' && d.carbsPerKg < NUTRITION.carbsWarnPerKgTrainingDay);
  if (lowCarb.length) {
    warnings.push(
      lowCarb.length === 1
        ? t('An 1 Trainingstag liegen die Kohlenhydrate unter {0} g pro kg Körpergewicht. Das kann die Leistung im Training senken.', NUTRITION.carbsWarnPerKgTrainingDay)
        : t('An {0} Trainingstagen liegen die Kohlenhydrate unter {1} g pro kg Körpergewicht. Das kann die Leistung im Training senken.', lowCarb.length, NUTRITION.carbsWarnPerKgTrainingDay),
    );
  }

  const mealsPerDay = validMeals(profile.nutrition.mealsPerDay ?? MEALS.default);
  const maxProtein = Math.max(...days.map((d) => d.targets.proteinG));
  return { days, mealsPerDay, proteinPerMealG: Math.round(maxProtein / mealsPerDay), warnings, extraSessions };
}
