// Makronährstoffe aus einem Kalorienziel.

import { NUTRITION } from '@/config/safety-config';

export interface DayTargets {
  kcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
}

/**
 * Verteilung: Protein fest pro kg, Fett mindestens X % bzw. Y g/kg, Rest Kohlenhydrate.
 * Die Kalorien aus den Makros ergeben (bis auf Rundung) das Kalorienziel.
 */
export function calcMacros(kcal: number, weightKg: number, inDeficit: boolean): DayTargets {
  const proteinPerKg = inDeficit ? NUTRITION.proteinPerKgDeficit : NUTRITION.proteinPerKgOther;
  const proteinG = Math.round(proteinPerKg * weightKg);
  const fatG = Math.round(Math.max(NUTRITION.fatMinPerKg * weightKg, (kcal * NUTRITION.fatMinShare) / 9));
  const carbsG = Math.max(0, Math.round((kcal - proteinG * 4 - fatG * 9) / 4));
  return { kcal: Math.round(kcal), proteinG, fatG, carbsG };
}
