// Rechnet aus, was die Uhr auf der Startseite zeigt: bis zum Kampf, bis zum nächsten Training oder die drei Schritte am Anfang.
// Gerechnet wird mit der Ortszeit des Handys. Tage zählen über das Datum, damit die Zeitumstellung nichts verschiebt.

import { localIsoDate } from '@/lib/calendar';
import { addDays, minutesOf, phaseOn } from '@/lib/plan-calendar';
import type { StoredTrainingPlan } from '@/lib/storage';
import { todayTraining } from '@/lib/today';
import { fightDays } from '@/lib/training/phases';
import type { PhaseKey } from '@/config/training-config';
import type { FighterProfile } from '@/types/profile';

const DAY_MIN = 24 * 60;
/** So weit wird nach dem nächsten Training gesucht (eine volle Woche reicht, zwei zur Sicherheit). */
const SEARCH_DAYS = 14;
/** Ab so vielen Tagen vor dem Wiegen erscheint der Hinweis auf die Waage. */
const WEIGH_IN_DAYS = 7;

/** hours/minutes sind null, wenn keine Uhrzeit bekannt ist – dann zählen nur die Tage. */
export interface TimeLeft {
  days: number;
  hours: number | null;
  minutes: number | null;
}

export interface NextTraining extends TimeLeft {
  title: string;
  iso: string;
  time: string | null;
}

export type StartClock =
  | { kind: 'leer' }
  | { kind: 'kampf'; left: TimeLeft; weighInDays: number | null }
  /** left = null: Uhrzeit unbekannt oder schon vorbei. */
  | { kind: 'kampftag'; left: TimeLeft | null }
  | { kind: 'vorbei' }
  | { kind: 'training'; next: NextTraining | null; week: number | null; phaseKey: PhaseKey | null };

const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / (DAY_MIN * 60000);
const nowMinutes = (now: Date) => now.getHours() * 60 + now.getMinutes();

/** Zeit von jetzt bis zu einem Tag und einer Uhrzeit. null = schon vorbei. */
export function timeLeft(now: Date, iso: string, time: string | null): TimeLeft | null {
  const days = dayNumber(iso) - dayNumber(localIsoDate(now));
  if (time === null) return days < 0 ? null : { days, hours: null, minutes: null };
  const total = days * DAY_MIN + minutesOf(time) - nowMinutes(now);
  if (total <= 0) return null;
  return { days: Math.floor(total / DAY_MIN), hours: Math.floor((total % DAY_MIN) / 60), minutes: total % 60 };
}

/** Nächste Einheit nach jetzt. Einheiten ohne Uhrzeit gelten den ganzen Tag. */
export function nextTraining(profile: FighterProfile, stored: StoredTrainingPlan | null, now: Date): NextTraining | null {
  const today = localIsoDate(now);
  for (let n = 0; n < SEARCH_DAYS; n++) {
    const iso = addDays(today, n);
    for (const item of todayTraining(profile, stored, iso).items) {
      const left = timeLeft(now, iso, item.time);
      if (left) return { ...left, title: item.title, iso, time: item.time };
    }
  }
  return null;
}

export function startClock(profile: FighterProfile | null, stored: StoredTrainingPlan | null, now: Date): StartClock {
  if (!profile) return { kind: 'leer' };
  const today = localIsoDate(now);

  if (profile.fightDate) {
    if (profile.fightDate < today) return { kind: 'vorbei' };
    const time = profile.fightTime ?? null;
    if (profile.fightDate === today) return { kind: 'kampftag', left: time ? timeLeft(now, today, time) : null };
    const own = fightDays(profile);
    const weighIn = own ? dayNumber(own.weighInIso) - dayNumber(today) : null;
    // Nur bei einem Weightcut (ab 18) und nur, wenn das Wiegen an einem anderen Tag als der Kampf ist.
    const showWeighIn = own !== null && own.weighInIso !== own.fightIso && profile.weightCutWanted && profile.age >= 18;
    return {
      kind: 'kampf',
      left: timeLeft(now, profile.fightDate, time)!,
      weighInDays: showWeighIn && weighIn !== null && weighIn >= 0 && weighIn <= WEIGH_IN_DAYS ? weighIn : null,
    };
  }

  // Woche und Phase nur aus einem Plan ohne Kampfdatum, der heute noch läuft.
  const phases = stored && stored.profile.fightDate === null ? stored.phases : [];
  const phase = phaseOn(phases, today);
  return {
    kind: 'training',
    next: nextTraining(profile, stored, now),
    week: phase ? Math.floor((dayNumber(today) - dayNumber(phases[0].startIso)) / 7) + 1 : null,
    phaseKey: phase?.key ?? null,
  };
}
