// „Training heute“ auf dem Bildschirm Heute: dieselben Einheiten wie im Kalender.

import { calendarDay } from '@/lib/plan-calendar';
import { isOutdated } from '@/lib/plan-store';
import type { StoredTrainingPlan } from '@/lib/storage';
import { fightDays } from '@/lib/training/phases';
import type { FighterProfile } from '@/types/profile';
import { msg } from '@/i18n';

export interface TodayTraining {
  isFight: boolean;
  isWeighIn: boolean;
  /** Nach Uhrzeit; Einheiten ohne feste Uhrzeit am Ende. */
  items: { title: string; minutes: number; time: string | null; extra: boolean }[];
  outdated: boolean;
}

const WEEKDAY = ['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa'] as const;

export function todayTraining(profile: FighterProfile, stored: StoredTrainingPlan | null, todayIso: string): TodayTraining {
  const day = stored ? calendarDay(todayIso, stored.phases, stored.plan, stored.profile.trainingSessions, fightDays(stored.profile) ?? undefined) : null;
  const weekday = WEEKDAY[new Date(`${todayIso}T12:00:00Z`).getUTCDay()];
  // Ohne Plan (oder außerhalb der Vorbereitung) zählt das Training aus den Angaben.
  const regular = day && day.phaseKey !== null ? day.regular : profile.trainingSessions.filter((s) => s.day === weekday);
  const own = fightDays(profile);
  const items = [
    ...regular.map((s) => ({ title: s.type || msg('Dein Training'), minutes: s.durationMin, time: s.startTime || null, extra: false })),
    ...(day?.extra ?? []).map((s) => ({ title: s.title, minutes: s.durationMin, time: s.startTime || null, extra: true })),
  ].sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'));
  return {
    isFight: own?.fightIso === todayIso,
    isWeighIn: own != null && own.weighInIso === todayIso && own.weighInIso !== own.fightIso,
    items,
    outdated: isOutdated(stored, profile),
  };
}
