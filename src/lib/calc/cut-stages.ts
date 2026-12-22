// Teilt den akuten Cut auf Stufen auf: immer die mildesten Bausteine zuerst, Wasser zuletzt.
// Werte: WL.cutSteps (docs/plan-schritt6-weightcut.md, Abschnitt 3 und 4). Reiner Code, keine KI.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';

/** normal = keine Senkung, moderat = 2–3 g/kg (Stufe 2), streng = unter 50 g/Tag, höchstens 3 Tage (Stufe 3). */
export type CarbStep = 'normal' | 'moderat' | 'streng';

export interface CutStages {
  /** Höchste benutzte Stufe (0 = kein Cut, 5 = leichtes Schwitzen). */
  highest: 0 | 1 | 2 | 3 | 4 | 5;
  carbs: CarbStep;
  /** Anteile in % vom Gewicht zu Beginn der Kampfwoche. */
  gutPercent: number;
  carbsPercent: number;
  drinkLessPercent: number;
  sweatPercent: number;
  /** Wasserverlust = weniger trinken + schwitzen. */
  waterPercent: number;
}

/** Wie viel die Bausteine ohne Wasserverlust höchstens bringen (in %). Bei wenig Zeit wirken sie nur teilweise. */
export function dryCapacity(recoveryHours: number, daysToWeighIn: number) {
  const s = WL.cutSteps;
  const share = (days: number) => Math.min(1, Math.max(0, daysToWeighIn) / days);
  const gut = s.gutPercent * share(s.gutDays);
  const carbShare = share(s.carbDays);
  const moderate = recoveryHours >= s.carbsModerateMinHours ? s.carbsModeratePercent * carbShare : 0;
  const strict = recoveryHours >= s.carbsStrictMinHours ? s.carbsStrictPercent * carbShare : moderate;
  return { gut, moderate, strict };
}

/** Wasserverlust auf das Nötige senken: erst weniger schwitzen, dann weniger Trink-Einschränkung. Nie mehr als geplant. */
export function lessWater(s: CutStages, neededPercent: number): CutStages {
  const drinkLessPercent = Math.min(s.drinkLessPercent, Math.max(0, neededPercent));
  const sweatPercent = Math.min(s.sweatPercent, Math.max(0, neededPercent - drinkLessPercent));
  const waterPercent = drinkLessPercent + sweatPercent;
  const dry = s.carbs === 'streng' ? 3 : s.carbs === 'moderat' ? 2 : s.gutPercent > 0 ? 1 : 0;
  return { ...s, highest: sweatPercent > 0 ? 5 : drinkLessPercent > 0 ? 4 : dry, drinkLessPercent, sweatPercent, waterPercent };
}

export function cutStages(cutPercent: number, recoveryHours: number, daysToWeighIn: number): CutStages {
  const cap = dryCapacity(recoveryHours, daysToWeighIn);
  const eps = 1e-9;
  let rest = Math.max(0, cutPercent);
  const take = (max: number) => {
    const n = Math.min(rest, max);
    rest = Math.max(0, rest - n);
    return n;
  };
  const gutPercent = take(cap.gut);
  const carbs: CarbStep = rest <= eps || cap.strict <= 0 ? 'normal' : rest > cap.moderate + eps && cap.strict > cap.moderate ? 'streng' : 'moderat';
  const carbsPercent = carbs === 'normal' ? 0 : take(carbs === 'streng' ? cap.strict : cap.moderate);
  if (rest < eps) rest = 0;
  const drinkLessPercent = take(WL.cutSteps.drinkLessPercent);
  const sweatPercent = rest < eps ? 0 : rest;
  const highest =
    sweatPercent > 0 ? 5 : drinkLessPercent > 0 ? 4 : carbs === 'streng' ? 3 : carbs === 'moderat' ? 2 : gutPercent > 0 ? 1 : 0;
  return { highest, carbs, gutPercent, carbsPercent, drinkLessPercent, sweatPercent, waterPercent: drinkLessPercent + sweatPercent };
}
