// Termine rund um den Kampf: Beginn der Kampfwoche und Tag des Wiegens.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import type { FighterProfile } from '@/types/profile';

const DAY_MS = 24 * 60 * 60 * 1000;
export const shiftIso = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY_MS).toISOString().slice(0, 10);

/** null = kein Kampfdatum. Gleiche Rechnung wie in calcPlanBasis. */
export function fightDates(profile: Pick<FighterProfile, 'fightDate' | 'weighInHoursBeforeFight'>): { fightWeekStart: string; weighIn: string } | null {
  if (!profile.fightDate) return null;
  const weighIn = shiftIso(profile.fightDate, -Math.round((profile.weighInHoursBeforeFight ?? 24) / 24));
  return { weighIn, fightWeekStart: shiftIso(weighIn, -WL.fightWeekDays) };
}
