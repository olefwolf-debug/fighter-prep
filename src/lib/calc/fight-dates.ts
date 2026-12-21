// Termine rund um den Kampf: Beginn der Kampfwoche und Tag des Wiegens.

import { WEIGHT_LOSS as WL } from '@/config/weight-loss-config';
import type { FighterProfile } from '@/types/profile';

const DAY_MS = 24 * 60 * 60 * 1000;
export const shiftIso = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY_MS).toISOString().slice(0, 10);

/**
 * Mögliche Wiegetage (Tage vor dem Kampf). Ab 6 Std. und ohne volle 24 Std. sind zwei Tage möglich:
 * 12 Std. vorher kann morgens am Kampftag oder abends am Tag davor sein (Prüfung 21.12.2026).
 */
export function possibleWeighInDays(hours: number): number[] {
  const full = Math.floor(hours / 24);
  if (hours < 6 || hours % 24 === 0) return [full];
  return [full, full + 1];
}

/** Tage zwischen Wiegen und Kampf: Angabe aus dem Formular, sonst aus den Stunden gerundet (ältere Profile). */
export function weighInDaysBefore(p: Pick<FighterProfile, 'weighInHoursBeforeFight' | 'weighInDaysBeforeFight'>): number {
  const h = p.weighInHoursBeforeFight ?? 24;
  const d = p.weighInDaysBeforeFight;
  return d != null && possibleWeighInDays(h).includes(d) ? d : Math.round(h / 24);
}

/** true = Wiegetag nicht eindeutig und nicht angegeben. */
export const weighInDayOpen = (p: Pick<FighterProfile, 'weighInHoursBeforeFight' | 'weighInDaysBeforeFight'>) => {
  const days = possibleWeighInDays(p.weighInHoursBeforeFight ?? 24);
  return days.length > 1 && (p.weighInDaysBeforeFight == null || !days.includes(p.weighInDaysBeforeFight));
};

/** null = kein Kampfdatum. Gleiche Rechnung wie in calcPlanBasis. */
export function fightDates(profile: Pick<FighterProfile, 'fightDate' | 'weighInHoursBeforeFight' | 'weighInDaysBeforeFight'>): { fightWeekStart: string; weighIn: string } | null {
  if (!profile.fightDate) return null;
  const weighIn = shiftIso(profile.fightDate, -weighInDaysBefore(profile));
  return { weighIn, fightWeekStart: shiftIso(weighIn, -WL.fightWeekDays) };
}
