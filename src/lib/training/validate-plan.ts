// Prüft den KI-Trainingsplan gegen die Regeln aus dem Code.
// Jede Regelverletzung wird als deutscher Satz zurückgegeben (leer = Plan ist in Ordnung).
// Die Sätze gehen bei einem Fehler auch an die KI zurück, damit sie korrigieren kann.

import { TRAINING } from '@/config/training-config';
import { findForbiddenTerms } from '@/lib/safety';
import type { FighterProfile, Weekday } from '@/types/profile';

import type { TrainingPlan } from './plan-schema';
import { fightDays, weekLoad, type TrainingPhase } from './phases';

export const BODYWEIGHT = 'Nur Körpergewicht';
export const FULL_GYM = 'Komplettes Fitnessstudio';

/** Erlaubte Ausrüstung: Angaben des Kämpfers + Körpergewicht. */
export function allowedEquipment(profile: FighterProfile): string[] {
  const list = [...profile.equipment];
  if (!list.includes(BODYWEIGHT)) list.push(BODYWEIGHT);
  return list;
}

export function validatePlan(plan: TrainingPlan, phases: TrainingPhase[], profile: FighterProfile): string[] {
  const errors: string[] = [];
  const load = weekLoad(profile);
  const equipment = allowedEquipment(profile);
  const anyEquipment = equipment.includes(FULL_GYM);
  const equipmentLower = equipment.map((e) => e.trim().toLowerCase());
  const fd = fightDays(profile);

  // 1) Genau die vorgegebenen Phasen, in der richtigen Reihenfolge.
  const expected = phases.map((p) => p.key).join(', ');
  const got = plan.phases.map((p) => p.phase).join(', ');
  if (expected !== got) {
    errors.push(`Die Phasen müssen genau diese sein, in dieser Reihenfolge: ${expected}. Geliefert: ${got || 'keine'}.`);
  }

  for (const phasePlan of plan.phases) {
    const phase = phases.find((p) => p.key === phasePlan.phase);
    if (!phase) continue;
    const { limits } = phase;
    const label = `Phase "${phase.name}"`;

    if (phasePlan.sessions.length > limits.maxExtraSessionsPerWeek) {
      errors.push(
        `${label}: höchstens ${limits.maxExtraSessionsPerWeek} Zusatzeinheiten pro Woche erlaubt, geliefert ${phasePlan.sessions.length}.`,
      );
    }

    const perDay: Record<Weekday, number> = { ...load.sessionsPerDay };
    for (const s of phasePlan.sessions) {
      const where = `${label}, "${s.title}" (${s.day})`;
      perDay[s.day] += 1;

      if (s.durationMin < TRAINING.minDurationMin || s.durationMin > limits.maxDurationMin) {
        errors.push(`${where}: Dauer muss zwischen ${TRAINING.minDurationMin} und ${limits.maxDurationMin} Minuten liegen (ist ${s.durationMin}).`);
      }
      if (s.intensity < 1 || s.intensity > limits.maxIntensity) {
        errors.push(`${where}: Intensität muss zwischen 1 und ${limits.maxIntensity} liegen (ist ${s.intensity}).`);
      }
      if (load.hardDays.includes(s.day) && s.intensity > TRAINING.maxIntensityOnHardDay) {
        errors.push(
          `${where}: An diesem Tag gibt es schon eine harte reguläre Einheit – Zusatzeinheit höchstens Intensität ${TRAINING.maxIntensityOnHardDay} (ist ${s.intensity}).`,
        );
      }
      if (phase.key === 'taper' && s.day === fd.fightDay) {
        errors.push(`${where}: Am Wochentag des Kampfes (${fd.fightDay}) keine Zusatzeinheit in der Taper-Phase.`);
      } else if (phase.key === 'taper' && s.day === fd.weighInDay) {
        errors.push(`${where}: Am Wochentag des Wiegens (${fd.weighInDay}) keine Zusatzeinheit in der Taper-Phase.`);
      }
      if (s.exercises.length === 0) {
        errors.push(`${where}: Es fehlen die Übungen.`);
      }
      if (!anyEquipment) {
        const wrong = s.equipment.filter((e) => !equipmentLower.includes(e.trim().toLowerCase()));
        if (wrong.length > 0) {
          errors.push(`${where}: Nicht vorhandene Ausrüstung "${wrong.join('", "')}". Erlaubt ist nur: ${equipment.join(', ')}.`);
        }
      }
    }

    // Höchstens 2 Einheiten pro Tag.
    for (const [day, count] of Object.entries(perDay)) {
      if (count > TRAINING.maxSessionsPerDay && count > load.sessionsPerDay[day as Weekday]) {
        errors.push(`${label}: Am Tag "${day}" wären es ${count} Einheiten – höchstens ${TRAINING.maxSessionsPerDay} pro Tag.`);
      }
    }

    // Mindestens ein kompletter Ruhetag bleibt, wenn es vorher einen gab.
    if (load.freeDays.length > 0 && load.freeDays.every((d) => perDay[d] > 0)) {
      errors.push(`${label}: Es muss mindestens ein trainingsfreier Ruhetag bleiben (frei sind: ${load.freeDays.join(', ')}).`);
    }
  }

  // 2) Verletzungen müssen ausdrücklich berücksichtigt werden.
  if (profile.injuries.trim() && !plan.injuryNote.trim()) {
    errors.push('Es wurden Verletzungen/Beschwerden angegeben – bitte im Feld injuryNote erklären, wie sie berücksichtigt wurden.');
  }

  // 3) Keine verbotenen Methoden im gesamten Text.
  const forbidden = findForbiddenTerms(JSON.stringify(plan));
  if (forbidden.length > 0) {
    errors.push(`Verbotene Inhalte gefunden (${forbidden.join(', ')}). Solche Methoden dürfen nie vorkommen.`);
  }

  return errors;
}
