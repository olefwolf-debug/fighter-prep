// Energiebedarf: Grundumsatz (BMR) und Gesamtumsatz (TDEE) für Trainings- und Ruhetage.

import { ENERGY } from '@/config/safety-config';
import type { Sex, TrainingSession, Weekday } from '@/types/profile';

const ALL_DAYS: Weekday[] = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];

/** Grundumsatz nach Mifflin-St Jeor (kcal/Tag). */
export function calcBmr(weightKg: number, heightCm: number, age: number, sex: Sex): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === 'male' ? base + 5 : base - 161);
}

/** Zusätzlicher Verbrauch einer Trainingseinheit (kcal), ohne den ohnehin enthaltenen Ruheumsatz. */
export function sessionKcal(session: Pick<TrainingSession, 'durationMin' | 'intensity'>, weightKg: number): number {
  const met = ENERGY.metBase + session.intensity * ENERGY.metPerIntensity;
  return Math.round((met - 1) * weightKg * (session.durationMin / 60));
}

export interface EnergyResult {
  bmr: number;
  /** Alltag ohne Training. */
  restDayTdee: number;
  /** Durchschnitt über alle Tage mit Training (= restDayTdee, wenn keine Einheiten). */
  trainingDayTdee: number;
  trainingDaysPerWeek: number;
  /** Durchschnittlicher Tagesverbrauch über die Woche. */
  averageTdee: number;
}

export function calcEnergy(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: Sex,
  sessions: TrainingSession[],
): EnergyResult {
  const bmr = calcBmr(weightKg, heightCm, age, sex);
  const restDayTdee = Math.round(bmr * ENERGY.baseActivityFactor);

  const kcalPerDay = ALL_DAYS.map((day) =>
    sessions.filter((s) => s.day === day).reduce((sum, s) => sum + sessionKcal(s, weightKg), 0),
  );
  const trainingDays = kcalPerDay.filter((k) => k > 0);
  const trainingDaysPerWeek = trainingDays.length;
  const avgTrainingExtra = trainingDaysPerWeek
    ? trainingDays.reduce((a, b) => a + b, 0) / trainingDaysPerWeek
    : 0;
  const trainingDayTdee = Math.round(restDayTdee + avgTrainingExtra);
  const averageTdee = Math.round(
    (trainingDayTdee * trainingDaysPerWeek + restDayTdee * (7 - trainingDaysPerWeek)) / 7,
  );

  return { bmr, restDayTdee, trainingDayTdee, trainingDaysPerWeek, averageTdee };
}
